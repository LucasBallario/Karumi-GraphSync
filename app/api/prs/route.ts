import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { listPrMetas } from "@/lib/db/client";
import { listOpenPulls } from "@/lib/github/octokit";
import { listFixturePrs } from "@/lib/seed/load-seed";
import type { PullRequestMeta } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const fixtures = listFixturePrs();
  const stored = listPrMetas();
  const byId = new Map<string, PullRequestMeta>(fixtures.map((p) => [p.id, p]));
  for (const p of stored) {
    byId.set(p.id, { ...byId.get(p.id), ...p });
  }

  let warning: string | null = null;
  const session = await auth();
  const repo = process.env.GITHUB_REPO;
  const token =
    (session as { accessToken?: string } | null)?.accessToken ??
    process.env.GITHUB_TOKEN;

  if (session && repo && token) {
    try {
      const pulls = await listOpenPulls(token, repo);
      for (const pull of pulls) {
        const id = `github-${repo}-${pull.number}`;
        byId.set(id, {
          id,
          source: "github",
          number: pull.number,
          title: pull.title,
          repo,
          url: pull.html_url,
          status: "open",
        });
      }
    } catch {
      warning = "GitHub unavailable — showing fixtures only.";
    }
  }

  const prs = [...byId.values()].sort((a, b) => {
    if (a.source !== b.source) return a.source === "fixture" ? -1 : 1;
    return a.id.localeCompare(b.id);
  });
  return NextResponse.json({ prs, warning });
}
