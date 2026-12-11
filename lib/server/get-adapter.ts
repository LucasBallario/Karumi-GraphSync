import { createLocalAdapter } from "../mcp/local-adapter";
import type { KarumiMcpAdapter } from "../mcp/contract";
import { loadGraphSnapshot, saveGraphSnapshot } from "../db/client";
import { loadSeed } from "../seed/load-seed";
import type { KnowledgeGraph } from "../types";

/**
 * Always hydrate from SQLite. Next.js can isolate the API route bundle from
 * the RSC bundle, so an in-memory singleton diverges (heal lands in DB +
 * timeline, while Sync still shows seed journeys as "synced").
 */
export function getAdapter(): KarumiMcpAdapter {
  let snapshot = loadGraphSnapshot();
  if (!snapshot) {
    snapshot = loadSeed();
    saveGraphSnapshot(snapshot);
  }
  return createLocalAdapter(snapshot);
}

export function resetAdapter(): void {
  // no-op: adapters are ephemeral per call; reset is wipe DB via /api/reset
}

export function persistAdapterGraph(graph?: KnowledgeGraph): void {
  if (graph) {
    saveGraphSnapshot(graph);
    return;
  }
}
