import type { HealPatch, ImpactReport } from "../types";

export function formatComment(
  report: ImpactReport,
  patch: HealPatch,
  impactUrl: string,
): string {
  const lines = [
    `## Demo Sync — ${report.risk}`,
    "",
    report.summary,
    "",
    `**Affected journeys:** ${report.affectedJourneyIds.length ? report.affectedJourneyIds.join(", ") : "none"}`,
    "",
    "### Findings",
  ];
  if (report.findings.length === 0) {
    lines.push("- No UI surface findings.");
  } else {
    for (const f of report.findings) {
      lines.push(
        `- \`${f.changeType}\` (${f.severity})${f.nodeId ? ` on \`${f.nodeId}\`` : ""}`,
      );
    }
  }
  lines.push("", "### Proposed heal", "```", patch.preview, "```", "");
  if (impactUrl) {
    lines.push(`[Open Impact view](${impactUrl})`);
  } else {
    lines.push("_Dashboard unavailable — diagnosis included inline above._");
  }
  return lines.join("\n");
}
