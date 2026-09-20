import type { NightPlan, ObservationRequest } from "#exercise";
import { pack } from "../pack.ts";
import type { IPolicy } from "./policy.interface.ts";

export class MaxTargets implements IPolicy {
  map(submitted: ObservationRequest[], budgetMinutes: number): Omit<NightPlan, "policy"> {
    const queue = submitted
      .filter((request) => request.altitudeDeg >= 20)
      .sort((a, b) => a.minutes - b.minutes);

    return pack(queue, submitted, budgetMinutes);
  }
}
