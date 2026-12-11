import { NextResponse } from "next/server";
import { closeDb, dbPath, getDb, saveGraphSnapshot, upsertPrMeta } from "@/lib/db/client";
import { listFixturePrs, loadSeed } from "@/lib/seed/load-seed";
import { resetAdapter } from "@/lib/server/get-adapter";
import fs from "node:fs";

export const runtime = "nodejs";

export async function POST() {
  closeDb();
  resetAdapter();
  const file = dbPath();
  if (fs.existsSync(file)) fs.unlinkSync(file);
  getDb();
  const graph = loadSeed();
  saveGraphSnapshot(graph);
  for (const pr of listFixturePrs()) {
    upsertPrMeta({ ...pr, status: "open", risk: undefined, affectedJourneyCount: undefined });
  }
  return NextResponse.json({ ok: true, db: file });
}
