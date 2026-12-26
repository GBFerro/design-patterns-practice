import type { NightPlan, ObservationRequest, PlanEntry } from "#exercise";

export function pack(
  
  submitted: readonly ObservationRequest[],
  budgetMinutes: number,
): Omit<NightPlan, "policy"> {
  let usedMinutes = 0;
  const entries: PlanEntry[] = [];
  for (const request of ordered.filter((req) => req.altitudeDeg >= 20)) {
    if (usedMinutes + request.minutes > budgetMinutes) continue;
    entries.push({
      requestId: request.id,
      targetName: request.targetName,
      startsAtMinute: usedMinutes,
      minutes: request.minutes,
    });
    usedMinutes += request.minutes;
  }
  const scheduled = new Set(entries.map((entry) => entry.requestId));
  return {
    entries,
    usedMinutes,
    skipped: submitted
      .filter((request) => !scheduled.has(request.id))
      .map((request) => request.id),
  };
}
