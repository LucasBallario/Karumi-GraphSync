import { Shell } from "@/components/ui/Shell";
import { SyncView } from "@/components/sync/SyncView";
import {
  getDb,
  listEvents,
  listPrMetas,
  saveGraphSnapshot,
  upsertPrMeta,
} from "@/lib/db/client";
import { listFixturePrs, loadSeed } from "@/lib/seed/load-seed";
import { getAdapter } from "@/lib/server/get-adapter";

export const dynamic = "force-dynamic";

export default function SyncPage() {
  getDb();
  if (listPrMetas().length === 0) {
    saveGraphSnapshot(loadSeed());
    for (const pr of listFixturePrs()) upsertPrMeta(pr);
  }
  const adapter = getAdapter();

  return (
    <Shell
      title="Sync status"
      lede="Demos that still match the build, plus anything waiting on a heal."
    >
      <SyncView
        initialJourneys={adapter.listJourneys()}
        initialEvents={listEvents()}
      />
    </Shell>
  );
}
