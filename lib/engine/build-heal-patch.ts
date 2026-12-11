import type { Finding, HealOp, HealPatch, KnowledgeGraph } from "../types";

export function buildHealPatch(
  prId: string,
  findings: Finding[],
  graph: KnowledgeGraph,
): HealPatch {
  const ops: HealOp[] = [];

  for (const f of findings) {
    if (!f.suggestedOp || !f.nodeId) continue;
    const node = graph.nodes.find((n) => n.id === f.nodeId);
    if (!node) continue;

    if (f.suggestedOp === "rename_label") {
      ops.push({
        type: "rename_label",
        nodeId: node.id,
        from: node.copy,
        to: extractLabel(f.evidence) ?? undefined,
        reason: `Update copy for ${node.label}`,
      });
    } else if (f.suggestedOp === "retarget_selector") {
      ops.push({
        type: "retarget_selector",
        nodeId: node.id,
        from: node.selector,
        to: extractTestId(f.evidence) ?? undefined,
        reason: `Retarget selector for ${node.label}`,
      });
    } else if (f.suggestedOp === "update_route") {
      ops.push({
        type: "update_route",
        nodeId: node.id,
        from: node.route,
        to: extractRoute(f.evidence) ?? undefined,
        reason: `Update route for ${node.label}`,
      });
    }
  }

  const unmapped = findings.filter((f) => f.changeType === "unmapped");
  for (const f of unmapped) {
    ops.push({
      type: "flag_journey_review",
      reason: `Unmapped UI surface: ${f.evidence}`,
    });
  }

  const preview =
    ops.length === 0
      ? "No heal operations required."
      : ops.map((op) => `- ${op.type}: ${op.reason}${op.to ? ` → ${op.to}` : ""}`).join("\n");

  return { prId, ops, preview };
}

function extractTestId(evidence: string): string | null {
  return evidence.match(/data-testid="([^"]+)"/)?.[1] ?? null;
}

function extractRoute(evidence: string): string | null {
  return (
    evidence.match(/href="(\/[^"]+)"/)?.[1] ??
    evidence.match(/data-route="(\/[^"]+)"/)?.[1] ??
    null
  );
}

function extractLabel(evidence: string): string | null {
  const text = evidence.match(/>([^<>{}\n]{3,})</);
  if (text) return text[1].trim();
  // "was X" drift evidence may still include the new label in quotes
  const quoted = evidence.match(/["']([A-Za-z][^"']{2,})["']/);
  return quoted?.[1] ?? null;
}
