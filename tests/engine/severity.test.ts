import { describe, it, expect } from "vitest";
import { rollupRisk } from "../../lib/engine/severity";
import { loadSeed } from "../../lib/seed/load-seed";
import type { Finding } from "../../lib/types";

describe("rollupRisk", () => {
  it("rolls up to journey_break and lists affected journeys", () => {
    const graph = loadSeed();
    const findings: Finding[] = [
      {
        nodeId: "node_create_project_route",
        changeType: "route_change",
        severity: "journey_break",
        evidence: "route",
      },
    ];
    const result = rollupRisk(findings, graph);
    expect(result.risk).toBe("journey_break");
    expect(result.affectedJourneyIds).toContain("journey_create_project");
  });
});
