import { randomUUID } from "node:crypto";
import { analyzeDiff } from "../lib/engine/analyze";
import {
  appendEvent,
  getDb,
  saveGraphSnapshot,
  saveReport,
} from "../lib/db/client";
import { createLocalAdapter } from "../lib/mcp/local-adapter";
import { loadFixtureDiff, loadSeed } from "../lib/seed/load-seed";
import { getAdapter, persistAdapterGraph } from "../lib/server/get-adapter";

getDb();
saveGraphSnapshot(loadSeed());
const seed = loadSeed();
const { report, patch } = analyzeDiff(
  "fixture-pr-nav-rename",
  loadFixtureDiff("fixture-pr-nav-rename"),
  seed,
);
saveReport(report, patch);

const adapter = getAdapter();
const { graph, events } = adapter.applyHeal("fixture-pr-nav-rename", patch);
persistAdapterGraph(graph);
for (const e of events) {
  appendEvent({ ...e, id: e.id || randomUUID() });
}

const again = getAdapter();
const journey = again.listJourneys().find((x) => x.id === "journey_settings_tour");
const node = again.getGraph().nodes.find((n) => n.id === "node_nav_settings");
console.log("journey state after reload:", journey?.state);
console.log("node copy:", node?.copy);
console.log("node selector:", node?.selector);
if (journey?.state !== "healed_pending_deploy") process.exit(1);
