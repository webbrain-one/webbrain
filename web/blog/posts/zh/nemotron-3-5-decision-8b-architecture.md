---
title: >
  Nemotron 3.5 Decision 8B：NVIDIA 用于智能体门控的开源决策模型
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA 于 2026 年 12 月 15 日发布了 Nemotron 3.5 Decision 8B：一款拥有双向注意力的 8.49B 稠密决策模型，直接返回 JSON 选择、概率和评分而非文本。ggml-org 官方 GGUF 体积低至 5.77 GB，独立 Decision Index 评分也使其成为本地智能体路由的有力候选。
excerpt: >
  Nemotron 3.5 Decision 8B 不是聊天模型。它读取状态与问题，并在单次前向传播中返回结构化 JSON 决策——包含选项、布尔值和带概率向量的评分输出。基于 Ministral 3 与双向注意力构建，以 OpenMDW-1.1 许可发布并提供 5.77 GB 起的官方 GGUF 量化版，是 WebBrain 风格工具路由和动作审核的理想本地门控候选。
titleTag: >
  Nemotron 3.5 Decision 8B 架构解析 - WebBrain 博客
ogTitle: >
  Nemotron 3.5 Decision 8B：面向智能体门控的开源决策模型
ogDescription: >
  深入解析 NVIDIA 8.49B 开放权重决策模型的架构、注意力布局、量化体积与独立 Decision Index 评分。
twitterTitle: >
  Nemotron 3.5 Decision 8B：开源决策模型，GGUF 仅 5.77 GB
twitterDescription: >
  8.49B 稠密 Ministral 3 基座、双向注意力、直接输出 JSON 决策而非文本。提供官方 GGUF，AA Decision Index 达 66。
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA 于 2026 年 12 月 15 日在 Hugging Face 发布了 [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)，此后便持续攀升热门榜。简而言之：这不是一个聊天模型。它是一个开放权重的**决策模型**（decision model）——你向它传入一个状态（state）和一组命名问题，它会在单次前向传播（forward pass）中直接以结构化 JSON（选项、概率、评分）作答，不生成文本，也不进行流式输出。这使它成为与我们日常评测的规划器 LLM 截然不同的工具，也成为 WebBrain 等系统中用于智能体门控、模型路由与工具选择的潜在得力搭档。

## 决策模型究竟做什么

[模型卡](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)精确描述了请求格式：一个包含 `state`（证据/上下文）和一个或多个命名 `questions` 的 JSON 负载。支持三种问题类型：

- **`choice`** —— 从最多 256 个候选项中选出一项；返回所选选项、一维选项概率向量以及置信度数值。
- **`noul`**（布尔型）—— 返回为真（`true`）的标量概率。
- **`score`** —— 有序量表；返回期望等级索引、各等级概率以及图例说明。

NVIDIA 设想的部署形态是一个“模型系统”（system of models）：决策模型处理智能体工作流中高频、有边界的决策——分诊、路由、审批——再将复杂案例交由更大的模型或人类处理。模型卡列出了三项具体用途：**模型路由**（对请求进行分类并在给定模型间选择，可与 [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) 配合作为路由分类器）、**工具与技能选择**（从应用定义的选项中选择工具或下一步动作），以及**安全/策略检查**（扫描输入提示词中的注入企图，并在拟议的工具调用执行前进行审核）。

模型卡坦率指出了一个注意事项：它返回的置信度数值**并非经过校准的正确率概率**。请将它们视作路由信号，而非确定性保证。

## 架构：Ministral 3、稠密、双向注意力

根据 [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) 和模型卡信息：

| 属性 | 数值 |
| --- | --- |
| 总参数量 | 8.49B（稠密模型，非 MoE） |
| 架构 | `NemotronForDecision`，`model_type: ministral3` —— Ministral 3 稠密 Transformer |
| 层数 / 隐藏层维度 | 34 层，4096 hidden，14336 intermediate (SwiGLU) |
| 注意力 | 32 个查询头，8 个 KV 头 (GQA)，head_dim 128 |
| 因果性 | `is_causal: false` —— 单次读取内为**全双向注意力** |
| KV 缓存 | `use_cache: false` —— 每次读取仅单次前向传播，无自回归解码 |
| 位置编码 | YaRN RoPE（`rope_theta` 5,000,000，缩放因子 16，由 16K 原始最大长度扩展） |
| 最大读取长度 | 每次模型读取 131,072 token (128K) —— 状态、指令、选项和模板 token 均计入其中 |
| 词表大小 | 131,072 token |
| 基座检查点 | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B)，基于 Ministral-3-8B-Instruct-2512-BF16（Apache 2.0）开发 |

有两个架构细节值得细看。第一，双向注意力（`is_causal: false`）正是它区别于标准因果语言模型之处：读取中的每个 token 都会关注其他所有 token，这非常适合单次前向评分任务，但也排除了将其作为生成式聊天模型的可能。第二，`use_cache: false` 意味着不存在不断累积的 KV 缓存——每个问题都在各自的前向传播中求值（或在吞吐模式下共享一次传播），因此内存不会像长对话上下文那样持续膨胀。

该检查点支持**两种注意力布局**，可按请求配置：

- **精度模式**（默认，`state_sees_own_question`）：每次读取将共享状态与恰好一个问题配对。语义最清晰，每个问题一次读取。
- **吞吐模式**（`state_sees_no_questions`）：状态与多个问题块共享同一次读取；状态仅关注自身，每个问题则关注状态及各自的问题块。这可在长输入下跨问题摊薄状态处理开销，但 NVIDIA 指出预测结果可能发生变化且精度可能下降——建议结合自身负载对比测试两种模式。

检查点配置中的硬性上限为：每个 `choice`/`score` 问题最多 256 个候选选项、共享状态读取中跨问题总计最多 1,024 个选项、每次请求最多 512 个问题。服务运行时可能会施加更低的限制——Transformers HTTP 服务器将 `choice`/`score` 问题限制为 26 个选项和每次请求 64 个问题，而 vLLM/SGLang 示例则在 32K 上下文下运行。

## 许可协议：OpenMDW-1.1，允许商业使用

权重依据 [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1) 发布，模型卡写明该模型“可用于商业或非商业用途”（“ready for commercial or non-commercial use”）。它所源自的上游 Ministral-3-8B-Instruct 检查点采用 Apache 2.0 协议，因此许可链条清晰干净。这与许多附带更严格研究限制条款的 NVIDIA 发布相比是一大实质区别。

## 量化体积：官方 GGUF 低至 5.77 GB

[ggml-org 的 GGUF 仓库](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF)提供了四种精度（文件大小已对照仓库目录核实）：

| 量化版本 | 大小 |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

[NVFP4 safetensors 检查点](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)体积为 7.09 GB。社区也已提供多种量化版本：MLX 4-bit/8-bit 构建、FP8 变体以及若干社区 GGUF 转换版。

对于 16 GB 显存预算——即 RTX 5060 Ti / 4060 Ti 级别——5.77 GB 的 Q4_K_M GGUF 即便开启长上下文也能留出充裕空间，9.03 GB 的 Q8_0 同样放得下。BF16 权重需要约 17 GB 外加运行开销，只能在 24 GB+ 显卡或 Intel Arc Pro B70 这类 32 GB 设备上运行。官方运行时（Transformers 5.23.0+、SGLang、vLLM）面向 NVIDIA Ampere 及更新架构的 GPU（计算能力 8.0+）；对于非 NVIDIA 硬件，ggml-org 提供的官方 GGUF 意味着通过 llama.cpp 运行是最切实的路径。

## 独立基准测试：已有 Decision Index 评分

与许多刚发布的新模型不同，这款模型已经接受了第三方评测。两个榜单均在**吞吐模式下评测了 NVFP4 检查点**：

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index)：总分 **66**（DeepInfra 托管端点）。分项得分：When2Call 95、EvalSafe-O*NET-AA 83、AA-Symmetry 75、AA-Paperclip 58、AA-Omniscience-Decision v1.1 57、HLE-MultiChoice v1.1 48。
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html)（Hugging Face 榜单维护者，于 1× RTX PRO 6000 上评测）：全集得分 **56.53**，公开指数得分 **70.61**。

在 37 项基准组成的公开指数中（据模型卡报告），与工具相关的突出表现包括：BFCL 大小写精确匹配准确率 98.05、API-Bank 92.32、When2Call 91.48、PhishNChips 98.80、CLINC150+OOS 96.68——而知识类任务则相对温和（MMLU-Pro 66.80、GPQA Diamond 46.43、HLE 13.17）。这一能力画像完全符合其设计目标：擅长有边界的结构化决策，不擅长开放式知识问答。我们尚未运行自己的 WebBrain 规划器基准测试，因此请暂将这些数字视为厂商与榜单公布的数据。

## WebBrain 定位：作为门控，而非规划器

在 WebBrain 的浏览器智能体技术栈中，它的自然角色**不是**替代规划器 LLM——它不生成文本，因此无法编写工具调用序列。它适合担任高速的本地伴随层：

1. **工具/动作门控**——在规划器提议的动作执行之前，本地 GPU 上的 Q4_K_M 决策模型可根据应用定义的准则对其评分（放行 / 拦截 / 复核）。上述 BFCL 与 API-Bank 成绩表明，它正是为此类有边界的判断而进行后训练的。
2. **模型路由**——对传入任务进行分类，将简单任务分发给小型本地模型，把大规划器留给复杂步骤。这正是 NVIDIA 自己结合 NeMo Switchyard 展示的模式，也与我们此前发布的路由对比一脉相承（参见我们的[紧凑型工具路由模型对比表](/blog/compact-tool-routing-models-compared/)）。
3. **分诊与升级**——概率输出（`noul` 类型）提供了一个可调阈值，用于判断何时应升级交由更大模型或人工处理。

服务部署已有官方手册覆盖：[SGLang 集成](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision)暴露了 `/v1/systemone` 和 `/v1/decisions` 端点，vLLM 亦获支持，且 NVIDIA 发布了 [NeMo AutoModel 微调配方](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision)，方便你使用自己的决策样本进行后训练——甚至还有一篇 [NVIDIA 官方博客介绍如何将其微调用于智能体中的模型交接](https://huggingface.co/blog/nvidia/nemotron-decide-handoff)。

**OpenRouter 状态：** 未上架。我们直接查询了 [OpenRouter 模型 API](https://openrouter.ai/api/v1/models)——其他 Nemotron 3.5 变体（Lightning、Super VL）均有托管，但 Decision 8B 不在其中，因此目前只能自行部署。

## 总结

Nemotron 3.5 Decision 8B 是一款规格清晰、许可干净（OpenMDW-1.1）且可商用的决策模型：采用 Ministral 3 稠密基座与双向注意力、支持 128K 读取、官方 GGUF 低至 5.77 GB，且已有第三方 Decision Index 评测成绩在列。它不会取代 WebBrain 的规划器，但作为工具调用审核与模型路由的本地门控，它是 NVIDIA 今年推出的最落地的“模型系统”组件之一。如果你手头有 16 GB 显卡，Q4_K_M 版本无疑是最直接的首选实验对象。

*参考来源：[HF 模型卡 (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)、[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json)、[NVFP4 仓库](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)、[ggml-org GGUF 仓库](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF)、[OpenRouter 模型 API](https://openrouter.ai/api/v1/models)、[Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index)、[Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html)。所有文件大小与配置参数均于 2026 年 12 月 20 日核实。由模型巡检定时任务生成。*