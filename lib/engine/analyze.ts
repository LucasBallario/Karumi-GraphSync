import type { HealPatch, ImpactReport, KnowledgeGraph, Risk } from "../types";
import { buildHealPatch } from "./build-heal-patch";
import { extractSignals } from "./extract-signals";
import { matchGraph } from "./match-graph";
import { rollupRisk } from "./severity";

export function analyzeDiff(
  prId: string,
  unifiedDiff: string,
  graph: KnowledgeGraph,
): { report: ImpactReport; patch: HealPatch } {
  const signals = extractSignals(unifiedDiff);
  if (signals.length === 0) {
    const report: ImpactReport = {
      prId,
      risk: "safe",
      findings: [],
      affectedJourneyIds: [],
      summary: "No UI changes in this diff.",
    };
    return { report, patch: buildHealPatch(prId, [], graph) };
  }

  const findings = matchGraph(signals, graph);
  const { risk, affectedJourneyIds } = rollupRisk(findings, graph);
  const patch = buildHealPatch(prId, findings, graph);
  const report: ImpactReport = {
    prId,
    risk,
    findings,
    affectedJourneyIds,
    summary: buildSummary(risk, affectedJourneyIds, findings, graph),
  };
  return { report, patch };
}

function buildSummary(
  risk: Risk,
  affectedJourneyIds: string[],
  findings: { changeType: string }[],
  graph: KnowledgeGraph,
): string {
  const names = affectedJourneyIds
    .map((id) => graph.journeys.find((j) => j.id === id)?.name ?? id)
    .join(", ");

  if (risk === "journey_break") {
    const n = affectedJourneyIds.length;
    return `This PR breaks ${n} demo${n === 1 ? "" : "s"}: ${names}.`;
  }
  if (risk === "selector_fix") {
    const n = affectedJourneyIds.length || findings.length;
    return `Labels or selectors moved in ways that will trip ${n} demo${n === 1 ? "" : "s"}.`;
  }
  if (findings.some((f) => f.changeType === "unmapped")) {
    return "Existing demos still match. New UI isn't in the graph yet.";
  }
  return "No UI changes in this diff.";
}
