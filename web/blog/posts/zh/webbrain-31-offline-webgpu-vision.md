---
title: >
  WebBrain 31 为纯文本模型带来离线 WebGPU 视觉
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 新增可选的离线视觉功能，由 WebGPU 和 Liquid AI 的不足 1GB 的 LFM2.5-VL-450M 驱动，为强大的纯文本模型提供一个本地视觉层。
excerpt: >
  WebBrain 31.0.0 可以通过 WebGPU 在本地运行一个轻量视觉模型，然后将其视觉观察结果传递给原来的纯文本规划器。这让 DeepSeek V4 Flash 和 Laguna S 2.1 等廉价模型变得更强大，而无需把它们变成更大的多模态检查点。
titleTag: >
  WebBrain 31 面向纯文本模型的离线 WebGPU 视觉 - WebBrain 博客
ogTitle: >
  WebBrain 31 为纯文本模型带来离线 WebGPU 视觉
ogDescription: >
  Liquid AI 不足 1GB 的 LFM2.5-VL-450M 为 WebBrain 提供一个可选的本地视觉层，而用户原来的文本模型仍然是规划器。
twitterTitle: >
  WebBrain 31：面向纯文本模型的离线 WebGPU 视觉
twitterDescription: >
  一个轻量的本地视觉层意味着廉价的纯文本规划器无需切换到更大的多模态检查点，就能理解浏览器的视觉状态。
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 新增由 WebGPU 驱动的可选离线视觉功能。** 它使用 Liquid AI 的 [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)，这是一个 4.5 亿参数的视觉-语言模型，其权重不足一吉字节。它小到足以在浏览器中作为本地视觉层运行，又强大到足以满足浏览器智能体所需的截图理解和视觉定位。
---

## 视觉来自 WebBrain，规划来自你的模型

这一设计的关键在于，本地视觉模型不会取代你的主模型。

WebBrain 使用 LFM2.5-VL-450M 来检查浏览器的视觉状态——截图、可见控件、布局关系、选中元素、对话框、图表、画布，以及可能不会出现在页面文本或无障碍树中的其他细节。然后它把这些观察结果转换为文本，供主模型进行推理。

这就形成了清晰的分工：

1. **LFM2.5-VL-450M 在本地看到页面。** 视觉步骤通过用户设备上的 WebGPU 运行。
2. **WebBrain 将有用的视觉状态转换为上下文。** 规划器无需原生图像输入即可获得所需信息。
3. **用户的原始模型决定做什么。** 它的检查点、服务配置和纯文本接口都可以保持不变。

换句话说，WebBrain 提供眼睛，而你选择的模型仍然是大脑。

## 在 WebBrain 31 中是什么样的

在当前版本中，该设置位于 **Settings → Models → Vision** 下。在 WebBrain 31.0.0 中，该标签页名为 Multimodal。启用 **LFM2.5-VL local fallback** 即可在你的 GPU 上运行 ONNX 模型。当前提供商继续负责规划和工具调用；浏览器内的回退机制在本地读取截图。

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="已启用 LFM2.5-VL 本地回退的 WebBrain 31.0.0 Multimodal Vision 设置" width="1586" height="1384" loading="lazy">
  <figcaption>启用了 LFM2.5-VL 本地回退的 WebBrain 31.0.0。截图保留在设备上，而原来的当前提供商仍负责规划和工具调用。</figcaption>
</figure>

## 为什么如此小的视觉模型就足够了

LFM2.5-VL-450M 使用一个 3.5 亿参数的语言主干，搭配一个 8600 万参数的 SigLIP2 视觉编码器。Liquid AI 的模型卡报告称，其实地视觉表现强于上一代 LFM2-VL-450M，同时在指令遵循、多语言视觉理解、目标检测和边界框预测方面均有提升。

它并不打算取代前沿规划器，而这正是它契合这一架构的原因。WebBrain 需要本地模型提取有用的视觉证据：哪些文本可见、哪个控件看起来被选中、对话框在哪里遮挡了页面、是否出现了错误状态，或图表和画布正在显示什么。更大的文本模型可以处理更长期的规划、工具选择和推理。

WebBrain 使用的 ONNX 包在首次使用时从 Hugging Face 下载约 770 MB，然后在本地缓存。下载在后台进行，因此你可以在它继续的同时切换标签页或关闭 Settings——只需保持 Chrome 打开。一旦缓存完成，它无需向远程视觉 API 发送截图即可提供视觉能力。如果主规划器也是本地的，整个 WebBrain 工作流可以完全留在设备上。

## 这让强大的纯文本模型有用得多

我们近期的基准测试不断指向同一个机会：一些最佳的性价比结果来自那些主要局限不在于规划质量、而在于缺少图像输入的模型。

在[最新的十三模型规划器基准测试](/blog/american-chinese-open-model-frontier-gap-benchmark)中，**DeepSeek V4 Flash 凭借精确动作的同侪共识排名第一**。完整的 100 例回放花费约五美分。它快速、便宜且极具竞争力——但只支持文本。

**[Poolside Laguna S 2.1 在其类别中展现了类似的权衡。](/blog/poolside-laguna-s-openrouter-planner-benchmark)** 在我们要求高推理的规划器运行中，它达到了 71% 的 Sonnet 对齐度，返回的中位时间为 1.52 秒，100 例回放花费不到三美分。MiniMax M3 在那次冻结的测试中得分高出四分，但其保存的回放花费 $1.06。Laguna 的 OpenRouter 路线同样只支持文本。

这些是不同的基准测试视角，因此不应把这些百分比合并成一个排名。重要的是始终如一的产品信号：DeepSeek V4 Flash 和 Laguna S 2.1 都在各自的类别和价位上表现出色，同时成本远低于强劲的同侪。对两者而言，视觉都是那个显眼的缺失能力。

缺少视觉确实有影响。浏览器智能体通常可以基于 URL、页面文本、DOM 和无障碍数据进行操作，但某些决定性信息只以视觉形式存在：画布渲染的界面、损坏的无障碍树、选中的标签页、被禁用的按钮、拖放目标、图表，或一次操作之后的最终状态。

WebBrain 31 改变了模型选择的等式。用户不必从一个强大而便宜的文本模型转向更大或更贵的多模态变体，而是可以保留原来的 DeepSeek V4 Flash、Laguna S 2.1 或其他纯文本模型，让 WebBrain 在本地提供缺失的视觉上下文。

## 更便宜、更私密、更灵活

将视觉与规划分离有三大实际优势：

- **更低的成本。** 视觉理解不需要对每张截图调用付费的图像接口，用户可以为主智能体循环保留一条便宜的纯文本路线。
- **更多的隐私。** 启用离线视觉后，截图在设备上处理，而不是上传给视觉提供商。如果规划器是远程的，其常规文本上下文仍遵循该提供商的数据路径；但图像本身不必如此。
- **更多的选择。** 用户不必等待专门的视觉微调，也不必弃用一个在其任务上已经表现良好的模型。原始、未经修改的文本检查点可以原地保留。

这也是改进 WebBrain 的一种更可持续的方式。一个轻量的视觉层可以服务于许多不同的规划器，因此每一次强大的纯文本发布都会成为更完整的浏览器智能体选项，而无需为每个模型嫁接一个新的多模态能力。

## 现已在 WebBrain 31.0.0 中提供

离线 WebGPU 视觉在 WebBrain 31.0.0 中是可选项。拥有兼容浏览器和设备支持的用户可以在 **Settings → Models → Vision** 下启用本地模型，而现有的本地和托管视觉配置仍可供偏好它们或需要不同能力配置的人使用。

随着更多人使用本地回退机制，我们将继续分享兼容性说明和真实的 WebBrain 视觉结果。

最重要的是，感谢 **Liquid AI** 让 LFM2.5-VL-450M 开源并公开可用。一个低于一吉字节的、能力不俗的视觉模型，正是这种分离架构得以实用的关键，而依据 LFM Open License 发布它，则为 WebBrain 这样的项目提供了可以建立其上的基础。

标签：#WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
