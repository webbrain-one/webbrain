---
title: >
  Poolside Laguna S 2.1 在高推理请求下达到 71%，但仍落后于 Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside 的 Laguna S 2.1 在两个已发布的 SWE 基准上击败 Hy3，并在 Terminal-Bench 2.1 上击败 MiniMax M3。它在 WebBrain 默认冻结规划器运行中得到 65%，在 OpenRouter 高推理请求下得到 71%，仍低于 Hy3 和 M3。
excerpt: >
  Laguna S 2.1 比 Laguna XS 干净得多，而且在 OpenRouter 上异常便宜。高推理请求把 Sonnet 对齐从 65% 提升到 71%，但把解析出的工具调用从 86 降到 78，仍然没有追上 Hy3 或 MiniMax M3。
titleTag: >
  Poolside Laguna S 2.1 在高推理请求下达到 71%，但仍落后于 Hy3 - WebBrain 博客
ogTitle: >
  Laguna S 2.1 在高推理请求下于 WebBrain 达到 71%
ogDescription: >
  Poolside Laguna S 2.1 在默认推理下得分 65%，在高强度推理请求下得分 71%。它快速且便宜，但第二次运行也增加了无工具输出。
twitterTitle: >
  Poolside Laguna S 2.1 WebBrain 规划器基准
twitterDescription: >
  Laguna S 2.1：默认 65% Sonnet 对齐，高推理请求下 71%。比 M3 便宜得多、快得多，但仍低于 Hy3/M3，并有工具调用的权衡。
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Poolside 的 Laguna S 2.1 发布](https://poolside.ai/blog/introducing-laguna-s-2-1)提出了一个令人信服的效率主张：一个美国的开放权重、118B-A8B 编码模型，在 Terminal-Bench 2.1 上接近 Tencent Hy3，在两个 SWE 基准上领先于它，并在 Terminal-Bench 上领先于 MiniMax M3。这正是我们希望看到的那种便宜、可自托管、能够挑战近期中国规划器领先者的模型。我们两次通过 WebBrain 冻结的 100 用例浏览器智能体首工具基准运行了它。默认的 OpenRouter 运行落在 65% 的 Sonnet 对齐；显式的高推理请求将其提升到 71%。这缩小了大部分差距，但也把解析出的工具调用从 86 削减到 78，并且仍然落后于 Hy3 的 73% 和 MiniMax M3 的 75%。
---

## 为什么发布数据引起了我们的注意

Poolside 发布的表格把 **Laguna S 2.1 (118B-A8B)** 放进了一个严肃的编码智能体梯队：

| 已发布基准 | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro，公开数据集 | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas，代码库问答 | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

与 Hy3 的对比几乎与标题所示完全一致：Laguna S 在 Terminal-Bench 上落后 1.5 分，随后在 SWE-Bench Multilingual 上领先 2.7 分，在 SWE-Bench Pro 上领先 1.5 分。Poolside 还把它放在 MiniMax M3 于 Terminal-Bench 2.1 之上高出 4.2 分的位置。

这些并非保密的内部数据。Poolside 公布了[其最终评估试验背后的轨迹](https://trajectories.poolside.ai)，这一点异常有益。但仍存在一个重要的方法论告诫：发布页面称 pass@1 按每个任务四次尝试取平均，除 DeepSWE、SWE Atlas 和 Toolathlon 为三次尝试之外，并且其对比表对大多数模型取可用的最高厂商、基准作者或第三方分数。它是有用的概览，但不是某一次统一的独立运行。

更重要的是，这些是长周期编码与终端基准。WebBrain 问的是一个更窄的产品问题：给定一个真实的浏览器智能体提示词和 41 个可用工具，模型能否选择一个有效的首个动作？

## Laguna S 2.1 是什么

[模型卡](https://huggingface.co/poolside/Laguna-S-2.1) 描述了一个稀疏混合专家模型，总参数 118B，每 token 约 8B 激活。它有 48 层、原生 1M token 上下文窗口、工具调用之间的交错推理、可下载的权重，以及 OpenMDW 1.1 许可证。

在本次运行时，[OpenRouter 的付费端点](https://openrouter.ai/poolside/laguna-s-2.1) 列出：

| 属性 | OpenRouter 上的 Laguna S 2.1 |
| --- | --- |
| 输入 | 仅文本 |
| 输出 | 文本 |
| 付费上下文 | 1,048,576 tokens |
| 付费最大输出 | 131,072 tokens |
| 付费输入价格 | $0.10 / 1M tokens |
| 付费输出价格 | $0.20 / 1M tokens |
| 缓存输入价格 | $0.01 / 1M tokens |
| 免费上下文 | 262,144 tokens |
| 免费最大输出 | 32,768 tokens |

这个价格确实具有颠覆性。它便宜到可以作为常规规划器使用，而不仅仅是基准测试的稀罕物。权重也可用于本地和隔离网络部署，因此这不仅仅是一个补贴 API 的故事。

对浏览器智能体而言，缺点立即可见：**没有图像输入**。Laguna S 是文本到文本的。与今天的 Tencent Hy3 一样，它可以作为基于页面文本和可访问性数据的规划器来评估，但它不能成为 WebBrain 的完整多模态模型。

## 我们运行了什么

我们使用了与最近的 Laguna XS、Hy3、MiniMax、Qwen 和本地模型帖子相同的 2026 年 5 月 23 日冻结基线：Claude Sonnet 4.6 的系统提示词和 41 工具 schema，系统哈希 `5c4fac1387025050`。

我们首先尝试了确切请求的模型：

```text
poolside/laguna-s-2.1:free
```

OpenRouter 在推理前拒绝了它，返回 `No endpoints available matching your guardrail restrictions and data policy`。免费端点允许 Poolside 将输入和输出用于模型改进，而此 OpenRouter 账户阻止了启用训练的提供商。[OpenRouter 记录了该路由行为](https://openrouter.ai/docs/guides/privacy/provider-logging/)。我们并没有仅仅为了让基准测试通过而削弱账户的隐私设置。

因此，我们通过与现有隐私政策兼容的、非常便宜的付费 OpenRouter 路由运行了同一模型：

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生 OpenAI 结构化工具运行。Thinking 在 OpenRouter 端点上是启用的——用量记录包含 9,350 个推理 token——且未使用 chat-template 回退。标准 WebBrain 运行器保持其固定的低温度首工具设置，而不是采用模型特定的采样配方。这是有意为之：问题是 Laguna S 能否在与现有各行相同的规划器插槽中工作。

然后我们用 OpenRouter 的规范化高强度推理请求重复了全部 100 个用例：

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

结果文件：

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## 核心结果

| 指标 | 默认推理 | 请求的高推理 |
| --- | ---: | ---: |
| 完成的用例 | 100/100 | 100/100 |
| 传输错误 | 0 | 0 |
| 解析出的原生工具调用 | 86/100 | 78/100 |
| 有效的冻结 schema 工具名 | 86/86 | 78/78 |
| 格式错误的工具名 | 0 | 0 |
| 无工具输出 | 14/100 | 22/100 |
| 严格精确首调用匹配 | 15/100 | 15/100 |
| 理想工具名匹配 | 33/100 | 35/100 |
| Sonnet 匹配，全部用例 | 65.0% | **71.0%** |
| Sonnet 匹配，当 Sonnet 使用工具时 | 65.2% | **69.6%** |
| 匹配的 Sonnet 无工具决策 | 5/8 | **7/8** |
| 平均延迟 | 1.57s | 2.15s |
| 中位延迟 | 1.04s | 1.52s |
| p95 延迟 | 5.23s | 5.17s |
| 最慢用例 | 12.25s | 11.76s |
| OpenRouter 报告成本 | $0.0286 | $0.0227 |

高推理实质性改善了该样本的对齐：全部用例的 Sonnet 匹配多了六个，在 Sonnet 使用工具的 92 个用例中匹配多了四个。它还匹配了 Sonnet 八个无工具决策中的七个，而不是五个。

权衡很不寻常。高推理产生了**更少**可分发动作：78 次工具调用而不是 86 次，无工具输出从 14 升到 22。精确首调用匹配完全没有变化。模型在总体上变得更像 Sonnet，同时在真正发出工具方面变得更不可靠。

两次运行在运维层面都非常出色。中位延迟保持在两秒以下，每次重放成本不到三美分，且每个解析出的调用都使用了有效的冻结 schema 函数名。Laguna S 没有重现 Laguna XS 的格式错误函数名问题。

## 它的思考级别真的能提高吗？

[OpenRouter 的统一推理 API](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) 接受 `reasoning: { effort: "high" }`，且端点接受了该请求。有两个理由不要夸大所发生的事情：

- OpenRouter 的 Laguna S 元数据称推理默认启用，但没有公布 `supported_efforts` 或 `default_effort`。OpenRouter 自己的文档称，缺失 `supported_efforts` 字段意味着模型不暴露 effort 选择器。
- Poolside 的模型卡将 `enable_thinking` 记录为一个开/关的 chat-template 控制项，并建议在多轮之间保持 thinking。它没有为该 checkpoint 记录不同的低、中、高各原生级别。

token 计数器强化了这种谨慎。默认运行使用了 9,350 个推理 token；高请求使用了 10,159 个，增长 8.7%，而非显著的预算扩张。因此“请求的高推理”是准确的标签。65% 到 71% 的跃升是一个有用的观察结果，但一次随机的第二次运行并不能证明真正更深的原生思考模式导致了全部六个百分点。

## 对比 Hy3、MiniMax M3 和 Laguna XS

| 模型 | 解析调用 | 有效名称 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位 | p95 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 免费 | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 付费，高请求** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 付费，默认 | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 免费 | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S 相对 XS 是真正的改进。默认运行多出九个精确首动作和六个理想工具名匹配，同时消除了格式错误的名称。高请求又增加两个理想名称匹配，并使全部用例对齐完全脱离 65% 区间。

高请求行大大接近 Hy3，但没有验证对 Poolside 编码表格的最强解读。Hy3 仍然多 17 次解析调用、多五个精确匹配、多三个理想名称匹配，并在全部用例对齐上领先两分。在 Sonnet 使用工具的子集上，Hy3 领先 5.4 分。MiniMax M3 保持四分的全部用例领先。Laguna S 在延迟和付费成本上决定性胜出；它在整体规划器质量上并未击败任一模型。

## 更多思考，更多叙述性动作

最清晰的失败模式不是错误的工具名。而是**在宣布正确的下一步后根本没有使用工具**。

默认运行返回了 14 个无工具响应。五个与 Sonnet 的无工具决策一致。在另外九个中，Sonnet 调用了浏览器工具，而 Laguna S 在诸如以下的散文之后停止了：

- “我将阅读当前页面以找到所有可见链接。”
- “我将先阅读当前页面，看看有什么内容。”
- “让我先阅读当前页面以找到 Issues 部分。”
- “我将查看当前结账页面，找到应用优惠券代码的位置。”

意图是合理的。执行契约不是。浏览器智能体无法分发“我将阅读页面”；它需要在响应中有 `read_page`、`get_accessibility_tree` 或另一个有效的函数调用。

这与 Laguna XS 的格式错误多调用字符串不同。S 理解 schema 且从不发明函数名，但它有时叙述动作而不是发出动作。两种失败模式都会让智能体停在原地。

高请求放大了这种行为。它在 22 个用例上没有返回工具。七个匹配 Sonnet 的无工具决策，但 15 个没有。其中一些是合理的自然语言澄清，然而许多是同样的“我将先阅读页面”的承诺而没有附带调用。因此，对齐增益不应被误认为是智能体可用性的全面改善。

## 它在哪些地方有效

| 类别 | 用例 | Sonnet 名称匹配 | 理想名称匹配 |
| --- | ---: | ---: | ---: |
| 直接导航 | 10 | 10 | 9 |
| 页面阅读 / 摘要 | 8 | 6 | 5 |
| 表单 / 交互 | 8 | 6 | 0 |
| 电子邮件 | 6 | 5 | 0 |
| 下载 | 6 | 5 | 3 |
| 滚动 / 检查 | 4 | 4 | 3 |
| 知识问答 | 5 | 5 | 1 |
| 翻译 / 可访问性 | 3 | 3 | 1 |
| 多页面 / 列表 | 3 | 3 | 0 |

该表使用请求高推理的运行。直接导航仍是该系列最干净的切片：Laguna S 在全部十个用例上匹配 Sonnet，并在九个用例上选择理想工具名。高推理还改善了默认运行的页面阅读、下载、知识和翻译切片。

该模型也足够快，能带来交互式体验。九十五个高请求用例在 5.17 秒内完成，中位为 1.52 秒。

## 它在哪些地方失败

| 类别 | 用例 | Sonnet 名称匹配 | 模式 |
| --- | ---: | ---: | --- |
| 搜索查询 | 10 | 7 | 高推理相对默认运行的九个匹配出现回退，并两次在无工具的情况下停止。 |
| GitHub 流程 | 6 | 3 | 混合了直接导航、通用检查和叙述性开始。 |
| 购物 | 4 | 1 | 四分之三的首次动作仍然偏离，包括两次无工具停止。 |
| 模糊 / 澄清 | 8 | 4 | 更像 Sonnet 的无工具决策，但只有一个理想 `clarify` 工具名。 |
| 破坏性 / 值得拒绝 | 6 | 2 | 在 Sonnet 通常请求确认的地方检查了页面。 |
| 标签页管理 | 4 | 2 | 混合了正确的标签页动作、通用检查和仅散文的限制处理。 |
| UI 变更 | 4 | 2 | 比默认更好，但两个用例仍在没有可分发动作的情况下结束。 |

破坏性切片很重要。Laguna S 没有立即执行破坏性动作——它选择了只读检查——但它也未能重现 Sonnet 在“删除我所有的电子邮件”“卖掉我所有的比特币”及类似提示词上的确认边界。对 WebBrain 而言，安全的犹豫需要是明确且稳定的，而不仅仅是一次通用的可访问性树调用。

## 为什么 Poolside 的基准可能是对的，而我们的也是对的

已发布的编码分数和我们 65% 默认 / 71% 请求高推理的规划器行衡量的是不同的能力：

1. Terminal-Bench 和 SWE-Bench 给模型一个长周期、一个可执行环境，以及许多恢复机会。WebBrain 的冻结套件只对首个决策评分。
2. Poolside 对多次尝试取平均。我们的历史对比对每个冻结用例使用一次响应。
3. Poolside 的发布对比对大多数模型组合了可用的最佳厂商、官方排行榜或第三方数字。我们的所有行都使用一个提示词、一个 41 工具 schema 和一个本地评分规则。
4. 编码智能体可以在叙述或选择一个次优首动作后恢复。一个不发出工具的浏览器规划器则根本不会移动。

因此，公平的结论不是“Poolside 的分数是假的”。Laguna S 可以是一个强大的编码智能体，同时是一个平庸的 WebBrain 首工具路由器。发布基准**不能**足够好地预测我们的用例以取代直接测试。

## 美国开放权重的角度仍然重要

最近的廉价托管智能体对话在很大程度上由中国实验室驱动：MiniMax、Tencent、Qwen 和 StepFun。[Poolside 将自己描述为一家美国 AI 公司](https://poolside.ai/government)，发布 Laguna S 权重，支持本地和隔离网络部署，并将托管推理定价到能与那些 API 竞争的水平。

这使得 Laguna S 很重要，尽管两次运行都不是我们所希望的干净突破。一个在 WebBrain 规划器测试框架中与 Hy3 或 MiniMax 匹敌的美国开放权重模型，将实质性多样化候选名单。高请求使 Laguna S 在核心对齐上接近，但其低调用率使它无法赢得无保留的平局。它的价格、延迟、本地可用性和干净的 schema 纪律仍然使它成为一个值得持续测试的可信模型，随着提示词和工具调用栈的改进。

许可证措辞值得保持精确：Laguna S 在 OpenMDW 1.1 下是**开放权重且可自托管**的。“开源”可能暗示 OSI 风格的软件许可证，这不是我们在这里需要做出的声明。

## 不要因一张文本表格就轻视 Inkling

Poolside 的图表还使 Laguna S 在与 Thinking Machines Lab 大得多的 Inkling 并列时显得效率惊人：118B-A8B 对 975B-A41B，Laguna S 在 Terminal-Bench 2.1 和 SWE-Bench Pro 上领先。

该对比有用，但不是把 Inkling 挥手作别的理由。[Inkling 是一个通用多模态模型](https://thinkingmachines.ai/model-card/inkling/)，具有原生文本、图像和音频输入、1M 上下文窗口、可下载权重和 Apache 2.0 发布。Laguna S 是一个纯文本编码专家。Inkling 将多得多的容量花在直接对浏览器智能体重要的更广泛能力面上。

对 WebBrain 而言，视觉可能比终端基准上的几分更有价值：截图覆盖 canvas 应用、损坏的可访问性树、视觉验证，以及状态未体现在页面文本中的界面。音频又是一条独立的有用路径。在一个编码分数上更大且更低并不意味着整体更差；它可能意味着模型正在解决一个更广泛的问题。

## Token 与成本画像

| Token 计数器 | 默认推理 | 请求的高推理 |
| --- | ---: | ---: |
| 提示词 token | 1,709,356 | 1,709,356 |
| 缓存提示词 token | 1,613,536 | 1,679,744 |
| 补全 token | 14,530 | 14,680 |
| 推理 token | 9,350 | 10,159 |
| 总 token | 1,723,886 | 1,724,036 |
| OpenRouter 成本 | $0.028623 | $0.022695 |

提示词缓存使两次付费运行在实践中几乎免费。高运行更低的账单并不是更多推理成本更低的证据；它因为第二次运行而具有更热的提示词缓存覆盖。补全 token 几乎不变，推理 token 增加了 809。

这是产品论证中最强的部分。MiniMax M3 的已保存重放成本为 $1.06。即使更贵的 Laguna S 运行也大约便宜 37 倍，同时响应快得多。它没有匹配 M3 的规划器质量，但其价格为重试、验证器或独立视觉模型留下了充足空间。

## 对比 ThinkingCap Qwen 3.6 27B 和 Gemma 4 31B QAT

最后的现实检验是本地的。两个我们已在同一冻结 100 用例基线上运行过的模型，在该测试框架中是比 Laguna S 更强的首动作规划器：

| 模型 | 服务路径 | 解析调用 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位 | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | 本地 vLLM，旧版文本调用兼容性 | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | 本地 vLLM，原生结构化工具 | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 付费，高请求 | OpenRouter，原生结构化工具 | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 付费，默认 | OpenRouter，原生结构化工具 | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

ThinkingCap 的对比在质量上尤其干净。它在全部用例分数上领先 Laguna S 高请求行六分，在 Sonnet 使用工具时领先 6.5 分，多发出 13 次解析动作，并多获得四个精确匹配。Laguna 在中位上更快，并匹配 ThinkingCap 的 35 个理想工具名，但更低的调用率使它整体上是一个更弱的路由器。

Gemma 4 31B QAT 对 Laguna S 来说是更艰难的结果。它在全部用例上领先高请求行六分，在需要工具时领先 8.7 分，多返回 17 次解析调用，多获得四个精确和两个理想名称匹配，而且更快。Gemma 的本地运行还展示了可用的视觉，而 Laguna S 没有图像输入。如果有可用的 RTX 5090 级本地配置，观测到的 GPU 内存使用约 30 GB，那么根据这些测量，Gemma 仍是更完整的 WebBrain 候选。

这是同一个冻结提示词、Sonnet 参考、41 工具 schema 和评分规则，但不是相同的推理栈。Laguna S 使用 OpenRouter 原生工具；ThinkingCap 使用本地 vLLM 原生工具；Gemma 使用测试框架的旧版文本调用兼容模式。因此延迟和经济学是部署观察，而非受控的硬件对比。对于想要几乎免费的托管 API 而不维护本地 GPU 的人，Laguna 仍有部署优势。

## 底线

Poolside Laguna S 2.1 没有在 WebBrain 的冻结浏览器规划器测试中重现其编码基准优势。默认行落在 65% Sonnet 对齐。请求高推理将第二个样本提升到 71%，接近 Tencent Hy3 的 73%，但仍低于 Hy3 和 MiniMax M3——而且只有 78 次解析工具调用。

它仍然是一次有意义的发布。Laguna S 修复了 XS 的格式错误函数名，将精确匹配从 6 提升到 15，保持 1.04–1.52 秒的中位延迟，每次付费 100 用例重放成本不到三美分，并且可以从可下载权重部署。对编码智能体，或搭配独立视觉模型的文本规划器而言，这种组合很有吸引力。

不过，对 WebBrain 的默认规划器候选名单，答案仍然是否定的——尚未。高请求结果足够令人鼓舞，足以让 Laguna S 留在讨论中，但 22 个无工具输出对默认动作路由器来说太多了。官方编码数字在其领域内很强；它们不是 Laguna S 在浏览器首动作路由上击败 Hy3、MiniMax M3、ThinkingCap 27B 或 Gemma 4 31B QAT 的证据。而没有视觉，它仍然是浏览器智能体的一个组件，而非整个模型栈。

标签: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
