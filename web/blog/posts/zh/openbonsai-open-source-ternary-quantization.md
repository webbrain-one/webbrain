---
title: >
  OpenBonsai 发布：面向小型端侧模型的开源三值量化
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai 是一个采用 Apache-2.0 许可的开源三值量化框架，可在单张 RTX 5090 上将 Qwen3.5-9B 等 9B 模型从 18 GB 压缩到约 2 GB。
excerpt: >
  Prism ML 已证明借助三值权重可将 9B 模型装入 2 GB，但压缩流程一直未公开。OpenBonsai 提供了一套 Apache-2.0 配方，让你对自己的模型和微调版本进行三值化。
titleTag: >
  OpenBonsai 发布：面向小型端侧模型的开源三值量化 - WebBrain 博客
ogTitle: >
  OpenBonsai 发布：面向端侧模型的开源三值量化
ogDescription: >
  OpenBonsai 将开放的三值量化引入本地 AI：在单张 RTX 5090 上用 5 小时将 Qwen3.5-9B 从约 18 GB 压缩到约 2 GB。
twitterTitle: >
  OpenBonsai 发布：开源三值量化
twitterDescription: >
  用开放的三值量化将 9B 模型压缩到约 2 GB。OpenBonsai 让你对自己的模型和微调版本进行三值化，并兼容 Prism ML。
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 的长期目标是在浏览器智能体核心运行一个端侧 WebGPU 模型。** 近期结合视觉语言与决策模型的实验——包括 [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) 和 [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)——表明紧凑架构正在逼近目标。但从零训练小模型并非唯一路径：通过三值量化压缩能力强大的基座模型，则开辟了另一条完全不同的路线。
---

## 三值配方缺失的一半

Prism ML 通过其 Ternary Bonsai 发布展示了三值量化的能力：将权重约束为三值 `{-1, 0, +1}`，把一个 9B 模型装进约 2 GB 内存。

权重已经开放发布，但压缩流程始终闭门未公开。你可以对现有的三值检查点进行微调，但如果你训练了自己的 BF16 模型或专用微调版本，却没有公开工具能将其压缩为同一格式。从全精度到三值权重的过程仍是一个专有黑箱。

这正是我们着手填补的空白。

## 以推理轨迹进行校准

Intel Labs China 最近的一篇论文（Wang et al., *"Attend to Your Own Thoughts"*）提供了关键洞见。

传统的训练后量化在通用文本语料上评估权重重要性。但当模型被压缩到三值精度时，通用校准会冲淡支配逐步推理的细微激活通路。Wang et al. 提出了不同的思路：使用模型自身的推理轨迹来校准压缩过程。

通过让量化器以真实问题求解过程中产生的内部激活为条件，该流程保护了驱动决策与规划的权重。

我们在实验室中实现并迭代了这一方法，并利用自主智能体工作流加速实验循环。

## OpenBonsai 带来什么

成果就是 **OpenBonsai**——一个 Apache-2.0 框架，可将任意 BF16 模型和微调版本压缩为与 Prism ML 运行时兼容的三值权重。

在消费级硬件上的初步结果：

- **Qwen3.5-9B：** ~18 GB（BF16）压缩为三值格式后约 2 GB。
- **运行时：** 与 Prism ML 的 `llama.cpp` 分支直接即插即用兼容。
- **硬件占用：** 端到端压缩在单张 NVIDIA GeForce RTX 5090 上约需 5 小时。
- **可移植性：** 完全相同的流程无需针对架构修改代码即可压缩 Qwen3-8B。

## 研究预览

这是一个研究预览，而非成品。尽管压缩后的模型能以极小的内存占用生成连贯输出，但与未压缩的基座模型和 Prism ML 的专有发布相比，仍存在可测量的质量差距。

我们没有把流程保密到所有基准都解决为止，而是公开代码、第一个检查点以及我们的失败日志。仓库记录了我们的基准、已知的失败模式以及未能奏效的校准实验，为社区提供了一个可在此基础上构建的具体基线。

## 资源与检查点

该框架与初始检查点现已开放：

- 🤗 **模型检查点：** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **代码与流程：** [GitHub 上的 esokullu/openbonsai](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **项目文档：** [openbonsai.org](https://openbonsai.org)

如果你正在探索极限量化，或在边缘硬件上运行智能体，不妨一试。欢迎提交 pull request 和复现报告。

标签：#TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
