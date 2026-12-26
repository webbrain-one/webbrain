---
title: >
  Gemma 4 31B QAT 悄然成为我们测试过的最佳本地 Gemma 规划器
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  我们通过 vLLM 使用 WebBrain 冻结的首次工具调用浏览器代理测试框架测试了 google/gemma-4-31B-it-qat-w4a16-ct。它相比更早的 Gemma 4 31B int4 运行有所提升，并在严格的首个动作质量上险胜 Qwen 3.6 27B，同时运行速度快得多。
excerpt: >
  Gemma 4 31B QAT 没有以新一代的名义宣传，但在 WebBrain 的本地规划器基准中表现得像一次有意义的升级：95/100 解析调用、19% 精确匹配、37% 工具名匹配，中位延迟 0.55s。
titleTag: >
  Gemma 4 31B QAT WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Gemma 4 31B QAT 成为我们测试过的最佳本地 Gemma 规划器
ogDescription: >
  QAT w4a16 版 Gemma 4 31B 的运行结果优于更早的 Gemma 31B int4 结果，并在严格的首个动作质量上险胜 Qwen 3.6 27B。
twitterTitle: >
  Gemma 4 31B QAT WebBrain 规划器基准测试
twitterDescription: >
  QAT 让 Gemma 4 31B 成为更强大、更快速的本地浏览器代理规划器。
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  我们在用于本地规划器对比的同一套冻结 WebBrain 首次工具调用测试框架上运行了 **google/gemma-4-31B-it-qat-w4a16-ct**。结果在品牌上不起眼，在实际中却意义重大：QAT 版本优于更早的 Gemma 4 31B int4 结果，在严格的首个动作质量上险胜 Qwen 3.6 27B，并且中位延迟不到一秒。
---

## 我们运行了什么

端点是一个本地 vLLM 服务器，暴露了：

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

我们使用了与最新本地模型文章相同的冻结旧版规划器测试框架：

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

这意味着 100 条单轮浏览器代理提示、5 月 23 日的 Claude Sonnet 4.6 WebBrain 系统提示和 41 工具 schema、旧式文本调用兼容模式、不使用原生 OpenAI `tools` 字段，且同一时间只有一个活动请求。

结果文件位于：

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## 结果

| 指标 | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析调用 | 95/100 |
| 首次调用精确匹配 | 19/100 |
| 工具名匹配 | 37/100 |
| 平均延迟 | 0.67s |
| 中位延迟 | 0.55s |
| p95 延迟 | 1.07s |
| 最慢用例 | 5.01s |
| 观测到的 GPU 内存 | RTX 5090 上约 30.1 GB 使用量 |

这是我们迄今保存的 Gemma 家族本地规划器的最佳结果。

更早的 Gemma 4 31B int4 AutoRound 运行已经很有用，但 QAT 版本在这里所有重要的首个动作指标上都有提升：

| 模型 | 解析调用 | 精确匹配 | 名称匹配 | 中位数 | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

提升不仅仅是格式清理。QAT 模型把无工具回答从 12 个降到 5 个，把首次调用精确匹配提高了 5 个百分点，并把过度谨慎的 `get_accessibility_tree` 习惯从 45 次调用略降到 41 次。它仍然经常检查页面，但在迈出可用的第一步之前停滞的可能性更低。

## 与 Qwen 3.6 27B 的比较

这正是让这次运行超越 Gemma 家族也值得一提的部分。

| 模型 | 解析调用 | 精确匹配 | 名称匹配 | 中位延迟 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

所以是的：在这次严格的首个动作复放中，Gemma 4 31B QAT 在质量上险胜 Qwen 3.6 27B。这不是碾压。它是 +3 个解析调用、+1 个精确匹配百分点，工具名得分持平。但延迟差距绝不小：中位数 0.55s 对比 10.2s。

这使它与我们常见的"更大的本地模型更聪明但更慢"的权衡截然不同。在这个 vLLM 配置下，QAT 版 Gemma 的运行既略好又显著更快。

命名也坦率得令人耳目一新。这感觉像是那种如果以常规 checkpoint 更新的形式发布、人们可能会称之为 "Gemma 4.1 31B" 的改进。Google 转而给机制命名：QAT。这也许更诚实。该模型并不声称是新一代；它是一个量化感知、面向服务的变体，表现得像一次真正的规划器升级。

把它类比成 Qwen 3.5 到 Qwen 3.6 的跃升很有用，但有一个前提：在这组 WebBrain 结果中我们没有保存的 Qwen 3.5 27B 运行。所以这不是经过测量的 Qwen 式前后对比。这是一个行为类比：同一个基础家族突然对代理路由更有用，因为部署的变体改变了实际的质量-速度前沿。

## 以 Sonnet 4.6 为参照

严格的首次理想调用复放很有用，但更早的 WebBrain 基准使用了另一种参照：把 Claude Sonnet 4.6 视为标准答案，统计每个模型选择相同首个工具的次数。

以下是用更新的运行刷新后的视图。原始的 5 月数据行来自已发布的 Sonnet 导出。新数据行是对照同一份导出中的 100 个 Sonnet 工具名选择评分的，所以这张表讲的是首个工具的一致性，而不是参数相等。

| # | 模型 | 全部匹配 | Sonnet 调用工具时匹配 | 工具调用率 | 有效名称率 | 中位数 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

这是 QAT 结果最强的呈现。在 Sonnet 参照表中，Gemma 4 31B QAT 追平了此前基准的全用例最佳得分，并在 Sonnet 实际调用工具的 92 条提示上赢得平局决胜。质量领先微乎其微，但伴随的是巨大的延迟差距：QAT 中位数 0.55s，而 Qwen 3.6 27B 是 10.2s。

较新的小型和专业模型运行在这个视角下也更说得通了。DiffusionGemma 仍然是一个速度故事，而不是 Sonnet 一致性的顶级故事。Gemma 4 12B Coder 和 North 的可解析性很高，但在首个工具选择上不够像 Sonnet。VibeThinker 仍处于垫底附近，这与它自己模型卡上关于工具调用和自主代理使用的警告相符。Molmo2 8B 在这个测试框架里实际上算不上一个文本工具调用规划器。

## 视觉探测

视觉探测也通过了。

针对 Google 密码验证截图，Gemma 4 31B QAT 正确识别出：

- Google 账号密码验证页面，
- 可见的账号文本，
- 密码输入框及其空值，
- "Show password" 复选框，
- "Enter a password" 错误状态。

耗时也很稳定：

| 视觉探测指标 | 数值 |
| --- | ---: |
| TTFT | 1.31s |
| 总耗时 | 3.50s |
| 提示 token | 595 |
| 补全 token | 152 |

一个小失误：尽管身份验证提示显然是继续操作的阻碍，模型仍列出了 "Blockers: None"。对 WebBrain 而言，这类细节通常可以通过后续的提示微调收紧。重要的是端点接受了图像输入，并生成了规划器可用的结构化描述。

## 这改变了什么

在当前的 WebBrain 本地规划器表中，Gemma 4 31B QAT 现在排在更早的 Gemma 31B int4 运行之上，并在严格的首个动作质量上略高于 Qwen 3.6 27B。

更广泛的排行榜上仍有更强的动作路由器。在已保存的运行中，MiniMax M2.7、Sonnet 4.6 和 Qwen 3.6 35B-A3B 在精确匹配或仅名称匹配上仍然胜过它。但 Gemma 4 31B QAT 拥有我们在本地 Gemma 上见过的最佳平衡：高可解析性、有竞争力的首个动作选择、可用的视觉能力，以及让浏览器循环保持交互感的延迟。

明确的结论：这不只是更小的文件或更快的服务技巧。在这个测试框架中，QAT 让 Gemma 4 31B 成为了更好的浏览器代理规划器。
