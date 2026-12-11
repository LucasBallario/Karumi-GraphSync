import type { Risk } from "@/lib/types";

const STYLES: Record<Risk, { bg: string; fg: string }> = {
  safe: { bg: "rgba(241, 239, 235, 0.95)", fg: "#57534E" },
  selector_fix: { bg: "rgba(255, 241, 232, 0.95)", fg: "#C2410C" },
  journey_break: { bg: "rgba(253, 236, 236, 0.95)", fg: "#DB4F51" },
};

export function RiskBadge({ risk }: { risk?: Risk }) {
  if (!risk) {
    return (
      <span style={{ color: "var(--color-neutral)", fontSize: 12 }}>pending</span>
    );
  }
  const s = STYLES[risk];
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 9px",
        borderRadius: "var(--radius-pill)",
        background: s.bg,
        color: s.fg,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.02em",
      }}
    >
      {risk}
    </span>
  );
}
