// oxlint-disable-next-line max-classes-per-file
import type { NightPlan, ObservationRequest, PlanEntry, PlanOptions } from "./types.ts";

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

class PolicyStrategy {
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

interface IPolicy {
  map(
    submitted: readonly ObservationRequest[],
    budgetMinutes: number,
  ): Omit<NightPlan, "policy">;
}

class FairShare implements IPolicy {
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
class MaxScience implements IPolicy {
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
class MaxTargets implements IPolicy {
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

const mapPolicies: Record<string, IPolicy> = {
  "max-targets": new MaxTargets(),
  "max-science": new MaxScience(),
  "fair-share": new FairShare(),
};
