import { describe, it, expect } from "vitest";
import type { Risk } from "../lib/types";

describe("types", () => {
  it("allows risk union values", () => {
    const r: Risk = "journey_break";
    expect(r).toBe("journey_break");
  });
});
