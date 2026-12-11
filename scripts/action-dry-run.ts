import fs from "node:fs";
import { analyzeDiff } from "../lib/engine/analyze";
import { formatComment } from "../lib/github/format-comment";
import { loadSeed } from "../lib/seed/load-seed";

function arg(name: string, fallback = ""): string {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx === -1) return fallback;
  return process.argv[idx + 1] ?? fallback;
}

const diffPath = arg("diff-path");
const prId = arg("pr-id", "local-pr");
const failOnBreak = arg("fail-on-break", "false") === "true";
const dashboardUrl = arg("dashboard-url", "");

if (!diffPath || !fs.existsSync(diffPath)) {
  console.error("Missing --diff-path");
  process.exit(2);
}

const diff = fs.readFileSync(diffPath, "utf8");
const { report, patch } = analyzeDiff(prId, diff, loadSeed());
const impactUrl = dashboardUrl
  ? `${dashboardUrl.replace(/\/$/, "")}/impact/${prId}`
  : "";
const comment = formatComment(report, patch, impactUrl);
console.log(comment);

if (failOnBreak && report.risk === "journey_break") {
  process.exit(1);
}
process.exit(0);
