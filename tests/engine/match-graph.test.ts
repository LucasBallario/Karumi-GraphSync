import { describe, it, expect } from "vitest";
import { extractSignals } from "../../lib/engine/extract-signals";
import { matchGraph } from "../../lib/engine/match-graph";
import { loadSeed, loadFixtureDiff } from "../../lib/seed/load-seed";

describe("matchGraph", () => {
  it("flags selector drift on nav rename", () => {
    const graph = loadSeed();
    const signals = extractSignals(loadFixtureDiff("fixture-pr-nav-rename"));
    const findings = matchGraph(signals, graph);
    expect(
      findings.some(
        (f) => f.nodeId === "node_nav_settings" && f.severity === "selector_fix",
      ),
    ).toBe(true);
  });

  it("flags journey_break on create-project route change", () => {
    const graph = loadSeed();
    const signals = extractSignals(
      loadFixtureDiff("fixture-pr-create-project-flow"),
    );
    const findings = matchGraph(signals, graph);
    expect(findings.some((f) => f.severity === "journey_break")).toBe(true);
  });

  it("marks new insights route as unmapped", () => {
    const graph = loadSeed();
    const signals = extractSignals(loadFixtureDiff("fixture-pr-new-feature"));
    const findings = matchGraph(signals, graph);
    expect(findings.some((f) => f.changeType === "unmapped")).toBe(true);
  });
});
