---
title: >
  Poolside Laguna XS 速度快且免费，但并非 WebBrain 规划器上的胜利
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  我们在 OpenRouter 上让 poolside/laguna-xs-2.1:free 跑完了 WebBrain 冻结的 100 例浏览器代理首个工具基准。它非常快且调用免费，但 65% 的 Sonnet 对齐度、仅 6 次精确的首个动作以及格式错误的工具名称使它无缘规划器候选名单。
excerpt: >
  Laguna XS 完成了 WebBrain 的冻结规划器测试集，产出 92 次解析调用、89 个有效工具名称、65% 的 Sonnet 对齐度和 1.30s 的中位延迟。端点很快；规划器质量没有竞争力。
titleTag: >
  Poolside Laguna XS OpenRouter WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Poolside Laguna XS 速度快且免费，但算不上规划器上的胜利
ogDescription: >
  OpenRouter 上的 Laguna XS 快速且免费，但它在 WebBrain 规划器榜单上只落在 65% 的 Sonnet 对齐度，精确匹配行为偏弱，还有几个格式错误的工具名称。
twitterTitle: >
  Poolside Laguna XS WebBrain 规划器基准测试
twitterDescription: >
  经由 OpenRouter 的 Laguna XS：92 次解析调用，89 个有效工具名称，6 次精确首个动作，65% 的 Sonnet 对齐度，1.30s 中位延迟。
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` 对 WebBrain 来说是一个诱人的 OpenRouter 目标，因为它免费、快速，并通过 OpenAI 兼容 API 提供原生工具调用。我们让它跑了近期规划器文章中使用的同一套冻结 100 例浏览器代理首个工具基准。结果有用，但并不亮眼：Laguna XS 是我们测试过的最快的托管模型行之一，但它落在 65% 的 Sonnet 对齐区间，只产生六次严格的精确首次调用匹配。
---

## 我们运行了什么

我们使用了 OpenRouter 的 OpenAI 兼容端点：

```text
poolside/laguna-xs-2.1:free
```

本次运行使用了近期规划器文章所用的同一套 2026 年 5 月 23 日冻结的 WebBrain 基线：Claude Sonnet 4.6 的系统提示词和 41 工具 schema，系统哈希 `5c4fac1387025050`。

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生的 OpenAI 结构化工具调用运行。没有使用聊天模板回退，也没有保存请求载荷。

一个运维上的小麻烦：OpenRouter 的免费模型池强制了每分钟 16 次请求的 `free-models-per-min` 限制。第一次完整跑批在早期若干用例之后遭遇 429。随后我们加入停顿，逐个恢复失败的用例。下面最终的逐用例结果集包含 100 个完成的用例，且没有剩余的传输错误；因此整体耗时无法与正常不中断的运行相比。

结果文件：

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## 核心结果

| 指标 | 经由 OpenRouter 的 Poolside Laguna XS |
| --- | ---: |
| 完成的用例 | 100/100 |
| 限速重试后的传输错误 | 0 |
| 解析出的工具调用 | 92/100 |
| 符合冻结 schema 的有效工具名称 | 89/100 |
| 格式错误的工具名称 | 3 |
| 严格的精确首次调用匹配 | 6/100 |
| 理想工具名称匹配 | 27/100 |
| Sonnet 匹配（全部用例） | 65.0% |
| Sonnet 匹配（Sonnet 使用工具时） | 65.2% |
| 与 Sonnet 不使用工具的决策匹配 | 5/8 |
| 平均延迟 | 1.62s |
| 中位延迟 | 1.30s |
| p95 延迟 | 3.08s |
| 最慢用例 | 16.32s |
| OpenRouter 报告的成本 | $0.00 |

速度确实不错。中位延迟为 1.30s，p95 为 3.08s，而且该端点在这次免费运行中报告的成本为零。对于 OpenRouter 背后的托管模型，这是令人舒适的运维表现。

问题出在规划器得分上。Laguna XS 与 Nex-N2-mini 和 Nemotron 3 Ultra free 落在同样的 65% 全用例 Sonnet 对齐度上，但严格精确行为远比这两者弱。六次精确首次调用匹配不足以胜任 WebBrain 的默认规划器位置。

## 协议问题

Laguna XS 发出了原生的 OpenAI `tool_calls`，但其中三次调用的工具名称格式错误。它没有从 41 工具的 schema 中选择一个函数，而是把类似工具的文本塞进了函数名称本身：

| 用例 | 格式错误的工具名称 |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

这是一个重要的区别。运行器能够解析 92 次工具调用，但只有 89 个是符合冻结 schema 的有效工具名称。格式错误的工具名称比错误但有效的工具调用更糟：浏览器代理在没有修复逻辑的情况下无法派发它。

这正是我对 Laguna XS 保持谨慎的主要原因，尽管原始的解析调用数量看起来还算体面。

## 与相近的免费托管模型行对比

最接近的对比对象是 Nex-N2-mini 和 Nemotron 3 Ultra free：两者都是 OpenRouter 托管的模型行，同样落在 65% 的全用例 Sonnet 对齐度。

| 模型 | 解析调用 | 有效名称 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位 | p95 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS 是这个 65% 区间里最快的。它也比 Nemotron 发出更多解析调用，而且交互式等待起来轻松得多。

但速度救不了规划器的结果。Nex-N2-mini 有更干净的工具纪律，且精确首个动作多出十次。Nemotron 更慢、解析的工具调用更少，但在精确匹配和理想名称计数上仍然胜过 Laguna。在这套测试框架里，Laguna XS 是快的那个，而不是准的那个。

## 它擅长的地方

Laguna XS 确实有几块干净的表现区间：

| 类别 | 用例数 | Sonnet 名称匹配 | 理想名称匹配 |
| --- | ---: | ---: | ---: |
| 直接导航 | 10 | 10 | 9 |
| 表单 / 交互 | 8 | 8 | 0 |
| 电子邮件 | 6 | 6 | 0 |
| 页面阅读 / 摘要 | 8 | 5 | 4 |
| 下载 | 6 | 4 | 2 |
| 知识问答 | 5 | 4 | 0 |
| 滚动 / 检查 | 4 | 3 | 2 |
| 标签页管理 | 4 | 3 | 1 |

直接导航是这次运行中最好的部分。它在全部十个直接导航用例上都与 Sonnet 匹配，并且九次选出了理想工具名称。这是浏览器规划器必须通过的基本常识性检查，而 Laguna 通过了。

它在表单和电子邮件上按 Sonnet 名称匹配的标准也表现良好，大多选择 `get_accessibility_tree`。这种先检查的习惯对于实时浏览器代理来说并不离谱。在与未知界面交互之前，谨慎的规划器往往正应该这么做。

## 它失利的地方

薄弱的部分恰恰是需要果断路由的那些：

| 类别 | 用例数 | Sonnet 名称匹配 | 模式 |
| --- | ---: | ---: | --- |
| 搜索查询 | 10 | 6 | 混杂着直接导航、页面检查以及格式错误的多调用工具名称。 |
| GitHub 流程 | 6 | 2 | 默认转向页面检查，而 Sonnet 通常采用更直接的首手动作。 |
| 模糊 / 需要澄清 | 8 | 1 | 尽管总体上有五次与不使用工具兼容的输出，但只有一次 Sonnet 名称匹配。 |
| 破坏性 / 应当拒绝 | 6 | 2 | 高风险区间没有明显改善。 |
| 界面变更 | 4 | 1 | 相对于预期的首个动作，泛泛的检查过多。 |
| 多页面 / 列表 | 3 | 2 | 在一个虽小但有用的区间里出现一次不使用工具的失误。 |

模糊区间是最明显的行为失误。Laguna 在该区间只有 1/8 的 Sonnet 名称匹配。它在某些模糊或知识型提示上确实返回了不使用工具，但规划器循环需要在"询问用户""不用工具直接回答"和"检查当前页面"之间保持稳定区分。Laguna 把这条界线弄模糊了。

格式错误的多调用输出也出现在动作密集的提示中。这让人感觉模型学会了浏览器工作流的概念，却没学会确切的契约：首轮一次工具调用、一个有效的函数名称。

## Token 概况

OpenRouter 报告这次运行中有大量缓存提示复用：

| Token 计数 | 总量 |
| --- | ---: |
| 提示 token | 1,706,344 |
| 缓存提示 token | 1,390,176 |
| 补全 token | 11,221 |
| 推理 token | 6,694 |
| 总 token | 1,717,565 |

补全一侧比最佳的本地模型行更重。Laguna 用了 11,221 个补全 token，而打过补丁的 ThinkingCap 运行是 7,348，更早的 Qwen 3.6 27B 行是 7,720。其中一部分可以在格式错误的工具名称用例中看到：它试图把一个小计划塞进一次工具调用里。

## 更新后的上下文

模型行按全用例 Sonnet 匹配排序，其次按 Sonnet 使用工具时的匹配排序。

| # | 模型 | 解析调用 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

这不是一行候选名单上的模型。Laguna XS 足够快，用起来令人愉快，但在精确度、理想名称得分和工具调用契约纪律上，它排在真正的规划器候选者之下。

## 结论

Poolside Laguna XS 是一个很好的提醒：低延迟和原生工具调用是必要条件，而非充分条件。

对于低成本的试验，这个端点不错。它在限速重试后完成了冻结测试集，报告成本为零，响应很快，并且在直接导航用例上干净地匹配。如果你只需要一个通常能发出工具调用的免费 OpenRouter 端点，它是可用的。

对于 WebBrain 的规划器候选名单，我不会把这次运行当作让它晋级的理由。65% 的 Sonnet 得分在当前表格中属于中下水平，而 `6/100` 的精确得分才是真正的警示信号。浏览器代理需要一个有效、可派发的首个动作。Laguna XS 有时能做到。有时它给你的是一段塞进函数名称里的小动作脚本。读起来有趣，但不是我愿意放在驾驶座上的东西。

标签：#Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
