import { describe, it, expect } from "vitest";
import { loadSeed, listFixturePrs, loadFixtureDiff } from "../../lib/seed/load-seed";

describe("seed", () => {
  it("loads nova graph with journeys", () => {
    const g = loadSeed();
    expect(g.product.slug).toBe("nova");
    expect(g.nodes.length).toBeGreaterThanOrEqual(4);
    expect(g.journeys.length).toBe(3);
  });

  it("lists three fixture PRs", () => {
    expect(listFixturePrs()).toHaveLength(3);
  });

  it("loads fixture diffs", () => {
    const diff = loadFixtureDiff("fixture-pr-nav-rename");
    expect(diff).toContain("nav-workspace");
  });
});
