import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeDiff } from "@/lib/engine/analyze";
import { appendEvent, getReport, saveReport, upsertPrMeta, listPrMetas } from "@/lib/db/client";
import { loadFixtureDiff, listFixturePrs } from "@/lib/seed/load-seed";
import { getAdapter } from "@/lib/server/get-adapter";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const Body = z.object({
  prId: z.string().min(1),
  diff: z.string().optional(),
});

export async function POST(req: Request) {
  const body = Body.parse(await req.json());
  const existing = getReport(body.prId);
  if (existing && !body.diff) {
    return NextResponse.json(existing);
  }

  let diff = body.diff;
  if (!diff) {
    const fixture = listFixturePrs().find((p) => p.id === body.prId);
    if (!fixture) {
      return NextResponse.json(
        { error: "diff required for non-fixture PRs" },
        { status: 400 },
      );
    }
    diff = loadFixtureDiff(body.prId);
  }

  const graph = getAdapter().getGraph();
  const result = analyzeDiff(body.prId, diff, graph);
  saveReport(result.report, result.patch);

  const metas = [...listFixturePrs(), ...listPrMetas()];
  const meta = metas.find((p) => p.id === body.prId) ?? {
    id: body.prId,
    source: "fixture" as const,
    title: body.prId,
    status: "open" as const,
  };
  upsertPrMeta({
    ...meta,
    status: "open",
    risk: result.report.risk,
    affectedJourneyCount: result.report.affectedJourneyIds.length,
  });

  appendEvent({
    id: randomUUID(),
    kind: "analyzed",
    prId: body.prId,
    at: new Date().toISOString(),
    message: result.report.summary,
  });
  appendEvent({
    id: randomUUID(),
    kind: "heal_proposed",
    prId: body.prId,
    at: new Date().toISOString(),
    message: result.patch.preview,
  });

  return NextResponse.json(result);
}
