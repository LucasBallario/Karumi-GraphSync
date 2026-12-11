import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { analyzeDiff } from "@/lib/engine/analyze";
import {
  appendEvent,
  getDb,
  getReport,
  listEvents,
  listPrMetas,
  saveGraphSnapshot,
  saveReport,
  upsertPrMeta,
} from "@/lib/db/client";
import { getAdapter, persistAdapterGraph } from "@/lib/server/get-adapter";
import {
  listFixturePrs,
  loadFixtureDiff,
  loadSeed,
} from "@/lib/seed/load-seed";
import type { HealPatch, ImpactReport } from "@/lib/types";

export const runtime = "nodejs";

const HealOpSchema = z.object({
  type: z.enum([
    "update_route",
    "rename_label",
    "retarget_selector",
    "flag_journey_review",
  ]),
  nodeId: z.string().optional(),
  journeyId: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  reason: z.string(),
});

const Body = z.object({
  prId: z.string().min(1),
  patch: z
    .object({
      prId: z.string(),
      ops: z.array(HealOpSchema),
      preview: z.string(),
    })
    .optional(),
});

function ensureSeeded(): void {
  getDb();
  if (listPrMetas().length === 0) {
    saveGraphSnapshot(loadSeed());
    for (const pr of listFixturePrs()) upsertPrMeta(pr);
  }
}

function resolveReport(
  prId: string,
  patchFromClient?: HealPatch,
): { report: ImpactReport; patch: HealPatch } {
  const stored = getReport(prId);
  if (stored) {
    return {
      report: stored.report,
      patch: patchFromClient ?? stored.patch,
    };
  }

  if (patchFromClient) {
    const fixture = listFixturePrs().find((p) => p.id === prId);
    if (fixture) {
      const analyzed = analyzeDiff(
        prId,
        loadFixtureDiff(prId),
        getAdapter().getGraph(),
      );
      saveReport(analyzed.report, patchFromClient);
      appendEvent({
        id: randomUUID(),
        kind: "analyzed",
        prId,
        at: new Date().toISOString(),
        message: analyzed.report.summary,
      });
      appendEvent({
        id: randomUUID(),
        kind: "heal_proposed",
        prId,
        at: new Date().toISOString(),
        message: patchFromClient.preview,
      });
      return { report: analyzed.report, patch: patchFromClient };
    }
  }

  const fixture = listFixturePrs().find((p) => p.id === prId);
  if (!fixture) {
    throw new Error("Analyze the PR before healing");
  }

  const analyzed = analyzeDiff(
    prId,
    loadFixtureDiff(prId),
    getAdapter().getGraph(),
  );
  saveReport(analyzed.report, analyzed.patch);
  appendEvent({
    id: randomUUID(),
    kind: "analyzed",
    prId,
    at: new Date().toISOString(),
    message: analyzed.report.summary,
  });
  appendEvent({
    id: randomUUID(),
    kind: "heal_proposed",
    prId,
    at: new Date().toISOString(),
    message: analyzed.patch.preview,
  });
  return analyzed;
}

export async function POST(req: Request) {
  try {
    const body = Body.parse(await req.json());
    ensureSeeded();

    const { report, patch } = resolveReport(body.prId, body.patch);
    const adapter = getAdapter();
    const proposed = adapter.proposeHeal(body.prId, patch);
    const { graph, events } = adapter.applyHeal(body.prId, proposed);
    persistAdapterGraph(graph);
    for (const event of events) appendEvent(event);

    const meta =
      listPrMetas().find((p) => p.id === body.prId) ??
      listFixturePrs().find((p) => p.id === body.prId);
    if (meta) {
      upsertPrMeta({
        ...meta,
        status: events.length === 0 ? meta.status : "healed",
        risk: report.risk,
        affectedJourneyCount: report.affectedJourneyIds.length,
      });
    }

    return NextResponse.json({
      graph,
      events: listEvents(),
      journeys: adapter.listJourneys(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Heal failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
