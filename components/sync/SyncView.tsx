"use client";

import { useEffect, useState } from "react";
import { JourneyStatusList } from "@/components/sync/JourneyStatusList";
import { SyncTimeline } from "@/components/sync/SyncTimeline";
import { loadRuntime } from "@/lib/client/runtime-state";
import type { Journey, SyncEvent } from "@/lib/types";

export function SyncView({
  initialJourneys,
  initialEvents,
}: {
  initialJourneys: Journey[];
  initialEvents: SyncEvent[];
}) {
  const [journeys, setJourneys] = useState(initialJourneys);
  const [events, setEvents] = useState(initialEvents);

  useEffect(() => {
    const local = loadRuntime();
    if (!local) return;
    setJourneys(local.journeys);
    setEvents(local.events);
  }, []);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 28,
      }}
    >
      <section>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            margin: "0 0 14px",
            fontWeight: 400,
          }}
        >
          Demo journeys
        </h2>
        <JourneyStatusList journeys={journeys} />
      </section>
      <section>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            margin: "0 0 14px",
            fontWeight: 400,
          }}
        >
          Release timeline
        </h2>
        <SyncTimeline events={events} />
      </section>
    </div>
  );
}
