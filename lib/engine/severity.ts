import type { Finding, KnowledgeGraph, Risk } from "../types";

const RANK: Record<Risk, number> = {
  safe: 0,
  selector_fix: 1,
  journey_break: 2,
};

export function rollupRisk(
  findings: Finding[],
  graph: KnowledgeGraph,
): { risk: Risk; affectedJourneyIds: string[] } {
  const nodeIds = new Set(
    findings.map((f) => f.nodeId).filter((id): id is string => Boolean(id)),
  );

  const affectedJourneyIds = graph.journeys
    .filter((j) => j.steps.some((s) => nodeIds.has(s.nodeId)))
    .map((j) => j.id);

  let risk: Risk = "safe";
  for (const f of findings) {
    if (f.nodeId == null && f.changeType === "unmapped") continue;
    if (RANK[f.severity] > RANK[risk]) risk = f.severity;
  }

  // If findings touch journeys, elevate file_touch-only stays safe; selector/route already set
  if (affectedJourneyIds.length > 0 && risk === "safe") {
    const nonSafe = findings.filter((f) => f.severity !== "safe");
    if (nonSafe.length === 0) {
      // only safe/file_touch — keep safe
    }
  }

  return { risk, affectedJourneyIds };
}
