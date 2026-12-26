---
title: Ling 3.1 Flash 对比 DeepSeek、HY3、GLM-5.2 与 Laguna XS：推理免费，重试代价高昂
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: 在大量应对 Novita 限流恢复之后，Ling 3.1 Flash 完成 100 个固定规划器用例，工具族一致性达 80.7%，精确操作一致性为 32.8%，产生 92 次有效调用，报告成本为零。
excerpt: Ling 在工具族一致性上领先，并在理想工具数量上超过四个纯文本参照模型，但在精确操作一致性上落后。其免费的 Novita 通道在整个基准测试与诊断活动中需要 298 次限流响应。
titleTag: Ling 3.1 Flash 规划器基准测试对比 DeepSeek、HY3、GLM 与 Laguna XS - WebBrain 博客
ogTitle: Ling 3.1 Flash 参加 WebBrain 纯文本规划器基准测试
ogDescription: 一项针对 DeepSeek V4 Flash、Tencent HY3、GLM-5.2 与 Laguna XS 2.1 的固定全层级工具调用测试，包含实测覆盖率、延迟与成本。
twitterTitle: Ling 3.1 Flash 对比四个纯文本浏览器规划器
twitterDescription: 相同的固定规划器输入、历史同侪模型与原始 OpenRouter 证据。首操作一致性与参数有效性分别测量。
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash 完成了全部 100 个规划器用例，报告推理成本为零，但获得这些响应十分困难。** 在扩展后的十四模型池中，它以 **80.7% 的工具族一致性** 领先，产生 **92 次符合 schema 的有效调用**，并选择了 **42 个理想工具**。其 **32.8% 的精确操作一致性** 落后于全部四个纯文本参照模型，成功请求的 **中位数为 3.19 秒**。首轮运行只返回 15 个响应；需要大量重试才能完成。这是一个有用的文本规划器结果，但在所测试的免费通道上存在严重的服务限制。

## 一条新的纯文本通道

[OpenRouter 收录了 Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash)，称其为 inclusionAI 于 10 月 2 日发布的 **560B 总参数 / 25B 激活参数的混合推理 MoE**。该通道接受文本并返回文本，具备 **262,144 token 的上下文** 和原生函数调用能力。其 10 月 6 日捕获的 Novita 端点列出 **输入与输出 token 价格均为零**。它支持 `tools` 和 `tool_choice`，但不支持 `response_format`。

这使它成为基于无障碍树与提取文本工作的浏览器规划器的一个有趣候选。该通道无法接受截图。25B 激活参数数量描述的是每个 token 的计算量；完整的 560B 模型仍需要大量存储与内存。

我们的对比聚焦于 [中美开源模型前沿差距基准测试](/blog/american-chinese-open-model-frontier-gap-benchmark) 中的四条纯文本通道：**DeepSeek V4 Flash 0731、Tencent HY3、GLM-5.2 与 Poolside Laguna XS 2.1**。MiniMax M3 对于更广泛的智能体仍是有用的补充参照，尽管其受测通道也接受视觉输入。本规划器套件中的每个请求都只包含文本；没有任何模型收到截图或视频。

## 重建匹配的测试

主排名使用 **八月的全层级检出 `7182c21f`**。我们还将 [Ling 3.0 Flash VL 对比](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) 中的模型纳入下方一个独立的历史表格。该测试使用五月冻结的接口，因此其百分比不进入八月排名或十四模型一致性池。

八月的运行省略了请求体。我们从精确固定的载荷构建器、站点适配器、工具定义与问题中重建了全部 100 条消息及其工具 schema，并保存了一个重放快照。我们还归档了该检出的理想操作评分标准。Ling 的新原始用例文件同时保留了其请求与 API 响应。历史请求的完全字节一致性无法证明，因为这些请求体从未被存储。

**只有 Ling 是 10 月 6 日的新运行。** 对比模型保留了它们 8 月 2 日的结果。这些是跨不同服务日期的匹配重建输入，基础设施、缓存状态与价格可能不同。

来源审计发现 **48 个 Act 工具**，纠正了旧文章中 41 个的计数。全部 100 个问题都是 Act 模式用例，因此每个新请求都使用 **0.15 的温度** 与 **4,096 token 的输出预算**。我们通过 OpenRouter Chat Completions 发送原生结构化工具，不使用推理努力度覆盖或兼容性提示。每请求超时为 180 秒。

该测试捕获一个响应且不执行任何工具。模型可以在行动前选择一个合理的观察，却仍错过评分标准中的规范首步。这是首操作规划器对比，而非对已完成浏览器任务、视觉推理或长会话中恢复能力的衡量。

## 每个分数的含义

**精确操作一致性** 将首个工具名称与参数同其他模型在同一用例上的结果进行比较。归一化会递归排序对象键；它保留参数值、数组顺序、额外参数与显式默认值。两个无工具响应彼此一致。请求失败不提供模型操作。

**工具名称一致性** 忽略参数，只比较开头的工具族。**理想工具** 与 **精确理想** 使用已归档的确定性评分标准，独立于同侪池。散文式响应不获得理想工具积分。**Schema 有效 / 已发出** 检查工具是否存在及其参数是否满足已归档的 JSON Schema；仅派发一次调用并不能确立有效性。

在引入 Ling 之前，我们从 1,300 个已保存的用例文件中复现了全部十三个原始模型的精确操作与工具名称一致性百分比，以及它们的已发出、有效、理想名称与精确理想计数。一致性衡量的是相互一致而非正确性：一种被广泛共享的习惯仍可能是薄弱的第一步。

## 对比：工具选择强，精确一致性弱

我们将 Ling 加入原有的十三模型同侪池并重新计算每一行。每个模型现在拥有 **十三个其他同侪与 1,300 次比较**，而非原来的十二个同侪与 1,200 次。全部十四模型仍是同侪，包括纯文本表格之外的模型。因此这些更新后的一致性百分比与旧文章不同。中位数也一致地重新计算为两个中间观测值的平均；p95 使用最近秩方法。

| 模型 | 精确一致性 | 工具一致性 | 有效 / 已发出 | 理想工具 | 精确理想 | 中位数 | p95 | 报告成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash，新增** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3，多模态参照 | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

每行包含 100 个推理响应。Ling 的 93 次已发出调用全部是原生的；七个响应不包含解析出的工具调用。没有一个达到输出 token 上限。成本汇总了已保存的响应级 `usage.cost` 字段；Ling 的每个响应都有成本记录。MiniMax 作为补充参照展示，而非四条纯文本通道之一。

**按精确一致性，Ling 在十四模型中排名第十二，同时领跑工具族一致性。** 这些结果可以并存。它通常选择其同侪所选择的动作族，然后提供不同的参数。它在这五条纯文本通道中还拥有最高的理想工具数量，尽管对 HY3 仅领先一个用例，不足以支撑广泛的能力主张。GLM 保持更强的精确理想结果，为 20 对 Ling 的 15。

成对结果让这一区别更容易看清：

| 与 Ling 比较的对象 | 相同工具族，/100 | 相同精确操作，/100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

分歧的一个重要来源是无障碍树深度。Ling 在 43 个用例上以 `get_accessibility_tree` 开头。其中八次调用只使用 `filter: "visible"`，而十九次还指定了 `maxDepth: 10`，其余则选择不同深度或过滤器。额外的有效参数会降低精确一致性，却不会让调用不安全。该分数衡量整个被提议的操作，包括这些选择。

存在一个真实的 schema 缺陷：**用例 092 发出 `press_keys({key: "m"})`**，但 `m` 不在所发送工具定义的 key 枚举内。我们保留原始响应并将该调用标记为无效。其余 92 次已发出调用满足已归档的 schema。这支持在智能体中进行参数校验，即使原生派发覆盖率很高。

## 可用性：100 个响应耗费 398 次记录请求

新密钥认证成功。OpenRouter 的错误将 Novita 的 **上游共享池** 判定为临时限流。一个最小文本探针与一次新连接检查也返回 HTTP 429，因此问题超出某个特定的浏览器问题。

首轮套件运行使用三并发以及 runner 名义上的用例后 10 秒延迟选项。我们归档了全部 100 个结果，然后以 **30 秒退避与每用例最多十次重试** 恢复失败用例。第一轮恢复使覆盖达到 91 个用例。最后一轮恢复其余九个。每个用例保留其首次成功推理；重试针对被拒绝的请求。

| 活动阶段 | HTTP 请求 | 推理响应 | HTTP 429 响应 |
| --- | ---: | ---: | ---: |
| 首轮套件运行 | 100 | **15** | **85** |
| 整个基准测试加上可用性诊断 | **398** | **100** | **298** |

在 398 次记录请求中，**390 次属于基准测试轮次，八次属于可用性诊断**。三个计时基准轮次总计 **41.2 分钟**，包括 runner 延迟与重试退避，但不包括设置、诊断与进程之间的间隔。表格中的 3.19 秒中位数只衡量成功的最终 HTTP 尝试，包括网络与生成时间。它不描述调用者在反复失败中等待多久。

这是结果中最大的实际限制。免费的 token 价格有助于批量实验，但浏览器智能体仍需要及时的响应。历史对比运行在其测试日期没有 API 错误或重试即完成。这是跨不同日期与基础设施的观察，而非模型可靠性的永久排名。

## 零成本仍需服务与缓存背景

Ling 的 100 个响应报告 **2,444,290 个 prompt token**、**19,095 个 completion token**，以及 completion 用量中的 **14,888 个 reasoning token**。API 报告 **2,308,288 个缓存 prompt token**，即 prompt 总量的 **94.4%**。所有响应都将 Novita 标识为提供方，其 `usage.cost` 总和为 **$0**。

被捕获的通道在 10 月 6 日列出 prompt 与 completion 费率均为零。因此免费价格结果来自所提供的端点费率，而大量报告的缓存份额仍与延迟相关。它不确立未缓存的速度测量或未来价格保证。对比中的历史账单也反映其各自的缓存条件与八月价格。

在参照模型中，DeepSeek 仍然便宜，其保存的 100 响应重放花费五美分，并以更低的中位数拥有更强的精确一致性。Laguna XS 最快，为 1.15 秒，其保存的运行花费七美分。Ling 比二者都选择更多理想工具并发出更多 schema 有效调用，但其精确操作一致性更低，且受测通道需要大量重试恢复。HY3 的中位数更慢，而 GLM 产生更多精确理想操作。

该结果给了 Ling 一个明确理由去做进一步测试：**在零观察 token 账单下具备良好的工具族选择与广泛的原生派发**。它也提出一个明确的部署问题：一条容量更稳定的通道是否保留该行为。这次免费共享池运行提供了令人鼓舞的规划器证据，但其首轮可用性太弱，不足以推荐它作为唯一的同步浏览器智能体端点。

## Ling 3.0 Flash VL、Nex 与更早的 MiniMax 运行

**10 月 7 日更新：** 这些是早前 Ling/Nex 对比的保存结果，在此加入供评估两代模型的读者参考。它们使用 **100 个纯文本规划器用例、5 月 23 日冻结的 prompt、41 个工具与已归档的五月理想操作评分标准**。没有发送截图，包括对 Ling 3.0 Flash VL。其参照一致性列将工具名称与 **一个模型，即 Claude Sonnet 4.6** 比较，而非上文十四模型的成对一致性。

| 模型 | 运行日期 | 原生调用 / 100 | 精确理想 / 100 | 理想工具 / 100 | 与 Sonnet 工具名称对齐 | 中位数 | 报告成本 / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 10 月 5 日 | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 10 月 3 日 | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 10 月 3 日 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3，五月冻结运行 | 6 月 21 日 | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

在这一五月协议内，Ling 3.0 VL 比 Nex Pro 或 MiniMax 给出更多精确理想操作与理想工具名称，并拥有最低的观察中位数与账单。Nex Pro 发出更多原生调用，而 MiniMax 更常与 Sonnet 的工具选择对齐。Ling 的账单包含大量 prompt 缓存与 Novita 的促销费率；它不是未缓存的价格比较。

Nex mini 的通道 **在推理前以 HTTP 404 拒绝了全部 100 个请求**，因为它无法接受结构化工具。一次经过认证的 10 月 5 日检查复现了该拒绝。其质量、推理延迟与账单仍 **未评分**，而不是将那些路由错误计为错误的模型答案。

这张较旧表格中的原生调用计数是派发覆盖率，而非八月表格中的 schema 有效计数：Ling 3.0 在其 90 次原生调用中有一个已保存的参数 JSON 格式错误。两个 MiniMax 行代表不同日期的运行与不同接口。因此，将 Ling 3.1 的 15 个精确理想操作直接与 Ling 3.0 的 22 个比较，不能确立模型代际之间的退步。

[五月对比报告与原始运行溯源](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) 可复现此表格。完整的协议讨论保留在 [Ling 3.0、Nex 与 MiniMax 文章](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) 中。

## 证据与复现

[Ling 原始用例](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) 与 [分析工件](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) 随本文附上。完整输入保存在 `test/llm/freeze/full-replay-7182c21f.json` 中。准备脚本从固定的 Git 修订版本重建它们，并记录源文件、问题与评分标准的 SHA-256 哈希。

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

在进程环境中设置 `OPENROUTER_API_KEY` 后，runner 可以重放那些输入。分析 README 记录了实时运行的节奏与重试配置。已保存的请求与报告中不含 API 凭据。

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

标签：#Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
