import type { RecommendationCard } from "../types/plan";

interface RecommendBannerProps {
  items: RecommendationCard[];
}

export function RecommendBanner({ items }: RecommendBannerProps) {
  return (
    <section
      aria-labelledby="recommend-banner-title"
      className="grid gap-4 lg:grid-cols-3"
    >
      <div className="lg:col-span-3">
        <p
          id="recommend-banner-title"
          className="text-sm font-medium tracking-[0.18em] text-sky-300 uppercase"
        >
          推荐 Banner
        </p>
      </div>
      {items.map((recommendation) => (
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
  );
}
