import { Shell } from "@/components/ui/Shell";
import { PrList } from "@/components/inbox/PrList";
import { listFixturePrs } from "@/lib/seed/load-seed";
import { listPrMetas, getDb, saveGraphSnapshot, upsertPrMeta } from "@/lib/db/client";
import { loadSeed } from "@/lib/seed/load-seed";
import type { PullRequestMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

function ensureSeeded(): PullRequestMeta[] {
  getDb();
  const stored = listPrMetas();
  if (stored.length === 0) {
    saveGraphSnapshot(loadSeed());
    for (const pr of listFixturePrs()) upsertPrMeta(pr);
  }
  const fixtures = listFixturePrs();
  const byId = new Map(fixtures.map((p) => [p.id, p]));
  for (const p of listPrMetas()) {
    byId.set(p.id, { ...byId.get(p.id), ...p });
  }
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export default function Home() {
  const prs = ensureSeeded();
  return (
    <Shell title="Inbox">
      <p style={{ color: "var(--color-faint)", marginTop: -8, marginBottom: 24 }}>
        Open a PR to see Knowledge Graph impact before merge.
      </p>
      <PrList prs={prs} />
    </Shell>
  );
}
