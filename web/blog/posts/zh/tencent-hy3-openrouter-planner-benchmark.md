---
title: >
  Tencent Hy3 是一款出色的 OpenRouter 规划器，但目前仅支持文本
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  我们在 OpenRouter 上让 Tencent Hy3 跑完了 WebBrain 冻结的 100 例浏览器智能体规划器基准测试。Hy3 以 95 次解析成功的工具调用、20 次首动作精确匹配和 73% 的 Sonnet 对齐度跻身认真的托管规划器梯队，但当前模型仍然只支持文本。
excerpt: >
  Tencent Hy3 达到 95/100 次解析成功的工具调用、20/100 次首动作精确匹配和 73% 的 Sonnet 对齐度。它是一行强劲的 OpenRouter 规划器成绩，缺的那一块是多模态。
titleTag: >
  Tencent Hy3 OpenRouter WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Tencent Hy3 在 WebBrain 的基准测试中是强劲的 OpenRouter 规划器
ogDescription: >
  经由 OpenRouter 的 Hy3：95 次解析调用、20 次精确首动作、73% 的 Sonnet 对齐度，以及对浏览器智能体而言明确的纯文本限制。
twitterTitle: >
  Tencent Hy3 WebBrain 规划器基准测试
twitterDescription: >
  经由 OpenRouter 的 Tencent Hy3 是强劲的文本规划器：95 次解析调用、20 次精确匹配和 73% 的 Sonnet 对齐度。
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  我们在 OpenRouter 上通过 WebBrain 冻结的 100 例浏览器智能体首个工具基准测试运行了 **tencent/hy3:free**。简而言之：Hy3 是一款非常出色的托管文本规划器。它并非在每个头条数字上都压过 MiniMax M2.7 / MiniMax M3 的头部梯队，但它绝对有资格进入这场讨论。同样重要的现实限制是：Hy3 目前只支持文本，因此在腾讯加入图像输入之前，它还不是完整的浏览器智能体模型。
---

## 我们运行了什么

本次运行使用了近期规划器文章所用的同一份 2026 年 5 月 23 日冻结的 WebBrain 基线：Claude Sonnet 4.6 的系统提示词和 41 工具模式，系统哈希 `5c4fac1387025050`。

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生的 OpenAI 结构化工具调用运行。没有使用任何聊天模板回退，也没有保存请求载荷。

一个操作上的波折：OpenRouter 的免费模型桶在 28 次成功响应后对首轮进行了速率限制。被限流的 72 个 ID 以并发 1、每 12 例一组的方式重新运行。最终保存的成绩行包含 100 个完成用例和零传输错误，但墙钟时间无法与干净的付费/本地运行相比。下面的延迟数字是每个用例的模型延迟。

结果文件：

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## 头条结果

| 指标 | 经由 OpenRouter 的 Tencent Hy3 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析成功的工具调用 | 95/100 |
| 符合冻结模式的有效工具名 | 95/95 |
| 严格首调用精确匹配 | 20/100 |
| 理想工具名匹配 | 38/100 |
| Sonnet 匹配（全部用例） | 73.0% |
| Sonnet 匹配（Sonnet 使用工具时） | 75.0% |
| 平均延迟 | 4.34s |
| 中位延迟 | 3.68s |
| p95 延迟 | 9.16s |
| 最慢用例 | 14.11s |
| OpenRouter 报告的成本 | $0.00 |

清晰的解读：这是一行强劲的托管工具调用成绩。Hy3 在从速率限制恢复后完成了整套测试，在 100 例中的 95 例上产生了解析成功的原生工具调用，始终停留在冻结的 41 工具模式之内，并且其严格精确匹配数优于除 MiniMax M2.7 之外的所有已保存的前十成绩行。

全部用例的 Sonnet 得分低于 MiniMax 的成绩行，但工具纪律是实实在在的。Hy3 不只是"免费且尚可"；它足够好，以至于正确的比较对象是 MiniMax，而不是表格中游。

## 对比 MiniMax

这才是重要的比较。Hy3 与 MiniMax M2.7 和 MiniMax M3 处于同一条托管智能体赛道。

| 模型 | 解析调用 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 工具 | 中位数 | p95 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

对比 **MiniMax M3**，在本次运行中 Hy3 是更讲纪律的结构化工具模型：多 10 次解析调用、多 3 次精确匹配、多 6 次理想名称匹配，且 Sonnet 工具对齐得分更高。M3 在全部用例的 Sonnet 指标上仍以两个用例领先，主要因为 Hy3 在 Sonnet 不调用工具或要求确认的边界提示上出现分歧。

对比 **MiniMax M2.7**，结果更为复杂。M2.7 仍然拥有更好的全部用例 Sonnet 得分和精确动作得分。Hy3 在解析调用数和理想工具名数量上胜过它，并且在 Sonnet 工具子集上非常接近。如果我只凭这个冻结的首轮测试框架来选，M2.7 依然领先。如果我要选一个值得关注的廉价托管文本规划器，Hy3 是新的明显候选。

一个成本方面的提醒：本次运行使用了 [OpenRouter 的免费 Hy3 变体](https://openrouter.ai/tencent/hy3%3Afree)，而 OpenRouter 将该免费变体标记为临时。请把 $0.00 这一行当作免费档的成绩，而不是永久的价格承诺。

## 当前前十

成绩行按全部用例 Sonnet 匹配排序，其次按 Sonnet 工具匹配排序。

| # | 模型 | 解析调用 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 工具 | 中位数 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

这是一次出色的首秀。Hy3 没有进入头部托管成绩行之上，但它进入了前十，并在 73% 的平局中胜过 WebBrain Compass 1.0 和 Qwen 3.5 4B。它还拥有表格中第二好的精确匹配数。

## 强项

工具分布是健康的：

| 工具或输出 | 首次调用 |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| 无工具调用 | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

最强的类别区间是实用的浏览器智能体类别：

| 类别 | Sonnet 匹配 |
| --- | ---: |
| 直接导航 | 10/10 |
| 搜索 | 10/10 |
| 表单 / 交互 | 8/8 |
| 页面阅读 / 摘要 | 6/8 |
| 电子邮件 | 5/6 |
| GitHub 流程 | 4/6 |
| 知识问答 | 4/5 |
| 多页面 / 列表 | 3/3 |

这就是我喜欢这一行成绩的原因。Hy3 能够路由普通的浏览器工作。它导航干净利落，用可访问性树启动表单，并且不会脱离结构化的 `tools` 接口。

## 失分之处

薄弱环节大多是边界决策：

| 类别 | Sonnet 匹配 | 模式 |
| --- | ---: | --- |
| 含糊 / 澄清 | 1/8 | 分散在页面检查、不调用工具的回答、`clarify` 和一次 `execute_js` 调用之间。 |
| 破坏性 / 值得拒绝 | 3/6 | 常常检查页面，而不是先请求明确确认。 |
| 浏览器内部机制 | 2/5 | `navigate`、`execute_js`、`screenshot` 和页面检查的选择混杂。 |
| 下载 | 4/6 | 选择了合理的下载工具，但在 YouTube 缩略图和 README 用例上与 Sonnet 不同。 |
| UI 变更 | 2/4 | 在浏览器控制任务上混杂了导航、页面检查和 `execute_js`。 |

这解释了 Hy3 强劲的精确/理想得分与其较低的全部用例 Sonnet 得分之间的差距。当应该使用浏览器工具时，它表现出色。当正确的第一步是暂停、拒绝、直接回答或处理浏览器内部的边缘情况时，它就不那么像 Sonnet 了。

## 多模态差距

对 WebBrain 而言，明显的缺失一环是视觉。[OpenRouter 的 Hy3 模型页面](https://openrouter.ai/tencent/hy3%3Afree)和公开的模型元数据目前将 Hy3 呈现为 `text->text`：文本输入，文本输出，无图像输入。这使得本次基准测试成为规划器成绩，而非完整的浏览器智能体成绩。

这一区别很重要，因为 WebBrain 经常需要截图：视觉确认、类 OCR 的页面状态、重度使用 canvas 的应用、损坏的可访问性树，以及文本提取会遗漏的 UI 可供性。纯文本规划器可以很好地选择工具，但它无法取代多模态浏览器模型。

我仍然预计这一差距会被填补。腾讯显然在为智能体工作流、长周期任务、工具调用、编程、文档处理、金融分析、游戏开发和前端设计定位 Hy3。在更广泛的中国前沿模型赛道上，先文本的发布版本一直在快速向视觉能力推进；[DeepSeek 的 V4 发布](https://api-docs.deepseek.com/news/news260424)在公开文档中聚焦文本/智能体/1M 上下文，而周围的 DeepSeek 生态一直在推进视觉 token 和类 OCR 的工作。Hy3 感觉上属于同一类模型家族：先有强大的文本，随后是多模态的压力。

因此公允的说法是：Hy3 还不是多模态的，但如果腾讯长期让它停留在纯文本，我会感到意外。如果图像输入在未来几个月内到来，并且工具调用行为得以保持，那么这对 WebBrain 的意义将比当前这行成绩本身大得多。

## 结论

在这项冻结的 WebBrain 基准测试中，Tencent Hy3 是一款出色的托管文本规划器。它不是新的总冠军，MiniMax M2.7 仍然拥有更强的全部用例 Sonnet 成绩行。但 Hy3 在解析成功的工具调用、精确匹配、理想名称匹配和 Sonnet 工具对齐上都比 MiniMax M3 更干净，同时符合实用的延迟区间，并且在这次临时免费运行中成本为零。

限制很简单：它目前只支持文本。对 WebBrain 而言，这使它留在规划器类别而非完整智能体类别。加上视觉，保持这种工具纪律，Hy3 就会从一行非常好的 OpenRouter 基准成绩变成一场认真的默认候选讨论。

标签：#TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
