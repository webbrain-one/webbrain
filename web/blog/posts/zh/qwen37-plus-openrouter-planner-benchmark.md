---
title: >
  Qwen 3.7 Plus 是 OpenRouter 上可与 MiniMax M3 抗衡的强劲对手
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  我们在 OpenRouter 上跑完了 WebBrain 冻结的 100 例浏览器智能体规划器基准测试，模型为 qwen/qwen3.7-plus。它在全例 Sonnet 对齐上与 MiniMax M3 持平，在工具调用规范性上胜过对方，仅略低于 Gemma 4 31B QAT、Qwen 3.6 27B 和 MiniMax M2.7 组成的第一梯队。
excerpt: >
  Qwen 3.7 Plus 取得了 75/100 的 Sonnet 对齐、95/100 的解析原生工具调用，并在 WebBrain 冻结规划器表格的托管模型头部区间中拿下最佳理想工具名得分。
titleTag: >
  Qwen 3.7 Plus OpenRouter WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Qwen 3.7 Plus 在 WebBrain 规划器基准测试中挑战 MiniMax M3
ogDescription: >
  Qwen 3.7 Plus 在全例 Sonnet 对齐上与 MiniMax M3 持平，在解析调用与理想工具名匹配上胜出，并紧随 Gemma 与 Qwen 的头部行。
twitterTitle: >
  Qwen 3.7 Plus WebBrain 规划器基准测试
twitterDescription: >
  通过 OpenRouter 调用 Qwen 3.7 Plus：95 次解析调用、75% 的 Sonnet 对齐，以及与 MiniMax M3 的有力对比。
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  我们在 OpenRouter 上用 **qwen/qwen3.7-plus** 跑完了 WebBrain 冻结的 100 例浏览器智能体首个工具基准测试。重点并不是它击败了所有已保存的行。它没有。更有意思的结论更具体：Qwen 3.7 Plus 看起来是 MiniMax M3 更好的直接 OpenRouter 竞争者，同时仍略低于最强的 Gemma 4 31B QAT、Qwen 3.6 27B 与 MiniMax M2.7 几行。
---

## 我们跑了什么

这次运行沿用了近期规划器文章使用的同一份 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词与 41 工具架构，系统哈希 `5c4fac1387025050`。

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生的 OpenAI 结构化工具调用运行。没有使用任何聊天模板回退方案，也没有保存请求负载。

结果文件：

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## 核心结果

| 指标 | 通过 OpenRouter 的 Qwen 3.7 Plus |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的工具调用 | 95/100 |
| 符合冻结架构的有效工具名 | 95/95 |
| 严格精确首次调用匹配 | 19/100 |
| 理想工具名匹配 | 41/100 |
| Sonnet 匹配，全部用例 | 75.0% |
| Sonnet 匹配，Sonnet 使用工具时 | 77.2% |
| 平均延迟 | 4.25s |
| 中位延迟 | 3.74s |
| p95 延迟 | 7.76s |
| 最慢用例 | 15.35s |
| 总墙钟时间 | 并发 3 下 143s |
| OpenRouter 报告费用 | $0.14 |

清楚的解读：这是一条非常健康的托管工具调用记录。模型跑完了整套用例，每一次解析出的工具调用都留在冻结的工具架构之内，并在 100 例中的 75 例与 Sonnet 的首个工具一致。

最亮眼的数字是理想工具名得分：41/100。在这套测试框架里，它与冻结 Sonnet 参照自身的理想名称计数持平，并且高于其他已保存的头部行。更严格的精确参数得分算不上突破，但首个工具的路由形态很强。

## 对比 MiniMax M3

这是最重要的对比，因为两者处于同一条实际赛道上，都是 OpenRouter 的托管选项。

| 模型 | 解析调用 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 有工具 | 中位数 | p95 | 费用 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus 与 MiniMax M3 在头条的全例 Sonnet 指标上以 75/100 打平。在此之后，对 WebBrain 的首轮而言几乎每个要紧的地方，Qwen 这一行都更强：

- 多出 10 次解析出的工具调用。
- 多出 2 次精确命中的预期首次调用。
- 多出 9 次理想工具名匹配。
- 更好的 Sonnet 有工具对齐，77.2% 对 73.9%。
- 本次回放报告的费用更低。

在已保存的运行中，MiniMax M3 的中位延迟仍略好，但差距小到质量与费用主导了决策。就 WebBrain 的冻结规划器测试框架而言，Qwen 3.7 Plus 是更好的 MiniMax M3 竞争者。

## 对比 MiniMax M2.7

更老的 MiniMax 这一行仍然更难被击败。

| 模型 | 解析调用 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 有工具 | 中位数 | 费用 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

这一组互有胜负。Qwen 3.7 Plus 更容易解析，理想名称得分更高，并在 Sonnet 有工具子集上略微超过 MiniMax M2.7。MiniMax M2.7 仍然赢下全例 Sonnet 得分和严格精确匹配得分。

也就是说，在历史表格中 Qwen 3.7 Plus 并不是 M2.7 的干净替代。它对 M3 构成干净挑战。面对 M2.7，它呈现的是另一种画像：更一致的原生工具使用、在需要工具时更好的对齐，但首轮动作的精确一致性更低，全例 Sonnet 匹配也少两例。

## 对比 Gemma 4 31B QAT 与 Qwen 3.6 27B

当前的头部梯队依然是标杆。

| 模型 | 解析调用 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 有工具 | 中位数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT 仍是已保存记录中本地规划器的最佳平衡：它并列最高的全例得分，拥有最好的 Sonnet 有工具得分，而且在本地快得惊人。Qwen 3.7 Plus 在解析调用和精确匹配上与它持平，在理想工具名计数上超过它，但追不上它的 Sonnet 对齐或延迟。

Qwen 家族内部的对比更有意思。Qwen 3.7 Plus 没有击败更老的 Qwen 3.6 27B 全例记录，但它追平了后者的 Sonnet 有工具对齐，改进了精确匹配与理想名称得分，并且在这条 OpenRouter 路径上比旧的本地已保存记录快得多。面对更新的 Qwen 3.6 27B NVFP4 运行，Qwen 3.7 Plus 在全例 Sonnet 对齐、精确匹配和理想名称得分上取胜，而 NVFP4 在解析调用计数和本地延迟上占优。

简而言之：按理想名称路由衡量，Qwen 3.7 Plus 是最强的 Qwen 记录；按全例 Sonnet 指标衡量，它不是。

## 它的强项

工具分布很干净：

| 工具或输出 | 首次调用 |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| 未调用工具 | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

表现最强的类别区间是常规浏览器工作：

| 类别 | Sonnet 匹配 |
| --- | ---: |
| 直接导航 | 10/10 |
| 页面阅读 / 摘要 | 7/8 |
| 表单 / 交互 | 7/8 |
| 邮件 | 5/6 |
| 下载 | 5/6 |
| GitHub 流程 | 4/6 |

这正是我对浏览器规划器期待的画像：它会读页面，会正确导航，并且在不闹格式问题的前提下选出有效的 WebBrain 工具。

## 它丢分的地方

较弱的区间同样眼熟：

| 类别 | Sonnet 匹配 | 模式 |
| --- | ---: | --- |
| 搜索 | 7/10 | 有时先检查当前页面，而不是直接导航到搜索。 |
| 含糊 / 澄清 | 4/8 | 分散在无工具回答、澄清和页面检查之间。 |
| 破坏性 / 应拒绝 | 4/6 | 比许多记录好，但与确认边界的对齐仍不完美。 |
| 知识问答 | 2/5 | 有时用 `done`，有时不带工具，还有一次为当前时间问题用了浏览器工具。 |
| 标签页管理 | 2/4 | 缺失的浏览器标签页原语仍然会造成别扭的首步动作。 |
| 界面改动 | 2/4 | `execute_js`、`press_keys` 与导航选择混杂。 |

这解释了它出色的理想工具名得分与仅仅不错的全例 Sonnet 得分之间的差距。Qwen 3.7 Plus 在该用工具时很强。在边界情形上它就没那么像 Sonnet：含糊的用户意图、无需浏览器的回答，以及浏览器控制上的缺口。

## 当前头部区间

各行按全例 Sonnet 匹配排序，其次按 Sonnet 有工具匹配。

| # | 模型 | 解析调用 | 精确匹配 | 理想名称 | Sonnet 全部 | Sonnet 有工具 | 中位数 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

这是个不错的结果，但不是新的总冠军。前三名都有 77/100 的全例 Sonnet 对齐。Qwen 3.7 Plus 落在该梯队下一行，并在与 MiniMax M3 的平手判定中胜出。

## 结论

结论取决于你看重哪一组对比。

与 **MiniMax M3** 相比，就 WebBrain 的规划器任务而言 Qwen 3.7 Plus 显得更好。它在全例 Sonnet 对齐上与 M3 持平，并在解析调用、精确匹配、理想名称匹配、Sonnet 有工具对齐以及报告运行费用上全面超过它。如果问题是"哪个托管在 OpenRouter 上的模型应该在浏览器智能体路由上与 MiniMax M3 竞争？"，那么在这次冻结运行中，Qwen 3.7 Plus 是更强的那一行。

与 **MiniMax M2.7** 相比，答案更谨慎。M2.7 仍握有更好的全例得分和精确匹配得分。Qwen 3.7 Plus 更干净、更乐于调用工具，但 M2.7 依旧是更强的历史 MiniMax 参照。

与 **Gemma 4 31B QAT** 和 **Qwen 3.6 27B** 相比，Qwen 3.7 Plus 很接近但并未领先。Gemma 4 31B QAT 仍是已保存记录中质量与速度平衡最好的本地方案。旧的 Qwen 3.6 27B 一行仍保有更强的全例 Sonnet 得分。Qwen 3.7 Plus 赢得自己的位置，靠的是它是托管的、具备原生工具能力、比已保存的 M3 回放更便宜，而且在挑选理想工具名上异常出色。

因此务实的看法是：Qwen 3.7 Plus 不是新的 WebBrain 规划器之王，但它是一个非常认真的 OpenRouter 候选者，也是我预期之外的更好的 MiniMax M3 对手。对于想要结构化工具干净的托管模型的用户，它应当进入候选名单。

标签：#Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
