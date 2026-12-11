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
      summary: "No UI surface signals.",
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
    return `This PR breaks ${affectedJourneyIds.length} demo journey(s): ${names}.`;
  }
  if (risk === "selector_fix") {
    return `This PR drifts ${affectedJourneyIds.length || findings.length} demo selector(s)/labels.`;
  }
  if (findings.some((f) => f.changeType === "unmapped")) {
    return "No active demos broken. New UI surface is unmapped.";
  }
  return "No UI surface signals.";
}
