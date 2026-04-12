# Coding Plan Comparison

这份 README 就是当前结果，不只是项目说明。仓库首页直接给出国内 AI Coding Plan 的最新对比结论，网页页面、测试和自动化流程读取的是同一份 README 内嵌数据。开发细节、命令和 GitHub Action 约定放在 [development.md](development.md)。

## 先看结论

<!-- plans:summary:start -->
- 最近复核：`2026-04-11`
- 当前覆盖：`5` 家厂商，`6` 个套餐，`8` 个独立模型
- 使用方式：先看下面的推荐结论，再按月费、请求量、延迟和免费档缩小候选范围。
- 数据约定：本 README 里的结构化 JSON 是页面、测试和自动化流程共用的唯一数据源。
<!-- plans:summary:end -->

## 推荐结论

<!-- plans:recommendations:start -->
- `性价比推荐`：**字节·方舟 Pro**，约 241.2 次/元。48,000 次/月，适合以吞吐为优先级的团队。
- `低延迟首选`：**阿里·百炼 Pro**，评分 4.4 / 5。低延迟标签明确，适合交互式补全与频繁试错。
- `稳定性推荐`：**MiniMax Starter**，评分 4.7 / 5。稳定标签明确，且综合评分在稳定档位中最高。
<!-- plans:recommendations:end -->

## 怎么看这份对比

- `月费`：统一记录常规月付价格，当前全部按人民币展示。
- `月请求量`：只记录套餐页明确给出的月额度；未公开标注时保留为“未标注”。
- `延迟`：分为低 / 中 / 高 / 未标注，侧重交互式补全和即时问答的体感。
- `稳定性`：基于套餐定位和公开社区讨论做的稳定度判断，不等于官方 SLA。
- `评分`：5 分制综合分，结合价格、延迟、稳定性、并发限制和公开口碑。
- `免费档`：只保留当前还能直接领取或注册即送的免费额度。
- 推荐逻辑和页面一致：性价比看 `月请求量 / 月费`，低延迟首选只在低延迟档中比较，稳定性推荐只在稳定档中比较。

## 套餐总表

<!-- plans:table:start -->
| 厂商 | 套餐 | 月费 | 月请求量 | 主模型 | 延迟 | 稳定性 | 评分 | 免费档 | 一句话判断 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 智谱AI | Lite | ¥59 | 12,000 次/月 | GLM-5.1 Air | 低延迟 | 稳定 | 4.1 / 5 | 500 次/月 · GLM-4.5 Air | 轻量接入档，适合日常脚本和低并发场景。 |
| 智谱AI | Pro | ¥169 | 35,000 次/月 | GLM-5.1 / GLM-4.6 | 中延迟 | 稳定 | 4.5 / 5 | 无 | 综合能力稳定，适合团队主力调用。 |
| MiniMax | Starter | ¥129 | 30,000 次/月 | MiniMax-M2.7 | 中延迟 | 稳定 | 4.7 / 5 | 无 | 稳定性和模型一致性表现最好，适合作为默认主套餐。 |
| 字节·方舟 | Pro | ¥199 | 48,000 次/月 | Doubao-Seed-2.0 | 中延迟 | 稳定 | 4.6 / 5 | 无 | 高请求配额，综合性价比最好，适合有明确吞吐目标的团队。 |
| 阿里·百炼 | Pro | ¥99 | 16,000 次/月 | Qwen3.6 / Qwen3.5 | 低延迟 | 稳定 | 4.4 / 5 | 1,000 次/月 · Qwen3.5 | 低延迟响应最稳，适合 IDE 补全与交互式问答。 |
| Kimi | Team | ¥149 | 18,000 次/月 | Kimi-K2.5 | 未标注 | 未标注 | 4.0 / 5 | 无 | 社区热度高，但质量标签仍在补充中。 |
<!-- plans:table:end -->

## 套餐详情

<!-- plans:details:start -->
### 智谱AI Lite
- 月费：¥59
- 月请求量：12,000 次/月
- 模型：GLM-5.1 Air
- 质量：低延迟 / 稳定 / 并发有限 / 4.1 / 5
- 免费档：500 次/月 · GLM-4.5 Air；注册即送体验额度，无需信用卡。
- 购买入口：https://open.bigmodel.cn/
- 社区反馈：[开发者社区反馈](https://x.com/search?q=%E6%99%BA%E8%B0%B1%20Lite)（X）
- 最近同步：2026-04-10；最近复核：2026-04-10
- 备注：轻量接入档，适合日常脚本和低并发场景。

### 智谱AI Pro
- 月费：¥169
- 月请求量：35,000 次/月
- 模型：GLM-5.1 / GLM-4.6
- 质量：中延迟 / 稳定 / 并发有限 / 4.5 / 5
- 免费档：当前未提供免费档。
- 购买入口：https://open.bigmodel.cn/
- 社区反馈：[团队实测汇总](https://x.com/search?q=%E6%99%BA%E8%B0%B1%20Pro)（X）
- 最近同步：2026-04-10；最近复核：2026-04-10
- 备注：综合能力稳定，适合团队主力调用。

### MiniMax Starter
- 月费：¥129
- 月请求量：30,000 次/月
- 模型：MiniMax-M2.7
- 质量：中延迟 / 稳定 / 并发宽松 / 4.7 / 5
- 免费档：当前未提供免费档。
- 购买入口：https://platform.minimaxi.com/
- 社区反馈：[开发者试用反馈](https://x.com/search?q=MiniMax%20Starter)（X）
- 最近同步：2026-04-09；最近复核：2026-04-09
- 备注：稳定性和模型一致性表现最好，适合作为默认主套餐。

### 字节·方舟 Pro
- 月费：¥199
- 月请求量：48,000 次/月
- 模型：Doubao-Seed-2.0
- 质量：中延迟 / 稳定 / 并发宽松 / 4.6 / 5
- 免费档：当前未提供免费档。
- 购买入口：https://console.volcengine.com/ark
- 社区反馈：[方舟配额讨论](https://x.com/search?q=%E6%96%B9%E8%88%9F%20Pro)（X）
- 最近同步：2026-04-11；最近复核：2026-04-11
- 备注：高请求配额，综合性价比最好，适合有明确吞吐目标的团队。

### 阿里·百炼 Pro
- 月费：¥99
- 月请求量：16,000 次/月
- 模型：Qwen3.6 / Qwen3.5
- 质量：低延迟 / 稳定 / 并发有限 / 4.4 / 5
- 免费档：1,000 次/月 · Qwen3.5；新账号默认送小额调用额度。
- 购买入口：https://bailian.console.aliyun.com/
- 社区反馈：[低延迟体验帖](https://x.com/search?q=%E7%99%BE%E7%82%BC%20Pro)（X）
- 最近同步：2026-04-08；最近复核：2026-04-08
- 备注：低延迟响应最稳，适合 IDE 补全与交互式问答。

### Kimi Team
- 月费：¥149
- 月请求量：18,000 次/月
- 模型：Kimi-K2.5
- 质量：未标注 / 未标注 / 并发待确认 / 4.0 / 5
- 免费档：当前未提供免费档。
- 购买入口：https://kimi.moonshot.cn/
- 社区反馈：[社区问答](https://x.com/search?q=Kimi%20Team)（X）
- 最近同步：2026-04-07；最近复核：2026-04-07
- 备注：社区热度高，但质量标签仍在补充中。
<!-- plans:details:end -->

## 结构化数据源

直接编辑下面这段 JSON 即可更新页面和 README。修改后运行 `npm run sync:readme`，再执行 `npm run lint && npm run test && npm run build`。

<!-- plans:data:start -->
```json
[
  {
    "id": "zhipu-lite",
    "vendor": "智谱AI",
    "plan": "Lite",
    "monthlyPriceCny": 59,
    "monthlyRequests": 12000,
    "models": ["GLM-5.1 Air"],
    "purchaseUrl": "https://open.bigmodel.cn/",
    "notes": "轻量接入档，适合日常脚本和低并发场景。",
    "updatedAt": "2026-04-10",
    "quality": {
      "latency": "low",
      "stability": "stable",
      "concurrency": "limited",
      "security": "ok",
      "score": 4.1,
      "communityLinks": [
        {
          "title": "开发者社区反馈",
          "url": "https://x.com/search?q=%E6%99%BA%E8%B0%B1%20Lite",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-10"
    },
    "freeTier": {
      "available": true,
      "requests": 500,
      "models": ["GLM-4.5 Air"],
      "note": "注册即送体验额度，无需信用卡。"
    }
  },
  {
    "id": "zhipu-pro",
    "vendor": "智谱AI",
    "plan": "Pro",
    "monthlyPriceCny": 169,
    "monthlyRequests": 35000,
    "models": ["GLM-5.1", "GLM-4.6"],
    "purchaseUrl": "https://open.bigmodel.cn/",
    "notes": "综合能力稳定，适合团队主力调用。",
    "updatedAt": "2026-04-10",
    "quality": {
      "latency": "medium",
      "stability": "stable",
      "concurrency": "limited",
      "security": "ok",
      "score": 4.5,
      "communityLinks": [
        {
          "title": "团队实测汇总",
          "url": "https://x.com/search?q=%E6%99%BA%E8%B0%B1%20Pro",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-10"
    },
    "freeTier": null
  },
  {
    "id": "minimax-starter",
    "vendor": "MiniMax",
    "plan": "Starter",
    "monthlyPriceCny": 129,
    "monthlyRequests": 30000,
    "models": ["MiniMax-M2.7"],
    "purchaseUrl": "https://platform.minimaxi.com/",
    "notes": "稳定性和模型一致性表现最好，适合作为默认主套餐。",
    "updatedAt": "2026-04-09",
    "quality": {
      "latency": "medium",
      "stability": "stable",
      "concurrency": "unlimited",
      "security": "ok",
      "score": 4.7,
      "communityLinks": [
        {
          "title": "开发者试用反馈",
          "url": "https://x.com/search?q=MiniMax%20Starter",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-09"
    },
    "freeTier": null
  },
  {
    "id": "doubao-pro",
    "vendor": "字节·方舟",
    "plan": "Pro",
    "monthlyPriceCny": 199,
    "monthlyRequests": 48000,
    "models": ["Doubao-Seed-2.0"],
    "purchaseUrl": "https://console.volcengine.com/ark",
    "notes": "高请求配额，综合性价比最好，适合有明确吞吐目标的团队。",
    "updatedAt": "2026-04-11",
    "quality": {
      "latency": "medium",
      "stability": "stable",
      "concurrency": "unlimited",
      "security": "ok",
      "score": 4.6,
      "communityLinks": [
        {
          "title": "方舟配额讨论",
          "url": "https://x.com/search?q=%E6%96%B9%E8%88%9F%20Pro",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-11"
    },
    "freeTier": null
  },
  {
    "id": "bailian-pro",
    "vendor": "阿里·百炼",
    "plan": "Pro",
    "monthlyPriceCny": 99,
    "monthlyRequests": 16000,
    "models": ["Qwen3.6", "Qwen3.5"],
    "purchaseUrl": "https://bailian.console.aliyun.com/",
    "notes": "低延迟响应最稳，适合 IDE 补全与交互式问答。",
    "updatedAt": "2026-04-08",
    "quality": {
      "latency": "low",
      "stability": "stable",
      "concurrency": "limited",
      "security": "ok",
      "score": 4.4,
      "communityLinks": [
        {
          "title": "低延迟体验帖",
          "url": "https://x.com/search?q=%E7%99%BE%E7%82%BC%20Pro",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-08"
    },
    "freeTier": {
      "available": true,
      "requests": 1000,
      "models": ["Qwen3.5"],
      "note": "新账号默认送小额调用额度。"
    }
  },
  {
    "id": "kimi-team",
    "vendor": "Kimi",
    "plan": "Team",
    "monthlyPriceCny": 149,
    "monthlyRequests": 18000,
    "models": ["Kimi-K2.5"],
    "purchaseUrl": "https://kimi.moonshot.cn/",
    "notes": "社区热度高，但质量标签仍在补充中。",
    "updatedAt": "2026-04-07",
    "quality": {
      "latency": null,
      "stability": null,
      "concurrency": "unknown",
      "security": "unknown",
      "score": 4.0,
      "communityLinks": [
        {
          "title": "社区问答",
          "url": "https://x.com/search?q=Kimi%20Team",
          "source": "X"
        }
      ],
      "reviewedAt": "2026-04-07"
    },
    "freeTier": null
  }
]
```
<!-- plans:data:end -->
