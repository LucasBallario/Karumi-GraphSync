import type { Risk } from "@/lib/types";

const STYLES: Record<Risk, { bg: string; fg: string }> = {
  safe: { bg: "#F1EFEB", fg: "var(--color-faint)" },
  selector_fix: { bg: "#FFF1E8", fg: "var(--color-accent-warm)" },
  journey_break: { bg: "#FDECEC", fg: "var(--color-accent)" },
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
        padding: "2px 8px",
        borderRadius: "var(--radius-md)",
        background: s.bg,
        color: s.fg,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: 0.2,
      }}
    >
      {risk}
    </span>
  );
}
