import type { Finding, KnowledgeGraph } from "@/lib/types";
import { RiskBadge } from "@/components/ui/RiskBadge";

export function GraphNodesPane({
  findings,
  graph,
}: {
  findings: Finding[];
  graph: KnowledgeGraph;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {findings.length === 0 ? (
        <p style={{ color: "var(--color-neutral)" }}>Nothing in the graph matches this diff.</p>
      ) : (
        findings.map((f, i) => {
          const node = graph.nodes.find((n) => n.id === f.nodeId);
          return (
            <div
              key={`${f.nodeId}-${i}`}
              style={{
                border: "1px solid var(--color-hairline)",
                borderRadius: "var(--radius-md)",
                padding: 12,
                background: "rgba(251, 249, 245, 0.7)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong>{node?.label ?? "Not in the graph yet"}</strong>
                <RiskBadge risk={f.severity} />
              </div>
              <div style={{ fontSize: 12, color: "var(--color-neutral)", marginTop: 6 }}>
                {f.changeType}
                {node?.route ? ` · ${node.route}` : ""}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  marginTop: 8,
                  color: "var(--color-faint)",
                }}
              >
                {f.evidence}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
