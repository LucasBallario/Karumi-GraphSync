import { NextResponse } from "next/server";
import { getReport, listPrMetas } from "@/lib/db/client";
import { listFixturePrs, loadFixtureDiff } from "@/lib/seed/load-seed";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ prId: string }> },
) {
  const { prId } = await ctx.params;
  const meta =
    listPrMetas().find((p) => p.id === prId) ??
    listFixturePrs().find((p) => p.id === prId);
  if (!meta) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const stored = getReport(prId);
  let diff: string | null = null;
  if (meta.source === "fixture") {
    try {
      diff = loadFixtureDiff(prId);
    } catch {
      diff = null;
    }
  }
  return NextResponse.json({
    meta,
    report: stored?.report ?? null,
    patch: stored?.patch ?? null,
    diff,
  });
}
