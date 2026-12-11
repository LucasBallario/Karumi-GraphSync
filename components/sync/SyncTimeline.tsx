import type { SyncEvent } from "@/lib/types";

export function SyncTimeline({ events }: { events: SyncEvent[] }) {
  if (events.length === 0) {
    return <p style={{ color: "var(--color-neutral)" }}>No sync events yet.</p>;
  }
  return (
    <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {events.map((e) => (
        <li
          key={e.id}
          style={{
            borderLeft: "2px solid var(--color-accent)",
            padding: "0 0 16px 16px",
            marginLeft: 8,
          }}
        >
          <div style={{ fontSize: 12, color: "var(--color-neutral)" }}>
            {e.kind} · {new Date(e.at).toLocaleString()} · {e.prId}
          </div>
          <div style={{ fontSize: 14, marginTop: 4, whiteSpace: "pre-wrap" }}>
            {e.message}
          </div>
        </li>
      ))}
    </ol>
  );
}
