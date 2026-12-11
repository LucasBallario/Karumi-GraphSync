import { describe, it, expect } from "vitest";
import { analyzeDiff } from "../../lib/engine/analyze";
import { loadSeed, loadFixtureDiff } from "../../lib/seed/load-seed";

describe("analyzeDiff fixtures", () => {
  const graph = loadSeed();

  it("nav rename → selector_fix", () => {
    const { report } = analyzeDiff(
      "fixture-pr-nav-rename",
      loadFixtureDiff("fixture-pr-nav-rename"),
      graph,
    );
    expect(report.risk).toBe("selector_fix");
    expect(report.affectedJourneyIds.length).toBeGreaterThan(0);
  });

  it("create project flow → journey_break", () => {
    const { report } = analyzeDiff(
      "fixture-pr-create-project-flow",
      loadFixtureDiff("fixture-pr-create-project-flow"),
      graph,
    );
    expect(report.risk).toBe("journey_break");
    expect(report.affectedJourneyIds.length).toBeGreaterThan(0);
  });

  it("new feature → safe with unmapped", () => {
    const { report } = analyzeDiff(
      "fixture-pr-new-feature",
      loadFixtureDiff("fixture-pr-new-feature"),
      graph,
    );
    expect(report.risk).toBe("safe");
    expect(report.findings.some((f) => f.changeType === "unmapped")).toBe(true);
  });
});
