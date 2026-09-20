import type { NightPlan, ObservationRequest } from "#exercise";
import { pack } from "../pack.ts";
import type { IPolicy } from "./policy.interface.ts";

export class MaxScience implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    const queue = submitted
      .filter((request) => request.altitudeDeg >= 20)
      .sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return a.minutes - b.minutes;
      });
    return pack(queue, submitted, budgetMinutes);
  }
}
