import { Shell } from "@/components/ui/Shell";
import { DiffPane } from "@/components/impact/DiffPane";
import { GraphNodesPane } from "@/components/impact/GraphNodesPane";
import { JourneysPane } from "@/components/impact/JourneysPane";
import { HealActions } from "@/components/impact/HealActions";
import { RememberImpact } from "@/components/impact/RememberImpact";
import { analyzeDiff } from "@/lib/engine/analyze";
import {
  appendEvent,
  getDb,
  getReport,
  listPrMetas,
  saveGraphSnapshot,
  saveReport,
  upsertPrMeta,
} from "@/lib/db/client";
import { listFixturePrs, loadFixtureDiff, loadSeed } from "@/lib/seed/load-seed";
import { getAdapter } from "@/lib/server/get-adapter";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

function ensureDb() {
  getDb();
  if (listPrMetas().length === 0) {
    saveGraphSnapshot(loadSeed());
    for (const pr of listFixturePrs()) upsertPrMeta(pr);
  }
}

export default async function ImpactPage({
  params,
}: {
  params: Promise<{ prId: string }>;
}) {
  const { prId } = await params;
  ensureDb();
  const meta =
    listPrMetas().find((p) => p.id === prId) ??
    listFixturePrs().find((p) => p.id === prId);
  if (!meta) notFound();

  let stored = getReport(prId);
  const diff =
    meta.source === "fixture" ? loadFixtureDiff(prId) : (stored ? "" : "");

  if (!stored && meta.source === "fixture") {
    const result = analyzeDiff(prId, diff, getAdapter().getGraph());
    saveReport(result.report, result.patch);
    upsertPrMeta({
      ...meta,
      risk: result.report.risk,
      affectedJourneyCount: result.report.affectedJourneyIds.length,
    });
    appendEvent({
      id: randomUUID(),
      kind: "analyzed",
      prId,
      at: new Date().toISOString(),
      message: result.report.summary,
    });
    appendEvent({
      id: randomUUID(),
      kind: "heal_proposed",
      prId,
      at: new Date().toISOString(),
      message: result.patch.preview,
    });
    stored = result;
  }

  if (!stored) {
    return (
      <Shell title={meta.title}>
        <p>No report yet. Send a diff to the analyze API first.</p>
      </Shell>
    );
  }

  const graph = getAdapter().getGraph();

  return (
    <Shell title={meta.title} lede={stored.report.summary}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <section>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              margin: "0 0 10px",
              fontWeight: 400,
            }}
          >
            Code diff
          </h2>
          <div className="panel">
            <DiffPane diff={diff || "(diff unavailable)"} />
          </div>
        </section>
        <section>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              margin: "0 0 10px",
              fontWeight: 400,
            }}
          >
            Knowledge Graph
          </h2>
          <div className="panel" style={{ padding: 14 }}>
            <GraphNodesPane findings={stored.report.findings} graph={graph} />
          </div>
        </section>
        <section>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              margin: "0 0 10px",
              fontWeight: 400,
            }}
          >
            Demo journeys
          </h2>
          <div className="panel" style={{ padding: 14 }}>
            <JourneysPane report={stored.report} graph={graph} />
          </div>
        </section>
      </div>
      <RememberImpact prId={prId} report={stored.report} status="open" />
      <HealActions
        prId={prId}
        patch={stored.patch}
        risk={stored.report.risk}
        affectedJourneyCount={stored.report.affectedJourneyIds.length}
      />
    </Shell>
  );
}
