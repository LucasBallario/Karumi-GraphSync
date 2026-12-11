"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { HealPatch } from "@/lib/types";

export function HealActions({
  prId,
  patch,
}: {
  prId: string;
  patch: HealPatch;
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
        body: JSON.stringify({ prId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Heal failed");
      }
      router.push(`/sync?prId=${encodeURIComponent(prId)}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Heal failed");
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={approve}
          disabled={busy}
          style={{
            background: "var(--color-primary)",
            color: "var(--color-canvas)",
            border: "none",
            borderRadius: "var(--radius-md)",
            padding: "10px 18px",
            fontFamily: "var(--font-display)",
            fontSize: 18,
            cursor: busy ? "wait" : "pointer",
          }}
        >
          {busy ? "Applying…" : "Approve Auto-Heal"}
        </button>
        <button
          type="button"
          onClick={() => setShowPatch((v) => !v)}
          style={{
            background: "transparent",
            border: "1px solid var(--color-hairline)",
            borderRadius: "var(--radius-md)",
            padding: "10px 18px",
            cursor: "pointer",
          }}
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
            padding: 12,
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
