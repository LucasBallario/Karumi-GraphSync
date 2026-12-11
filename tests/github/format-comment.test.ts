import { describe, it, expect } from "vitest";
import { formatComment } from "../../lib/github/format-comment";
import type { HealPatch, ImpactReport } from "../../lib/types";

describe("formatComment", () => {
  it("includes risk, journeys, findings, preview, and link", () => {
    const report: ImpactReport = {
      prId: "p1",
      risk: "selector_fix",
      findings: [
        {
          nodeId: "node_nav_settings",
          changeType: "label_change",
          severity: "selector_fix",
          evidence: "Workspace",
        },
      ],
      affectedJourneyIds: ["journey_settings_tour"],
      summary: "This PR drifts labels.",
    };
    const patch: HealPatch = {
      prId: "p1",
      ops: [],
      preview: "- rename_label → Workspace",
    };
    const md = formatComment(report, patch, "http://localhost:3000/impact/p1");
    expect(md).toContain("selector_fix");
    expect(md).toContain("Demos hit");
    expect(md).toContain("journey_settings_tour");
    expect(md).toContain("label_change");
    expect(md).toContain("rename_label");
    expect(md).toContain("Open Impact view");
  });
});
