"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isPrHealed, saveRuntime } from "@/lib/client/runtime-state";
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
  const [healed, setHealed] = useState(false);

  useEffect(() => {
    setHealed(isPrHealed(prId));
  }, [prId]);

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
      setHealed(true);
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
      {healed ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={{ margin: 0, color: "var(--color-faint)", fontSize: 14 }}>
            Already healed for this session. Graph patch is applied.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/sync" className="btn-primary">
              View Sync status
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowPatch((v) => !v)}
            >
              {showPatch ? "Hide patch" : "View patch"}
            </button>
          </div>
        </div>
      ) : (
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
      )}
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
