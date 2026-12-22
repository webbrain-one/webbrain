---
title: >
  两个 AI 差距正在缩小：美国开放权重模型与中国前沿模型
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  一次按共识排名、兼顾成本的 WebBrain 规划器测试，覆盖来自 OpenAI、Anthropic、Google、xAI、Poolside、MiniMax、Z.ai、DeepSeek、Thinking Machines、Qwen、Moonshot 和 Tencent 的十三个 OpenRouter 模型。
excerpt: >
  DeepSeek V4 Flash 和 Tencent HY3 在我们无参考模型的首动作共识中领先，Gemini 3.6 Flash 在有效调用上做到 100 战 100 胜，而 Poolside Laguna XS 成为一款极为廉价的美国开放权重竞争者。GLM-5.2 已发布的 Vision NVFP4 嫁接改变了它的模态叙事，Qwen 3.6 27B 仍然是我们面向 RTX 5090 的实用之选。
titleTag: >
  中美开放权重与前沿模型基准测试 - WebBrain 博客
ogTitle: >
  两个 AI 差距正在缩小：我们的十三模型规划器基准测试
ogDescription: >
  十三个 OpenRouter 模型、1,300 次可对比调用、没有参考模型做裁判：共识质量、延迟、模态、架构、参数量与真实测试成本。
twitterTitle: >
  十三模型规划器测试：两个 AI 差距正在缩小
twitterDescription: >
  DeepSeek 与 HY3 领跑共识；Gemini 运营上无可挑剔；Laguna XS 强化了美国开放权重；Qwen 27B 仍是 RTX 5090 之选。
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **两个差距正在同时缩小。** Thinking Machines 和 Poolside 的美国开放权重发布，终于让"廉价、可自托管模型"这场讨论不再一边倒。在前沿一侧，中国实验室把 Kimi K3、GLM-5.2 这类模型推到非常接近 Claude、Gemini、Grok 和 GPT 所占据的运营地带。我们在同一份 100 用例的 WebBrain 浏览器规划器负载上测试了十三条 OpenRouter 路由，然后在不把 Sonnet 5——或任何单个模型——当作裁判的前提下为它们排名。结果令人鼓舞、情况复杂，而且比单数字排行榜有用得多：廉价的中文文本规划器在首动作共识上领先，Gemini 3.6 Flash 异常干净，激活参数极小的 Poolside Laguna XS 是一项货真价实的美国性价比成果，Kimi K3 几乎追平 Sonnet 5 的调度可靠性，而 Qwen 3.6 27B 仍然是我们会放进单卡 RTX 5090 工作站的模型。
---

## 简要结论

我们通过同一份 WebBrain Chrome 规划器负载发送了 **1,300 条可对比的请求**——每个模型 100 条。十三组结果全部完成，没有出现最终的 API 错误。我们没有去衡量"与 Claude Sonnet 5 的对齐程度"，而是在每个用例上把每个模型的规范化首个动作与其余十二个模型逐一比对。

主要发现：

- **DeepSeek V4 Flash 0731 按精确动作的同侪共识排名第一**，紧随其后的是 Tencent HY3。在我们测试的路由上，两者都是极其廉价的纯文本规划器，因此这并不是一份完整的浏览器智能体排名。
- **Claude Sonnet 5 仍然是最干净的调度者**，按更简单的评测框架指标衡量：98 个符合 schema 的动作和 47 次理想工具名选择，两项都是全组最佳。由于没有报告任何 prompt 缓存读取，这次重放它还花费了 $7.22。
- **Gemini 3.6 Flash 是运营层面的意外。** 它发出了 100 个符合 schema 的调用，在精确同侪共识中排名第四，并在接受文本、图像、视频、音频和文件的同时保持了 1.96 秒的中位延迟。
- **Poolside Laguna XS 2.1 是美国开放权重阵营的意外。** 这个 33B 总参数/3B 激活的文本模型排名第七，中位响应时间 1.15 秒，重放花费 $0.073。它的参数精度仍有待提升，但这一行已经不再只是新奇条目。
- **Kimi K3 仍然是中国前沿差距正在缩小的最有力证据。** 它产生了 97 个有效调用和 44 次理想工具选择，接近 Sonnet 的 98 和 47，同时在 86 个用例上与 Sonnet 的工具家族一致。它在这里表现较慢，而且所测 OpenRouter 路由的标价并不便宜。
- **MiniMax M3 仍然是我们眼中平衡最好的"类 Claude"高性价比通才**，尽管在这项狭窄的首动作测量中它并不是最接近 Sonnet 的模型。它同时具备 1M 上下文、图像与视频输入、23B 激活参数的 MoE、2.85 秒的中位延迟，以及 $0.504 的重放成本。
- **GPT-5.6 需要的是两轮测试，而不是直接否定。** Luna 尤其是 Terra 频繁选择 `get_accessibility_tree`，这是一个谨慎的观察步骤，而这个只考察首动作的评测框架会对其扣分。在这个框架之外，我们对 GPT-5.6 的实践经验相当强；仅仅删掉那些 tree 行仍然会引入选择偏差。
- **Qwen 3.6 27B 仍然是我们单卡 RTX 5090 的首选。** 它是本组中唯一的稠密 27B 模型，可以被实际量化后放进 32GB 消费级 GPU，支持视觉与视频，并且避免按 token 计费的 API 成本。它当前的 OpenRouter 条目存在 schema 上的粗糙之处，因此本地部署仍然受益于参数校验。

这些结论都与具体部署方式相关。纯文本规划器、多模态云端智能体和私有单 GPU 智能体是不同的产品。单一的全局排名隐藏的比揭示的更多。

## 这十三个模型到底是什么

在模型讨论中，"开源"一词经常被宽泛使用。我们只对可下载的 checkpoint 使用**开放权重**，并把托管的闭源模型单独区分开。下表的参数量来自各实验室公开的模型卡；破折号表示开发者没有为那一具体模型发布可靠的参数量。

| 模型 | 实验室 / 访问方式 | 架构 | 总参数量 / 激活参数量 | 所测路由支持的输入 |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI，美国，闭源 | 未公开 | — / — | 文本、图像、文件 |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax，中国，开放权重 | 稀疏注意力 MoE | 428B / ~23B | 文本、图像、视频 |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic，美国，闭源 | 未公开 | — / — | 文本、图像、文件 |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google，美国，闭源 | 未公开 | — / — | 文本、图像、视频、音频、文件 |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI，美国，闭源 | 未公开 | — / — | 文本、图像、文件 |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside，美国，开放权重 | 混合注意力 MoE | 33B / 3B | **仅文本** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai，中国，开放权重 | MoE + MLA + DSA | 744B / 40B | **所测路由仅文本** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek，中国，开放权重 | MoE | 284B / 13B | **仅文本** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines，美国，托管预览；权重待发布 | MoE | 276B / 12B | 文本、图像、音频 |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | 阿里巴巴 Qwen，中国，开放权重 | **稠密** | 27B / 27B | 文本、图像、视频 |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI，中国，开放权重 | MoE | 2.8T / 104B | 该路由支持文本与图像；官方 checkpoint 为多模态 |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI，美国，闭源 | 未公开 | — / — | 文本、图像、文件 |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent，中国，开放权重 | MoE | 295B + 3.8B MTP / 21B | **仅文本** |

参数表解释了为什么"小"可能具有误导性。Laguna XS 只从 33B 的 checkpoint 中激活 3B 参数。Inkling Small 尽管只激活 12B 参数，却是一个总参数 276B 的 MoE。DeepSeek 在 284B 中激活 13B，HY3 在 295B 中激活 21B，MiniMax M3 在 428B 中大约激活 23B。Kimi K3 属于另一个基础设施量级：总参数 2.8 万亿，激活 104B。Qwen 是反方向的异类：全部 27B 稠密参数都参与计算，但整个模型足够紧凑，量化后单机本地推理是可行的。

它同样说明了为什么不能直接把 DeepSeek 和 HY3 宣布为最好的两款浏览器模型。它们所测的路由接收的是文本化的页面状态和工具 schema，但无法查看截图。Laguna XS 也是纯文本的。GLM-5.2 所测的 OpenRouter 路由是纯文本的，尽管已发布的 Vision NVFP4 checkpoint 改变了它更广义的部署叙事。Gemini、Grok、MiniMax、Sonnet、Inkling、Qwen、Kimi 以及 GPT-5.6 路由拥有更宽的输入面。**本次基准测试没有向任何模型发送图像、视频、音频或文件**，因此多模态属于产品背景，而不是一项被计分的好处。

## 我们跑了什么

这是 commit `7182c21f` 时存在的**全量档位（full-tier）**、非冻结的规划器测试套件：每个模型 100 个 Chrome 首动作用例，48 个可用的 Act 工具，原生结构化工具调用，且不保存请求体。[10 月 6 日的 Ling 3.1 重放审计](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) 修正了早先 41 个工具的数字；被锁定的源码为这些 Act 模式用例导出 48 个工具。

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

代码检出点很重要。最初的十个模型我们是在 commit `7182c21f` 上运行的，随后从 `origin/main` 快进了仓库。加入 Laguna XS、Grok 和 Gemini 时，我们发现 Chrome 的 prompt/工具源码已经改变。因此我们在一个 detached 的 `7182c21f` worktree 中重跑了这三个模型，并在十三模型对比中只使用那些带 `-7182` 的结果目录。原始文件保留了运行元数据；我们不会把 pull 之后的样本混入排名。

"非冻结"这一点同样重要。早先的 WebBrain 文章使用 2026 年 5 月的冻结基线，并常常报告与保存下来的 Sonnet 参考结果的一致度。本次运行使用的是一个被锁定的代码检出点，而不是那份历史冻结快照。它适合把这十三次同负载运行彼此对比，而不适合把它们的百分比拼接进旧的冻结表格。

最后，这是一项首动作测试。它考察的是模型是否调度了正确的开局工具和参数。它不允许模型浏览二十轮、从一次谨慎的观察中恢复、解读截图、执行代码，或在看到工具结果后修订计划。这些不是脚注；它们会实质影响 GPT-5.6、多模态模型以及长程智能体专长型模型。

## 共识排名，而不是 Sonnet 排名

在每个用例上，我们把一个模型与其余十二个模型逐一对比。主分数是这 **1,200 次成对比较**中两个模型选择了相同的规范化完整动作（工具名加规范化参数）的比例。次分数只比较工具名。

这是留一法共识。当另一个模型被评分时，Sonnet 只贡献一张同侪票，与其他所有模型一样，不能给自己打分。没有任何模型被特殊指定为参考。

| 排名 | 模型 | 精确动作共识 | 工具名共识 | 符合 schema / 已发出 | 理想工具 | 精确理想 | 中位数 | p95 | 重放成本 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

共识并非真值。十二个模型可能共享同一种糟糕的习惯，而一个真正更好的模型也可能有充分理由持不同意见。这就是表中保留评测框架那两列确定性的"理想工具"和"精确理想"的原因。话虽如此，要回答"这些模型集体上怎么看？"，共识远比把 Sonnet 5 悄悄定为宪法式标准要好得多。

一致度信号不是噪声。十三模型中有 **100 个用例中的 30 个**选择了相同的工具家族。73 个用例上至少有十三分之十达成一致。只有一个用例的首位工具家族只得到五个或更少模型的支持，且没有任何用例在多数上出现平票。平均多数支持为十三分之 10.89 个模型。

一些成对之间的工具家族一致度尤其高：

| 模型对 | 相同工具家族 |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

这就是前沿层面的核心结果。Kimi K3 和 Sonnet 5 在 100 个 prompt 中的 86 个上独立选择了相同的首个工具。Grok 和 DeepSeek 也有 86 次选择了相同的工具家族，尽管它们精确的规范化动作只匹配了 47 次。工具家族共识与参数精度是两种不同的能力。

## DeepSeek 与 HY3 领先；Gemini 改变了中段

DeepSeek V4 Flash 是最干净利落的性价比意外。它在精确动作共识上排名第一，发出 90 个有效调用，命中 39 个理想工具名，并以 1.56 秒的中位延迟收尾。完整的 100 次调用重放只花了五美分。它 39.63 秒的最大值是一个孤立的尾部离群点；p95 保持在 5.24 秒。

HY3 是更稳当的第二名结果。它比 DeepSeek 低 3.5 个共识百分点，选出 41 个理想工具，且没有 schema 无效的输出。重放花费 $0.246，仍然便宜到可以放在重试机制或校验器后面使用。

当三个新的同侪模型加入共识池后，Sonnet 上升到第三。它仍然拥有最强的简单调度记录：98 个有效调用和 47 次理想工具选择。Gemini 3.6 Flash 紧随其后排名第四，它是全组唯一达到 100/100 调用率的模型，中位延迟 1.96 秒，p95 为 3.71 秒。

按精确共识，GLM-5.2 上升到第五，但保留了全组最佳的精确理想计数 20。它速度很快，中位延迟 1.73 秒，p95 紧凑到 4.44 秒。有三次调用未通过 schema 校验，因为 accessibility filter 中包含一个多余的引号—`visible"`—这是一个很小的生成缺陷，但如果调用方不校验参数，就会造成严重的生产后果。

DeepSeek 和 HY3 有一个共同的重要短板：**它们所测的路由是纯文本的**。它们可以基于 URL、可访问性树、抽取出的页面文本和先前的工具状态进行规划，但当 canvas 应用、图表、损坏的可访问性树或截图中包含决定性信息时，它们不能作为 WebBrain 唯一的模型。Gemini 可以。GLM 所测的路由不行，但它单独的 Vision NVFP4 checkpoint 让这一局限不像初看那样具有结构性。

## Gemini 3.6 Flash 与 Grok 4.5

[Google 的模型页面](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) 把 Gemini 3.6 Flash 描述为一个生产级模型，具备 1,048,576 token 的输入窗口、文本/图像/视频/音频/PDF 输入、函数调用、结构化输出、思考，以及预览版的计算机使用能力。我们的 OpenRouter 样本异常干净地验证了它的调度面：发出 100 个调用，100 个符合 schema 的调用，36 次理想工具选择，14 次精确理想，没有 API 错误。

Gemini 仍在 59 个用例上首选 `get_accessibility_tree`。在它的 41 个直接动作用例中，它有 36 次选出了理想工具—87.8%。它的 59 次观察调用中有 46 次与同侪多数一致。这一画像更像是一个默认策略偏好在行动前刷新状态的快速模型，而不是一个薄弱的路由器。两轮评测可能会实质提升它表现出的质量，正如我们对 GPT-5.6 的预期。

[Grok 4.5](https://x.ai/news/grok-4-5) 则不同。它在精确共识上排名第十，但在工具名共识上以 79.7% 排名第二。它通常在**采取哪一类动作**上达成一致，然后在参数上出现分歧。该路由产生了 94 个有效调用、36 个理想工具名、17 次精确理想、2.61 秒的中位延迟，以及 $2.274 的重放成本。它的 49 次 accessibility-tree 调用中有 45 次与同侪多数一致。它是一个连贯、快速的前沿规划器，但这份首动作参数得分并不支持把它排在靠前位置。

## Kimi K3 就是前沿差距的结果

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) 体量巨大：总参数 2.8T，激活 104B，93 层，以及 1M 上下文的架构。该路由在 100 个用例中的 97 个上以有效工具调用完成，44 次选出理想工具，并在 86 个用例上与 Sonnet 的工具家族一致。

Sonnet 在基础调度指标上仍然领先—98 个有效调用和 47 个理想工具—并且在这个样本中它的中位延迟快了超过三秒。Kimi 的 7.54 秒中位延迟和 26.15 秒 p95 是全组最慢的。但质量差距已经不再是层级性的。在这个任务上，Kimi 看起来像一个服务画像更差的前沿多模态同侪，而不是另一个模型档次。

成本需要谨慎措辞。Kimi 的**实测重放成本**是 $1.563，Sonnet 是 $7.222，但这并不意味着 Kimi 的标价更低。测试时，OpenRouter 上 Kimi 的标价是每百万输入/输出 token $3/$15，而 Sonnet 5 享有 $2/$10 的推广价。Kimi 的运行把 91% 的 prompt token 报告为缓存读取；Sonnet 一个都没报告。这次工作负载的账单对 Kimi 有利，是因为该路由缓存了重复的工具 schema 输入，而不是因为它的标称 token 价格更低。

正是这一区别，让我们同时列出标价和实测成本。

## MiniMax M3：仍然是平衡最好的"类 Claude"高性价比通才

从主观的产品视角看，我们仍然认为 MiniMax M3 是这组里最有吸引力的**类 Claude 高性价比通才**。这不等于声称它赢了这张表。

实测的首动作数据并没有让 M3 成为最接近 Sonnet 5 的模型。它们在 69 个用例上选择了相同的工具家族，在 49 个用例上选择了相同的规范化动作。本次运行中，Kimi、GLM、HY3 和 DeepSeek 与 Sonnet 的工具家族一致度都更高。

M3 的论据更宽：

- 总参数 428B，但每个 token 只激活约 23B；
- 所测路由支持文本、图像与视频输入；
- 约一百万 token 的上下文；
- 2.85 秒的中位延迟；
- 发出 89 个调用，其中 86 个符合 schema；
- 实测重放成本 $0.504。

三次 schema 失败让推荐无法毫无保留：一个无效的 `extract_data` 枚举、在需要字符串时给出对象值的 `clarify` 选项，以及一个无效的 `press_keys` 键。这些问题可以通过校验和重试修复。更重要的是，M3 提供的能力面比那些纯文本领先者宽得多，而成本只有 Kimi 实测重放的约三分之一，中位响应快了 2.6 倍。

因此，基于证据的表述是：**M3 不是共识冠军，在首动作上也不是最接近 Sonnet 的，但它在类 Claude 智能体行为、多模态、延迟、上下文和托管成本之间仍是总体平衡最好的选择。** 更长的轨迹、文本质量、视觉工作和恢复行为需要另一套基准测试。

## GPT-5.6 是谨慎，而不是单纯失败

原始排名把 GPT-5.6 Luna 和 Terra 放在最末。但在更广泛的使用中，它们的观感并非如此。在我们自己的日常实践经验中，一旦 GPT-5.6 能够检查状态、接收工具结果并继续一条轨迹，它的表现就非常好—常常是极好。这一观察是轶事而非基准得分，但它是解读这个评测框架的重要背景，因为该框架恰好在模型第一次要求更多状态时就停止。

| GPT-5.6 路由 | 首选 `get_accessibility_tree` | 直接动作用例 | 直接动作中的理想工具 | 直接动作中的精确理想 |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

这套测试的理想首动作从不是 `get_accessibility_tree`；它期望模型基于 prompt 中已有的状态采取行动。GPT-5.6 却常常要求一份新的可访问性快照。其他模型也常有同样倾向：Luna 的 54 次 tree 调用中，有 43 次的观察步骤与同侪多数一致。Terra 的 80 次中有 46 次一致。Gemini 的 59 次中有 46 次一致，Grok 的 49 次中有 45 次一致。"先看树再动手"的谨慎并非 OpenAI 独有；这个测试设计系统性地奖励立即行动的模型。

如果把这些行剔除，数字会不会变好？机械地看，会：Luna 在它选择直接动作的 46 个用例上理想工具率变成 69.6%，Terra 在 20 个用例上变成 60%。但这是**在看到模型答案之后再挑选用例**。它奖励低覆盖率，也无法揭示这两个模型在收到 tree 之后会做什么。

正确的后续做法是一次容忍观察的两轮评测：

1. 把 `get_accessibility_tree` 接受为一个临时的读取步骤；
2. 返回一个确定性的或真实的 tree 结果；
3. 对下一个动作、总延迟、总 token 数，以及这次额外观察是否改变了决策进行评分。

还有一处值得披露的 API 错配。[OpenAI 的推理指南](https://developers.openai.com/api/docs/guides/reasoning) 指出，推理模型通过 Responses API 而非 Chat Completions 能获得更好的智能与性能，并建议在多次函数调用之间传递 reasoning items。我们测试的是 OpenRouter 上兼容 Chat Completions 的 `openai/gpt-5.6-luna-pro` 和 `openai/gpt-5.6-terra-pro` 路由，没有使用显式的 reasoning-effort 覆盖，并在首动作处停止。低排名对**这个测试位**是真实的；它不是 GPT-5.6 在完整智能体中或在 OpenAI 直接技术栈中表现不佳的证据。我们的实践经验指向相反方向。

不过 Luna 仍然很有意思。OpenAI 把 Luna 这一档定位为高效的大批量工作，而它的 OpenRouter 路由 100 次调用总共只花了 $0.228。如果两轮测试能把那些谨慎的观察转化为好的动作，Luna 可能成为这组里最经济的托管规划器之一。

## 可靠性：API 完美交付不等于工具完美交付

十三组可对比的结果集都完成了每一个 HTTP 请求，没有最终的 API 错误。这异常干净。工具层面的调度则不那么一致。

| 模型 | 未发出工具 | schema 无效调用 | 主要缺陷 |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | 多为带引号或格式错误的 accessibility `filter`；一个无效键 |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | 无效的枚举/选项/键值 |
| GLM-5.2 | 11 | 3 | accessibility filter 中有多余引号 |
| Poolside Laguna XS 2.1 | 11 | 1 | 无效的 `press_keys` 键 |
| Inkling Small | 16 | 0 | — |

"未发出工具"不是 API 故障。它意味着模型用散文作答，或者在没有调度结构化动作的情况下停止。视 prompt 而定，这可能是合理的边界行为。schema 无效的动作则不同：对人类来说意图可能显而易见，但严格的智能体无法安全执行它。

Qwen 的九次校验失败是这套测试中最大的运营警示。多数是把 `visible` 加了引号的 accessibility filter 变体，这说明一个紧凑的适配层修复就能挽回这一行的大部分表现。在该修复存在之前，智能体应当做校验、只归一化无歧义的值，并重试，而不是把格式错误的参数交给浏览器。

## 成本：标价与工作负载价格讲的是两个故事

以下是测试时可见的 OpenRouter 标价，随后是保存响应中 `usage.cost` 的实际求和。价格会变化，即使模型 slug 不变，供应商路由或缓存策略也可能变化。

| 模型 | 每 1M token 输入 / 输出 | 报告为已缓存的 prompt token | 实际 100 次调用成本 |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 推广价 | **0%** | **$7.222** |

十三次可对比重放总共花费 **$17.065**。仅 Sonnet 就占这份账单的 42.3%。DeepSeek 以 Sonnet 实测成本 0.7% 的代价交出了最高的精确共识得分，但这个比例高度依赖 DeepSeek 96.8% 的缓存读取占比和 Sonnet 的零。

实操层面的成本教训更窄：

- 在这条路由上，面对重复 schema 的文本规划，DeepSeek 便宜得惊人。
- Laguna XS 同样令人瞩目：第二便宜的重放、1.15 秒的中位延迟，以及一条真正有竞争力的共识记录。
- 即使没有报告到巨大的缓存收益，HY3 的低标价依然有效。
- 如果两轮观察流程能验证它的行为，Luna 是一条可信的低价路由。
- Gemini 把全组唯一的 100/100 有效调用记录与完整的输入多模态结合在一起，而工作负载成本处于表中游。
- M3 占据了一个有用的中间位置：便宜、多模态，且比 Kimi 更快。
- Grok 很快，在工具家族层面也连贯，但它 $2.274 的重放在这里没有换来顶级的精确动作共识。
- Kimi 的实测账单远低于 Sonnet，但在 Sonnet 的临时推广价之下，它的标价更高。
- 本地 Qwen 有硬件和电力成本，但没有按量计费的 API token 账单，也没有供应商侧的数据通路。

## GLM-5.2 Vision 是真正的生态胜利

本次测试中的 OpenRouter `z-ai/glm-5.2` 路由是纯文本的。但 [Baseten 的 GLM-5.2-Vision-NVFP4 checkpoint](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) 比"视觉可能会来"这种猜测性脚注重要得多。它是一个已发布、可查询的视觉-语言工件，通过一个新训练的 49.5M 参数 PatchMerger 投影器，把 Kimi-K2.6 的 MoonViT-3d 塔装到冻结的 GLM-5.2 文本骨干上。模型卡说明 744B 总/40B 激活的 GLM 骨干和视觉塔都没有被修改。

这对 GLM 的生态是一次重大胜利。该 checkpoint 提供标准的 OpenAI 多模态消息示例、1M 最大上下文、MIT 许可，以及现成的 SGLang/Baseten 部署文件。它证明了一个强大的纯文本推理骨干可以在不重训整个模型的情况下获得视觉。

部署仍然是基础设施量级：约 **466GB**，仅限 Blackwell，1M 上下文需要 8×B200，256K 需要 4×B200。它不是我们计分的那条 OpenRouter 路由，不是单卡 RTX 5090 模型，我们也没有跑它的视觉基准。因此它在表中不获得任何数值上的加分。

在这方面，DeepSeek V4 Flash 和 HY3 相对 GLM 输在产品广度：它们所测的路由是纯文本的，而我们没有可指出的同等已发布视觉 checkpoint。GLM 的方法暗示，对它们而言类似的冻结骨干视觉嫁接在技术上可能可行。那是一个推断，不是已交付的能力。在 checkpoint 和评测出现之前，这一生态优势属于 GLM。

## 美国开放权重重回讨论桌

Laguna XS 2.1 让"美国开放权重"的说法具体得多。[Poolside 的模型卡](https://huggingface.co/poolside/Laguna-XS-2.1) 描述了一个 33B 总参数、3B 激活的 MoE，具有 40 层、256 个专家加一个共享专家、262K 上下文、可下载的量化版本，并可在 36GB 内存的 Mac 上本地运行。在我们这份同负载运行中，它在精确共识上排名第七，产生 88 个符合 schema 的调用，中位响应 1.15 秒，成本 $0.073。

这是一条效率极高的记录。它只是一个文本到文本的编码专长模型，理想工具只被选中 31 次，精确理想动作只有五次。有一个 `press_keys` 参数不符合 schema。所以 Laguna XS 不是通用浏览器模型，也不是参数精度冠军。然而，它是这一批模型中第一个同时具备竞争力、速度快、本地可行且托管几乎免费的紧凑美国开放权重模型。

Inkling Small 在精确共识上排名第十一，发出 84 个工具调用，不是得分冠军。它的意义在于另一种能力面：一个 276B 总/12B 激活的开放权重预览，支持文本、图像和音频输入，在所测托管路由上中位延迟 1.05 秒，重放成本 $0.243。Thinking Machines 表示会在测试完成后发布全部权重。

它也不是孤例。我们早先的 [全尺寸 Inkling 测试](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) 验证了图像与音频输入，并发现一个极易解析、覆盖面广的模型。Poolside 的 [Laguna S 2.1 测试](/blog/poolside-laguna-s-openrouter-planner-benchmark/) 展示了一个极其廉价的 118B-A8B 美国编码模型，而 [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) 在 225B-A23B 规模上修复了 S 的大部分"不发工具"问题。

较早的 Laguna S 和 M.1 记录来自冻结套件，不能按数值插入这张共识表。Laguna XS 不同：我们在本文使用的完全相同的 `7182c21f` 负载上重跑了它，所以它的第七名位置可以直接对比。六个月前，廉价开放权重智能体的话题由 Qwen、MiniMax、Tencent、DeepSeek、StepFun 和 Z.ai 主导。Thinking Machines 和 Poolside 如今为美国开发者提供了在多个规模上、带不同模态取舍的可信可下载选项。

差距正在缩小。它**尚未消失**。中国开放权重模型占据前两名，并在前九中占六席，而 Kimi 提供了最强的开放权重多模态前沿记录。但 Poolside 现在有一个 $0.073 的美国模型，在精确同侪共识上位于 MiniMax M3 和 Kimi K3 之间。就在几代之前的模型上，这在廉价智能体市场还难以想象。

## 中国前沿模型正在缩小另一个差距

第二个差距在中国实验室与领先的美国闭源前沿 API 之间。本次测试提供了三类不同的证据：

1. **Kimi K3 几乎追平 Sonnet 的调度可靠性**，在 86% 的用例上与其首个工具一致，同时仍是开放权重且多模态。
2. **GLM-5.2 在精确理想计数上领先所有模型**，在同侪共识中排名第五，并且如今拥有可信的已发布视觉路径—尽管此处测试的 OpenRouter 路由是纯文本的，且有三次 schema 失败。
3. **DeepSeek V4 Flash 和 HY3 把很强的规划器一致度转化为大宗商品价格的推理**，同样带有纯文本的局限。

这是趋同，不是等同。Sonnet 仍拥有最好的理想工具名计数。Gemini 是唯一有 100 个有效调用的模型，排名第四；Grok 很快，且有 79.7% 的工具家族共识。GPT-5.6 被这个单轮设计低估了，在我们经验性的多步使用中表现好得多。视觉、音频、计算机使用轨迹、编码恢复、安全边界、多语言文本和供应商可靠性，都可能逆转一次部署选择。

话虽如此，"中国模型更便宜但明显低一档"已经不再是一个有用的默认判断。在首动作规划上，领先的中国开放权重路由是同侪，只是带有不同的模态与服务取舍。Kimi K3 和 GLM-5.2 让前沿差距明显变窄；DeepSeek 和 HY3 让每一个托管竞争者的经济学处境更艰难。

## 每类任务我们会部署什么

| 部署需求 | 我们从本组中的选择 | 原因 |
| --- | --- | --- |
| 最便宜的托管文本状态规划器 | **DeepSeek V4 Flash** | 最高的精确共识、1.56s 中位延迟、$0.050 重放 |
| 保守的纯文本备选 | **Tencent HY3** | 共识排名第二、41 个理想工具、schema 干净、标价低 |
| 闭源多模态调度可靠性 | **Claude Sonnet 5** | 98 个有效调用和 47 次理想工具选择 |
| 快速的闭源多模态回路 | **Gemini 3.6 Flash** | 100 个有效调用、共识排名第四、1.96s 中位延迟、输入模态广泛 |
| 开放权重多模态前沿 | **Kimi K3** | 97 个有效调用、44 个理想工具、与 Sonnet 86% 的工具一致度 |
| 平衡最好的"类 Claude"高性价比通才 | **MiniMax M3** | 图像/视频、1M 上下文、23B 激活、不错的延迟与实测成本 |
| 紧凑的美国开放权重文本/编码规划器 | **Poolside Laguna XS 2.1** | 33B/3B 激活、1.15s 中位延迟、$0.073 重放、可本地量化 |
| 基础设施量级的开放权重视觉 | **GLM-5.2 Vision NVFP4** | 真实已发布的视觉嫁接，但需要 4–8 块 B200 GPU，且本次未计分 |
| 支持音频的预览路由 | **Inkling Small** | 文本、图像与音频，276B 总/12B 激活的 MoE 规模；权重待发布 |
| 需要两轮复测的大批量路由 | **GPT-5.6 Luna** | 标价很低；在排除谨慎观察之后，直接动作往往合理 |
| 单张 RTX 5090、私有且离线 | **Qwen 3.6 27B 量化版** | 稠密 27B、多模态、32GB 级本地部署可行 |

最后一行值得强调。**Qwen 3.6 27B 仍然是这组里最适合跑在消费级 RTX 5090 机器上的模型。** 这次新的 Qwen 结果用的是 OpenRouter，而不是我们的本地 GPU，所以它的延迟不构成硬件对比。这条硬件建议也参考了我们早先的 [本地 Qwen 3.6 27B NVFP4 规划器运行](/blog/qwen36-27b-nvfp4-planner-benchmark/)，当时该模型在原生结构化工具下达到了 1.76 秒的中位延迟。

这个模型并不完美。托管全量套件那行有九个 schema 无效的调用，而一个 27B 稠密模型需要 4-bit 级的量化而非 BF16，才能在 32GB GPU 上为 KV 缓存和并发留出可用空间。但表中没有任何 284B–2.8T 的 MoE 是现实的单卡替代方案。Qwen 放弃了一些托管前沿质量，换来的是隐私、离线可用、可预测的边际成本、多模态，以及一个个人真正能拥有的部署。

## 结论

这份基准测试没有产出一个普适的赢家。它产出的是一张有意思得多的地图。

DeepSeek V4 Flash 和 Tencent HY3 在无参考模型的首动作共识上领先，但它们所测的路由是纯文本的。Claude Sonnet 5 仍是理想工具领先者，同时实测重放成本最高。Gemini 3.6 Flash 排名第四，拥有完美的 100 次调用有效性记录和广泛的多模态能力。GLM-5.2 排名第五，在精确理想动作上领先，并从 Baseten 已发布的 Vision NVFP4 嫁接中获得了一次重大生态优势。Kimi K3 在调度行为上已足够接近 Sonnet，使中国前沿的趋同变得具体可见，尽管它更慢，且标价不便宜。MiniMax M3 仍然是我们眼中平衡最好的"类 Claude"多模态高性价比通才。

GPT-5.6 那种"先取树"的谨慎行为，要求任何人在得出宽泛的能力结论之前先做一次公平的两轮测试。这不是外交辞令：GPT-5.6 在我们经验性的多步使用中表现非常好，而 OpenAI 明确建议优先使用 Responses API 而非 Chat Completions，以提升推理模型的智能与性能。首动作结果识别出一个值得测试的评测框架策略错配，而不是对这个模型家族作出的判决。

地缘政治层面的结论应当同样精确。**美国与中国的开放权重生态正在靠近**，因为 Laguna XS 如今以一个 33B/3B 激活、$0.073 的文本规划器身份排名第七，而 Inkling 提供了多模态的广度。中国生态在这张特定的规划器表中仍然领先，并拥有更强的开放权重多模态前沿。与此同时，**中国实验室正在缩小前沿模型差距**：Kimi K3 逼近 Sonnet 的动作可靠性，而 GLM、DeepSeek 和 Tencent 让强规划能力便宜得多。Gemini 出色的第四名记录和 Grok 很高的工具家族共识表明，美国闭源阵营也没有原地踏步。

对于托管系统，应按模态、延迟、缓存行为和工具可靠性来选择—而不是国籍或某一个基准数字。对于消费级工作站，答案更简单：**Qwen 3.6 27B 仍然是这里对单张 RTX 5090 最有说服力的模型。** 它不是最大的，也不是得分最高的路由。它是那种能力、模态、所有权和硬件需求恰好汇聚在一台人们真的能放在桌子底下的机器上的模型。

## 原始结果

已提交的结果目录为：

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

派生出的无参考排名、token 总量、延迟分位数和成本求和保存在：

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

这些文件中不保存请求体或 API 密钥。

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
