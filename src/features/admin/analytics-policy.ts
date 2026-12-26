import type { AnalyticsPeriod } from "@/lib/models";
import { failureCode } from "@/lib/failure";

export function isCompletePeriod(period: AnalyticsPeriod): boolean {
  return period.days !== undefined || Boolean(period.from && period.to);
}

export const isAccessDenied = (error: unknown) => ["unknown", "session_required"].includes(failureCode(error));
