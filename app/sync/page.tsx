import { Shell } from "@/components/ui/Shell";
import { SyncTimeline } from "@/components/sync/SyncTimeline";
import { JourneyStatusList } from "@/components/sync/JourneyStatusList";
import { getDb, listEvents, listPrMetas, saveGraphSnapshot, upsertPrMeta } from "@/lib/db/client";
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
  const journeys = adapter.listJourneys();
  const events = listEvents();

  return (
    <Shell title="Sync status">
      <p style={{ color: "var(--color-faint)", marginTop: -8, marginBottom: 28 }}>
        Engineering releases stay tied to live demos — Sales and CS see what is
        synced vs pending review.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 28,
        }}
      >
        <section>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Demo journeys</h2>
          <JourneyStatusList journeys={journeys} />
        </section>
        <section>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Release timeline</h2>
          <SyncTimeline events={events} />
        </section>
      </div>
    </Shell>
  );
}
