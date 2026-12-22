---
title: >
  Jev 和 SafeSocial 登陆 WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 新增了 Jev，用于可选的快速浏览器决策；还新增了 SafeSocial，这是我们自研的 13.6 MB 本地 Instagram 图像分类器。我们的结果刻意保持混合：Jev 并没有让我们的工作负载更快，而小得多的 SafeSocial 模型在其狭窄的任务上表现良好。
excerpt: >
  WebBrain 36.8.0 加入了两个截然不同的小型模型功能。Jev 是一个"分类器加 LLM"的浏览器 sidecar，在我们的测试中没有带来有意义的加速。SafeSocial 是我们自研、公开的 13.6 MB 本地分类器，在逐刻的 Instagram 过滤上表现得出人意料地好。
titleTag: >
  WebBrain 36.8.0 中的 Jev 与 SafeSocial - WebBrain 博客
ogTitle: >
  Jev 和 SafeSocial 登陆 WebBrain 36.8.0
ogDescription: >
  两个小型模型的加入，两种截然不同的结果：Jev 没有加快我们的浏览器智能体工作负载，而 SafeSocial 让紧凑的本地 Instagram 过滤变得可行。
twitterTitle: >
  WebBrain 36.8.0 中的 Jev 与 SafeSocial
twitterDescription: >
  Jev 是一个分类器加 LLM 的 sidecar。SafeSocial 是一个 13.6 MB 的本地 Instagram 图像分类器。我们同时发布了两者，而性能故事并不相同。
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 提供了两个可选功能，它们都使用小型模型来让更大的系统保持聚焦：**Jev** 帮助选择浏览器操作，而 **SafeSocial** 在你的设备上对 Instagram 图像进行分类。它们听起来像是同一个想法的不同变体。在实践中，它们给我们上了有用的一课：当问题足够狭窄时，小型模型可以非常出色；但把一个小型模型加进通用的浏览器循环，并不会自动让循环变快。
---

## 两个小型模型，两种截然不同的任务

36.8.0 的标题很容易概括：**Jev 和 SafeSocial 现已在 WebBrain 中可用。** 更有意思的故事是，它们解决的是几乎相反的问题。

Jev 位于主浏览器智能体旁边。它查看页面的一个有界、结构化的视图，并可以分类下一个受支持的操作：click、fill、select、check、scroll、wait，或者一次可能的完成。更大的模型仍然可用于推理、视觉输入、不受支持的控件、文本生成和验证。换言之，Jev 不是替代大脑，而是围绕大脑的一层快速决策。

SafeSocial 要狭窄得多。它查看一张 Instagram 图像或视频封面，并回答一组小范围的分类问题：这看起来像浪漫与嫉妒、奢华与地位、旅行与生活方式、社交 FOMO，还是另一个所选的社交比较类别？如果分数超过配置的阈值，WebBrain 可以在你决定是否显示图像之前进行模糊、隐藏、变暗或警告。

这种差异很重要。如果决策边界清晰，分类器就不需要理解整个任务。浏览器智能体通常则需要。

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev 站在一个大得多的 transformer 分类器旁边，出现在一张幽默的对比梗图中" loading="lazy">
  <figcaption>有时小型分类器恰恰是正确的工具。有时页面仍然是一个浏览器智能体的问题。</figcaption>
</figure>

## Jev：一个分类器加一个 LLM

理解我们的 Jev 集成最简单的方式是**分类器 + LLM**。

浏览器状态会被转换成一份所观察控件的紧凑清单。Jev 对下一个操作进行分类，并在需要时从该清单中确定目标控件。如果被选中的操作是填写字段，语言模型仍然负责准备文本值。如果页面需要视觉理解、iframe、canvas、文件上传、任意键盘组件，或受支持集合之外的动作，WebBrain 会回退到主模型。被选中的目标还会绑定到所观察的文档状态，并在执行前再次检查。

这种安排之所以有吸引力，原因很简单：大多数浏览器步骤并不是开放式的写作。在一个稳定的页面上，"点击这个可见的按钮"是一个比"对整个浏览器转录、工具 schema 和截图进行推理，然后发出一个有效的工具调用"小得多的问题。一个专家模型可以用更小的输出空间回答那个小问题。

但这个 sidecar 必须为自己的存在付出代价。WebBrain 仍然必须观察页面、构建有界状态、发出 Jev 请求、验证结果，并决定是否需要主模型。在一个频繁换页、需要截图、需要验证或回退到主模型的工作流中，这些额外步骤可能占据主导。

## 诚实的性能结果

这正是我们的体验与社区中对 Jev 集成热潮不同的地方。

[Browser Use Jev Ultrafast 项目](https://github.com/browser-use/jev-ultrafast) 在一次小型配对的 Google Flights 对比中报告任务中位耗时降低 25%：从 9.450 秒到 7.092 秒。它还报告浏览器协议调用大幅减少，中位数从 1,092 降到 101。[性能说明](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) 对边界的表述异常清晰：六次交替运行、一个任务、一个 Chrome 配置文件、三对，并且没有声称这是一个广泛的智能体基准测试。[X 上的社区讨论](https://x.com/Layton_Gott/status/2101031818413650111) 抓住了同样的基本承诺：当循环围绕索引化动作和一个小型辅助模型来构建时，Jev 可以让浏览器智能体显著变快。

我们在 WebBrain 中没有从 Jev 获得那种性能收益。

这并不是说 Jev 慢，也不是说 Browser Use 的结果有误。这是关于我们自己的工作负载和架构的报告。在 WebBrain 中，主模型往往必须处理比一次干净的动作选择更多的事情：截图、页面解读、依赖任务的取值、安全门控、过期页面恢复、完成证据，以及不适合狭窄结构化控件路径的网站。当 Jev 能够自信地迈出一个小而受支持的步骤时，它是有用的。当系统已经为观察付出了代价、随后仍然立刻需要主模型时，它的用处就小了。

因此，当前 36.8.0 的建议比较克制：如果你想尝试一个快速动作 sidecar 并且手上有可用的 TypeSafe 配置，就启用 Jev，但不要指望它带来保证的加速倍数。测量你自己的任务。随着状态表示、回退策略和动作覆盖的改进，结果可能会变化。

## SafeSocial：契合问题的小型模型

SafeSocial 的性能故事要友好得多，因为它的任务是刻意做小的。

  它是一个**可选的本地多标签图像分类器**，不是聊天提供方。SafeSocial 是我们自研的模型：我们为 WebBrain 的社交比较用例构建了触发分类器，然后把它发布在 [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) 上，让其他项目也能使用。启用它时，会从 Hugging Face 一次性下载一个 13.6 MB 的 EfficientNet-Lite0 模型并保留在浏览器中。图像分类在设备上运行。它默认关闭，并且只对 Instagram 图像和视频封面图像起作用。

  这一点与私有功能检查点有重要区别。浏览器集成是我们的，但模型作为独立产物可供使用。如果你正在构建一个信息流过滤器、一个浏览器扩展、一个批量分析工具，或另一个本地优先的实验，你不需要复刻 WebBrain 的 UI 就能试用这个分类器。从 [公开的 SafeSocial 模型](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) 开始，然后自行决定标签、阈值和呈现方式。

当前的类别围绕社交比较触发因素设计：

- 浪漫与嫉妒
- 社交 FOMO
- 奢华与地位
- 旅行与生活方式
- 身材与容貌比较
- 成就与成功
- 受欢迎程度
- 稀缺与准入

你来选择哪些类别对你重要，调整分数阈值，并选择在命中时发生什么。被过滤的图像始终可以显示出来。分类器不是安全保障；它的分数是模型估计，而且该功能是有意实验性的。

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="WebBrain SafeSocial 设置界面，显示可选的本地 Instagram 图像分类器、类别和分数阈值" loading="lazy">
  <figcaption>SafeSocial 是选择性启用、可配置的，在一次性模型下载之后完全在本地运行。</figcaption>
</figure>

模型只有大约 13.6 MB，但重要的部分并不是文件大小本身。重要的是，这个模型在一个图像进入你的信息流的那一刻，回答的是一个答案空间很小的问题。它不需要写一段话、浏览一个网站、推断多步目标，或判断任务是否完成。它需要快速产出一个足够有用的标签。

对于那些逐刻的 Instagram 决策，这个简单分类器在我们手中出奇地有效。这正是我们希望从一个可选功能得到的那种结果：小到如果你不需要就可以忽略它，本地到能把分类留在你的设备上，聚焦到我们可以解释它在做什么。

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Instagram 信息流，其中一张图像被 SafeSocial 柔化，并有一个 Show image 按钮" loading="lazy">
  <figcaption>当 SafeSocial 命中所选类别时，图像会被柔化，并且可以被明确地显示出来。</figcaption>
</figure>

## 为什么这种对比有用

Jev 和 SafeSocial 都是同一种广泛工程直觉的例子：把一个狭窄的决策路由给更小的模型，而不是要求通用模型包办一切。

直觉是对的，但经济账不同。

对 SafeSocial 而言，分类器替代了一个原本需要你注意力来做的决策。它在信息流的边缘运行，使用一组固定的标签和一个小到只需下载一次的本地模型。没有必要为每张图像唤醒一个通用 LLM。

对 Jev 而言，分类器被插入到一个更大的智能体循环中。它可以减轻主模型的负担，但也增加了一次远程决策、一条状态提取路径、验证和回退。当这些成本小于它避免的推理工作时，它就赢了。当工作流被视觉推理、页面跳转或验证主导时，它会输，或者干脆持平。

这也是为什么"小型模型"本身并不是一个性能类别。正确的问题是：

1. 确切的决策边界是什么？
2. 小型模型有多大频率能在没有回退的情况下作答？
3. 准备并验证其输入的成本是否低于它所替代的工作？
4. 当它不确定时会发生什么？

SafeSocial 如今对这四个问题都有清晰的答案。Jev 对我们更广泛的浏览器智能体工作负载来说仍然是一个进行中的实验。

## 36.8.0 中你可以期待什么

两个功能都是可选的。

当你想在自己的任务上测试"分类器加 LLM"的浏览器路径时，使用 Jev。让主模型继续负责那些需要推理、视觉理解、不受支持的控件和独立完成检查的部分。

当你想要一个可配置的缓冲，用来抵御所选的 Instagram 比较主题时，使用 SafeSocial。它默认停用，只在你准备好时才下载其小型模型，在本地分类，并允许你显示它过滤掉的任何内容。

这次发布更大的教训平淡无奇：我们把两个功能都发布了，诚实地测量了它们，得到了两个不同的答案。随着路径变得更窄、浏览器循环中更多部分可以由结构化决策来服务，Jev 对 WebBrain 来说可能会变快。SafeSocial 已经展示了：当问题足够小时，一个简单、聚焦的分类器能走多远。

这是一个很好的起点。

标签: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
