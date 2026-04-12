import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import type {
  ConcurrencyBand,
  LatencyBand,
  Plan,
  PlanSnapshot,
  RecommendationCard,
  StabilityBand,
} from "../types/plan";

const readmeFilePath = path.join(process.cwd(), "README.md");
const zhNumber = new Intl.NumberFormat("zh-CN");
const cnyFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  maximumFractionDigits: 0,
});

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

function getReadmeSectionMarkers(sectionName: string) {
  return {
    start: `<!-- plans:${sectionName}:start -->`,
    end: `<!-- plans:${sectionName}:end -->`,
  };
}

function getReadmeSectionRange(readmeContents: string, sectionName: string) {
  const { start, end } = getReadmeSectionMarkers(sectionName);
  const startIndex = readmeContents.indexOf(start);

  if (startIndex === -1) {
    throw new Error(`README 缺少 ${sectionName} 起始标记。`);
  }

  const contentStartIndex = startIndex + start.length;
  const endIndex = readmeContents.indexOf(end, contentStartIndex);

  if (endIndex === -1) {
    throw new Error(`README 缺少 ${sectionName} 结束标记。`);
  }

  return {
    startIndex,
    contentStartIndex,
    endIndex,
  };
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n+/g, "<br />");
}

function formatPrice(price: number): string {
  return cnyFormatter.format(price);
}

function formatLatency(latency: LatencyBand | null): string {
  switch (latency) {
    case "low":
      return "低延迟";
    case "medium":
      return "中延迟";
    case "high":
      return "高延迟";
    default:
      return "未标注";
  }
}

function formatStability(stability: StabilityBand | null): string {
  switch (stability) {
    case "stable":
      return "稳定";
    case "unstable":
      return "波动";
    case "unknown":
      return "待确认";
    default:
      return "未标注";
  }
}

function formatConcurrency(concurrency: ConcurrencyBand | null): string {
  switch (concurrency) {
    case "unlimited":
      return "并发宽松";
    case "limited":
      return "并发有限";
    case "unknown":
      return "并发待确认";
    default:
      return "并发未标注";
  }
}

function formatScore(score: number | null): string {
  return score === null ? "待补充" : `${score.toFixed(1)} / 5`;
}

function formatFreeTier(plan: Plan): string {
  if (!plan.freeTier?.available) {
    return "无";
  }

  const requestLabel =
    plan.freeTier.requests === null
      ? "不限量"
      : `${zhNumber.format(plan.freeTier.requests)} 次/月`;

  return `${requestLabel} · ${plan.freeTier.models.join(" / ")}`;
}

function formatCommunityLinks(plan: Plan): string {
  if (plan.quality.communityLinks.length === 0) {
    return "暂无公开社区链接";
  }

  return plan.quality.communityLinks
    .map((link) => `[${link.title}](${link.url})（${link.source}）`)
    .join("，");
}

export function parsePlans(fileContents: string): Plan[] {
  return JSON.parse(fileContents) as Plan[];
}

export function extractReadmeSection(
  readmeContents: string,
  sectionName: string,
): string {
  const { contentStartIndex, endIndex } = getReadmeSectionRange(
    readmeContents,
    sectionName,
  );

  return readmeContents.slice(contentStartIndex, endIndex).trim();
}

export function replaceReadmeSection(
  readmeContents: string,
  sectionName: string,
  nextSectionContents: string,
): string {
  const { contentStartIndex, endIndex } = getReadmeSectionRange(
    readmeContents,
    sectionName,
  );

  return `${readmeContents.slice(0, contentStartIndex)}\n${nextSectionContents.trim()}\n${readmeContents.slice(endIndex)}`;
}

export function extractPlansJsonFromReadme(readmeContents: string): string {
  const rawSection = extractReadmeSection(readmeContents, "data");
  const fencedMatch = rawSection.match(/^```(?:json)?\s*\n([\s\S]*?)\n```\s*$/);

  return fencedMatch ? fencedMatch[1].trim() : rawSection.trim();
}

export function readPlansFromReadmeContents(readmeContents: string): Plan[] {
  return parsePlans(extractPlansJsonFromReadme(readmeContents));
}

export const readPlans = cache((): Plan[] => {
  const fileContents = fs.readFileSync(readmeFilePath, "utf8");
  return readPlansFromReadmeContents(fileContents);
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

export function renderReadmeSummary(snapshot: PlanSnapshot): string {
  return [
    `- 最近复核：\`${snapshot.lastUpdatedAt ?? "待更新"}\``,
    `- 当前覆盖：\`${snapshot.vendorCount}\` 家厂商，\`${snapshot.planCount}\` 个套餐，\`${snapshot.modelCount}\` 个独立模型`,
    "- 使用方式：先看下面的推荐结论，再按月费、请求量、延迟和免费档缩小候选范围。",
    "- 数据约定：本 README 里的结构化 JSON 是页面、测试和自动化流程共用的唯一数据源。",
  ].join("\n");
}

export function renderReadmeRecommendations(snapshot: PlanSnapshot): string {
  const recommendationLines = Object.values(snapshot.recommendations)
    .filter((recommendation): recommendation is RecommendationCard => recommendation !== null)
    .map(
      (recommendation) =>
        `- \`${recommendation.title}\`：**${recommendation.vendor} ${recommendation.plan}**，${recommendation.metric}。${recommendation.reason}`,
    );

  return recommendationLines.join("\n");
}

export function renderReadmeTable(plans: Plan[]): string {
  const lines = [
    "| 厂商 | 套餐 | 月费 | 月请求量 | 主模型 | 延迟 | 稳定性 | 评分 | 免费档 | 一句话判断 |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];

  for (const plan of plans) {
    lines.push(
      [
        escapeMarkdownCell(plan.vendor),
        escapeMarkdownCell(plan.plan),
        escapeMarkdownCell(formatPrice(plan.monthlyPriceCny)),
        escapeMarkdownCell(formatRequestCount(plan.monthlyRequests)),
        escapeMarkdownCell(plan.models.join(" / ")),
        escapeMarkdownCell(formatLatency(plan.quality.latency)),
        escapeMarkdownCell(formatStability(plan.quality.stability)),
        escapeMarkdownCell(formatScore(plan.quality.score)),
        escapeMarkdownCell(formatFreeTier(plan)),
        escapeMarkdownCell(plan.notes),
      ].join(" | ").replace(/^/, "| ").replace(/$/, " |"),
    );
  }

  return lines.join("\n");
}

export function renderReadmeDetails(plans: Plan[]): string {
  return plans
    .map((plan) =>
      [
        `### ${plan.vendor} ${plan.plan}`,
        `- 月费：${formatPrice(plan.monthlyPriceCny)}`,
        `- 月请求量：${formatRequestCount(plan.monthlyRequests)}`,
        `- 模型：${plan.models.join(" / ")}`,
        `- 质量：${formatLatency(plan.quality.latency)} / ${formatStability(plan.quality.stability)} / ${formatConcurrency(plan.quality.concurrency)} / ${formatScore(plan.quality.score)}`,
        `- 免费档：${plan.freeTier?.available ? `${formatFreeTier(plan)}；${plan.freeTier.note}` : "当前未提供免费档。"}`,
        `- 购买入口：${plan.purchaseUrl}`,
        `- 社区反馈：${formatCommunityLinks(plan)}`,
        `- 最近同步：${plan.updatedAt}；最近复核：${plan.quality.reviewedAt ?? "待补充"}`,
        `- 备注：${plan.notes}`,
      ].join("\n"),
    )
    .join("\n\n");
}

export function syncReadmeContents(readmeContents: string): string {
  const plans = readPlansFromReadmeContents(readmeContents);
  const snapshot = buildPlanSnapshot(plans);

  let nextReadmeContents = readmeContents;

  nextReadmeContents = replaceReadmeSection(
    nextReadmeContents,
    "summary",
    renderReadmeSummary(snapshot),
  );
  nextReadmeContents = replaceReadmeSection(
    nextReadmeContents,
    "recommendations",
    renderReadmeRecommendations(snapshot),
  );
  nextReadmeContents = replaceReadmeSection(
    nextReadmeContents,
    "table",
    renderReadmeTable(snapshot.plans),
  );
  nextReadmeContents = replaceReadmeSection(
    nextReadmeContents,
    "details",
    renderReadmeDetails(snapshot.plans),
  );

  return nextReadmeContents;
}
