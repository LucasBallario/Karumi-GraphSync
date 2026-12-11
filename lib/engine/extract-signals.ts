import type { UiSignal } from "../types";

const SKIP_STRING_RE =
  /^(className|import|from|export|const|let|var|return|function|default)$/;

function touchedPath(line: string): string | null {
  const m = line.match(/^diff --git a\/(.+?) b\/(.+)$/);
  if (!m) return null;
  return m[2];
}

export function extractSignals(unifiedDiff: string): UiSignal[] {
  if (!unifiedDiff.trim()) return [];

  const signals: UiSignal[] = [];
  let currentPath = "";

  for (const line of unifiedDiff.split("\n")) {
    const path = touchedPath(line);
    if (path) {
      currentPath = path;
      signals.push({
        kind: "path",
        value: path,
        path: currentPath,
        evidence: line,
      });
      continue;
    }

    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (!line.startsWith("+")) continue;

    const content = line.slice(1);

    for (const m of content.matchAll(/data-testid="([^"]+)"/g)) {
      signals.push({
        kind: "testid",
        value: m[1],
        path: currentPath,
        evidence: line,
      });
    }

    for (const m of content.matchAll(/href="(\/[^"]+)"/g)) {
      signals.push({
        kind: "route",
        value: m[1],
        path: currentPath,
        evidence: line,
      });
    }

    for (const m of content.matchAll(/data-route="(\/[^"]+)"/g)) {
      signals.push({
        kind: "route",
        value: m[1],
        path: currentPath,
        evidence: line,
      });
    }

    for (const m of content.matchAll(/>([^<>{}\n]{3,})</g)) {
      const value = m[1].trim();
      if (!value || SKIP_STRING_RE.test(value)) continue;
      signals.push({
        kind: "string",
        value,
        path: currentPath,
        evidence: line,
      });
    }

    for (const m of content.matchAll(/["']([A-Za-z][^"']{2,})["']/g)) {
      const value = m[1].trim();
      if (SKIP_STRING_RE.test(value)) continue;
      if (value.startsWith("/") || value.includes(".")) continue;
      if (/^(nav-|create-|start-)/.test(value)) continue;
      signals.push({
        kind: "string",
        value,
        path: currentPath,
        evidence: line,
      });
    }
  }

  return signals;
}
