import type { NightPlan, ObservationRequest } from "#exercise";
import { FairShare } from "./fair-share.ts";
import { MaxScience } from "./max-science.ts";
import { MaxTargets } from "./max-targets.ts";
import type { IPolicy } from "./policy.interface.ts";

export class PolicyStrategy {
  private _policy: IPolicy | undefined;
  private readonly _name: string;
  constructor(name: string) {
    this._name = name;
    this._policy = mapPolicies[name];
  }

  public setPolicy(policy: IPolicy) {
    this._policy = policy;
  }

  map(submitted: readonly ObservationRequest[], budgetMinutes: number): NightPlan {
    if (!this._policy) {
      throw new Error(
        `Unknown scheduling policy "${this._name}". ` +
          `Available: max-targets, max-science, fair-share.`,
      );
    }
    return { ...this._policy.map(submitted, budgetMinutes), policy: this._name };
  }
}

const mapPolicies: Record<string, IPolicy> = {
  "max-targets": new MaxTargets(),
  "max-science": new MaxScience(),
  "fair-share": new FairShare(),
};
