import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  closeDb,
  getDb,
  getReport,
  saveReport,
} from "../../lib/db/client";
import type { HealPatch, ImpactReport } from "../../lib/types";

const testDb = path.join(process.cwd(), "data/test-persist.db");

describe("sqlite persistence", () => {
  beforeEach(() => {
    process.env.DEMO_SYNC_DB = testDb;
    closeDb();
    if (fs.existsSync(testDb)) fs.unlinkSync(testDb);
    getDb();
  });

  afterEach(() => {
    closeDb();
    if (fs.existsSync(testDb)) fs.unlinkSync(testDb);
    delete process.env.DEMO_SYNC_DB;
  });

  it("saves and loads a report roundtrip", () => {
    const report: ImpactReport = {
      prId: "p1",
      risk: "safe",
      findings: [],
      affectedJourneyIds: [],
      summary: "ok",
    };
    const patch: HealPatch = { prId: "p1", ops: [], preview: "none" };
    saveReport(report, patch);
    const loaded = getReport("p1");
    expect(loaded?.report.summary).toBe("ok");
    expect(loaded?.patch.prId).toBe("p1");
  });
});
