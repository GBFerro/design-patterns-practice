import type { NightPlan, ObservationRequest, PlanEntry } from "#exercise";
import type { IPolicy } from "./policy.interface.ts";

export class FairShare implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    let usedMinutes = 0;
    const entries: PlanEntry[] = [];
    const buckets = new Map<string, ObservationRequest[]>();
    for (const request of submitted) {
      if (request.altitudeDeg < 20) continue;
      const bucket = buckets.get(request.proposalId);
      if (bucket === undefined) buckets.set(request.proposalId, [request]);
      else bucket.push(request);
    }
    const groups = [...buckets.values()].map((bucket) =>
      [...bucket].sort((a, b) => b.priority - a.priority || a.minutes - b.minutes),
    );
    const deepest = Math.max(0, ...groups.map((group) => group.length));
    for (let round = 0; round < deepest; round += 1) {
      for (const group of groups) {
        const request = group[round];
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
