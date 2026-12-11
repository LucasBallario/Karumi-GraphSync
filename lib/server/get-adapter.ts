import { createLocalAdapter } from "../mcp/local-adapter";
import type { KarumiMcpAdapter } from "../mcp/contract";
import { loadGraphSnapshot, saveGraphSnapshot } from "../db/client";
import { loadSeed } from "../seed/load-seed";

let adapter: KarumiMcpAdapter | null = null;

export function getAdapter(): KarumiMcpAdapter {
  if (adapter) return adapter;
  const snapshot = loadGraphSnapshot() ?? loadSeed();
  if (!loadGraphSnapshot()) saveGraphSnapshot(snapshot);
  adapter = createLocalAdapter(snapshot);
  return adapter;
}

export function resetAdapter(): void {
  adapter = null;
}

export function persistAdapterGraph(): void {
  if (!adapter) return;
  saveGraphSnapshot(adapter.getGraph());
}
