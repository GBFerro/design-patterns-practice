import type { NightPlan, ObservationRequest } from "#exercise";
import { pack } from "../pack.ts";
import type { IPolicy } from "./policy.interface.ts";

export class FairShare implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    const buckets = new Map<string, ObservationRequest[]>();
    const queue = submitted.filter((request) => request.altitudeDeg >= 20);
    for (const request of queue) {
      const bucket = buckets.get(request.proposalId);
      if (bucket === undefined) buckets.set(request.proposalId, [request]);
      else bucket.push(request);
    }
    const groups = [...buckets.values()].map((bucket) =>
      [...bucket].sort((a, b) => b.priority - a.priority || a.minutes - b.minutes),
    );
    const deepest = Math.max(0, ...groups.map((group) => group.length));
    const ordered: ObservationRequest[] = [];
    for (let round = 0; round < deepest; round += 1) {
      for (const group of groups) {
        const request = group[round];
        if (request === undefined) continue;
        ordered.push(request);
      }
    }
    return pack(ordered, submitted, budgetMinutes);
  }
}
