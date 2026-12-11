"use client";

import { useEffect } from "react";
import { rememberPr } from "@/lib/client/runtime-state";
import type { ImpactReport, PrStatus } from "@/lib/types";

export function RememberImpact({
  prId,
  report,
  status = "open",
}: {
  prId: string;
  report: ImpactReport;
  status?: PrStatus;
}) {
  useEffect(() => {
    rememberPr(prId, {
      risk: report.risk,
      status,
      affectedJourneyCount: report.affectedJourneyIds.length,
    });
  }, [prId, report, status]);

  return null;
}
