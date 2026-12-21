---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：一个 27B 模型搞定本地视觉、工具调用与类型化决策
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  我们发布了 Qwen3.8-27B-Perplexing-Pegasus-Heretic（Apache-2.0）：一个统一的 27B 模型，融合多模态视觉、工具调用、pplx-decider 类型化决策、MTP，以及用于单 GPU 本地推理的 Heretic ARA 消融。
excerpt: >
  不必在本地硬件上同时应对彼此独立的视觉、决策与无审查模型，Qwen3.8-27B-Perplexing-Pegasus-Heretic 将三者打包进一个可放入 16GB 或 24GB GPU 的 27B 检查点。
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：统一的本地智能体模型 - WebBrain 博客
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：统一的本地视觉 + 决策智能体模型
ogDescription: >
  以 GGUF、AutoRound INT4、NVFP4/FP8 和 BF16 格式发布的 Apache-2.0 版本。多模态视觉、工具调用、pplx-decider 读出、MTP，以及 0/8 拒绝探测并伴随 100% 类型化决策一致性。
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic：面向本地浏览器智能体的一个 27B 模型
twitterDescription: >
  多模态视觉、思考、工具调用、pplx-decider 类型化决策、MTP 与 Heretic ARA 消融，全部集成在单个 27B 检查点中，适配 16GB–24GB GPU、Intel Arc XPU 与 Blackwell。
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

在本地运行自主浏览器智能体，如今变得简单多了。

当我们在本地 LLM 上构建和测试 WebBrain 时，智能体的峰值性能通常来自并行搭配两到三个独立模型：

- 一个**具备视觉能力的 LLM**，用于观察 UI 与浏览器状态并对其进行推理。
- 一个**快速的 Jev 风格 / 类型化决策模型**，用于结构化路由与打分。
- **无审查（abliterated）对齐**，让真实世界的智能体工作流不会因误报拒绝而停滞。

在本地硬件上同时调度多个 20B+ 模型，对显存和延迟都非常残酷。

因此我们构建并发布了一套统一模型套件，在单张消费级 GPU 上取代多模型栈：**`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**。

## 单个 27B 检查点里装了什么

- **多模态视觉 + 聊天 + 思考（`<think>`）+ 工具调用：** 基于 **Qwen3.8-27B** 构建，在单个模型中支持截图理解、推理轨迹与原生工具调用。
- **Perplexity `pplx-decider` 类型化决策读出：** 在保持 `lm_head` 完整的同时保留 `decision/` 头，用于结构化路由与打分。
- **Heretic ARA 消融：** 实现 **0/8 基准拒绝探测**，同时相对原始 Pegasus 模型保持 **100%（30/30）类型化决策一致性**。
- **多 Token 预测（MTP）：** 全部 15 个 `mtp.*` 张量均被保留，IQ/3-bit GGUF 中 `blk.64` 保持为 `Q8_0`。
- **单 GPU 本地适配：** 可在 **16GB 显存**（`IQ3_XXS` / `Q3_K_M` + `mmproj`）或 **24GB 显存**（`Q4_K_M` + `mmproj`）下运行。

## 四个硬件就绪的 Hugging Face 仓库（Apache-2.0）

我们以 **Apache-2.0** 许可证，把完整的开源发布推到 WebBrain 名下的四个 Hugging Face 仓库：

| 格式 / 目标 | 运行时与硬件 | 仓库 |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio（16GB–24GB GPU） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM`（Intel Arc Pro B70 32GB XPU 与 NVIDIA CUDA） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM`（带 MTP 的 NVIDIA Blackwell `sm_100`/`sm_120`） | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **基础 BF16 权重** | 全精度参考与下游量化 | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## 致谢

非常感谢 **Alibaba Qwen 团队**、**Perplexity** 以及 Hugging Face 上的 **AveLabs (AvecdrA)**，本工作建立在他们的基础模型之上。

如果你正在构建 WebBrain 工作流或任何本地视觉 + 决策智能体栈，不妨试用一下，并告诉我们你在什么硬件上运行它。

标签：#OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell
