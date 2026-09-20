import type { NightPlan, ObservationRequest } from "#exercise";

export interface IPolicy {
  map(
    submitted: readonly ObservationRequest[],
    budgetMinutes: number,
  ): Omit<NightPlan, "policy">;
}
