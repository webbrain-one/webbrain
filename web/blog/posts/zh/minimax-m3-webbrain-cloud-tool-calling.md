---
title: >
  MiniMax M3 与 WebBrain Compass 1.0 进入冻结的 WebBrain 规划器基准
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  我们通过 OpenRouter 运行 MiniMax M3，通过 api.webbrain.one 运行 WebBrain Compass 1.0，对照 WebBrain 冻结的 100 例浏览器智能体首工具基准，随后更新了 Sonnet 4.6 对比表。
excerpt: >
  MiniMax M3 的 Sonnet 首工具对齐度为 75%，低于更早的 MiniMax M2.7 运行结果。WebBrain Compass 1.0 达到 73% 的对齐度，运行成本要低得多，但在这条测试路径上延迟更高。
titleTag: >
  MiniMax M3 与 WebBrain Compass 1.0 WebBrain 规划器基准 - WebBrain 博客
ogTitle: >
  MiniMax M3 与 WebBrain Compass 1.0 进入 WebBrain 冻结的规划器基准
ogDescription: >
  两次新的托管 OpenAI 兼容运行加入 WebBrain 首工具基准：经由 OpenRouter 的 MiniMax M3 和经由 api.webbrain.one 的 WebBrain Compass 1.0。
twitterTitle: >
  MiniMax M3 与 WebBrain Compass 1.0 规划器基准
twitterDescription: >
  MiniMax M3：75% Sonnet 对齐。WebBrain Compass 1.0：73%。同样冻结的 41 工具 WebBrain 测试框架。
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  我们在 WebBrain 冻结的首工具基准中新增两次托管 OpenAI 兼容的规划器运行：经由 OpenRouter 的 **minimax/minimax-m3** 和经由 `https://api.webbrain.one/v1` 的 **webbrain-cloud 1.0**。令人意外的是，MiniMax M3 在这个测试框架中并没有超过更早的 MiniMax M2.7 结果。WebBrain Compass 在 Sonnet 对齐度上紧随 M3 之后，重放成本要低得多，但在这条端点路径上明显更慢。
---

## 我们运行了什么

两次运行都使用同样的 100 条单轮浏览器智能体提示词，以及我们为可比较的规划器结果所使用的同一冻结基线：

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

兼容性锚点是冻结的 2026 年 5 月 23 日 Sonnet 4.6 WebBrain 提示词和 41 工具 schema，系统哈希为 `5c4fac1387025050`。这两个托管端点都支持 OpenAI 原生结构化工具，因此公开运行把旧的冻结工具集作为原生 `tools` 使用，而不是本地聊天模板兼容性实验所用的文本调用回退方式。

结果文件：

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## 核心结果

| 指标 | 经由 OpenRouter 的 MiniMax M3 | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| 完成用例 | 100/100 | 100/100 |
| 传输错误 | 0 | 0 |
| 解析出的工具调用 | 85/100 | 90/100 |
| 严格完全首调用匹配 | 17/100 | 16/100 |
| 工具名与理想值匹配 | 32/100 | 35/100 |
| Sonnet 匹配，全部用例 | 75.0% | 73.0% |
| Sonnet 匹配，当 Sonnet 使用工具时 | 73.9% | 72.8% |
| 中位延迟 | 3.1s | 8.8s |
| p95 延迟 | 8.2s | 47.1s |
| 总墙钟时间 | 并发 2 时 214s | 并发 1 时 1,388s |
| 报告运行成本 | $1.06 | $0.12 |

清晰的解读是：MiniMax M3 是一款扎实的托管规划器，但在这个特定的首工具基准上，它并不优于我们保存的 MiniMax M2.7 结果。WebBrain Compass 1.0 在 Sonnet 对齐度上略弱，但在报告的使用字段中更便宜，且产生了更多解析出的工具调用。

延迟需要一个说明。MiniMax M3 以并发 2 运行，与更早的 OpenRouter 风格运行一致。WebBrain Compass 必须以并发 1 运行；并发 2 的尝试在此环境中产生了传输故障。因此请直接比较每用例的中位延迟，但把墙钟时间视为端点路径特有的。

## MiniMax M3 对比 MiniMax M2.7

这是我最在意的比较。

| 模型 | 解析调用 | 完全匹配 | 名称匹配 | Sonnet 全部 | Sonnet 有工具 | 中位 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 没有出现灾难性的倒退。它仍然比大多数本地运行更好地跟随 Sonnet。但更早的 M2.7 结果在我们此处公布的每项质量指标上仍然更强：更多解析出的工具调用、更多完全匹配的首个动作、更高的工具名一致度，以及更好的 Sonnet 对齐度。M3 还为这次重放报告了高得多的成本。

这并不意味着 M3 总体上更弱。这是一个狭窄的首工具浏览器智能体路由测试框架，冻结在旧的 WebBrain schema 上。它的意思只是：我们不能仅仅因为模型名称更新，就在规划器表中悄悄用 M3 取代 M2.7。

## WebBrain Compass 1.0

WebBrain Compass 1.0 在 Sonnet 对齐度上略低于 MiniMax M3：

| 模型 | 解析调用 | 完全匹配 | 名称匹配 | Sonnet 全部 | Sonnet 有工具 | 中位 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

特征分布不同。WebBrain Compass 产生了比 M3 更多的工具调用，理想工具名得分也略好，但它与 Sonnet 首工具选择的对齐次数更少，且这次运行延迟高得多。它还为这 100 例重放报告了低得多的成本。

对产品使用来说，这是一个合理的默认云端画像：便宜、OpenAI 兼容、支持原生工具，并且足够接近顶级托管规划器梯队而具有实用价值。在基准排行榜上，它在全用例 Sonnet 得分上位于 MiniMax M3 之下、Qwen 3.5 4B 一行之上。

## 更新后的 Sonnet 4.6 对比

这张表以保存的 Claude Sonnet 4.6 运行作为首工具参照。"全部匹配" 统计全部 100 条提示词。"Sonnet 使用工具时匹配" 只统计 Sonnet 输出工具调用的那 92 条提示词。"完全匹配" 和 "名称匹配" 是针对 `expected/NNN.json` 的更严格重放，而不是针对 Sonnet 参照。

| # | 模型 | 全部匹配 | Sonnet 使用工具时匹配 | 工具调用率 | 有效名称率 | 完全匹配 | 名称匹配 | 中位 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

表格顶部正变得拥挤，但结论没有改变。目前保存的最佳 Sonnet 对齐结果仍是 Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7 这一梯队。MiniMax M3 刚好加入该梯队之下。由于 M3 的规模约为 M2.7 的两倍，这个结果对这项工作很难说得通：更大、更贵，而且在冻结的规划器运行上更弱，这不是划算的取舍。

WebBrain Compass 1.0 位于下一行，但在这里它是更有价值的产品故事。它是一个带有免费层级的优秀新入局者，在人们还没有现成本地 LLM 时，提供一条可用的 WebBrain 路径。随着我们围绕托管路径调优浏览器侧优化，它也应该会持续改进。

## 带来什么变化

对于托管规划器路由，我会把 MiniMax M2.7 保持在表中 MiniMax M3 之前，直到 M3 在更新的提示词或不同的工具格式下重跑获胜。M3 不错，但冻结的 WebBrain 结果不足以支持更换默认模型，何况新模型大约是大一倍的规模。

对 WebBrain Compass 来说，这个结果更偏产品而非排行榜。它干净地通过了旧的结构化工具接口，在最终运行中无传输错误地完成了全部 100 个用例，并在 Sonnet 对齐度上紧贴托管 MiniMax 梯队。延迟需要端点方面的优化，但质量与成本的形态可用，而且免费层级让它成为任何想在搭建本地模型之前试用 WebBrain 的人的实用默认选择。

下一次公平的测试是当前的生产提示词和工具 schema，而不是 5 月 23 日冻结的那一套。冻结运行回答的是"它与我们的历史行相比如何？"实时 schema 运行回答的是"WebBrain 今天应该路由到哪里？"

Tags: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
