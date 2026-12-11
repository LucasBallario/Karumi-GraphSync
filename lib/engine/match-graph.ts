import type { Finding, KnowledgeGraph, UiSignal } from "../types";

export function matchGraph(
  signals: UiSignal[],
  graph: KnowledgeGraph,
): Finding[] {
  const findings: Finding[] = [];

  for (const signal of signals) {
    if (signal.kind === "path") {
      for (const node of graph.nodes) {
        if (!node.fileHints?.some((h) => signal.value.includes(h))) continue;
        findings.push({
          nodeId: node.id,
          changeType: "file_touch",
          severity: "safe",
          evidence: signal.evidence,
        });
      }
      continue;
    }

    const exact = matchExact(signal, graph);
    if (exact.length > 0) {
      findings.push(...exact);
      continue;
    }

    const drift = matchDrift(signal, graph);
    if (drift.length > 0) {
      findings.push(...drift);
      continue;
    }

    if (signal.kind === "route" || signal.kind === "string" || signal.kind === "testid") {
      findings.push({
        nodeId: null,
        changeType: "unmapped",
        severity: "safe",
        evidence: signal.evidence,
      });
    }
  }

  return dedupeFindings(findings);
}

function matchExact(signal: UiSignal, graph: KnowledgeGraph): Finding[] {
  const out: Finding[] = [];
  for (const node of graph.nodes) {
    if (signal.kind === "testid" && node.selector === signal.value) {
      out.push({
        nodeId: node.id,
        changeType: "selector_change",
        severity: "selector_fix",
        evidence: signal.evidence,
        suggestedOp: "retarget_selector",
      });
    }
    if (signal.kind === "string" && node.copy === signal.value) {
      out.push({
        nodeId: node.id,
        changeType: "label_change",
        severity: "selector_fix",
        evidence: signal.evidence,
        suggestedOp: "rename_label",
      });
    }
    // Unchanged routes on + lines are not breaks; route changes come from matchDrift.
  }
  return out;
}

function matchDrift(signal: UiSignal, graph: KnowledgeGraph): Finding[] {
  const nodesOnFile = graph.nodes.filter((n) =>
    n.fileHints?.some((h) => signal.path.includes(h)),
  );
  const out: Finding[] = [];

  for (const node of nodesOnFile) {
    if (signal.kind === "testid" && node.selector && signal.value !== node.selector) {
      out.push({
        nodeId: node.id,
        changeType: "selector_change",
        severity: "selector_fix",
        evidence: `${signal.evidence} (was ${node.selector})`,
        suggestedOp: "retarget_selector",
      });
    }
    if (signal.kind === "string" && node.copy && signal.value !== node.copy) {
      out.push({
        nodeId: node.id,
        changeType: "label_change",
        severity: "selector_fix",
        evidence: `${signal.evidence} (was ${node.copy})`,
        suggestedOp: "rename_label",
      });
    }
    if (signal.kind === "route" && node.route && signal.value !== node.route) {
      out.push({
        nodeId: node.id,
        changeType: "route_change",
        severity: "journey_break",
        evidence: `${signal.evidence} (was ${node.route})`,
        suggestedOp: "update_route",
      });
    }
  }

  return out;
}

function dedupeFindings(findings: Finding[]): Finding[] {
  const seen = new Set<string>();
  const out: Finding[] = [];
  for (const f of findings) {
    const key = `${f.nodeId}|${f.changeType}|${f.severity}|${f.suggestedOp ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(f);
  }
  return out;
}
