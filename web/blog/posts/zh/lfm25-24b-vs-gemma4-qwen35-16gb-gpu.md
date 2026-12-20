---
title: >
  仅 2.45B 激活：16 GB GPU 上的 LFM 2.5 24B 对比 Gemma 4、Qwen 3.5 与 Ternary Bonsai 2
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  我们在 100 个冻结的浏览器规划器用例上测试 LFM 2.5 24B、Gemma 4 26B、Qwen 3.5 9B 和 Ternary Bonsai 2 27B，比较工具选择、思考与视觉。
excerpt: >
  Liquid 的极小激活路径逼近成熟的规划器，但 Ternary Bonsai 2 改变了我们的推荐：一个约 6 GB 的语言模型实现了 77% 的 Sonnet 一致率和 17 次精确动作。
cardTitle: >
  16 GB GPU：LFM 2.5、Gemma、Qwen 与 Bonsai 2
titleTag: >
  LFM 2.5 对比 Gemma、Qwen 与 Bonsai 2：16 GB GPU 基准测试 - WebBrain 博客
ogTitle: >
  16 GB GPU 上的 LFM 2.5 24B 对比 Gemma、Qwen 与 Ternary Bonsai 2
ogDescription: >
  完全相同的冻结请求，每个模型 100 个用例。Bonsai 在 Sonnet 一致率与精确动作上领先；Qwen 3.5 以一个用例的优势领先预期工具选择。思考、视觉与内存单独考量。
twitterTitle: >
  16 GB GPU 上的 LFM 2.5 对比 Gemma、Qwen 与 Ternary Bonsai 2
twitterDescription: >
  我们对每个模型重放 100 个冻结请求。Ternary Bonsai 2 达到 77% 的 Sonnet 一致率和 17 次精确动作，改变了我们的 16 GB GPU 推荐。
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI 不断为我们提供重新审视本地模型的理由。其小巧的 LFM 3 系列模型在同等规模下展现出令人印象深刻的能力：在我们的[发布日对比](/blog/lfm3-vl-2b-vs-webbrain-compass-vld)中，LFM3-VL-2B 在九项通用视觉与文本测试中赢了六项，胜过我们基于 MiniCPM 的 Compass 模型。

那么 Liquid 稍早发布的最大型号呢？

**LFM 2.5 24B-A2B 存储 240 亿参数，而每个 token 仅激活约 24.5 亿。** 这让它成为消费级硬件上一个有意思的挑战者。我们用最初的冻结浏览器规划器基准，将它与两个成熟的 WebBrain 候选——**Gemma 4 26B-A4B 与 Qwen 3.5 9B**——进行了对比测试。

对于拥有 16 GB GPU 的用户，最新模型是否值得取代那些旧日宠儿？我们来看看它们的表现。

我们还加入了第四个候选：**Prism ML 的 Ternary Bonsai 2 27B**，它是 **Qwen3.8-27B** 的深度量化版本，而 Qwen3.8-27B 是我们评估过的面向浏览器工作最强的开源权重模型之一。Qwen3.8 早已确立了强劲的[本地浏览器视觉基准](/blog/tiny-vision-models-qwen38-reference)；Bonsai 追问的是：在远为激进的权重压缩之下，这个模型的实用性还能保留多少。

三值压缩也是我们 [OpenBonsai 工作](/blog/openbonsai-open-source-ternary-quantization)的主题，该工作开发了一条用于压缩模型及专用微调版本的开源流水线。此处测试的 checkpoint 是 Prism ML 正式发布的 Bonsai 2 模型。

## 哪款 16 GB GPU？

其中包括 **RTX 4060 Ti 16 GB** 与 **RTX 5060 Ti 16 GB**，以及 **RTX 4070 Ti SUPER、RTX 4080、RTX 4080 SUPER、RTX 5070 Ti 和 RTX 5080**。

请核对具体配置：标准版 RTX 4060 和 RTX 5060 只有 8 GB，而两款 Ti 型号同样存在 8 GB 版本。[NVIDIA 规格](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

我们的比较针对的是这一显存预算下的模型选择。我们并未在所有这些显卡上测量这些模型。

## 四个模型，两条通往更小部署的路径

| 模型 | 架构 | 每 token 激活参数 | 截图输入 |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **稠密** | 约 9B | 是 |
| Gemma 4 26B-A4B | MoE | 约 3.8B | 是 |
| LFM 2.5 24B-A2B | MoE | 约 2.45B | **否——仅文本** |
| Ternary Bonsai 2 27B | **稠密，三值权重** | 约 27B | 是，配合视觉投影器 |

Qwen 3.5 9B 和 Bonsai 2 27B 是**稠密模型**。Gemma 和 Liquid 为每个 token 激活其存储参数的一部分。更小的激活数量降低了计算量，但完整的权重占用对部署依然重要。参见官方 [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B)、[Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it)、[Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) 和 [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) 模型卡。

两条更小的激活路径与 Bonsai 的激进压缩针对的是不同成本。Bonsai 仍然通过一个稠密的 27B 级语言模型进行计算；三值权重缩减的是其存储占用。其 **PTQ1_0 语言模型文件约为 5.95 GB**，另有一个可选的 **0.63 GB Q8 视觉投影器**。这些是组件大小，而非总显存测量值。[Bonsai 模型与打包细节](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 和 Gemma 在这里是较早的参照。Liquid 和 Bonsai 是更新的挑战者，但仅凭发布日期并不能说明浏览器工具的可靠性。

## 同一套冻结测试

我们复用了 Qwen 和 Gemma 存档的 5 月 23 日结果，并让 Liquid 和 Bonsai 通过**完全相同的 100 个已保存请求**运行：

- 相同的系统提示词和 **41 个工具定义**。
- 每个用例相同的用户消息和页面上下文。
- 温度 **0.15**，输出预算 **4,096 token**。
- 只有请求的模型发生变化。

在运行新候选之前，我们对照存档参照核验了全部 200 条历史 Qwen/Gemma 请求体。重放这些已保存请求，也避免了如今的 message builder 引入的变化。

Liquid 通过 llama.cpp 以 **UD-Q4_K_XL** 在本地运行，并开启思考模式。全部 100 个请求均成功。每个响应都包含推理证据，没有一个触及输出上限。

Bonsai 使用 **PTQ1_0** 在本地运行，**每个 slot 32,768 上下文**，并启用其常规思考模式。在为剩余 78 个用例切换到**四个并发请求**时，我们保留了前 22 个成功用例。两次失败的传输尝试——一次被服务器重启打断，一次达到 HTTP 等待上限——已存档并以相同请求重跑。最终计分集合包含 **100 个成功响应**，全部带有推理证据，没有一个被输出预算截断。重试没有改变任何提示词、工具定义、温度或 token 上限。

历史模型保留其原始服务条件。后端、量化、模板和硬件各不相同，且它们的思考设置未被完整记录。因此我们把响应时间排除在这次比较之外。

## 结果

以下所有计数均以 100 为基数。

| 模型 | 发出的工具调用 | 与 Sonnet 的一致率 | 选中预期工具 | 精确工具 + 参数 |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai 发出的首次调用最多：**96 次原生调用，全部 96 次 schema 有效**。Liquid 发出 **95 次原生首次调用**，其中 **94 次满足其公开声明的 schema**。两个新模型都不需要内容解析回退。

Liquid 的总体 Sonnet 一致率与成熟模型接近：**69，对比 Qwen 的 70 和 Gemma 的 71**。Bonsai 达到 **77**，是这次四模型评测中的最高值。由于都是单次运行，小差距不应被当作可靠的总体排名。

这些分数背后有一个特别有用的细节。在 **Sonnet 实际调用了工具的 92 个用例**上，Bonsai 有 **73 次**与其工具选择一致，而 Liquid 和 Gemma 均为 **65**，Qwen 为 **64**。因此，即使剔除共同的无工具回答，Bonsai 的领先依然存在。Gemma 对 Liquid 的两分总体优势来自额外共同的无工具回答。

**在宽泛的工具选择上，Liquid 足以与较早的参照相竞争。**对照另行撰写的理想动作，**Qwen 在预期工具选择上领先，35 比 Bonsai 的 34**，而 **Bonsai 在精确的工具与参数匹配上领先，17 比 Qwen 的 15**。没有模型能赢下每一列。

这些是开场动作的测量。没有执行任何浏览器工具，因此该表格并不衡量任务完成情况。

## 为什么六次精确匹配需要语境

Liquid 的 **6/100 精确动作得分**是其最弱的一项结果，但精确匹配刻意采用字面判定。

例如，在 YouTube 导航用例上，Liquid 返回：

```text
https://www.youtube.com
```

而参照期望的是：

```text
https://www.youtube.com/
```

尽管两个地址通常都会到达同一页面，这仍被算作严格不匹配。

另一些差异则是实质性的。在 Firefox 扩展管理用例上，Liquid 生成了 **`https://about:addons`**，而不是 **`about:addons`**。它唯一一次 schema 违规是 `press_keys({key: "m"})`，超出了其声明的 key enum。

因此，精确得分把无害的拼写差异与真正的参数缺陷混在一起。我们在结果中保留两者，而不是把每次不匹配都视为同等重要。

Liquid 还 **51 次**选择了 `get_accessibility_tree`，与 Gemma 的次数完全一致；Bonsai 选择了 **47 次**，Qwen **39 次**。这种先检查的偏好有助于解释，为什么发出更多工具调用并不会自动带来更多理想动作匹配。

## Bonsai 改变了推荐

这个三值 checkpoint 同时在两项有用指标上领先：**100 中 77 的 Sonnet 一致率和 100 中 17 的精确动作**。其 **34 次预期工具匹配**也只比 Qwen 3.5 9B 低一次。这些结果使它成为这次四模型评测中总体最强的规划器候选，不过精确动作上的微弱差距仍需谨慎对待。

它的一些胜利很具体。在 Firefox 扩展管理用例上，Bonsai 选择了预期的 **`about:addons`**。在咖啡店搜索用例上，它构造出预期的 Google 搜索 URL，且已包含查询；Qwen 和 Gemma 则先导航到 Google 首页。

对一个深度量化的稠密 27B 模型而言，这是令人鼓舞的结果。要衡量压缩本身的损失，需要一套独立的、采用相同协议的未压缩 Qwen3.8-27B 基线。我们在这里考察的是文本规划；保留下来的截图质量还需要单独评估。

运行时兼容性很重要。我们的 **PTQ1_0** 运行使用与之匹配的、支持三值的 llama.cpp 构建。选择文件与服务器时，请遵循 Prism ML 的[打包与运行时说明](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)。

## 思考是强制的——而 WebBrain 本来就推荐它

LFM 2.5 24B-A2B 是一个**仅推理模型**。其模板以 `<think>` 开始生成；思考是其正常运行的组成部分。[Liquid 模型卡](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

较小的激活参数数量并不能免除生成推理 token 的工作。MoE 降低了每 token 的计算量，而思考会在最终动作之前增加 token。

WebBrain 本来就为浏览器自动化推荐思考模式，因此 Liquid 的行为符合我们的推荐用法。区别在于，对这个 checkpoint 而言思考是强制的。

在这次运行中，4,096 token 的预算足以容纳其推理与回答，没有发生截断。

Bonsai 默认也会思考，其 100 个计分响应全部包含推理证据。在两次传输失败被重试之后，它的回答同样落在相同的输出 token 预算之内。

## 最大的短板：Liquid 看不见

**LFM 2.5 24B-A2B 仅支持文本。**

它能使用页面文本、可访问性树和浏览器工具结果。这已经覆盖了相当大一部分浏览器自动化工作。但当有用证据是一个无标签图标、一块 canvas、一张图表，或可访问性树中缺失的视觉状态时，它无法直接检视截图。

Qwen 和 Gemma 保留了这一能力。Bonsai 也通过可选的视觉投影器支持图像输入，尽管这次冻结的规划器评测并不包含截图。

你可以把 Liquid 与一个独立的视觉模型搭配，但那会增加一个组件和一份内存需求。对于希望用一个本地模型同时覆盖规划与截图的用户来说，这是一个重大短板。

## 在 16 GB 显卡上我们会运行什么

**在有兼容的三值运行时时，Ternary Bonsai 2 27B 现在是我们首选的规划器候选。** 它在这次比较中同时领先 Sonnet 一致率与精确动作，语言模型文件约为 5.95 GB。其可选的视觉组件也让单模型方案依然可行，前提是在所选后端上对该路径进行评估。

**Qwen 3.5 9B 仍是有用的常规基线。** 它在预期工具选择上领先一个用例，支持截图，并在精确动作上逼近 Bonsai。如果专门的三值服务路径会带来不必要的安装工作，它仍然是合理的起点。

**Gemma 4 26B-A4B 依然是一个接近的替代选择**，尤其是当它已经能与你所选的量化和上下文良好配合时。请核对完整的内存需求：一些 4-bit 包加上视觉投影器，在计入上下文分配之前就已超出可用预算。[Gemma 量化文件](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B 值得在基于文本的浏览器工作流中加以考虑。** 在 Sonnet 使用工具的用例上，它与 Gemma 的工具名一致率持平，并且稳定产出原生调用。其极小的激活路径很有意思，但较弱的精确动作结果和缺失的视觉能力使它无法成为我们的默认替代者。

Liquid 最大的 LFM 2.5 在宽泛工具选择上逼近成熟玩家。最改变我们短名单的新增项是 Bonsai：一个强大开源权重模型的深度量化版本，在这里取得了总体最佳的规划器结果，其权重占用也适合在 16 GB GPU 上进一步测试。

下载[四模型对比数据](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json)。[基准证据目录](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2)包含报告、请求哈希、存档的评分标准参照以及复现命令。
