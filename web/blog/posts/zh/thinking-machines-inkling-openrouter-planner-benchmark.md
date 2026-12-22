---
title: >
  Inkling 让美国开源权重模型的回归真正走向多模态
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  我们在 WebBrain 固定的 100 例浏览器规划器基准上通过 OpenRouter 测试了 Thinking Machines Inkling，随后检验了其图像与音频理解能力。
excerpt: >
  Inkling 产生了 96 次有效调用，45 次选中理想工具，同时达到 73% 的 Sonnet 对齐度。最大推理并无助益——但可用的图像与音频输入使这款 975B 的美国开源权重模型异常完整。
titleTag: >
  Thinking Machines Inkling OpenRouter 规划器基准测试 - WebBrain 博客
ogTitle: >
  Inkling 让美国开源权重模型的回归走向多模态
ogDescription: >
  96 次有效调用、45 次理想工具选择、73% 的 Sonnet 对齐度，外加成功的图像与音频探测。我们对 Thinking Machines Inkling 的独立 OpenRouter 测试。
twitterTitle: >
  Thinking Machines Inkling：固定规划器、视觉与音频测试
twitterDescription: >
  96 次有效调用、45 次理想工具选择、73% 的 Sonnet 对齐度。最大推理并未改善结果，但 Inkling 的模态广度才是真正的看点。
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** 是一种不同类型的美国开源权重发布：975B 总参数、41B 激活参数、宽松的 Apache 2.0 许可证，以及原生的文本、图像和音频输入。在发布时，按总参数量计算它似乎是美国最大的开源权重模型，尽管这一标签取决于如何定义“美国”和“开源”。我们在 WebBrain 固定的 100 例首动作基准上运行了 OpenRouter 路径，用最大推理重复了测试，并加入了小型图像与音频探测。结果并不是新的规划器得分冠军，而是更有意思的东西：一个高度可解析、覆盖面广的模型，通常能命中正确的工具族，处理全部三种宣称的输入模态，并让近期美国开源权重的复兴显得远非纸上谈兵。
---

## Thinking Machines 发布了什么

[Inkling 的模型卡](https://thinkingmachines.ai/model-card/inkling/) 描述了一个 66 层的稀疏混合专家模型，具有 **975B 总参数和 41B 激活参数**。每一层激活 256 个路由专家中的六个，外加两个共享专家，并采用局部与全局注意力的混合结构。

| Inkling 规格 | 官方数值 |
| --- | ---: |
| 总参数 / 激活参数 | 975B / 41B |
| 训练数据 | 45T tokens |
| 输入模态 | 文本、图像、音频 |
| 输出模态 | 文本 |
| 官方上下文长度 | 最高 1M tokens |
| 许可证 | Apache 2.0 |
| BF16 部署要求 | 至少 2TB 显存 |
| NVFP4 部署要求 | 至少 600GB 显存 |

45T token 的预训练混合数据中也包含视频，尽管发布的接口接受的是文本、图像和音频，而非视频。在 OpenRouter 上，可用的路径暴露的是 **524,288 tokens** 的上下文，而不是完整的一百万 token 的头条数字。

这与近期许多开源发布存在重要区别。Inkling 并不只是一个把视觉适配器写在路线图上的文本模型。[Thinking Machines 的发布文章](https://thinkingmachines.ai/news/introducing-inkling/) 和线上 API 如今就提供图像与音频输入。音频输出不受支持；Inkling 倾听并以文本回答。

## 官方基准画像覆盖面广

Thinking Machines 明确表示 Inkling **并不是每个基准上最强的模型**。其主张在于广度：推理、编程、计算机使用、工具使用、视觉、音频以及可微调性，全部集于一个开源权重检查点之中。

摘自官方模型卡的部分独立结果：

| 官方评测 | Inkling |
| --- | ---: |
| Humanity's Last Exam，文本 | 29.7 |
| Humanity's Last Exam，工具 | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU 音频 | 77.2 |
| VoiceBench | 91.4 |

这些数字足以证明做一次独立智能体测试是合理的，但不应与我们的结果混为一谈。Thinking Machines 的评测使用 `effort=0.99` 和 `temperature=1.0`；编程轨迹最多可使用 256K tokens。WebBrain 固定的是一个短得多、也更具确定性的首动作问题。

## 我们测试了什么

我们使用了确切的 OpenRouter 模型 id：

```text
thinkingmachines/inkling
```

该路径宣称支持文本、图像和音频输入、结构化工具、推理控制以及 524,288 token 的上下文窗口。测试时，[OpenRouter 列出](https://openrouter.ai/thinkingmachines/inkling) 了一个供应商，价格为：

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

固定的 WebBrain 回放包含 100 条浏览器指令、41 个可用工具，以及与我们近期本地模型测试相同的系统提示词。每个模型必须选择其首个动作；它不会获得一条完整的浏览轨迹来弥补糟糕的开局。

我们保留了测试框架的默认设置：

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

这有意不是对 Thinking Machines 官方脚手架的复现。它回答的是一个更窄的产品问题：**托管模型能否可靠地派发 WebBrain 的首个浏览器动作？**

## 固定结果：有效，且通常命中正确的工具族

| 指标 | 默认推理 | 最大推理 |
| --- | ---: | ---: |
| 完成的请求 | 100 / 100 | 100 / 100 |
| API 错误 | 0 | 0 |
| 解析出的调用 | 96 | 95 |
| 符合 Schema 的有效调用 | 96 | 95 |
| 完全命中的理想动作 | 16 | 18 |
| 理想工具名 | **45** | 42 |
| 与 Sonnet 的工具名匹配（全部用例） | **73%** | 72% |
| 与 Sonnet 匹配（使用工具的用例） | **75.0%** | 72.8% |
| 延迟中位数 | 1.27s | **1.23s** |
| P95 延迟 | 3.78s | **2.85s** |
| 总耗时（并发 4） | 38.68s | 38.50s |
| 实际账户扣费 | $0.282 | $0.307 |

默认运行是更好的结果。最大推理多了两次完全命中，但少了一次解析成功的调用、三次理想工具名匹配、一次 Sonnet 匹配，并在使用工具的子集上低了 2.2 个百分点。它还产生了一个 7.84 秒的最差离群值。

更说明问题的是，所报告的推理用量几乎没有变化：默认运行全程约 4.55K tokens，而 `reasoning_effort=max` 下为 4.57K。对这些短小的派发任务而言，OpenRouter 的最大努力设置并没有引出明显更深入的推理过程——或者 Inkling 根本不需要。无论如何，**调高思考在这里并非自动升级**。

## 为什么有 45 次理想工具却只有 16 次完全命中的动作？

我们最严格的指标比较的是整个首个动作，包括其参数。Inkling 常常选对了预期工具，却选择了不同的 URL、查询词或参数形态。这带来了有用的工具名命中，却没有完全命中的动作。

模型的默认分布也显示出一种务实的偏好：

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

这是一个合理的浏览器智能体先验。Inkling 经常在行动前检查可访问性树，并在请求不够明确时使用专门的 `clarify` 工具。

歧义用例揭示了为什么单一头条分数无法说明全部情况。在八个歧义提示词中，Inkling 有七次选中了我们理想的工具名，但只有两次与历史上的 Sonnet 工具名匹配。在这些案例中的好几个里，主动向用户询问缺失信息是更可取的产品行为，即便它不同于参考轨迹。

因此我们的结论比 73% 的头条数字更为正面：**Inkling 具有极高的可派发性**。其剩余的首动作错误更多是参数与策略上的分歧，而非工具语法损坏。

## 一次有意为之的窄范围对照

用户要求我们不要把这件事变成又一场大范围的模型竞赛。因此我们只纳入两个相关的本地参照：ThinkingCap（一个 INT4 量化的 Qwen 3.6 27B 衍生模型）和 Gemma 4 31B QAT。

| 固定指标 | Inkling（经 OpenRouter） | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| 解析 / 有效 | **96 / 96** | 91 / 91 | 95 / 95 |
| 完全命中的理想动作 | 16 | **19** | **19** |
| 理想工具名 | **45** | 35 | 37 |
| 与 Sonnet 匹配（全部用例） | 73% | **77%** | **77%** |
| 与 Sonnet 匹配（工具用例） | 75.0% | 76.1% | **78.3%** |
| 延迟中位数 | 1.27s | 2.25s | **0.55s** |

这张表**并非同类对比**。Inkling 是 OpenRouter 上由供应商管理的远程路径，并发为四。ThinkingCap 和 Gemma 在本地以不同的量化方式、不同的并发水平、通过 vLLM 运行；Gemma 较早的那次运行还使用了旧式的文本调用路径，而非原生的结构化工具。

有用的结论有限但清晰。在 Sonnet 对齐度和完全命中的动作上，Inkling 都未能胜过两个本地参照。但在有效调用数量和理想工具选择上，它领先于两者。它的优势不是一次干净的基准横扫——而是可靠的结构化派发，加上宽得多的模态与上下文边界。

## 视觉与音频如今即可用

我们在固定的纯文本测试集之外加入了两个小型能力检查。这些是冒烟测试，不是替代性基准。

### 图像探测

我们发送了一张密码输入页面的截图，要求 Inkling 描述该页面并识别阻塞状态。它正确提取了账户标识，识别出空的密码字段，读取了校验错误，识别了复选框与导航控件，并得出结论：密码校验正在阻碍推进。

响应在 7.59 秒后开始，于 9.98 秒内完成。该路径报告的图像请求成本约为 **$0.0062**。

### 音频探测

我们合成了一段包含一个物体和一个四位数字代码的简短语音 nonce 消息，将 WAV 直接发送给 OpenRouter，并要求给出严格的一行式回答。Inkling 返回：

```text
OBJECT=lantern; CODE=7429
```

确切的代码和物体都正确。总延迟为 1.85 秒，报告成本低于 **$0.0005**。这只是一次干净的转写与指令探测，但它验证了生产路径确实接受并理解音频，而不只是宣称支持。

音频在这里是真正的差异化因素。无论是我们固定的规划器分数还是参数量，都无法捕捉这样一个价值：一个开源权重模型能够检查页面、聆听音频片段、进行推理并调用工具，而无需把任务分派给多个专门模型。

## 美国开源权重的格局已经改变

很长一段时间里，我们测试中成本最低、本地最实用的开源模型主要来自中国实验室。近期的美国发布终于让这一说法不再绝对。

Poolside 面向编程的模型是第一个强烈信号。我们的 [Laguna S 2.1 测试](/blog/poolside-laguna-s-openrouter-planner-benchmark/) 发现了一条极其便宜的 118B-A8B 路径，规划器行为可信。[Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) 将该公式扩展到 225B 总参数和 23B 激活参数。我们更早的 [Laguna XS 测试](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) 则远没有那么亮眼，所以这不是立场宣传：结果仍须经受独立测试的检验。

Inkling 以不同方向延续了这一趋势。Poolside 是运行时紧凑、编程优先、纯文本的。Thinking Machines 则发布了一个大得多的通才模型，具备图像与音频理解能力。它对普通工作站部署来说过于庞大，但它也是我们测试过的最完整的美国开源权重模型。

## 不容忽视的短板

Inkling 的广度并不能让权衡消失：

- **本地部署是基础设施量级。** BF16 至少需要 2TB 显存，NVFP4 至少需要 600GB，这远超桌面级设备，包括 RTX 5090。
- **OpenRouter 只有一条供应商路径。** 这降低了路由冗余，使托管体验依赖于单一后端。
- **音频只进不出。** 它能理解语音和声音，但不产生音频输出。
- **官方的一百万 token 上限并非托管上限。** OpenRouter 在我们的测试中暴露的是 524,288 tokens。
- **最大推理并未改善固定结果。** 默认设置略强且更便宜。
- **这不是我们档案中最好的首动作分数。** Inkling 的立论在于完整性与可靠的工具派发，而非基准桂冠。

相对于前沿托管模型，其定价颇具吸引力，但不属于 Poolside 的超低价类别。以每百万 token $4.05 计算，大量的输出会累积成本。我们固定的提示词受益于可观的供应商侧缓存读取；实际账户扣费差额为默认设置 $0.282、最大推理 $0.307。

## 结论

Inkling 通过了对于如此雄心勃勃的模型最重要的检验：它的广度是真实的。

它在没有 API 错误的情况下完成了每一个请求，产生了 96 次有效的结构化调用，比两个范围狭窄的本地参照更频繁地选中我们的理想工具，理解了一张真实的 UI 截图，并正确解码了一段合成音频指令。提高推理努力度并无帮助，而 73% 的 Sonnet 对齐度也并不能使它成为最好的 WebBrain 规划器。

这仍然是一次强劲的发布。Apache 2.0 权重、41B 激活参数、五十万 token 的托管上下文、视觉、音频以及扎实的工具使用的组合并不寻常。在 Poolside 更强的 Laguna 发布之后，Inkling 进一步证明：美国开源权重 AI 已不再缺席严肃模型的讨论。

固定结果目录：

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
