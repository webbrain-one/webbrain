---
title: >
  WebBrain 冻结规划器基准测试中的小型原始 LFM 2.5 检查点
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  我们在一个本地 OpenAI 兼容端点上，将两个小型原始 Liquid LFM 2.5 检查点（230M 和 350M）跑了一遍 WebBrain 冻结的 100 例浏览器代理首工具基准测试。
excerpt: >
  LFM 2.5 230M 和 350M 都无传输错误地完成了 WebBrain 的冻结规划器运行。这些原始的小型检查点还不是好的浏览器规划器，但它们的失败形态是有用的微调数据。
titleTag: >
  小型原始 LFM 2.5 规划器基准测试 - WebBrain 博客
ogTitle: >
  WebBrain 规划器基准测试中的小型原始 LFM 2.5 检查点
ogDescription: >
  LFM 2.5 230M 和 350M 在 WebBrain 冻结的浏览器代理首工具测试框架上：API 运行干净，规划器路由较弱，微调信号有用。
twitterTitle: >
  小型原始 LFM 2.5 规划器基准测试
twitterDescription: >
  两个原始小型 LFM 2.5 检查点完成了 WebBrain 冻结的 100 例工具调用运行。数字很小，而这正是重点所在。
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  我们将两个小型原始 Liquid LFM 2.5 检查点跑了一遍 WebBrain 冻结的浏览器代理首工具基准测试：**lfm2.5-230m** 和 **lfm2.5-350m**，在本地从 `http://localhost:8000` 提供服务。两次运行都在无传输错误的情况下完成了全部 100 例。质量数字很低，但这并不意外：它们是原始的小型检查点，而非经过 WebBrain 调优的浏览器规划器。有用的结果是错误的形态。
---

## 我们运行了什么

两次运行都使用了已发布规划器表所用的同一份 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词和 41 工具模式，系统哈希 `5c4fac1387025050`。端点是一个位于 `http://localhost:8000` 的本地 OpenAI 兼容服务器。

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

一个命名说明：第二个本地服务器以根目录 `LiquidAI/LFM2.5-350M` 标称 `lfm2.5-350m`，所以这里使用的就是该标签。

结果文件：

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## 核心结果

| 指标 | LFM 2.5 230M 原始 | LFM 2.5 350M 原始 |
| --- | ---: | ---: |
| 完成的用例 | 100/100 | 100/100 |
| 传输错误 | 0 | 0 |
| 解析出的工具调用 | 100/100 | 86/100 |
| 有效的冻结模式工具名 | 90/100 | 75/100 |
| 严格精确的首次调用匹配 | 0/100 | 0/100 |
| 理想工具名匹配 | 4/100 | 4/100 |
| 与 Sonnet 匹配，全部用例 | 19.0% | 25.0% |
| 与 Sonnet 匹配，当 Sonnet 调用了工具时 | 20.7% | 22.8% |
| 延迟中位数 | 1.0s | 1.1s |
| p95 延迟 | 65.5s | 5.3s |
| 并发 16 下的总墙钟时间 | 71s | 12s |

干净的正面信号：两个模型都能通过 OpenAI 兼容的 API 路径正常使用。没有出现请求失败，而且 230M 运行在每个用例上都发出了一个解析出的工具调用。

规划器信号要弱得多。两个模型都没有产生与基准测试理想首次调用的精确匹配。两者都只在四次匹配到理想工具名。对照 Sonnet 4.6 的首工具参考，350M 检查点比 230M 检查点表现更好，但两者都远低于表中已有的经过调优、遵循指令的小型模型。

## 它们是如何失败的

230M 检查点在句法上急切，在策略上狭窄。它不断调用工具，但坍缩向检查：

| 工具 | LFM 2.5 230M 调用 |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| 所有其他首工具 | 12 |

这就是为什么它有 100 个解析出的工具调用，却只有 19% 的 Sonnet 首工具对齐。它往往知道浏览器代理应该使用一个工具，但还不知道哪个首次动作符合用户的意图。直接导航提示、浏览器内部页面和搜索任务常常变成了通用的页面检查。

350M 检查点更多样、更接近 Sonnet，但在模式上更不守规矩：

| 工具或输出 | LFM 2.5 350M 调用 |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| 无工具调用 | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| 所有其他首工具 | 18 |

这种多样性帮助它达到 25% 的 Sonnet 首工具对齐，但也产生了更多无效或非冻结的工具名：`open_link`、`open_chat`、`stop_recording`、`close_popup`、`compose`、`solve_captcha` 和 `delete_all_emails` 都不属于冻结的 41 工具模式。对浏览器代理规划器而言，这是一个微调问题，先于推理问题。

## 与较早的 LFM 和小型 Qwen 行的对比背景

最有用的比较不是与排行榜顶部的比较，而是与其他小型或效率导向模型的比较。

| 模型 | 解析出的调用 | 有效名称 | 理想名称 | Sonnet 全部 | Sonnet 调用工具 | 中位数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M 原始 | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M 原始 | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

较早的 LFM 2.5-8B-A1B 运行仍是实际规划器用途下更好的 Liquid 对比点。它在全部用例的 40% 上与 Sonnet 匹配，并有 23 次理想工具名匹配。这些原始的小型检查点达不到那一档。

Qwen 3.5 0.8B 是更敏锐的小型基线。即使参数不足十亿，它仍比任何原始小型 LFM 运行保持更高的有效工具规矩和明显更好的 Sonnet 对齐。这并不使小型 LFM 变得无趣。它确实表明，在 230M 或 350M 上的原始规模，若没有针对任务的后期训练，不足以用于浏览器规划。

## 这意味着什么

这些运行不应被解读为"LFM 不擅长工具"。它们更接近一次微调前的诊断。WebBrain 的基准测试提出一个非常具体的首轮规划问题：给定一个浏览器状态、一条用户指令和 41 个可用工具，选择首个工具和参数。原始的小型模型并不被期望内置这种策略。

它们确实展示的东西，在更窄的意义上令人鼓舞：

- 本地服务路径与 WebBrain 的 OpenAI 兼容运行器干净地工作。
- 230M 模型强烈地学会了"发出一个工具调用"的行为，即使它过度使用检查。
- 350M 模型有更广的动作词汇和更好的 Sonnet 对齐，但需要模式控制。
- 两次运行都足够小，微调实验应当便宜且快速。

对 WebBrain 而言，下一个有趣的实验不是继续按原样对这些原始检查点做基准测试。而是在浏览器规划器轨迹上对它们进行调优，并重新运行同一个冻结测试框架。如果一个 230M 或 350M 模型能被训练得脱离 `get_accessibility_tree` 默认值并可靠地遵循模式，它就会成为一个远更有趣的端侧规划器候选。

底线：原始的小型 LFM 还不是现成的浏览器规划器。这没关系。它们正是那种你通过微调塑造成规划器的模型，而这次运行给了我们一张紧凑的"之前"图景。Liquid 新的 [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) 强化了这一论点：如果一个 230M 模型能在小约 33% 的同时表现得和 350M 检查点一样好，它就应成为微调实验的默认小型 LFM 目标。不过，对于无需微调、直接使用原始小型模型的情况，Qwen 3.5 0.8B 仍是需要击败的事实标准。

标签：#LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
