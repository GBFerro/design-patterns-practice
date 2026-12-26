import type { NightPlan, ObservationRequest } from "#exercise";

export interface IPolicy {
  order(candidates: readonly ObservationRequest[]): Omit<NightPlan, "policy">;
}
