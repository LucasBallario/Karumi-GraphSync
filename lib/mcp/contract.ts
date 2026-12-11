import type { HealPatch, Journey, KnowledgeGraph, SyncEvent } from "../types";

export interface KarumiMcpAdapter {
  getGraph(): KnowledgeGraph;
  listJourneys(): Journey[];
  proposeHeal(prId: string, patch: HealPatch): HealPatch;
  applyHeal(
    prId: string,
    patch: HealPatch,
  ): { graph: KnowledgeGraph; events: SyncEvent[] };
}
