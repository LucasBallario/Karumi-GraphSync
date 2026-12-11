import Link from "next/link";
import type { PullRequestMeta } from "@/lib/types";
import { RiskBadge } from "@/components/ui/RiskBadge";

export function PrList({ prs }: { prs: PullRequestMeta[] }) {
  return (
    <div
      style={{
        background: "var(--color-canvas)",
        border: "1px solid var(--color-hairline)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: "left", background: "var(--color-surface)" }}>
            <th style={{ padding: "12px 16px" }}>Pull request</th>
            <th style={{ padding: "12px 16px" }}>Risk</th>
            <th style={{ padding: "12px 16px" }}>Demos</th>
            <th style={{ padding: "12px 16px" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {prs.map((pr) => (
            <tr key={pr.id} style={{ borderTop: "1px solid var(--color-hairline)" }}>
              <td style={{ padding: "14px 16px" }}>
                <Link href={`/impact/${pr.id}`} style={{ fontWeight: 600 }}>
                  {pr.title}
                </Link>
                <div style={{ color: "var(--color-neutral)", fontSize: 12, marginTop: 4 }}>
                  {pr.source} · {pr.id}
                </div>
              </td>
              <td style={{ padding: "14px 16px" }}>
                <RiskBadge risk={pr.risk} />
              </td>
              <td style={{ padding: "14px 16px" }}>
                {pr.affectedJourneyCount ?? "—"}
              </td>
              <td style={{ padding: "14px 16px" }}>{pr.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
