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
    `**Demos hit:** ${report.affectedJourneyIds.length ? report.affectedJourneyIds.join(", ") : "none"}`,
    "",
    "### Findings",
  ];
  if (report.findings.length === 0) {
    lines.push("- Nothing in the UI surface.");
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
    lines.push("_Dashboard is down; full diagnosis is inline above._");
  }
  return lines.join("\n");
}
