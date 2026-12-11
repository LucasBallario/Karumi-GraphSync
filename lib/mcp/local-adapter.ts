import { randomUUID } from "node:crypto";
import type {
  HealPatch,
  Journey,
  KnowledgeGraph,
  SyncEvent,
} from "../types";
import type { KarumiMcpAdapter } from "./contract";

function cloneGraph(graph: KnowledgeGraph): KnowledgeGraph {
  return structuredClone(graph);
}

export function createLocalAdapter(initial: KnowledgeGraph): KarumiMcpAdapter {
  let graph = cloneGraph(initial);

  return {
    getGraph() {
      return cloneGraph(graph);
    },
    listJourneys() {
      return cloneGraph(graph).journeys;
    },
    proposeHeal(_prId, patch) {
      return patch;
    },
    applyHeal(prId, patch) {
      const next = cloneGraph(graph);
      const touchedNodes = new Set<string>();
      let changed = false;

      for (const op of patch.ops) {
        if (op.type === "flag_journey_review") continue;
        if (!op.nodeId || !op.to) continue;
        const node = next.nodes.find((n) => n.id === op.nodeId);
        if (!node) continue;

        if (op.type === "rename_label") {
          if (node.copy === op.to) continue;
          node.copy = op.to;
          node.label = node.label;
          changed = true;
          touchedNodes.add(node.id);
        } else if (op.type === "retarget_selector") {
          if (node.selector === op.to) continue;
          node.selector = op.to;
          changed = true;
          touchedNodes.add(node.id);
        } else if (op.type === "update_route") {
          if (node.route === op.to) continue;
          node.route = op.to;
          changed = true;
          touchedNodes.add(node.id);
        }
      }

      const events: SyncEvent[] = [];
      const at = new Date().toISOString();

      if (!changed && touchedNodes.size === 0) {
        // idempotent no-op — still return current graph
        return { graph: cloneGraph(graph), events };
      }

      for (const journey of next.journeys) {
        if (journey.steps.some((s) => touchedNodes.has(s.nodeId))) {
          journey.state = "healed_pending_deploy";
        }
      }

      events.push({
        id: randomUUID(),
        kind: "heal_applied",
        prId,
        at,
        message: `Applied ${patch.ops.length} heal op${patch.ops.length === 1 ? "" : "s"} on ${prId}`,
      });
      events.push({
        id: randomUUID(),
        kind: "journeys_synced",
        prId,
        at,
        message: "Hit demos marked healed_pending_deploy",
      });

      graph = next;
      return { graph: cloneGraph(graph), events };
    },
  };
}

export type { Journey };
