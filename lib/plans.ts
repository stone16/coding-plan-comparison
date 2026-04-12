import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { Plan, PlanSnapshot, RecommendationCard } from "../types/plan";

const plansFilePath = path.join(process.cwd(), "data", "plans.json");
const zhNumber = new Intl.NumberFormat("zh-CN");

function getMonthlyRequestRatio(plan: Plan): number | null {
  if (plan.monthlyPriceCny <= 0 || plan.monthlyRequests === null) {
    return null;
  }

  return plan.monthlyRequests / plan.monthlyPriceCny;
}

function getScore(plan: Plan): number {
  return plan.quality.score ?? 0;
}

function formatRequestCount(requests: number | null): string {
  if (requests === null) {
    return "请求量未标注";
  }

  return `${zhNumber.format(requests)} 次/月`;
}

export function parsePlans(fileContents: string): Plan[] {
  return JSON.parse(fileContents) as Plan[];
}

export const readPlans = cache((): Plan[] => {
  const fileContents = fs.readFileSync(plansFilePath, "utf8");
  return parsePlans(fileContents);
});

export function pickValueRecommendation(plans: Plan[]): RecommendationCard | null {
  const winner = [...plans]
    .filter((plan) => getMonthlyRequestRatio(plan) !== null)
    .sort((left, right) => {
      const ratioDifference =
        (getMonthlyRequestRatio(right) ?? 0) - (getMonthlyRequestRatio(left) ?? 0);
      if (ratioDifference !== 0) {
        return ratioDifference;
      }

      const scoreDifference = getScore(right) - getScore(left);
      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return left.monthlyPriceCny - right.monthlyPriceCny;
    })[0];

  if (!winner) {
    return null;
  }

  const ratio = getMonthlyRequestRatio(winner);

  return {
    kind: "value",
    title: "性价比推荐",
    planId: winner.id,
    vendor: winner.vendor,
    plan: winner.plan,
    reason: `${formatRequestCount(winner.monthlyRequests)}，适合以吞吐为优先级的团队。`,
    metric: `约 ${ratio?.toFixed(1)} 次/元`,
  };
}

export function pickLatencyRecommendation(plans: Plan[]): RecommendationCard | null {
  const winner = [...plans]
    .filter((plan) => plan.quality.latency === "low" && plan.quality.score !== null)
    .sort((left, right) => {
      const scoreDifference = getScore(right) - getScore(left);
      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return left.monthlyPriceCny - right.monthlyPriceCny;
    })[0];

  if (!winner) {
    return null;
  }

  return {
    kind: "latency",
    title: "低延迟首选",
    planId: winner.id,
    vendor: winner.vendor,
    plan: winner.plan,
    reason: "低延迟标签明确，适合交互式补全与频繁试错。",
    metric: `评分 ${getScore(winner).toFixed(1)} / 5`,
  };
}

export function pickStabilityRecommendation(plans: Plan[]): RecommendationCard | null {
  const winner = [...plans]
    .filter((plan) => plan.quality.stability === "stable" && plan.quality.score !== null)
    .sort((left, right) => {
      const scoreDifference = getScore(right) - getScore(left);
      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      const requestDifference =
        (right.monthlyRequests ?? 0) - (left.monthlyRequests ?? 0);
      if (requestDifference !== 0) {
        return requestDifference;
      }

      return left.monthlyPriceCny - right.monthlyPriceCny;
    })[0];

  if (!winner) {
    return null;
  }

  return {
    kind: "stability",
    title: "稳定性推荐",
    planId: winner.id,
    vendor: winner.vendor,
    plan: winner.plan,
    reason: "稳定标签明确，且综合评分在稳定档位中最高。",
    metric: `评分 ${getScore(winner).toFixed(1)} / 5`,
  };
}

export function buildPlanSnapshot(plans: Plan[]): PlanSnapshot {
  const allDates = plans
    .flatMap((plan) => [plan.updatedAt, plan.quality.reviewedAt])
    .filter((value): value is string => Boolean(value))
    .sort();

  return {
    plans,
    planCount: plans.length,
    vendorCount: new Set(plans.map((plan) => plan.vendor)).size,
    modelCount: new Set(plans.flatMap((plan) => plan.models)).size,
    lastUpdatedAt: allDates.at(-1) ?? null,
    recommendations: {
      value: pickValueRecommendation(plans),
      latency: pickLatencyRecommendation(plans),
      stability: pickStabilityRecommendation(plans),
    },
  };
}

export function getPlanSnapshot(): PlanSnapshot {
  return buildPlanSnapshot(readPlans());
}
