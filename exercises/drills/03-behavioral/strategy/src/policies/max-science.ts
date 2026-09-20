import type { IPolicy } from "./policy.interface.ts";
import type { NightPlan, ObservationRequest, PlanEntry } from "#exercise";

export class MaxScience implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    let usedMinutes = 0;
    const entries: PlanEntry[] = [];
    const queue = [...submitted].filter((request) => request.altitudeDeg >= 20);
    queue.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.minutes - b.minutes;
    });
    for (let index = 0; index < queue.length; index += 1) {
      const request = queue[index];
      if (request === undefined) continue;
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
