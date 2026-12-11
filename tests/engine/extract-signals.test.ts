import { describe, it, expect } from "vitest";
import { extractSignals } from "../../lib/engine/extract-signals";

const sample = `diff --git a/components/Nav.tsx b/components/Nav.tsx
--- a/components/Nav.tsx
+++ b/components/Nav.tsx
@@ -1,5 +1,5 @@
-      <Link href="/settings" data-testid="nav-settings">Settings</Link>
+      <Link href="/settings" data-testid="nav-workspace">Workspace</Link>
`;

describe("extractSignals", () => {
  it("extracts changed strings, testids, and paths", () => {
    const signals = extractSignals(sample);
    expect(signals.some((s) => s.kind === "string" && s.value === "Workspace")).toBe(true);
    expect(signals.some((s) => s.kind === "testid" && s.value === "nav-workspace")).toBe(true);
    expect(signals.some((s) => s.kind === "path" && s.value.includes("Nav.tsx"))).toBe(true);
  });

  it("returns empty for empty diff", () => {
    expect(extractSignals("")).toEqual([]);
  });
});
