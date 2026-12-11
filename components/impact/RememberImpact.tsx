"use client";

import { useEffect } from "react";
import { getPrOverride, rememberPr } from "@/lib/client/runtime-state";
import type { ImpactReport } from "@/lib/types";

export function RememberImpact({
  prId,
  report,
}: {
  prId: string;
  report: ImpactReport;
}) {
  useEffect(() => {
    const existing = getPrOverride(prId);
    rememberPr(prId, {
      risk: report.risk,
      status: existing?.status ?? "open",
      affectedJourneyCount: report.affectedJourneyIds.length,
    });
  }, [prId, report]);

  return null;
}
