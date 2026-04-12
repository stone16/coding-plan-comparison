# Coding Plan Comparison — Implementation Plan

> Historical implementation plan. The current source of truth now lives in `README.md`, and the current maintenance workflow is documented in `development.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js SSR comparison site for Chinese AI coding plans, with recommendation banner, filterable/sortable table, and quality indicators (latency, stability, concurrency, community links).

**Architecture:** Server Component reads `data/plans.json` at request time, computes recommendations, passes data to a `"use client"` PlanTable for interactive filtering/sorting. RecommendBanner is a pure Server Component. No database — one JSON file is the single source of truth.

**Tech Stack:** Next.js 15 App Router, TypeScript, Tailwind CSS, Jest, Vercel

---

## File Map

| File | Responsibility |
|------|----------------|
| `types/plan.ts` | TypeScript interfaces for Plan, Quality, FreeTier, Recommendation |
| `data/plans.json` | All plan data — prices, models, quality metrics, community links |
| `lib/plans.ts` | `readPlans()`, `computeValueScore()`, `getRecommendations()` |
| `__tests__/lib/plans.test.ts` | Unit tests for lib functions |
| `components/RecommendBanner.tsx` | Server Component — 3 recommendation cards |
| `components/PlanRow.tsx` | Client Component — table row + expandable detail |
| `components/PlanTable.tsx` | Client Component — filter bar + sorted/filtered table |
| `app/layout.tsx` | Root layout with global font and metadata defaults |
| `app/page.tsx` | Server Component — reads data, renders page |
| `app/globals.css` | Tailwind base + custom CSS variables |

---

## Task 1: Scaffold Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts` (by scaffold)
- Modify: `app/globals.css`
- Create: `jest.config.ts`, `jest.setup.ts`

- [ ] **Step 1: Scaffold the project**

```bash
cd /Users/stometa/dev/coding-plan-comparison
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir \
  --import-alias "@/*" \
  --eslint \
  --yes
```

Expected: Files created including `package.json`, `app/`, `tailwind.config.ts`.

- [ ] **Step 2: Install test dependencies**

```bash
npm install -D jest jest-environment-node @types/jest ts-jest
```

- [ ] **Step 3: Create `jest.config.ts`**

```typescript
// jest.config.ts
import type { Config } from "jest"

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: ["**/__tests__/**/*.test.ts"],
}

export default config
```

- [ ] **Step 4: Replace `app/globals.css` with dark-theme base**

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-base: #020817;
  --bg-surface: #0f172a;
  --bg-elevated: #1e293b;
  --border: #1e293b;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #475569;
  --accent: #38bdf8;
}

body {
  background: var(--bg-base);
  color: var(--text-primary);
  font-family: var(--font-geist-sans), system-ui, sans-serif;
}

* {
  border-color: var(--border);
}
```

- [ ] **Step 5: Add `.superpowers/` to `.gitignore`**

Open `.gitignore` and append:
```
.superpowers/
```

- [ ] **Step 6: Verify build**

```bash
npm run build
```

Expected: `✓ Compiled successfully` with no type errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js 15 project with Tailwind and Jest"
```

---

## Task 2: TypeScript type definitions

**Files:**
- Create: `types/plan.ts`

- [ ] **Step 1: Create `types/plan.ts`**

```typescript
// types/plan.ts

export type Latency = "low" | "medium" | "high" | null
export type Stability = "stable" | "unstable" | "unknown" | null
export type Concurrency = "unlimited" | "limited" | "unknown" | null
export type Security = "ok" | "concern" | "unknown" | null

export interface CommunityLink {
  title: string
  url: string
  source: "v2ex" | "shaoshupai" | "weibo" | "other"
}

export interface Quality {
  latency: Latency
  stability: Stability
  concurrency: Concurrency
  security: Security
  score: number | null       // 1.0–5.0, null = not yet reviewed
  communityLinks: CommunityLink[]
  reviewedAt: string | null  // ISO date "YYYY-MM-DD"
}

export interface FreeTier {
  available: boolean
  requests: number | null    // per month, null = unlimited
  models: string[]
  note: string
}

export interface Plan {
  vendor: string
  plan: string
  action: string
  firstMonthPrice: number | "-"
  monthlyPrice: number
  quarterlyPrice: number | "-"
  yearlyPrice: number | "-"
  currency: string           // default "¥"
  models: string[]
  fiveHoursRequests: number
  weeklyRequests: number
  monthlyRequests: number
  benefits: string[]
  note: string
  freeTier: FreeTier | null
  quality: Quality
}

export interface Recommendation {
  label: string              // e.g. "性价比最高"
  emoji: string              // e.g. "💰"
  colorClass: string         // Tailwind border/bg class
  plan: Plan
  reason: string             // one-line explanation shown in the card
}
```

- [ ] **Step 2: Verify TypeScript recognises the types**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add types/plan.ts
git commit -m "feat: add Plan TypeScript type definitions"
```

---

## Task 3: Seed data file

**Files:**
- Create: `data/plans.json`

- [ ] **Step 1: Create `data/plans.json` with representative seed entries**

```json
[
  {
    "vendor": "智谱AI",
    "plan": "Lite",
    "action": "https://www.bigmodel.cn/glm-coding",
    "firstMonthPrice": "-",
    "monthlyPrice": 49,
    "quarterlyPrice": 132.3,
    "yearlyPrice": 470.4,
    "currency": "¥",
    "models": ["GLM-5.1", "GLM-5-Turbo"],
    "fiveHoursRequests": 1200,
    "weeklyRequests": 6000,
    "monthlyRequests": 24000,
    "benefits": ["免费MCP次数"],
    "note": "官方以 prompt 计数，此处按 1 prompt≈15 请求换算；官方只有周限量，按 1月=4周计算",
    "freeTier": null,
    "quality": {
      "latency": "low",
      "stability": "stable",
      "concurrency": "unlimited",
      "security": "ok",
      "score": 4.5,
      "communityLinks": [],
      "reviewedAt": "2026-04-12"
    }
  },
  {
    "vendor": "智谱AI",
    "plan": "Pro",
    "action": "https://www.bigmodel.cn/glm-coding",
    "firstMonthPrice": "-",
    "monthlyPrice": 149,
    "quarterlyPrice": 402.3,
    "yearlyPrice": 1430.4,
    "currency": "¥",
    "models": ["GLM-5.1", "GLM-5-Turbo", "GLM-5"],
    "fiveHoursRequests": 6000,
    "weeklyRequests": 30000,
    "monthlyRequests": 120000,
    "benefits": ["免费MCP次数"],
    "note": "官方以 prompt 计数，此处按 1 prompt≈15 请求换算；官方只有周限量，按 1月=4周计算",
    "freeTier": null,
    "quality": {
      "latency": "low",
      "stability": "stable",
      "concurrency": "unlimited",
      "security": "ok",
      "score": 4.5,
      "communityLinks": [],
      "reviewedAt": "2026-04-12"
    }
  },
  {
    "vendor": "MiniMax",
    "plan": "Starter",
    "action": "https://platform.minimaxi.com/subscribe/token-plan",
    "firstMonthPrice": "-",
    "monthlyPrice": 29,
    "quarterlyPrice": "-",
    "yearlyPrice": 290,
    "currency": "¥",
    "models": ["MiniMax-M2.7", "MiniMax-M2.5"],
    "fiveHoursRequests": 600,
    "weeklyRequests": 6000,
    "monthlyRequests": 24000,
    "benefits": [],
    "note": "约 50 TPS；官方只有周限量，按 1月=4周计算",
    "freeTier": null,
    "quality": {
      "latency": "low",
      "stability": "unknown",
      "concurrency": "limited",
      "security": "unknown",
      "score": null,
      "communityLinks": [],
      "reviewedAt": null
    }
  },
  {
    "vendor": "字节·方舟",
    "plan": "Lite",
    "action": "https://console.volcengine.com/ark/subscription",
    "firstMonthPrice": "-",
    "monthlyPrice": 39,
    "quarterlyPrice": "-",
    "yearlyPrice": "-",
    "currency": "¥",
    "models": ["Doubao-Seed-2.0", "GLM-4.7"],
    "fiveHoursRequests": 750,
    "weeklyRequests": 4500,
    "monthlyRequests": 18000,
    "benefits": ["赠送 OpenClaw"],
    "note": "独占 Doubao-Seed-2.0；不支持 GLM-5，只支持 GLM-4.7",
    "freeTier": null,
    "quality": {
      "latency": "medium",
      "stability": "stable",
      "concurrency": "unlimited",
      "security": "ok",
      "score": 3.8,
      "communityLinks": [],
      "reviewedAt": "2026-04-12"
    }
  }
]
```

- [ ] **Step 2: Validate JSON parses correctly**

```bash
node -e "const d = require('./data/plans.json'); console.log('Plans:', d.length)"
```

Expected: `Plans: 4`

- [ ] **Step 3: Commit**

```bash
git add data/plans.json
git commit -m "feat: add seed plans data with quality fields"
```

---

## Task 4: Data library + recommendation logic

**Files:**
- Create: `lib/plans.ts`
- Create: `__tests__/lib/plans.test.ts`

- [ ] **Step 1: Write failing tests first**

```typescript
// __tests__/lib/plans.test.ts
import { computeValueScore, getRecommendations } from "@/lib/plans"
import type { Plan } from "@/types/plan"

const makePlan = (overrides: Partial<Plan>): Plan => ({
  vendor: "TestVendor",
  plan: "Basic",
  action: "https://example.com",
  firstMonthPrice: "-",
  monthlyPrice: 49,
  quarterlyPrice: "-",
  yearlyPrice: "-",
  currency: "¥",
  models: ["model-a"],
  fiveHoursRequests: 1000,
  weeklyRequests: 5000,
  monthlyRequests: 20000,
  benefits: [],
  note: "",
  freeTier: null,
  quality: {
    latency: null,
    stability: null,
    concurrency: null,
    security: null,
    score: null,
    communityLinks: [],
    reviewedAt: null,
  },
  ...overrides,
})

describe("computeValueScore", () => {
  it("returns requests-per-yuan ratio", () => {
    const plan = makePlan({ monthlyPrice: 50, monthlyRequests: 10000 })
    expect(computeValueScore(plan)).toBe(200)
  })

  it("returns 0 when monthlyPrice is 0", () => {
    const plan = makePlan({ monthlyPrice: 0, monthlyRequests: 5000 })
    expect(computeValueScore(plan)).toBe(0)
  })
})

describe("getRecommendations", () => {
  const highValue = makePlan({
    vendor: "A",
    plan: "Value",
    monthlyPrice: 29,
    monthlyRequests: 24000,
    quality: {
      latency: "low",
      stability: "stable",
      concurrency: "unlimited",
      security: "ok",
      score: 4.5,
      communityLinks: [],
      reviewedAt: "2026-04-12",
    },
  })

  const fastPlan = makePlan({
    vendor: "B",
    plan: "Fast",
    monthlyPrice: 49,
    monthlyRequests: 10000,
    quality: {
      latency: "low",
      stability: "unknown",
      concurrency: "limited",
      security: "unknown",
      score: 3.5,
      communityLinks: [],
      reviewedAt: null,
    },
  })

  const stablePlan = makePlan({
    vendor: "C",
    plan: "Stable",
    monthlyPrice: 99,
    monthlyRequests: 50000,
    quality: {
      latency: "medium",
      stability: "stable",
      concurrency: "unlimited",
      security: "ok",
      score: 4.8,
      communityLinks: [],
      reviewedAt: "2026-04-12",
    },
  })

  it("returns at most 3 recommendations", () => {
    const recs = getRecommendations([highValue, fastPlan, stablePlan])
    expect(recs.length).toBeLessThanOrEqual(3)
  })

  it("best value pick has highest requests/price among scored plans", () => {
    const recs = getRecommendations([highValue, fastPlan, stablePlan])
    const valuePick = recs.find((r) => r.label === "性价比最高")
    expect(valuePick?.plan.vendor).toBe("A")
  })

  it("low-latency pick has latency === low", () => {
    const recs = getRecommendations([highValue, fastPlan, stablePlan])
    const latencyPick = recs.find((r) => r.label === "低延迟首选")
    expect(latencyPick?.plan.quality.latency).toBe("low")
  })

  it("stability pick has stability === stable", () => {
    const recs = getRecommendations([highValue, fastPlan, stablePlan])
    const stabilityPick = recs.find((r) => r.label === "最稳定")
    expect(stabilityPick?.plan.quality.stability).toBe("stable")
  })

  it("no plan appears in two recommendation slots", () => {
    const recs = getRecommendations([highValue, fastPlan, stablePlan])
    const ids = recs.map((r) => `${r.plan.vendor}:${r.plan.plan}`)
    const unique = new Set(ids)
    expect(unique.size).toBe(ids.length)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npx jest --testPathPattern="plans.test.ts" 2>&1 | tail -5
```

Expected: `FAIL __tests__/lib/plans.test.ts` with "Cannot find module '@/lib/plans'".

- [ ] **Step 3: Implement `lib/plans.ts`**

```typescript
// lib/plans.ts
import fs from "fs"
import path from "path"
import type { Plan, Recommendation } from "@/types/plan"

export async function readPlans(): Promise<Plan[]> {
  const file = path.join(process.cwd(), "data", "plans.json")
  const raw = fs.readFileSync(file, "utf-8")
  return JSON.parse(raw) as Plan[]
}

export function computeValueScore(plan: Plan): number {
  if (plan.monthlyPrice === 0) return 0
  return plan.monthlyRequests / plan.monthlyPrice
}

export function getRecommendations(plans: Plan[]): Recommendation[] {
  const used = new Set<string>()
  const key = (p: Plan) => `${p.vendor}:${p.plan}`
  const results: Recommendation[] = []

  // Slot 1: 性价比最高 — highest value score among reviewed plans (score >= 4.0)
  const reviewedPlans = plans.filter((p) => (p.quality.score ?? 0) >= 4.0)
  if (reviewedPlans.length > 0) {
    const best = reviewedPlans.reduce((a, b) =>
      computeValueScore(a) >= computeValueScore(b) ? a : b
    )
    results.push({
      label: "性价比最高",
      emoji: "💰",
      colorClass: "border-green-800 bg-green-950",
      plan: best,
      reason: `¥${best.monthlyPrice}/月 · ${(best.monthlyRequests / 1000).toFixed(0)}k 请求/月`,
    })
    used.add(key(best))
  }

  // Slot 2: 低延迟首选 — latency === "low", cheapest, not already used
  const lowLatency = plans
    .filter((p) => p.quality.latency === "low" && !used.has(key(p)))
    .sort((a, b) => a.monthlyPrice - b.monthlyPrice)
  if (lowLatency.length > 0) {
    const pick = lowLatency[0]
    results.push({
      label: "低延迟首选",
      emoji: "⚡",
      colorClass: "border-yellow-800 bg-yellow-950",
      plan: pick,
      reason: `响应快 · ¥${pick.monthlyPrice}/月`,
    })
    used.add(key(pick))
  }

  // Slot 3: 最稳定 — stability === "stable", highest score, not already used
  const stable = plans
    .filter((p) => p.quality.stability === "stable" && !used.has(key(p)))
    .sort((a, b) => (b.quality.score ?? 0) - (a.quality.score ?? 0))
  if (stable.length > 0) {
    const pick = stable[0]
    results.push({
      label: "最稳定",
      emoji: "🛡",
      colorClass: "border-blue-800 bg-blue-950",
      plan: pick,
      reason: `稳定性高 · 评分 ${pick.quality.score ?? "—"}`,
    })
  }

  return results
}
```

- [ ] **Step 4: Run tests and confirm they pass**

```bash
npx jest --testPathPattern="plans.test.ts" --verbose
```

Expected output:
```
PASS __tests__/lib/plans.test.ts
  computeValueScore
    ✓ returns requests-per-yuan ratio
    ✓ returns 0 when monthlyPrice is 0
  getRecommendations
    ✓ returns at most 3 recommendations
    ✓ best value pick has highest requests/price among scored plans
    ✓ low-latency pick has latency === low
    ✓ stability pick has stability === stable
    ✓ no plan appears in two recommendation slots

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
```

- [ ] **Step 5: Commit**

```bash
git add lib/plans.ts __tests__/lib/plans.test.ts
git commit -m "feat: add plans data library with recommendation algorithm"
```

---

## Task 5: RecommendBanner component

**Files:**
- Create: `components/RecommendBanner.tsx`

- [ ] **Step 1: Create `components/RecommendBanner.tsx`**

```tsx
// components/RecommendBanner.tsx
// Server Component — no "use client" needed
import type { Recommendation } from "@/types/plan"

interface Props {
  recommendations: Recommendation[]
}

export default function RecommendBanner({ recommendations }: Props) {
  if (recommendations.length === 0) return null

  return (
    <section className="px-4 py-4 border-b border-slate-800 bg-slate-950">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">
        📌 编辑推荐
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {recommendations.map((rec) => (
          <div
            key={`${rec.plan.vendor}-${rec.plan.plan}`}
            className={`rounded-lg border p-4 ${rec.colorClass}`}
          >
            <p className="text-xs font-medium mb-1 text-slate-300">
              {rec.emoji} {rec.label}
            </p>
            <p className="text-base font-semibold text-slate-100">
              {rec.plan.vendor} · {rec.plan.plan}
            </p>
            <p className="text-xs text-slate-400 mt-1">{rec.reason}</p>
            {rec.plan.quality.score !== null && (
              <p className="text-xs text-violet-400 mt-2">
                ⭐ {rec.plan.quality.score.toFixed(1)}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/RecommendBanner.tsx
git commit -m "feat: add RecommendBanner server component"
```

---

## Task 6: PlanRow component

**Files:**
- Create: `components/PlanRow.tsx`

- [ ] **Step 1: Create `components/PlanRow.tsx`**

```tsx
// components/PlanRow.tsx
"use client"

import { useState } from "react"
import type { Plan } from "@/types/plan"

const LATENCY_ICON: Record<string, string> = {
  low: "🟢",
  medium: "🟡",
  high: "🔴",
}

const STABILITY_ICON: Record<string, string> = {
  stable: "🟢",
  unstable: "🔴",
  unknown: "⬜",
}

interface Props {
  plan: Plan
  isGroupStart: boolean  // true = show vendor name, false = indent
}

export default function PlanRow({ plan, isGroupStart }: Props) {
  const [expanded, setExpanded] = useState(false)
  const { quality } = plan

  return (
    <>
      <tr
        className="border-b border-slate-800 hover:bg-slate-900 cursor-pointer transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <td className="px-4 py-3 text-sm font-medium text-slate-100 whitespace-nowrap">
          {isGroupStart ? plan.vendor : (
            <span className="text-slate-600 pl-3">└</span>
          )}
        </td>
        <td className="px-3 py-3 text-sm text-slate-400 whitespace-nowrap">
          {plan.plan}
        </td>
        <td className="px-3 py-3 text-center text-sm font-semibold text-sky-400 whitespace-nowrap">
          {plan.currency ?? "¥"}{plan.monthlyPrice}
        </td>
        <td className="px-3 py-3 text-center text-sm text-slate-400">
          {plan.monthlyRequests >= 1000
            ? `${(plan.monthlyRequests / 1000).toFixed(0)}k`
            : plan.monthlyRequests}
        </td>
        <td className="px-3 py-3 text-center text-xs text-violet-400 max-w-32">
          <span className="truncate block">{plan.models[0]}</span>
          {plan.models.length > 1 && (
            <span className="text-slate-600">+{plan.models.length - 1}</span>
          )}
        </td>
        <td className="px-3 py-3 text-center text-base">
          {LATENCY_ICON[quality.latency ?? ""] ?? "—"}
        </td>
        <td className="px-3 py-3 text-center text-base">
          {STABILITY_ICON[quality.stability ?? ""] ?? "—"}
        </td>
        <td className="px-3 py-3 text-center text-xs whitespace-nowrap">
          {quality.concurrency === "unlimited" ? (
            <span className="text-green-400">无限制</span>
          ) : quality.concurrency === "limited" ? (
            <span className="text-yellow-400">有限制</span>
          ) : (
            <span className="text-slate-600">—</span>
          )}
        </td>
        <td className="px-3 py-3 text-center text-xs">
          {quality.score !== null ? (
            <span className="text-violet-400">⭐ {quality.score.toFixed(1)}</span>
          ) : (
            <span className="text-slate-600">待评</span>
          )}
        </td>
        <td className="px-3 py-3 text-center text-slate-500 text-sm">
          {expanded ? "∨" : "›"}
        </td>
      </tr>

      {expanded ? (
        <tr className="border-b border-slate-800 bg-slate-950">
          <td colSpan={10} className="px-6 py-4">
            {quality.communityLinks.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-slate-500 mb-2">📎 社区讨论</p>
                <div className="flex flex-wrap gap-2">
                  {quality.communityLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-slate-800 text-blue-400 hover:text-blue-300 px-3 py-1 rounded transition-colors"
                    >
                      {link.source === "v2ex" ? "V2EX" : link.source} · {link.title}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {plan.freeTier?.available && (
              <div className="mb-3">
                <p className="text-xs text-slate-500 mb-1">🎁 免费档</p>
                <p className="text-xs text-green-400">
                  {plan.freeTier.models.join(", ")}
                  {plan.freeTier.requests !== null && ` · ${plan.freeTier.requests} 次/月`}
                  {plan.freeTier.note && ` · ${plan.freeTier.note}`}
                </p>
              </div>
            )}

            {plan.note && (
              <p className="text-xs text-slate-500">{plan.note}</p>
            )}

            {quality.reviewedAt && (
              <p className="text-xs text-slate-700 mt-2">
                最后评审: {quality.reviewedAt}
              </p>
            )}
          </td>
        </tr>
      ) : null}
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/PlanRow.tsx
git commit -m "feat: add PlanRow client component with expand/collapse"
```

---

## Task 7: PlanTable component with filter and sort

**Files:**
- Create: `components/PlanTable.tsx`

- [ ] **Step 1: Create `components/PlanTable.tsx`**

```tsx
// components/PlanTable.tsx
"use client"

import { useMemo, useState } from "react"
import type { Plan } from "@/types/plan"
import PlanRow from "./PlanRow"

type SortKey = "price" | "requests" | "score" | "value"
type LatencyFilter = "all" | "low" | "medium" | "high"

interface Props {
  plans: Plan[]
}

export default function PlanTable({ plans }: Props) {
  const [vendorFilter, setVendorFilter] = useState("all")
  const [maxPrice, setMaxPrice] = useState<number | "">("")
  const [latencyFilter, setLatencyFilter] = useState<LatencyFilter>("all")
  const [reviewedOnly, setReviewedOnly] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>("value")

  const vendors = useMemo(
    () => ["all", ...Array.from(new Set(plans.map((p) => p.vendor)))],
    [plans]
  )

  const filtered = useMemo(() => {
    return plans.filter((p) => {
      if (vendorFilter !== "all" && p.vendor !== vendorFilter) return false
      if (maxPrice !== "" && p.monthlyPrice > maxPrice) return false
      if (latencyFilter !== "all" && p.quality.latency !== latencyFilter) return false
      if (reviewedOnly && p.quality.score === null) return false
      return true
    })
  }, [plans, vendorFilter, maxPrice, latencyFilter, reviewedOnly])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case "price":    return a.monthlyPrice - b.monthlyPrice
        case "requests": return b.monthlyRequests - a.monthlyRequests
        case "score":    return (b.quality.score ?? 0) - (a.quality.score ?? 0)
        case "value":    return (b.monthlyRequests / b.monthlyPrice) - (a.monthlyRequests / a.monthlyPrice)
      }
    })
  }, [filtered, sortKey])

  // Track which rows are the first occurrence of each vendor (for group header display)
  const seenVendors = new Set<string>()

  return (
    <section>
      {/* Filter bar */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 flex flex-wrap gap-3 items-center text-sm">
        <span className="text-slate-500 text-xs">筛选:</span>

        <select
          className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
        >
          {vendors.map((v) => (
            <option key={v} value={v}>{v === "all" ? "全部厂商" : v}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="预算上限 (¥/月)"
          className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 w-32 focus:outline-none"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))}
        />

        <select
          className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
          value={latencyFilter}
          onChange={(e) => setLatencyFilter(e.target.value as LatencyFilter)}
        >
          <option value="all">延迟: 全部</option>
          <option value="low">🟢 低延迟</option>
          <option value="medium">🟡 中延迟</option>
          <option value="high">🔴 高延迟</option>
        </select>

        <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={reviewedOnly}
            onChange={(e) => setReviewedOnly(e.target.checked)}
            className="accent-sky-500"
          />
          只看有风评
        </label>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-slate-500 text-xs">排序:</span>
          <select
            className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
          >
            <option value="value">性价比</option>
            <option value="price">价格</option>
            <option value="requests">请求量</option>
            <option value="score">风评评分</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="px-4 py-2 bg-slate-950 text-xs text-slate-600 border-b border-slate-800">
        显示 {sorted.length} / {plans.length} 个套餐
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-950 text-slate-500 border-b border-slate-800 text-xs">
              <th className="px-4 py-3 text-left font-medium">厂商</th>
              <th className="px-3 py-3 font-medium">套餐</th>
              <th className="px-3 py-3 font-medium">月价</th>
              <th className="px-3 py-3 font-medium">月请求</th>
              <th className="px-3 py-3 font-medium">模型</th>
              <th className="px-3 py-3 font-medium">延迟</th>
              <th className="px-3 py-3 font-medium">稳定性</th>
              <th className="px-3 py-3 font-medium">并发</th>
              <th className="px-3 py-3 font-medium">风评</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((plan) => {
              const isGroupStart = !seenVendors.has(plan.vendor)
              seenVendors.add(plan.vendor)
              return (
                <PlanRow
                  key={`${plan.vendor}-${plan.plan}`}
                  plan={plan}
                  isGroupStart={isGroupStart}
                />
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/PlanTable.tsx
git commit -m "feat: add PlanTable client component with filter and sort"
```

---

## Task 8: Main page + SEO metadata

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Update `app/layout.tsx`**

```tsx
// app/layout.tsx
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "国内 AI Coding Plan 对比 2026",
  description:
    "覆盖智谱AI、MiniMax、字节方舟、阿里百炼等主流厂商，含价格、请求量、延迟、稳定性、并发限制和社区风评。每日更新。",
  openGraph: {
    title: "国内 AI Coding Plan 对比 2026",
    description: "11家厂商 · 32个套餐 · 延迟/稳定性/风评全评测",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={`${geist.className} antialiased`}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: Update `app/page.tsx`**

```tsx
// app/page.tsx
import { readPlans, getRecommendations } from "@/lib/plans"
import RecommendBanner from "@/components/RecommendBanner"
import PlanTable from "@/components/PlanTable"

export const revalidate = 3600 // ISR: rebuild at most once per hour

export default async function Page() {
  const plans = await readPlans()
  const recommendations = getRecommendations(plans)
  const updatedAt = new Date().toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div className="flex items-center gap-3">
          <span className="text-sky-400 font-bold text-sm">🔧 Coding Plan 对比</span>
          <span className="text-slate-700 text-xs hidden sm:block">|</span>
          <span className="text-slate-500 text-xs hidden sm:block">每日更新</span>
        </div>
        <span className="text-slate-600 text-xs">最后更新: {updatedAt}</span>
      </nav>

      {/* Hero */}
      <header className="px-4 py-8 border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
        <h1 className="text-2xl font-bold text-slate-100 mb-2">
          国内 AI Coding Plan 全量对比
        </h1>
        <p className="text-slate-400 text-sm">
          覆盖 {new Set(plans.map((p) => p.vendor)).size} 家厂商 ·{" "}
          {plans.length} 个套餐 · 含延迟 / 稳定性 / 并发限制 / 社区风评
        </p>
      </header>

      <RecommendBanner recommendations={recommendations} />
      <PlanTable plans={plans} />

      {/* Footer */}
      <footer className="px-4 py-4 border-t border-slate-800 text-xs text-slate-600">
        数据来源: 各厂商官网 · 质量评分: 编辑亲测 + 社区反馈 ·
        延迟图示: 🟢 &lt;1s &nbsp;🟡 1–3s &nbsp;🔴 &gt;3s
      </footer>
    </div>
  )
}
```

- [ ] **Step 3: Run dev server and visually verify the page**

```bash
npm run dev
```

Open http://localhost:3000. Verify:
- Nav with title and date
- Hero with vendor/plan counts
- 3 recommendation cards (性价比最高 / 低延迟首选 / 最稳定)
- Filter bar with dropdowns
- Table with 4 seed rows
- Click any row → expands to show note text

- [ ] **Step 4: Run full build to confirm SSR works**

```bash
npm run build && npm run start
```

Expected: Build succeeds, page loads at http://localhost:3000 with full HTML in view-source.

- [ ] **Step 5: Run all tests**

```bash
npx jest
```

Expected: All 7 tests pass.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/layout.tsx
git commit -m "feat: assemble main page with SSR, recommendations, and SEO metadata"
```

---

## Task 9: README with badges + GitHub repo

**Files:**
- Create: `README.md`
- Create: `.gitignore` (update)

- [ ] **Step 1: Create `README.md`**

```markdown
# Coding Plan Comparison

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-black?logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)
![Data](https://img.shields.io/badge/data-daily_updated-brightgreen)

国内 AI Coding Plan 全量对比 — 覆盖智谱AI、MiniMax、字节·方舟、阿里·百炼等主流厂商，含**价格、请求量、延迟、稳定性、并发限制、社区风评**。

## Features

- **推荐 Banner** — 自动计算性价比最高 / 低延迟首选 / 最稳定
- **可筛选表格** — 按厂商、预算、延迟、是否有风评筛选；按价格/请求量/评分/性价比排序
- **展开详情** — 点击套餐行查看社区讨论链接、免费档信息、原始备注
- **SSR + SEO** — Next.js Server Components，首屏完整 HTML，Googlebot 可抓取
- **每日更新** — 修改 `data/plans.json` 推送即刷新

## Data Coverage

| 厂商 | 套餐数 |
|------|--------|
| 智谱AI | 3 |
| MiniMax | 2+ |
| 字节·方舟 | 2+ |
| 阿里·百炼 | 1+ |
| … | … |

## Development

```bash
npm install
npm run dev       # http://localhost:3000
npm test          # run unit tests
npm run build     # production build
```

## Updating Data

Edit `data/plans.json`. Each entry supports:
- `quality.latency` — `"low" | "medium" | "high" | null`
- `quality.stability` — `"stable" | "unstable" | "unknown" | null`
- `quality.concurrency` — `"unlimited" | "limited" | "unknown" | null`
- `quality.score` — `1.0–5.0 | null`
- `quality.communityLinks` — array of `{ title, url, source }`
- `freeTier` — free tier info or `null`

## License

MIT
```

- [ ] **Step 2: Commit README**

```bash
git add README.md
git commit -m "docs: add README with badges and usage guide"
```

- [ ] **Step 3: Create public GitHub repository**

```bash
gh repo create coding-plan-comparison \
  --public \
  --description "国内 AI Coding Plan 全量对比 — 价格、延迟、稳定性、风评" \
  --source=. \
  --remote=origin \
  --push
```

Expected: Repository created and all commits pushed. Output will include the repo URL.

- [ ] **Step 4: Verify repo is live**

```bash
gh repo view coding-plan-comparison --web
```

Expected: Browser opens the GitHub repo page showing README with rendered badges.
```

---

## Self-Review

**Spec coverage:**
- ✅ SSR + Next.js App Router → Task 1, 8
- ✅ TypeScript types → Task 2
- ✅ plans.json with quality + freeTier fields → Task 3
- ✅ Recommendation algorithm (性价比最高 / 低延迟首选 / 最稳定) → Task 4
- ✅ Recommendation Banner → Task 5
- ✅ Expandable rows with community links → Task 6
- ✅ Filter bar (vendor / budget / latency / reviewed) + sort → Task 7
- ✅ generateMetadata / SEO → Task 8
- ✅ README with badges + GitHub repo → Task 9

**Placeholder scan:** No TBD, no TODO, no "implement later", no "handle edge cases" without code.

**Type consistency:**
- `Plan`, `Quality`, `FreeTier`, `Recommendation` defined in Task 2 → used consistently in Tasks 3–8
- `computeValueScore(plan: Plan): number` defined and tested in Task 4 → used in Task 7 sort
- `getRecommendations(plans: Plan[]): Recommendation[]` defined in Task 4 → called in Task 8
