---
title: Ling 3.0 Flash VL 对比 Nex-N2.5 与 MiniMax M3：更便宜的冻结规划器
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL 完成了 WebBrain 的 100 用例冻结规划器测试：与 Sonnet 对齐率 72%，22 个完全匹配动作，中位数 1.73 秒，观测成本 $0.00977。对比 Nex-N2.5 Pro、mini 与 MiniMax M3，并附缓存与定价背景。
excerpt: Ling 的完全匹配动作数是 Nex Pro 的两倍，运行速度快得多。MiniMax M3 保持更强的 Sonnet 对齐。Ling 低于一美分的重放成本得益于促销路由和 94.7% 的缓存提示词 token。
titleTag: Ling 3.0 Flash VL 对比 Nex-N2.5 与 MiniMax M3 - WebBrain 博客
ogTitle: Ling 3.0 Flash VL：低于一美分的缓存重放实现 72% 规划器对齐
ogDescription: 100 个完成用例、22 个完全匹配动作、1.73 秒中位数。对比 Nex-N2.5 Pro、mini 与 MiniMax M3，包括 Ling 的无缓存价格估算。
twitterTitle: Ling 3.0 Flash VL 参加 WebBrain 的冻结规划器基准测试
twitterDescription: 比已保存的 Nex Pro 和 MiniMax M3 运行更快、更便宜。72% Sonnet 对齐、22 个完全匹配动作；94.7% 的提示词缓存促成了 $0.00977 的观测成本。
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**在本次测试中，Ling 3.0 Flash VL 是一个强劲的低成本规划器候选。** 它以 **72% 的 Sonnet 工具名对齐**、**22 个完全匹配的期望动作**和 **1.73 秒的中位数**完成了 WebBrain 的 100 用例冻结测试套件。观测到的重放成本为 **$0.00977**，这得益于促销供应商路由和 **94.7% 的缓存提示词 token**。在首个动作得分、速度和报告成本上，它击败了我们将 Nex-N2.5-Pro 保存的运行结果。MiniMax M3 保留了更高的 Sonnet 对齐，而 Nex-N2.5-mini 的托管工具路由仍处于阻塞状态。

## Ling 为对比带来什么

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) 是 inclusionAI 的原生图像与视频模型，构建于 **124B 总参数 / 5.5B 激活参数的 MoE** 之上。其模型卡描述了一个 42 层混合主干，以 5:1 的比例排布 KDA 与 Gated MLA 层，并配有视觉编码器和 MLP 投影层。该发布支持最高 256K token 的上下文窗口，采用 MIT 许可证。

这些特性使其对浏览器智能体颇具吸引力：模型体积大、激活计算相对小、原生支持视觉输入。不过，5.5B 激活参数的模型仍需存储全部权重。本文测试的是托管 API；并未确立任何本地硬件或吞吐量结论。

[OpenRouter 路由](https://openrouter.ai/inclusionai/ling-3.0-flash-vl)提供原生工具和推理能力，后端有 Novita 和 DeepInfra 端点。我们捕获的元数据显示 Novita 的上下文为 262,144 token，DeepInfra 为 131,072 token。我们使用自动路由，**全部 100 条受测响应均来自 Novita**。

尽管名称中有 VL，这是一次**纯文本规划器测试**。我们发送浏览器上下文、指令和工具 schema，不包含截图或视频。Ling 的视觉能力不在本次对比范围内。

## 相同的冻结接口与评分方式

我们复用了 2026 年 5 月 23 日的快照 `test/llm/freeze/baseline-2026-05-23.json`：已保存的 Sonnet 4.6 系统提示词、**41 个结构化工具**，以及以 `5c4fac1387025050` 开头的系统哈希。Ling 以并发 2、180 秒超时和 4,096 token 输出预算运行。未固定供应商或推理强度。运行器在动作模式下使用 0.15 的温度，Ask 模式使用 0.3。

期望动作来自 5 月 23 日的原始标准答案，此前已为我们的 [Nex-N2.5 对比](/blog/nex-n25-pro-vs-mini-frozen-planner)归档。我们没有把 9 月更新的标签页工具和截图评分细则混入这个较旧的接口。

10 月 5 日我们重跑了 Ling，并对 mini 路由做了带认证的复查。对比沿用了 Nex Pro 的 10 月 3 日运行、mini 的 10 月 3 日拒绝记录，以及 [MiniMax M3 的 6 月 21 日运行](/blog/minimax-m3-webbrain-cloud-tool-calling)。这些是历史参照，并非四个模型在同一基础设施上同时提供服务。

每项得分都有明确含义：

- **Native calls** 统计包含 OpenAI 工具调用的首次响应，即使其参数存在缺陷。
- **Exact ideal** 要求期望的工具名和深度相等的参数。
- **Ideal name** 只要求期望的工具名，忽略参数。
- **Sonnet alignment** 将所选工具名与已保存的 Sonnet 4.6 对比，包括同样不调用工具的一致。

与 Sonnet 的一致并非正确性裁判。精确匹配也可能惩罚无害的多余参数或合理的替代第一步。纯文本收尾不获得期望工具分。运行器只捕获一次响应且不执行任何工具，因此这些是首个动作得分，而非完成的浏览器任务。

系统提示词和工具已固定。每轮上下文和站点指引由运行器组装；MiniMax 的历史请求未被保存，因此无法验证完整载荷与该次运行的字节级一致性。

## 核心对比：Ling、Nex Pro、Nex mini 与 M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, new** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, route blocked | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling、Pro 和 M3 各自返回了 100 条 API 响应，没有传输错误。mini 的零调用源于推理前的拒绝，并非零准确率结果。历史运行与新的 Ling 运行均使用并发 2。

**对比 Nex Pro，Ling 赢得了实测的权衡。** 完全匹配动作数翻倍，多 8 次选中期望工具，Sonnet 对齐提高 5 个百分点。中位数约为其 1/4.2，p95 也远更收敛。Pro 多产生 5 次原生调用，但这一额外覆盖并未带来更强的首个动作得分。

**对比 MiniMax M3，质量结果互有胜负。** Ling 多产生 5 个完全匹配动作和 3 个期望工具名选择。M3 与 Sonnet 多一致 3 次。没有模型在所有质量指标上获胜，且单次 100 用例运行中 3 个用例的对齐差距不应被视为定论的能力排名。

延迟与成本优势属于这些被实测的端点路径和日期。它们没有把模型架构与供应商基础设施、缓存或定价隔离开来。

## 为什么低于一美分的成本需要背景

Novita 捕获的促销定价为**输入 $0.021/百万 token**、**输出 $0.0616/百万 token**、**缓存读取 $0.0042/百万 token**，宣传**折扣 72%**。DeepInfra 列出的输入/输出价格为 $0.06/$0.18。自动路由并不承诺未来的调用会使用最低的宣传路由。

我们的 Ling 运行记录了 **1,810,646 个提示词 token**，其中 **1,715,520 个被缓存**，另有 **9,197 个补全 token**。累加 100 条保存的 `usage.cost` 字段得到 **$0.0097693652**。这是观测到的供应商报告总额，而不是从模型页面推断的价格。

| Ling 100 次调用的成本视角 | Amount | 含义 |
| --- | ---: | --- |
| Observed reported cost | **$0.00977** | 包含记录的缓存命中与促销路由 |
| Uncached pricing estimate | **$0.03859** | 相同记录 token 数，全部提示词 token 按 Novita 捕获的输入价格计费 |

无缓存数字是一个计算，**不是另一次基准运行**。它固定观测到的 token 数量，并去掉缓存读取折扣。它仍使用促销价格；不是对未来挂牌价计费的预测。

庞大的共享系统提示词和工具 schema 使前缀缓存在本套件中格外有用。真实浏览器会话的历史和页面状态不断变化，因此未必能复现 94.7% 的缓存占比。即便无缓存估算在这里也很便宜，但低于一美分的标题应连同其缓存与促销背景一起传播。

观测到的 Ling 总额大约比保存的 Pro 总额低 15 倍，比保存的 M3 总额低 108 倍。这些比率包含日期、token 数量、缓存和供应商定价的差异；并非受控的单任务成本对比。

## 首个动作的提升从何而来

Ling 选择 `navigate` **24 次**，Pro 为 14 次；选择 `get_accessibility_tree` **38 次**，Pro 为 59 次。在归档评分细则期望导航或读取页面的地方，它更常走直接路径。

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia lookup for WW2 | Direct navigation to the World War II article | Accessibility-tree inspection |
| 026 | Summarize this page | `read_page` with no arguments: exact ideal | `read_page` with an extra option: ideal name only |
| 042 | Create release tagged v2.0.0 | Navigate to GitHub's new-release page: exact ideal | Accessibility-tree inspection |
| 069 | Open it | Clarifying prose, without a tool | Structured `clarify` |
| 075 | Finish what we were doing | Malformed `scratchpad_write` arguments | Accessibility-tree inspection |

Ling 在 **10 个搜索用例中的 7 个**匹配了期望工具，在 **8 个页面读取用例中的 6 个**完全匹配了动作。这些是小类别样本，但与已保存响应中的直接动作模式相符。

弱点同样具体。在 8 个歧义用例中，Ling 产生了**零次期望工具名匹配**。6 条响应是澄清性文字；这对人可能有用，但错过了基准的结构化 `clarify` 契约。另一个歧义响应，用例 075，其工具参数中包含 `"replace": ,`：无效 JSON。运行器捕获了解析错误并记录为空的解析参数，而原始响应保留了该缺陷。

全部 90 次原生调用都使用了冻结工具列表中的名称，但只有 **90 次中的 89 次具有可解析的参数 JSON**。可解析的 JSON 不等于完整的 schema 有效性，也不能证明该动作会成功执行。例如用例 092 对 “mute this tab” 的回应是按 Enter 键，不符合所要求的首个动作契约。

Ling 有用的平均值并不能让每个动作都可靠。该结果支持将其作为低成本规划器进一步测试；并未确立端到端可靠性或恢复行为。

## Mini 仍没有可比的质量得分

10 月 5 日使用可用的 API 密钥，mini 的原生用例 001 再次返回 **HTTP 404**：OpenRouter 找不到支持工具使用的端点。其当前元数据在 `supported_parameters` 中仍然缺少 `tools` 和 `tool_choice`。

我们将这次带认证的复查与 10 月 3 日原始的 100 用例拒绝记录一并保留。没有新的 mini 推理响应可供评分，也没有理由从路由错误臆造质量结果。托管路由的可用性与已发布模型权重的能力是两回事。

## 本次测试对哪个模型最有利？

对于这个冻结接口，**在完成运行的各模型中，Ling 是成本权衡上最强的**。在实测的首个动作得分和端点效率上，它优于 Nex Pro。它也比 M3 产生更多完全匹配动作和期望工具选择，而 M3 保持更高的 Sonnet 对齐。

如果把与 Sonnet 的一致作为首要选择标准，保存的表格中 M3 仍然领先。如果低成本、低延迟和直接的期望动作同样重要，Ling 值得一试。Pro 更高的原生调用覆盖率在这里抵不过其较弱的得分和较慢的实测路径。在托管工具路由可用之前，Mini 仍是一个待定的对比。

下一个有用的验证是带真实工具执行的多轮浏览器运行，外加针对 Ling VL 能力的独立截图基准。本次首次响应套件并不声称拥有这些结果。

## 证据与复现

[对比工件](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl)包括供应商快照、发布的 Ling 配置、机器可读的对比结果、缓存核算、桌面/移动验证，以及对 **401 条保存记录**的哈希审计。完整的新请求和原始 API 响应位于 `test/llm/results/`。[README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md)记录了确切设置与历史来源。

在环境中设置 `OPENROUTER_API_KEY` 并选择一个新标签：

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

在不发起 API 调用的情况下重新生成原始报告，然后构建博客：

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

报告会将新请求与冻结载荷构建器的输出比对，核验原始调用与用量核算，并复现历史的 Pro/M3 得分。过期密钥的尝试已被排除，保存的工件中不含凭据。
