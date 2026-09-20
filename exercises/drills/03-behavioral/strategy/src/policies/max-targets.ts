import type { NightPlan, ObservationRequest, PlanEntry } from "#exercise";
import type { IPolicy } from "./policy.interface.ts";

export class MaxTargets implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    let usedMinutes = 0;
    const entries: PlanEntry[] = [];
    const queue = submitted
      .filter((request) => request.altitudeDeg >= 20)
      .slice()
      .sort((a, b) => a.minutes - b.minutes);
    for (const request of queue) {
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
}
