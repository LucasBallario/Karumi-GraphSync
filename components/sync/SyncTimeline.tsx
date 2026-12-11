import type { SyncEvent } from "@/lib/types";

export function SyncTimeline({ events }: { events: SyncEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="panel" style={{ padding: 20 }}>
        <p style={{ color: "var(--color-neutral)", margin: 0 }}>
          No events yet. Analyze a PR first.
        </p>
      </div>
    );
  }
  return (
    <div className="panel" style={{ padding: "8px 0" }}>
      <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {events.map((e, i) => (
          <li
            key={e.id}
            style={{
              padding: "14px 18px",
              borderTop: i === 0 ? "none" : "1px solid var(--color-hairline)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "var(--color-accent-warm)",
                marginBottom: 4,
              }}
            >
              {e.kind}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--color-neutral)",
                marginBottom: 6,
              }}
            >
              {new Date(e.at).toLocaleString()} · {e.prId}
            </div>
            <div
              style={{
                fontSize: 14,
                whiteSpace: "pre-wrap",
                color: "var(--color-body)",
                lineHeight: 1.45,
              }}
            >
              {e.message}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
