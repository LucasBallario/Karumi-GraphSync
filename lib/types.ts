export type NodeKind = "screen" | "route" | "selector" | "copy";
export type Risk = "safe" | "selector_fix" | "journey_break";
export type JourneyState =
  | "synced"
  | "at_risk"
  | "broken"
  | "healed_pending_deploy";
export type PrStatus = "open" | "healed" | "synced";
export type ChangeType =
  | "route_change"
  | "label_change"
  | "selector_change"
  | "file_touch"
  | "unmapped";
export type HealOpType =
  | "update_route"
  | "rename_label"
  | "retarget_selector"
  | "flag_journey_review";
export type SyncEventKind =
  | "analyzed"
  | "heal_proposed"
  | "heal_applied"
  | "journeys_synced";

export interface GraphNode {
  id: string;
  kind: NodeKind;
  label: string;
  route?: string;
  selector?: string;
  copy?: string;
  fileHints?: string[];
}

export interface JourneyStep {
  id: string;
  nodeId: string;
  instruction: string;
}

export interface Journey {
  id: string;
  name: string;
  description: string;
  state: JourneyState;
  steps: JourneyStep[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
}

export interface PullRequestMeta {
  id: string;
  source: "fixture" | "github";
  number?: number;
  title: string;
  repo?: string;
  url?: string;
  status: PrStatus;
  risk?: Risk;
  affectedJourneyCount?: number;
  diffFile?: string;
}

export interface DiffHunk {
  path: string;
  patch: string;
}

export interface UiSignal {
  kind: "route" | "string" | "testid" | "path";
  value: string;
  path: string;
  evidence: string;
}

export interface Finding {
  nodeId: string | null;
  changeType: ChangeType;
  severity: Risk;
  evidence: string;
  suggestedOp?: HealOpType;
}

export interface ImpactReport {
  prId: string;
  risk: Risk;
  findings: Finding[];
  affectedJourneyIds: string[];
  summary: string;
}

export interface HealOp {
  type: HealOpType;
  nodeId?: string;
  journeyId?: string;
  from?: string;
  to?: string;
  reason: string;
}

export interface HealPatch {
  prId: string;
  ops: HealOp[];
  preview: string;
}

export interface SyncEvent {
  id: string;
  kind: SyncEventKind;
  prId: string;
  at: string;
  message: string;
}

export interface KnowledgeGraph {
  product: Product;
  nodes: GraphNode[];
  journeys: Journey[];
}
