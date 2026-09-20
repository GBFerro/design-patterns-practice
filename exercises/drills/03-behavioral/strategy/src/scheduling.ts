// oxlint-disable-next-line max-classes-per-file
import { PolicyStrategy } from "./policies/policy.strategy.ts";
import type { NightPlan, ObservationRequest, PlanOptions } from "./types.ts";

const KNOWN_POLICIES = ["max-targets", "max-science", "fair-share"];

export function policyNames(): readonly string[] {
  return KNOWN_POLICIES;
}

export function planNight(
  submitted: readonly ObservationRequest[],
  options: PlanOptions,
): NightPlan {
  return new PolicyStrategy(options.policy).map(submitted, options.budgetMinutes);
}
