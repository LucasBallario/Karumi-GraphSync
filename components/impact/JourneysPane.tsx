import type { ImpactReport, KnowledgeGraph } from "@/lib/types";
import { RiskBadge } from "@/components/ui/RiskBadge";

export function JourneysPane({
  report,
  graph,
}: {
  report: ImpactReport;
  graph: KnowledgeGraph;
}) {
  const affected = graph.journeys.filter((j) =>
    report.affectedJourneyIds.includes(j.id),
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ margin: 0, fontSize: 14 }}>{report.summary}</p>
      {affected.length === 0 ? (
        <p style={{ color: "var(--color-neutral)" }}>No demos depend on these changes.</p>
      ) : (
        affected.map((j) => (
          <div
            key={j.id}
              style={{
                border: "1px solid var(--color-hairline)",
                borderRadius: "var(--radius-md)",
                padding: 12,
                background: "rgba(251, 249, 245, 0.7)",
              }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{j.name}</strong>
              <RiskBadge risk={report.risk} />
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--color-faint)" }}>
              {j.description}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
