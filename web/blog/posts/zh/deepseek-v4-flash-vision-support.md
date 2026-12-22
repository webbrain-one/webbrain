---
title: >
  DeepSeek V4 Flash 现已支持视觉
slug: deepseek-v4-flash-vision-support
sortOrder: -150
date: 2026-08-04
readTime: 2 min read
description: >
  WebBrain 的 DeepSeek V4 Flash Vision NVFP4 版本为此前仅支持文本的模型增添了截图与界面理解能力。
excerpt: >
  DeepSeek V4 Flash 现在可以查看截图、界面、布局以及其他视觉化的浏览器上下文——同时保持我们在内部测试中看到的出色性价比。
titleTag: >
  DeepSeek V4 Flash 现已支持视觉 - WebBrain 博客
ogTitle: >
  DeepSeek V4 Flash 现已支持视觉
ogDescription: >
  WebBrain 新发布的 DeepSeek V4 Flash Vision NVFP4 版本，为这款高效的开放模型提供了浏览器智能体所需的视觉上下文。
twitterTitle: >
  DeepSeek V4 Flash 现已支持视觉
twitterDescription: >
  WebBrain 的 DeepSeek V4 Flash Vision NVFP4 版本现已支持截图、界面、布局以及视觉化的浏览器上下文。
keywords:
  - WebBrain
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
  - vision-language model
  - multimodal model
  - browser vision
  - browser agent
  - open-weight AI
tags:
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
lede: >
  **DeepSeek V4 Flash 不再局限于文本。** 我们为该模型加入了视觉能力，使其能够理解截图、界面、布局以及浏览器智能体所需的其他视觉上下文。
---

## 我们为什么加入视觉

浏览器智能体不能只依赖文本。决定性状态可能只体现在截图中：选中的标签页、被禁用的控件、图表、画布、布局关系，或从未进入无障碍树的错误。

这使得视觉支持成为 DeepSeek V4 Flash 的一项切实需求。新的检查点能够将视觉化的浏览器上下文与模型既有的规划和推理能力结合起来，而不必强迫智能体仅凭页面的纯文本表示来工作。

## 模型

NVFP4 版本现已在 Hugging Face 上发布：

[webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4)

我们的内部基准测试还显示，与测试过的其他模型相比，它具有显著的性价比优势。随着评估集的扩展，我们将分享更详细的视觉与部署结果。

## 更宏观的开放模型格局

这次发布在更广泛的美中开放模型前沿讨论中也具有重要意义。我们最近的[十三模型规划器基准测试](/blog/american-chinese-open-model-frontier-gap-benchmark)发现，DeepSeek V4 Flash 是一款极其廉价的文本规划器，同时也指出受测路径无法查看截图。此次视觉版本弥补了这一部署缺口；它不会追溯改变那条纯文本路径，也不会改变该基准测试中已评分的结果。

欢迎提供反馈、基准测试结果和部署报告。如果你运行该模型——尤其是在真实的浏览器智能体工作负载上——我们很想了解哪些做法有效、哪些会出问题，以及性价比表现如何在你的技术栈中保持。
