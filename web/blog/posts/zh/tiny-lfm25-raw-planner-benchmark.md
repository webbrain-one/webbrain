---
title: >
  WebBrain 冻结规划器基准测试中的微型 LFM 2.5 原始检查点
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  我们在一个本地 OpenAI 兼容端点上，把两个微型原始 Liquid LFM 2.5 检查点（230M 和 350M）跑完了 WebBrain 冻结的 100 例浏览器智能体首工具基准测试。
excerpt: >
  LFM 2.5 230M 和 350M 都在无传输错误的情况下完成了 WebBrain 的冻结规划器运行。这些原始微型检查点还不是好的浏览器规划器，但它们的失败形态是有用的微调数据。
titleTag: >
  WebBrain 冻结规划器基准测试中的微型 LFM 2.5 原始检查点 - WebBrain 博客
ogTitle: >
  WebBrain 规划器基准测试中的微型 LFM 2.5 原始检查点
ogDescription: >
  LFM 2.5 230M 和 350M 在 WebBrain 冻结的浏览器智能体首工具测试框架上：API 运行干净，规划器路由偏弱，微调信号有用。
twitterTitle: >
  微型 LFM 2.5 原始模型规划器基准测试
twitterDescription: >
  两个原始微型 LFM 2.5 检查点完成了 WebBrain 冻结的 100 例工具调用运行。数字很小，而这正是重点所在。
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
  我们把两个微型原始 Liquid LFM 2.5 检查点跑完了 WebBrain 冻结的浏览器智能体首工具基准测试：**lfm2.5-230m** 和 **lfm2.5-350m**，均由 `http://localhost:8000` 本地提供服务。两次运行都在无传输错误的情况下完成了全部 100 个用例。质量数字很低，但这并不意外：它们是微型原始检查点，而不是经过 WebBrain 调优的浏览器规划器。有用的结果在于错误的形态。
---

## 我们运行了什么

两次运行都使用了已发布规划器表格所用的同一份 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词与 41 工具模式，系统哈希 `5c4fac1387025050`。端点是位于 `http://localhost:8000` 的本地 OpenAI 兼容服务器。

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

一个命名说明：第二个本地服务器以根路径 `LiquidAI/LFM2.5-350M` 通告 `lfm2.5-350m`，因此这里使用的就是该标签。

结果文件：

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## 主要结果

| 指标 | LFM 2.5 230M 原始 | LFM 2.5 350M 原始 |
| --- | ---: | ---: |
| 完成的用例 | 100/100 | 100/100 |
| 传输错误 | 0 | 0 |
| 解析出的工具调用 | 100/100 | 86/100 |
| 符合冻结模式的有效工具名 | 90/100 | 75/100 |
| 严格的首次调用完全匹配 | 0/100 | 0/100 |
| 理想工具名匹配 | 4/100 | 4/100 |
| 与 Sonnet 的匹配（全部用例） | 19.0% | 25.0% |
| 与 Sonnet 的匹配（Sonnet 使用工具时） | 20.7% | 22.8% |
| 延迟中位数 | 1.0s | 1.1s |
| p95 延迟 | 65.5s | 5.3s |
| 并发 16 下的总墙上时间 | 71s | 12s |

清晰的正面信号：两个模型都能通过 OpenAI 兼容的 API 路径正常使用。没有出现请求失败，而且 230M 运行在每个用例上都输出了可解析的工具调用。

规划器信号要弱得多。两个模型都没有产生与基准测试理想首次调用的完全匹配。两者都只有四次匹配到理想工具名。对照 Sonnet 4.6 的首工具参考，350M 检查点表现优于 230M 检查点，但两者都远低于表格中已经收录的小型调优与指令跟随模型。

## 它们是如何失败的

230M 检查点在句法上急切，在策略上狭窄。它不断调用工具，但总是坍缩到检查类动作：

| 工具 | LFM 2.5 230M 调用次数 |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| 其他所有首个工具 | 12 |

这就是为什么它有 100 次解析出的工具调用，却只有 19% 的 Sonnet 首工具对齐度。它通常知道浏览器智能体应该使用某个工具，但还不知道哪个首次动作符合用户意图。直接导航提示、浏览器内部页面和搜索任务常常变成了通用的页面检查。

350M 检查点更多样，也更接近 Sonnet，但模式纪律性更差：

| 工具或输出 | LFM 2.5 350M 调用次数 |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| 无工具调用 | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| 其他所有首个工具 | 18 |

这种多样性帮助它达到 25% 的 Sonnet 首工具对齐度，但也产生了更多无效或非冻结的工具名：`open_link`、`open_chat`、`stop_recording`、`close_popup`、`compose`、`solve_captcha` 和 `delete_all_emails` 都不属于冻结的 41 工具模式。对浏览器智能体规划器而言，这首先是微调问题，其次才是推理问题。

## 与较早的 LFM 和微型 Qwen 行的对照

最有用的比较不是和排行榜顶端比，而是和其他小型或效率导向的模型比。

| 模型 | 解析调用 | 有效工具名 | 理想工具名 | Sonnet 全部 | Sonnet 使用工具 | 中位数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M raw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M raw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

更早的 LFM 2.5-8B-A1B 运行仍是实际规划器用途上更好的 Liquid 对照点。它在全部用例中有 40% 与 Sonnet 匹配，并有 23 次理想工具名匹配。微型原始检查点达不到那一档。

Qwen 3.5 0.8B 是更犀利的微型基线。尽管参数量不到十亿，它仍保持了比任何一次微型原始 LFM 运行更高的有效工具纪律性和明显更好的 Sonnet 对齐度。这并不意味着微型 LFM 没有意思。它确实表明，在 230M 或 350M 这个规模上，仅靠原始规模不足以在没有任务导向后训练的情况下完成浏览器规划。

## 这意味着什么

这些运行不应被解读为"LFM 不擅长工具"。它们更接近一次微调前的诊断。WebBrain 的基准测试问的是一个非常具体的首轮规划问题：给定浏览器状态、用户指令和 41 个可用工具，选择第一个工具和参数。人们并不指望微型原始模型已经内建这套策略。

它们确实展示了一些在更窄意义上令人鼓舞的东西：

- 本地服务路径与 WebBrain 的 OpenAI 兼容运行器配合得很干净。
- 230M 模型强烈学会了"输出一个工具调用"这一行为，尽管它过度使用检查动作。
- 350M 模型的动作词汇表更广，与 Sonnet 的对齐也更好，但需要模式约束。
- 两次运行都足够小，因此微调实验应当既便宜又快速。

对 WebBrain 而言，下一个有意思的实验不是继续按原样基准测试这些原始检查点，而是在浏览器规划器轨迹上对它们微调，然后重跑同一个冻结测试框架。如果能把 230M 或 350M 模型从 `get_accessibility_tree` 这个默认动作训练出来，并让它可靠地遵循模式，它就会成为更有意思的端侧规划器候选。

结论是：微型原始 LFM 还不是可用的浏览器规划器。这没关系。它们正是那种需要被微调成规划器的模型，而这次运行给了我们一份紧凑的"之前"图景。Liquid 新发布的 [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) 强化了这一判断：如果一个 230M 模型能在小约 33% 的同时表现得和 350M 检查点一样好，它就该成为微调实验的默认微型 LFM 目标。不过，若是不做微调、直接使用原始微型模型，Qwen 3.5 0.8B 仍是需要击败的事实标准。

标签：#LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
