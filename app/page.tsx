import { getPlanSnapshot } from "../lib/plans";

const placeholderSections = [
  {
    title: "对比表格",
    description: "表头结构和交互区域已预留，后续阶段会补齐筛选与展开详情。",
  },
  {
    title: "验证基线",
    description: "当前阶段确保 lint、test、build、浏览器加载链路全部打通。",
  },
];

export default function HomePage() {
  const snapshot = getPlanSnapshot();
  const stats = [
    { label: "已接入套餐", value: `${snapshot.planCount}` },
    { label: "覆盖厂商", value: `${snapshot.vendorCount}` },
    { label: "渲染模式", value: "SSR" },
  ];
  const recommendationCards = Object.values(snapshot.recommendations).filter(
    (recommendation): recommendation is NonNullable<typeof recommendation> =>
      recommendation !== null,
  );

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-8 sm:px-10 lg:px-12">
        <header className="flex flex-col gap-8 rounded-lg border border-white/10 bg-white/5 px-6 py-6 shadow-[0_24px_80px_rgba(2,6,23,0.45)] backdrop-blur sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-medium tracking-[0.18em] text-sky-300 uppercase">
                Coding Plan Comparison
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
                国内 AI Coding Plan 对比体验正在加载基础能力
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                当前页面已经接入本地 JSON 数据与服务端推荐逻辑，首屏会展示已录入的套餐数量与
                三张推荐卡片，后续阶段将继续补齐完整的对比表格与交互能力。
              </p>
            </div>
            <div className="rounded-lg border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-sm text-sky-100">
              数据种子已加载
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-3">
            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-white/10 bg-slate-950/70 px-4 py-4"
              >
                <dt className="text-sm text-slate-400">{item.label}</dt>
                <dd className="mt-2 text-xl font-semibold text-white">{item.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <section className="grid gap-4 lg:grid-cols-3">
          {recommendationCards.map((recommendation) => (
            <article
              key={recommendation.planId}
              className="rounded-lg border border-sky-400/20 bg-slate-950/70 p-5"
            >
              <div className="mb-4 inline-flex rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-medium tracking-[0.16em] text-sky-200 uppercase">
                {recommendation.title}
              </div>
              <h2 className="text-lg font-semibold text-slate-50">
                {recommendation.vendor} {recommendation.plan}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {recommendation.reason}
              </p>
              <p className="mt-4 text-sm font-medium text-sky-200">
                {recommendation.metric}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {placeholderSections.map((section) => (
            <article
              key={section.title}
              className="rounded-lg border border-white/10 bg-slate-950/70 p-5"
            >
              <div className="mb-4 inline-flex rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-medium tracking-[0.16em] text-sky-200 uppercase">
                Placeholder
              </div>
              <h2 className="text-lg font-semibold text-slate-50">{section.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {section.description}
              </p>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-lg border border-white/10 bg-slate-950/70">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-50">占位表格</h2>
            <p className="mt-2 text-sm text-slate-400">
              后续阶段会在这里渲染真实套餐数据、推荐结果与筛选控件。
            </p>
          </div>
          <div className="overflow-x-auto px-5 py-4">
            <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm text-slate-300">
              <thead>
                <tr className="text-slate-400">
                  <th className="pr-4 font-medium">厂商</th>
                  <th className="pr-4 font-medium">套餐</th>
                  <th className="pr-4 font-medium">价格</th>
                  <th className="pr-4 font-medium">延迟</th>
                  <th className="font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 3 }).map((_, index) => (
                  <tr key={index} className="rounded-lg bg-white/5">
                    <td className="rounded-l-lg px-4 py-3">待接入</td>
                    <td className="px-4 py-3">占位方案 {index + 1}</td>
                    <td className="px-4 py-3">--</td>
                    <td className="px-4 py-3">--</td>
                    <td className="rounded-r-lg px-4 py-3 text-sky-200">工程基线</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
