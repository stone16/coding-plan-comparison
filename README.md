# Coding Plan Comparison

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-black?logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)
![Data](https://img.shields.io/badge/data-daily_updated-brightgreen)

国内 AI Coding Plan 全量对比 —— 覆盖智谱AI、MiniMax、字节·方舟、阿里·百炼等主流厂商，含**价格、请求量、延迟、稳定性、并发限制、社区风评**，每日更新。

## 特性

- **推荐 Banner** — 自动计算性价比最高 / 低延迟首选 / 最稳定套餐
- **可筛选表格** — 按厂商、预算上限、延迟等级、是否有风评筛选；支持按价格 / 请求量 / 评分 / 性价比排序
- **展开详情** — 点击任意套餐行查看社区讨论链接、免费档信息、原始备注
- **SSR + SEO** — Next.js App Router Server Components，首屏完整 HTML，Googlebot 可完整抓取
- **零依赖更新** — 修改 `data/plans.json` 提交即刷新，无需操作数据库

## 数据覆盖

| 厂商 | 代表套餐 | 独占模型 |
|------|---------|---------|
| 智谱AI | Lite / Pro / Max | GLM-5.1 |
| Z.AI | Lite / Pro / Max | GLM-5.1（海外） |
| MiniMax | Starter / Plus | MiniMax-M2.7 |
| 字节·方舟 | Lite / Pro | Doubao-Seed-2.0 |
| 阿里·百炼 | Pro | Qwen3.6 / Qwen3.5 |
| 小米·MiMo | — | MiMo-V2-Pro |
| 腾讯云 | — | — |
| 百度·千帆 | — | — |
| 京东云 | — | — |
| Kimi | — | Kimi-K2.5 |

## 快速开始

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 运行单元测试
npm run build      # 生产构建
```

## 更新数据

编辑 `data/plans.json`，每条记录支持以下质量字段：

```jsonc
"quality": {
  "latency":     "low" | "medium" | "high" | null,
  "stability":   "stable" | "unstable" | "unknown" | null,
  "concurrency": "unlimited" | "limited" | "unknown" | null,
  "security":    "ok" | "concern" | "unknown" | null,
  "score":        1.0–5.0 | null,        // 综合评分
  "communityLinks": [{ "title", "url", "source" }],
  "reviewedAt":  "YYYY-MM-DD" | null
},
"freeTier": {
  "available": true,
  "requests":  500,                       // 免费请求/月，null = 不限
  "models":    ["model-name"],
  "note":      "注册即送，无需信用卡"
} | null
```

## 技术栈

| 层 | 选型 |
|----|------|
| 框架 | Next.js 15 App Router |
| 样式 | Tailwind CSS |
| 数据 | 本地 JSON + fs.readFileSync（Server Component） |
| 测试 | Jest + ts-jest |
| 部署 | Vercel |

## 贡献

欢迎提交 PR 更新套餐数据或补充质量评分：
1. Fork 本仓库
2. 修改 `data/plans.json`
3. 提交 PR，说明数据来源

## License

MIT
