"use client";

import { Fragment, useMemo, useState } from "react";
import type { LatencyBand, Plan } from "../types/plan";

interface PlanTableProps {
  plans: Plan[];
}

type LatencyFilter = LatencyBand | "all" | "unknown";
type SortOption = "score-desc" | "price-asc" | "requests-desc" | "value-desc";

const priceFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  maximumFractionDigits: 0,
});

const requestFormatter = new Intl.NumberFormat("zh-CN");

function getValueRatio(plan: Plan): number | null {
  if (plan.monthlyPriceCny <= 0 || plan.monthlyRequests === null) {
    return null;
  }

  return plan.monthlyRequests / plan.monthlyPriceCny;
}

function formatRequests(requests: number | null): string {
  if (requests === null) {
    return "未标注";
  }

  return `${requestFormatter.format(requests)} 次/月`;
}

function formatQuality(plan: Plan): string {
  const parts = [];

  if (plan.quality.latency) {
    parts.push(`延迟 ${plan.quality.latency}`);
  }

  if (plan.quality.stability) {
    parts.push(`稳定 ${plan.quality.stability}`);
  }

  if (plan.quality.score !== null) {
    parts.push(`评分 ${plan.quality.score.toFixed(1)}`);
  }

  return parts.join(" · ") || "待补充";
}

function sortPlans(plans: Plan[], sortOption: SortOption): Plan[] {
  return [...plans].sort((left, right) => {
    switch (sortOption) {
      case "price-asc":
        return left.monthlyPriceCny - right.monthlyPriceCny;
      case "requests-desc":
        return (right.monthlyRequests ?? -1) - (left.monthlyRequests ?? -1);
      case "value-desc":
        return (getValueRatio(right) ?? -1) - (getValueRatio(left) ?? -1);
      case "score-desc":
      default:
        return (right.quality.score ?? -1) - (left.quality.score ?? -1);
    }
  });
}

export function PlanTable({ plans }: PlanTableProps) {
  const [vendorFilter, setVendorFilter] = useState("all");
  const [latencyFilter, setLatencyFilter] = useState<LatencyFilter>("all");
  const [maxBudget, setMaxBudget] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("score-desc");

  const vendors = useMemo(
    () => Array.from(new Set(plans.map((plan) => plan.vendor))).sort((left, right) => left.localeCompare(right, "zh-CN")),
    [plans],
  );

  const visiblePlans = useMemo(() => {
    const parsedBudget = Number.parseFloat(maxBudget);
    const budgetCap =
      maxBudget.trim() === "" || Number.isNaN(parsedBudget) ? null : parsedBudget;

    const filteredPlans = plans.filter((plan) => {
      if (vendorFilter !== "all" && plan.vendor !== vendorFilter) {
        return false;
      }

      if (budgetCap !== null && plan.monthlyPriceCny > budgetCap) {
        return false;
      }

      if (latencyFilter === "all") {
        return true;
      }

      if (latencyFilter === "unknown") {
        return plan.quality.latency === null;
      }

      return plan.quality.latency === latencyFilter;
    });

    return sortPlans(filteredPlans, sortOption);
  }, [latencyFilter, maxBudget, plans, sortOption, vendorFilter]);

  return (
    <section
      aria-labelledby="plan-table-title"
      className="rounded-lg border border-white/10 bg-slate-950/70"
    >
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-sm font-medium tracking-[0.18em] text-sky-300 uppercase">
          对比总览
        </p>
        <h2
          id="plan-table-title"
          className="mt-2 text-xl font-semibold text-slate-50"
        >
          当前可见套餐
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          首屏 SSR 直接输出全量套餐，筛选和排序在当前页即时生效，不额外发起请求。
        </p>
      </div>
      <div className="border-b border-white/10 px-4 py-4 sm:px-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-2 text-sm text-slate-300" htmlFor="vendor-filter">
            <span className="block text-xs font-medium tracking-[0.16em] text-slate-400 uppercase">
              厂商
            </span>
            <select
              id="vendor-filter"
              className="w-full rounded-md border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
              value={vendorFilter}
              onChange={(event) => setVendorFilter(event.target.value)}
            >
              <option value="all">全部厂商</option>
              {vendors.map((vendor) => (
                <option key={vendor} value={vendor}>
                  {vendor}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-slate-300" htmlFor="budget-filter">
            <span className="block text-xs font-medium tracking-[0.16em] text-slate-400 uppercase">
              预算上限
            </span>
            <input
              id="budget-filter"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="例如 100"
              className="w-full rounded-md border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400"
              value={maxBudget}
              onChange={(event) => setMaxBudget(event.target.value)}
            />
          </label>

          <label className="space-y-2 text-sm text-slate-300" htmlFor="latency-filter">
            <span className="block text-xs font-medium tracking-[0.16em] text-slate-400 uppercase">
              延迟档位
            </span>
            <select
              id="latency-filter"
              className="w-full rounded-md border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
              value={latencyFilter}
              onChange={(event) =>
                setLatencyFilter(event.target.value as LatencyFilter)
              }
            >
              <option value="all">不限</option>
              <option value="low">低延迟</option>
              <option value="medium">中延迟</option>
              <option value="high">高延迟</option>
              <option value="unknown">未标注</option>
            </select>
          </label>

          <label className="space-y-2 text-sm text-slate-300" htmlFor="sort-filter">
            <span className="block text-xs font-medium tracking-[0.16em] text-slate-400 uppercase">
              排序方式
            </span>
            <select
              id="sort-filter"
              className="w-full rounded-md border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as SortOption)}
            >
              <option value="score-desc">质量评分优先</option>
              <option value="price-asc">月费从低到高</option>
              <option value="requests-desc">请求量从高到低</option>
              <option value="value-desc">性价比优先</option>
            </select>
          </label>
        </div>
        <p aria-live="polite" className="mt-3 text-xs text-slate-400">
          已显示 {visiblePlans.length} / {plans.length} 个套餐。
        </p>
      </div>
      <div className="px-4 py-4 sm:px-5">
        <table className="table-fixed w-full border-separate border-spacing-y-3 text-left text-[12px] text-slate-200 sm:text-sm">
          <caption className="sr-only">国内 AI Coding Plan 对比表</caption>
          <thead>
            <tr className="text-slate-400">
              <th className="w-[22%] pr-3 font-medium">厂商</th>
              <th className="w-[18%] pr-3 font-medium">套餐</th>
              <th className="w-[18%] pr-3 font-medium">月费</th>
              <th className="w-[20%] pr-3 font-medium">请求量</th>
              <th className="w-[22%] font-medium">质量</th>
            </tr>
          </thead>
          <tbody>
            {visiblePlans.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="rounded-lg bg-white/5 px-4 py-8 text-center text-sm text-slate-400"
                >
                  没有符合条件的套餐，请放宽预算或切换筛选条件。
                </td>
              </tr>
            ) : (
              visiblePlans.map((plan) => (
                <Fragment key={plan.id}>
                  <tr className="align-top">
                    <td className="rounded-l-lg bg-white/5 px-3 py-3 font-medium text-slate-50">
                      <div className="break-words">{plan.vendor}</div>
                    </td>
                    <td className="bg-white/5 px-3 py-3">
                      <div className="break-words">{plan.plan}</div>
                      <div className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                        {plan.models[0]}
                      </div>
                    </td>
                    <td className="bg-white/5 px-3 py-3">
                      {priceFormatter.format(plan.monthlyPriceCny)}
                    </td>
                    <td className="bg-white/5 px-3 py-3">
                      <span className="break-words">
                        {formatRequests(plan.monthlyRequests)}
                      </span>
                    </td>
                    <td className="rounded-r-lg bg-white/5 px-3 py-3">
                      <span className="break-words">{formatQuality(plan)}</span>
                    </td>
                  </tr>
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
