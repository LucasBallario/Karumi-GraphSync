import Link from "next/link";
import type { PullRequestMeta } from "@/lib/types";
import { RiskBadge } from "@/components/ui/RiskBadge";

export function PrList({ prs }: { prs: PullRequestMeta[] }) {
  return (
    <div className="panel">
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr
            style={{
              textAlign: "left",
              background: "rgba(251, 249, 245, 0.9)",
            }}
          >
            <th
              style={{
                padding: "14px 18px",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--color-neutral)",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Pull request
            </th>
            <th
              style={{
                padding: "14px 18px",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--color-neutral)",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Risk
            </th>
            <th
              style={{
                padding: "14px 18px",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--color-neutral)",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Demos
            </th>
            <th
              style={{
                padding: "14px 18px",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--color-neutral)",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {prs.map((pr) => (
            <tr
              key={pr.id}
              style={{ borderTop: "1px solid var(--color-hairline)" }}
            >
              <td style={{ padding: "16px 18px" }}>
                <Link
                  href={`/impact/${pr.id}`}
                  style={{
                    fontWeight: 600,
                    color: "var(--color-ink)",
                  }}
                >
                  {pr.title}
                </Link>
                <div
                  style={{
                    color: "var(--color-neutral)",
                    fontSize: 12,
                    marginTop: 5,
                  }}
                >
                  {pr.source} · {pr.id}
                </div>
              </td>
              <td style={{ padding: "16px 18px" }}>
                <RiskBadge risk={pr.risk} />
              </td>
              <td style={{ padding: "16px 18px", color: "var(--color-faint)" }}>
                {pr.affectedJourneyCount ?? "—"}
              </td>
              <td
                style={{
                  padding: "16px 18px",
                  color: "var(--color-faint)",
                  fontSize: 13,
                }}
              >
                {pr.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
