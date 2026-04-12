import type { Plan } from "../types/plan";

interface PlanTableProps {
  plans: Plan[];
}

const priceFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  maximumFractionDigits: 0,
});

const requestFormatter = new Intl.NumberFormat("zh-CN");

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

export function PlanTable({ plans }: PlanTableProps) {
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
          首屏直接输出套餐主信息，后续阶段会在此基础上补齐筛选、排序与展开详情。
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
            {plans.map((plan) => (
              <tr key={plan.id} className="align-top">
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
                  <span className="break-words">{formatRequests(plan.monthlyRequests)}</span>
                </td>
                <td className="rounded-r-lg bg-white/5 px-3 py-3">
                  <span className="break-words">{formatQuality(plan)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
