import type { Journey } from "@/lib/types";

const STATE_STYLE: Record<
  Journey["state"],
  { bg: string; fg: string; label: string }
> = {
  synced: { bg: "rgba(241, 239, 235, 0.95)", fg: "#57534E", label: "synced" },
  at_risk: {
    bg: "rgba(255, 241, 232, 0.95)",
    fg: "#C2410C",
    label: "at_risk",
  },
  broken: {
    bg: "rgba(253, 236, 236, 0.95)",
    fg: "#DB4F51",
    label: "broken",
  },
  healed_pending_deploy: {
    bg: "rgba(44, 39, 36, 0.08)",
    fg: "#2C2724",
    label: "healed_pending_deploy",
  },
};

export function JourneyStatusList({ journeys }: { journeys: Journey[] }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {journeys.map((j) => {
        const state = STATE_STYLE[j.state];
        return (
          <div
            key={j.id}
            className="panel"
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: 16,
              alignItems: "flex-start",
            }}
          >
            <div>
              <strong style={{ color: "var(--color-ink)" }}>{j.name}</strong>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--color-faint)",
                  marginTop: 4,
                  lineHeight: 1.4,
                }}
              >
                {j.description}
              </div>
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                whiteSpace: "nowrap",
                padding: "3px 9px",
                borderRadius: "var(--radius-pill)",
                background: state.bg,
                color: state.fg,
              }}
            >
              {state.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
