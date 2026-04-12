# Coding Plan Comparison — Design Spec

**Date**: 2026-04-12  
**Status**: Approved  

> Historical design snapshot. The current source of truth now lives in `README.md`, and the current maintenance workflow is documented in `development.md`.

---

## 1. Problem

国内 AI Coding Plan（各厂商的 AI 代码助手订阅套餐）信息分散，现有对比资料（如 wmpeng/codingplan）只有价格和请求量维度，缺乏延迟、稳定性、并发限制、安全性、社区风评等质量维度，导致用户无法判断「哪家性价比更高、哪家更稳定」。

---

## 2. Goal

构建一个 SSR + SEO 优化的对比网站，让用户能快速看到各家 Coding Plan 的综合情况，直接得出「选哪个」的结论。

**核心指标**：
- 页面首屏完整渲染（SSR，无 loading 状态）
- Googlebot 可完整抓取内容
- 每日手动更新 JSON 即可刷新数据，无需重新部署

---

## 3. Tech Stack

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Next.js 15 App Router | SSR + `generateMetadata` + Server Components |
| 样式 | Tailwind CSS | 快速实现暗色主题 |
| 数据 | 本地 JSON 文件 | 零依赖，`fs.readFile` 在 Server Component 直接读取 |
| 部署 | Vercel | Next.js 原生支持，ISR/SSR 开箱即用 |
| 未来扩展 | Vercel Cron + 抓取脚本 | 自动更新 JSON 数据 |

---

## 4. Data Schema

### `data/plans.json` — 套餐数组

每条记录结构：

```typescript
interface Plan {
  // 来自 wmpeng/codingplan（原样保留）
  vendor: string              // 厂商名，如 "智谱AI"
  plan: string                // 套餐名，如 "Lite"
  action: string              // 购买链接
  firstMonthPrice: number | "-"
  monthlyPrice: number
  quarterlyPrice: number | "-"
  yearlyPrice: number | "-"
  currency?: string           // 默认 "¥"，Z.AI 为 "$"
  models: string[]
  fiveHoursRequests: number
  weeklyRequests: number
  monthlyRequests: number
  benefits: string[]
  note: string

  // 新增：免费档
  freeTier: {
    available: boolean
    requests: number | null   // 免费请求数/月，null 表示不限
    models: string[]
    note: string
  } | null                    // null 表示该厂商无免费档

  // 新增：质量维度（手动维护 + 社区参考）
  quality: {
    latency:     "low" | "medium" | "high" | null
    stability:   "stable" | "unstable" | "unknown" | null
    concurrency: "unlimited" | "limited" | "unknown" | null
    security:    "ok" | "concern" | "unknown" | null
    score:       number | null   // 综合评分 1.0–5.0，null 表示未评
    communityLinks: Array<{
      title: string
      url: string
      source: "v2ex" | "shaoshupai" | "weibo" | "other"
    }>
    reviewedAt: string | null    // ISO date，如 "2026-04-12"
  }
}
```

---

## 5. Page Structure

单页面 `/`，Server Component 直接读取 JSON。

### 5.1 布局（从上到下）

```
┌─────────────────────────────────────────────┐
│ NAV: 标题 + 最后更新时间                      │
├─────────────────────────────────────────────┤
│ HERO: 标题文案 + 数据统计（11家/32套餐）      │
├─────────────────────────────────────────────┤
│ RECOMMENDATION BANNER（3张推荐卡）            │
│  💰 性价比最高 | ⚡ 低延迟首选 | 🛡 最稳定   │
├─────────────────────────────────────────────┤
│ FILTER BAR: 厂商/预算/延迟/排序              │
├─────────────────────────────────────────────┤
│ MAIN TABLE（同厂商套餐缩进分组）              │
│  列：厂商 | 套餐 | 月价 | 月请求 | 模型       │
│      | 延迟 | 稳定 | 并发 | 风评 | 展开 ›    │
│  展开行：社区讨论链接 + 备注                  │
├─────────────────────────────────────────────┤
│ FOOTER: 数据来源 + 图例说明                  │
└─────────────────────────────────────────────┘
```

### 5.2 推荐 Banner 计算规则（服务端，无客户端 JS）

| 标签 | 算法 |
|------|------|
| 性价比最高 | `monthlyRequests / monthlyPrice` 最大，且 `quality.score >= 4.0` |
| 低延迟首选 | `quality.latency === "low"`，按 `monthlyPrice` 升序取第一 |
| 最稳定 | `quality.stability === "stable"`，按 `quality.score` 降序取第一 |

推荐逻辑为纯函数，无副作用，可单独测试。

### 5.3 表格筛选与排序（客户端 JS）

筛选和排序在客户端通过 `useState` + `useMemo` 实现（`"use client"` 组件包裹 filter bar + table）。Server Component 负责数据读取和初始渲染，Client Component 接收数据后接管交互。

### 5.4 展开行

点击表格行展开/收起，显示：
- 社区讨论链接（来自 `quality.communityLinks`）
- 原始备注（`note` 字段）
- 最后评审日期（`quality.reviewedAt`）

---

## 6. SEO

```typescript
// app/page.tsx
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "国内 AI Coding Plan 对比 2026 — 价格、延迟、稳定性全评测",
    description: "覆盖智谱AI、MiniMax、字节方舟、阿里百炼等11家厂商32个套餐，含延迟、稳定性、并发限制、社区风评，每日更新。",
    openGraph: { ... },
  }
}
```

---

## 7. File Structure

```
coding-plan-comparison/
├── app/
│   ├── layout.tsx          # 全局 layout，font + metadata
│   ├── page.tsx            # Server Component，读 JSON，计算推荐
│   └── globals.css
├── components/
│   ├── RecommendBanner.tsx # 纯展示，Server Component
│   ├── PlanTable.tsx       # "use client"，含筛选/排序/展开逻辑
│   └── PlanRow.tsx         # 单行 + 展开行
├── data/
│   └── plans.json          # 主数据文件，手动维护
├── lib/
│   └── plans.ts            # 读取 JSON + 推荐计算函数
└── types/
    └── plan.ts             # Plan 类型定义
```

---

## 8. Out of Scope（本期不做）

- IDE 工具对比页（Cursor / Windsurf 等）
- 中转 API 对比页
- Cron 自动抓取脚本
- 每个厂商的独立详情页（`/vendor/[slug]`）
- 用户提交/评论功能

这些可在后续迭代加入，当前 JSON schema 已为其预留扩展空间。

---

## 9. Non-Goals

- 不做后台管理界面
- 不引入数据库
- 不做用户认证
