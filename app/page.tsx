import type { Metadata } from "next";
import { PlanTable } from "../components/PlanTable";
import { RecommendBanner } from "../components/RecommendBanner";
import { getPlanSnapshot } from "../lib/plans";

export function generateMetadata(): Metadata {
  return {
    title: "2026 国内 AI Coding Plan 全量对比 | 智谱AI、MiniMax、方舟、百炼、Kimi",
    description:
      "2026 国内 AI Coding Plan 全量对比，覆盖价格、请求量、延迟、稳定性、免费档与社区反馈，首屏 SSR 直接输出套餐信息与推荐结论。",
  };
}

export default function HomePage() {
  const snapshot = getPlanSnapshot();
  const recommendationCards = Object.values(snapshot.recommendations).filter(
    (recommendation): recommendation is NonNullable<typeof recommendation> =>
      recommendation !== null,
  );

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-8 sm:px-10 lg:px-12">
        <nav className="flex flex-col gap-3 border-b border-white/10 pb-5 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-medium text-slate-50">Coding Plan Comparison</div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-slate-400">
            <span>SSR 首屏输出</span>
            <span>README 单文件维护</span>
            <span>公开套餐页 + 社区反馈</span>
          </div>
        </nav>

        <header className="grid gap-8 border-b border-white/10 pb-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-end">
          <div className="max-w-3xl space-y-4">
            <div className="space-y-3">
              <p className="text-sm font-medium tracking-[0.18em] text-sky-300 uppercase">
                2026 国内 AI Coding Plan
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
                国内 AI Coding Plan 全量对比
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                GitHub README、页面首屏和自动化流程共用同一份结构化套餐数据。价格、请求量、延迟、
                稳定性、免费档与社区反馈全部直接落在结果页里，不需要等待客户端再取数。
              </p>
            </div>
            <div className="text-sm text-slate-400">
              最近复核 {snapshot.lastUpdatedAt ?? "待更新"} · 当前收录 {snapshot.planCount} 个套餐
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="border-l-2 border-sky-400 pl-4">
              <dt className="text-sm text-slate-400">覆盖厂商</dt>
              <dd className="mt-1 text-3xl font-semibold text-white">
                {snapshot.vendorCount}
              </dd>
            </div>
            <div className="border-l-2 border-sky-400 pl-4">
              <dt className="text-sm text-slate-400">独立模型</dt>
              <dd className="mt-1 text-3xl font-semibold text-white">
                {snapshot.modelCount}
              </dd>
            </div>
            <div className="border-l-2 border-sky-400 pl-4">
              <dt className="text-sm text-slate-400">渲染模式</dt>
              <dd className="mt-1 text-3xl font-semibold text-white">SSR</dd>
            </div>
          </dl>
        </header>

        <RecommendBanner items={recommendationCards} />
        <PlanTable plans={snapshot.plans} />

        <footer className="flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            数据来源：README 内嵌套餐清单、公开套餐页与开发者社区反馈，当前展示
            {snapshot.vendorCount} 家厂商的 {snapshot.planCount} 个套餐。
          </p>
          <p>最近更新：{snapshot.lastUpdatedAt ?? "待更新"}</p>
        </footer>
      </div>
    </main>
  );
}
