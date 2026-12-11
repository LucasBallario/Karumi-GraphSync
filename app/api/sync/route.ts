import { NextResponse } from "next/server";
import { listEvents } from "@/lib/db/client";
import { getAdapter } from "@/lib/server/get-adapter";

export const runtime = "nodejs";

export async function GET() {
  const adapter = getAdapter();
  return NextResponse.json({
    journeys: adapter.listJourneys(),
    events: listEvents(),
    product: adapter.getGraph().product,
  });
}
