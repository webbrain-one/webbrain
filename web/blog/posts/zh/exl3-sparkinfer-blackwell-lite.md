---
title: >
  EXL3 是当前本地 AI 最好的量化格式——尤其在 Blackwell lite 上
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3（turboderp 源自 QTIP 的 trellis 格式）是 Blackwell lite 硬件上本地 AI 的最佳低比特量化。现在通过 vLLM 分支 SparkInfer 它可以快约 3 倍——包括在奇数 GPU 数量和 DGX Spark 上。
excerpt: >
  EXL3 每比特保留的质量高于 GGUF 和 EXL2，转换成本很低，其 trellis GEMM 与 Blackwell sm_120/sm_121 硬件完美契合。SparkInfer（vLLM 分支）已原生集成它，我们获得了 ExLlamaV3 约 3 倍的吞吐量——即便在奇数卡数上也有合理的张量/专家并行。
cardTitle: >
  EXL3 是当前本地 AI 最好的量化方案
titleTag: >
  EXL3 是当前本地 AI 最好的量化格式——尤其在 Blackwell lite 上 - WebBrain 博客
ogTitle: >
  EXL3 是当前本地 AI 最好的量化方案
ogDescription: >
  源自 QTIP 的 trellis 量化，在 SparkInfer vLLM 分支中原生支持：约 3 倍 ExLlamaV3 吞吐量、小数 bpw、奇数卡 TP、DGX Spark 支持。外加 turboderp 的 EXL3 模型卡。
twitterTitle: >
  EXL3 是当前本地 AI 最好的量化方案
twitterDescription: >
  SparkInfer + EXL3 = 在 Blackwell lite（DGX Spark / 5090 / PRO 4000 / 5000 / 6000）上约 3 倍 ExLlamaV3 速度。奇数卡数也能工作。低 bpw 下 trellis 胜过一切。
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  过去几个月我们把本地模型的各种跑法都试了一遍——GGUF、EXL2、NVFP4、IQ 量化，你能想到的都有——结论越来越清楚：turboderp 的 EXL3 是当前本地 AI 最好的量化方案，而且在 Blackwell lite 硬件（DGX Spark、RTX 5090、RTX PRO 4000/5000/6000）上差距最大。最近的变化是它不再被困在单一引擎里：vLLM 分支 SparkInfer 已原生集成，现在渲染 EXL3 检查点的吞吐量大约是我们此前在 ExLlamaV3 上所得的 3 倍。
---

## 为什么 EXL3 在低比特率下胜过其他一切

EXL3 是康奈尔 RelaxML 的 **QTIP** 的精简变体。GGUF 的 i-quant 和 EXL2 使用逐块取整的技巧，而 EXL3 用程序化码本和融合 Viterbi 核把高维权重向量编码进*最优尾环（tail-biting）trellis 结构*。实际上这意味着两件事：

1. **每比特更高的质量。** 在 3–4 bpw 下，当旧格式开始崩坏时，EXL3 仍能让模型保持连贯。Turboderp 的仓库里有在 **1.6 bpw** 下保持连贯的 Llama-3.1-70B-EXL3——用 3 bpw 的 head 和 4096 token 缓存，整个 70B 落在 16 GB 显存以内。
2. **小数比特率。** `convert.py -b 4.25`——你可以瞄准一个正好把卡填满的比特率。不再有"4-bit 差 2 GB，5-bit 装不下"。

转换的开销也是故事的重要部分。README 与 **AQLM** 做了对比：用 AQLM 量化一个 70B 在 A100 上要约 720 GPU 小时（当时约 $850）。EXL3 用融合 Viterbi 核边算 Hessian，整个转换**一步完成**——小模型几分钟，70B 以上几小时，在单张 RTX 4090 上。这就是为什么该格式真的拥有一个预量化模型库，而不是几个展示用的仓库。

与 EXL2（为了适配一个 Llama 形状的世界而重命名了张量）不同，EXL3 保留原始的 HF 文件结构，这正是它能够直接放进真正的服务引擎的原因。

## SparkInfer：EXL3 走出了 ExLlama 的单用户沙盒

ExLlamaV3 本身今年获得了巨大的加速——v1.0.0 的内核使吞吐量大致翻倍（Qwen3.6-27B：29 → 50 tok/s，Qwen3.5-0.8B：268 → 444 tok/s）。配合 DFlash draft 支持，在单张 RTX PRO 6000 上的 agentic/编程轨迹上可达 140+ tok/s。

但 ExLlama 是单进程库——并发很差，用于服务很别扭。这就是 SparkInfer 集成的意义所在。**SparkInfer 是 Blackwell 原生的 vLLM 分支**（来自 Local Inference Lab / Bittensor 圈子），自带一套 CUDA 内核（"B12X"）。它精确瞄准消费级/边缘 Blackwell 家族——`sm_120`（RTX 50 系列）和 `sm_121`（DGX Spark），明确*不是*数据中心。其 EXL3 Trellis 后端（[vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)）加载原生 EXL3 检查点——包括按 rank 切分的 GLM/DeepSeek MoE 载荷——**无需重打包或重量化**。只需以 `--quantization exl3` 启动。

结果，来自我们的机器（4x RTX PRO 6000，TP4，CUDA 13.2，MTP 投机解码）：

<div class="callout">
<ul>
        <li><strong>3.0–3.5 bpw 的 GLM-5.2 EXL3</strong>——早期集成中单流约 48.9 tok/s，当前 SparkInfer 版本下<strong>配合 MTP3 单流 121 tok/s</strong>，C4 下 297 tok/s，C8 下聚合 436 tok/s</li>
        <li>8K prefill：约 3,200–3,700 tok/s</li>
        <li>四卡上用 fp8/NVFP4 KV 实现 251K token 上下文，KV 远小于同一模型的 GGUF 构建</li>
</ul>
</div>

这大致是我们在 ExLlamaV3 上从同一批 EXL3 检查点获得的持续吞吐量的 **3 倍**。收益来自 Blackwell 原生内核本身——SparkInfer 声称在 RTX 5090 上比 llama.cpp 解码快 +86%（Qwen3.6-35B-A3B 在 128 上下文下 512 tok/s）——再加上把 vLLM 级别的批处理叠在一个以前只支持单流的格式之上。

## Blackwell lite 是 EXL3 的天然归属

"Blackwell lite" 就是 sm_120/sm_121 家族——放在你桌上而不是机架里的 GPU：

- **RTX 5090**（32 GB）——128 上下文解码之王；SparkInfer 在那里测得 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell**——40/96 GB 工作站；PRO 6000 是在家里跑 DGX 级模型而不带 DGX 噪音的甜点
- **DGX Spark (GB10)**——128 GB 统一内存，sm_121。EXL3 正是让 DeepSeek 级 MoE 模型真正装进一台的东西：DeepSeek V4 Flash EXL3 构建在*单台* Spark 上驱动 262K token、完全驻留的 284B MoE（约 38–49 tok/s，约 1,055 tok/s prefill）

强力的数据中心 GPU 在这里几乎无关紧要——这些恰恰是格式的每比特质量体现为"装得下还是装不下"的机器。

## 奇数卡数终于可用

原版 vLLM 的张量并行要求模型的 head 数量能被 GPU 数量整除，而 `--tensor-parallel-size 3` 在许多模型上不受支持。ExLlamaV3 灵活的张量与专家并行切分从一开始就处理奇数配置（逐层、逐专家的放置，并带逐层并行度限制），SparkInfer 继承了这种灵活性，并在其之上使用 vLLM 的调度器。

我们的 3 GPU 主机（5090 + 两张 PRO 4000——没错，真的）跑得很顺。已有公开日志显示 **GLM-5.2 (753B) 在三台 DGX Spark 上以 TP=3 服务**，在 215K 上下文下解码 15–16 tok/s——这个模型规模在任何你负担得起的偶数卡配置上都完全够不着。混合卡容量同样可行，因为 EXL3 按 rank 切分的检查点不在乎显存是否一致；并行化的是专家和通道，不是内存池。

## turboderp 的模型卡值得一看

Turboderp 的 [Hugging Face 账号](https://huggingface.co/turboderp)现已托管 **148 个模型**，并维护着一个 [EXL3 模型合集](https://hf.co/collections/turboderp/exl3-models)。那里的模型卡出奇地好：每一张都记录 bpw 变体、KV 缓存选项，以及到底是哪个运行时实测过。当前亮点：

| 模型 | 为什么值得关注 |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | 社区主力（约 574 次下载）。4.15 bpw 下由 DFlash 投机解码强力加速——编程轨迹上 177+ tok/s，单张 PRO 6000。 |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 专家，约 3 bpw。能装进一台 DGX Spark；模型卡包含 Spark 配置档。 |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | 把小尺寸思考模型做对了——我们在 WebBrain 的本地路径上跑它来做廉价的 agentic 任务。 |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | 上者的同族，每单位显存容量更大。 |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAI 的开放 MoE，约 3 bpw；120B 落在两位数的 GB 区间。 |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | 同一重量级，不同的取舍；适合 3×24GB 主机。 |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant 变体 | 全新（发布几小时）——原生 EXL3 的 30B 创意模型。 |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | 编码专精；每 GB 约 2.5–3 bpw 的编码质量非常出色。 |

## 实际怎么跑

- **单用户、单 GPU：** 继续用 ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/)——安装，指向模型目录，完事。
- **服务 / 多用户 / 多 GPU：** 使用 SparkInfer 这个 vLLM 分支。预期要从源码构建（Blackwell 需 CUDA 13.x），然后 `--quantization exl3`，把 `--tensor-parallel-size` 设为你的卡数（奇数没问题），工作站上加 `--kv-cache-dtype fp8`，GB10 上用 NVFP4。
- **DGX Spark：** 按固定配方走（例如 [DeepSeek V4 Flash + SparkInfer 那一份](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)）——sm_121 的 attention 路径与 EXL3 加载已预先接好，而 KV 缓存设置比 x86 上更要紧。

## 结论

如果你需要 CPU/Apple/AMD 的可移植性，GGUF 仍是稳妥的默认选择，NVFP4 在数据中心 Blackwell 上也有其位置。但如果机器是你自己的、卡是 NVIDIA 的，而且你在乎**每比特每美元的质量**，那么现在 EXL3 就是那个格式，Blackwell lite + SparkInfer 就是那套栈。同一批文件上比 ExLlamaV3 快约 3 倍，真正的服务并发，奇数卡数受欢迎，还有官方出品、已经转换好的模型库。这是我目前所知的最好的本地 AI 方案。
