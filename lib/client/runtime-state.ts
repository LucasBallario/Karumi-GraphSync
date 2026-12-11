import type { Journey, SyncEvent } from "../types";

const KEY = "demo-sync-runtime";

export type DemoSyncRuntime = {
  journeys: Journey[];
  events: SyncEvent[];
  updatedAt: string;
};

export function saveRuntime(state: DemoSyncRuntime): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY, JSON.stringify(state));
}

export function loadRuntime(): DemoSyncRuntime | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSyncRuntime;
  } catch {
    return null;
  }
}
