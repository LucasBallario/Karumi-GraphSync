"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveRuntime } from "@/lib/client/runtime-state";
import type { HealPatch, Risk } from "@/lib/types";

export function HealActions({
  prId,
  patch,
  risk,
  affectedJourneyCount,
}: {
  prId: string;
  patch: HealPatch;
  risk: Risk;
  affectedJourneyCount: number;
}) {
  const router = useRouter();
  const [showPatch, setShowPatch] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function approve() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/heal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prId, patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Heal failed");
      }
      // Vercel: other routes may hit another instance; keep results in the browser.
      saveRuntime({
        journeys: data.journeys,
        events: data.events,
        prOverrides: {
          [prId]: {
            risk,
            status: "healed",
            affectedJourneyCount,
          },
        },
      });
      router.push(`/sync?prId=${encodeURIComponent(prId)}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Heal failed");
      setBusy(false);
    }
  }

  return (
    <div
      className="panel"
      style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn-primary"
          onClick={approve}
          disabled={busy}
        >
          {busy ? "Applying..." : "Approve Auto-Heal"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowPatch((v) => !v)}
        >
          {showPatch ? "Hide patch" : "View patch"}
        </button>
      </div>
      {error ? (
        <p style={{ color: "var(--color-accent)", margin: 0 }}>{error}</p>
      ) : null}
      {showPatch ? (
        <pre
          style={{
            margin: 0,
            padding: 14,
            background: "var(--color-surface)",
            border: "1px solid var(--color-hairline)",
            borderRadius: "var(--radius-md)",
            whiteSpace: "pre-wrap",
            fontFamily: "var(--font-mono)",
            fontSize: 12,
          }}
        >
          {patch.preview}
        </pre>
      ) : null}
    </div>
  );
}
