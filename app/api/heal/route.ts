import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendEvent,
  getReport,
  upsertPrMeta,
  listPrMetas,
} from "@/lib/db/client";
import { getAdapter, persistAdapterGraph } from "@/lib/server/get-adapter";
import { listFixturePrs } from "@/lib/seed/load-seed";

export const runtime = "nodejs";

const Body = z.object({ prId: z.string().min(1) });

export async function POST(req: Request) {
  const { prId } = Body.parse(await req.json());
  const stored = getReport(prId);
  if (!stored) {
    return NextResponse.json(
      { error: "Analyze the PR before healing" },
      { status: 400 },
    );
  }

  const adapter = getAdapter();
  const proposed = adapter.proposeHeal(prId, stored.patch);
  const { graph, events } = adapter.applyHeal(prId, proposed);
  persistAdapterGraph(graph);
  for (const event of events) appendEvent(event);

  const meta =
    listPrMetas().find((p) => p.id === prId) ??
    listFixturePrs().find((p) => p.id === prId);
  if (meta) {
    upsertPrMeta({
      ...meta,
      status: events.length === 0 ? meta.status : "healed",
      risk: stored.report.risk,
      affectedJourneyCount: stored.report.affectedJourneyIds.length,
    });
  }

  return NextResponse.json({
    graph,
    events,
    journeys: adapter.listJourneys(),
  });
}
