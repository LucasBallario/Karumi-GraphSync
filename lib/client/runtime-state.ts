import type { Journey, PullRequestMeta, Risk, SyncEvent } from "../types";

const KEY = "demo-sync-runtime";

export type PrOverride = {
  risk?: Risk;
  status?: PullRequestMeta["status"];
  affectedJourneyCount?: number;
};

export type DemoSyncRuntime = {
  journeys: Journey[];
  events: SyncEvent[];
  prOverrides: Record<string, PrOverride>;
  updatedAt: string;
};

function empty(): DemoSyncRuntime {
  return {
    journeys: [],
    events: [],
    prOverrides: {},
    updatedAt: new Date().toISOString(),
  };
}

export function loadRuntime(): DemoSyncRuntime | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSyncRuntime;
    return {
      ...empty(),
      ...parsed,
      prOverrides: parsed.prOverrides ?? {},
    };
  } catch {
    return null;
  }
}

export function saveRuntime(partial: Partial<DemoSyncRuntime>): void {
  if (typeof window === "undefined") return;
  const prev = loadRuntime() ?? empty();
  const next: DemoSyncRuntime = {
    journeys: partial.journeys ?? prev.journeys,
    events: partial.events ?? prev.events,
    prOverrides: {
      ...prev.prOverrides,
      ...(partial.prOverrides ?? {}),
    },
    updatedAt: new Date().toISOString(),
  };
  sessionStorage.setItem(KEY, JSON.stringify(next));
}

export function rememberPr(prId: string, override: PrOverride): void {
  saveRuntime({ prOverrides: { [prId]: override } });
}

export function mergePrs(prs: PullRequestMeta[]): PullRequestMeta[] {
  const runtime = loadRuntime();
  if (!runtime) return prs;
  return prs.map((pr) => {
    const o = runtime.prOverrides[pr.id];
    if (!o) return pr;
    return { ...pr, ...o };
  });
}
