import { describe, it, expect } from "vitest";
import { analyzeDiff } from "../../lib/engine/analyze";
import { createLocalAdapter } from "../../lib/mcp/local-adapter";
import { loadSeed, loadFixtureDiff } from "../../lib/seed/load-seed";

describe("local MCP adapter", () => {
  it("applies rename/retarget and updates journey state", () => {
    const seed = loadSeed();
    const adapter = createLocalAdapter(seed);
    const { patch } = analyzeDiff(
      "fixture-pr-nav-rename",
      loadFixtureDiff("fixture-pr-nav-rename"),
      seed,
    );
    const { graph, events } = adapter.applyHeal("fixture-pr-nav-rename", patch);
    const node = graph.nodes.find((n) => n.id === "node_nav_settings");
    expect(node?.selector).toBe("nav-workspace");
    expect(node?.copy).toBe("Workspace");
    expect(
      graph.journeys.find((j) => j.id === "journey_settings_tour")?.state,
    ).toBe("healed_pending_deploy");
    expect(events.some((e) => e.kind === "heal_applied")).toBe(true);
  });

  it("is idempotent on second apply", () => {
    const seed = loadSeed();
    const adapter = createLocalAdapter(seed);
    const { patch } = analyzeDiff(
      "fixture-pr-nav-rename",
      loadFixtureDiff("fixture-pr-nav-rename"),
      seed,
    );
    adapter.applyHeal("fixture-pr-nav-rename", patch);
    const second = adapter.applyHeal("fixture-pr-nav-rename", patch);
    expect(second.events).toHaveLength(0);
    expect(
      second.graph.nodes.find((n) => n.id === "node_nav_settings")?.copy,
    ).toBe("Workspace");
  });
});
