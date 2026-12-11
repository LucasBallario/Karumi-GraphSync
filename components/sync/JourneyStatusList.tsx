import type { Journey } from "@/lib/types";

const STATE_COLOR: Record<Journey["state"], string> = {
  synced: "var(--color-faint)",
  at_risk: "var(--color-accent-warm)",
  broken: "var(--color-accent)",
  healed_pending_deploy: "var(--color-primary)",
};

export function JourneyStatusList({ journeys }: { journeys: Journey[] }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {journeys.map((j) => (
        <div
          key={j.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            padding: 14,
            background: "var(--color-canvas)",
            border: "1px solid var(--color-hairline)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <div>
            <strong>{j.name}</strong>
            <div style={{ fontSize: 13, color: "var(--color-faint)", marginTop: 4 }}>
              {j.description}
            </div>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: STATE_COLOR[j.state],
              whiteSpace: "nowrap",
            }}
          >
            {j.state}
          </span>
        </div>
      ))}
    </div>
  );
}
