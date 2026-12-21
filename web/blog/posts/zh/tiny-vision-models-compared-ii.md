---
title: >
  微型视觉模型对比 II：WebBrain、Gemma 4 与更大的 Qwen 3.5 模型加入竞赛
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M 加入我们的 100 例浏览器视觉基准测试，与 Qwen 3.5 2B 和 4B 以及 Gemma 4 E4B 并列，同时保留先前的 Qwen 和 LFM 基线以提供上下文。
excerpt: >
  一个浏览器专用的 450M 微调模型达到了与 Qwen 3.5 2B 和 Gemma 4 E4B 相同的严格通过区间，同时保持足够小巧以适配 WebGPU。它将成为 WebBrain 的默认本地视觉模型。
titleTag: >
  微型视觉模型对比 II：WebBrain 对决 Qwen 3.5 和 Gemma 4 - WebBrain 博客
ogTitle: >
  微型视觉模型对比 II：WebBrain 加入 Qwen 和 Gemma
ogDescription: >
  WebBrain VL 2 450M 在 100 例浏览器基准测试中取得 44 次严格通过，以远少的参数接近 Qwen 3.5 2B 和 Gemma 4 E4B。
twitterTitle: >
  WebBrain VL 2 450M 加入微型视觉竞赛
twitterDescription: >
  在 WebBrain 的浏览器视觉套件中取得 44/100 严格通过：与 Qwen 3.5 2B 和 Gemma 4 E4B 相当，参数量仅约为其四分之一到九分之一。
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **一个为单一狭窄任务训练的 450M 模型，可以在该任务上与大得多的通用视觉模型竞争。** WebBrain VL 2 450M 在其部署的 ONNX/WebGPU 配置下通过了我们 100 例浏览器视觉案例中的 44 例。Qwen 3.5 2B 通过 39 例，Gemma 4 E4B 通过 41 例。它们的平均评分标准得分仍然更高，因此这并不是说 450M 全面胜过任一模型。这是证据，表明任务专用微调可以把一个真正小巧的模型带入同样有用的浏览器观察区间。
---

## 扩展后的表格

我们的[首次微型视觉对比](/blog/tiny-vision-models-qwen38-reference/)确立了基线：现成的 LFM2.5-VL 模型虽然紧凑，但在 WebBrain 严格的截图契约下表现薄弱，而 Qwen 3.5 0.8B 却在其尺寸下出人意料地能干。

这篇后续文章新增四行：**[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**、**[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**、**[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** 和 **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**。每个模型看到的都是同样的 100 张截图、同样的生产环境六节提示词，以及同样的确定性评分标准。

![webbrain-vl-2、三种 Qwen 3.5 尺寸、gemma4-e4b 和 lfm-2.5-vl-1.6b 的严格通过结果](/assets/browser-vision-benchmark-strict-passes.png)

*一个基准测试、一个生产提示词和 100 张留出的浏览器截图。严格通过要求完整的六节观察契约。*

| 模型 | 参数类别 | 严格通过 | 平均评分标准 | 错误 | 解读 |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | 本小模型表格中最强的模型 |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, 部署 ONNX | **453M** | **44/100** | 76.2% | 0 | 最佳严格通过效率；适配 WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | 更好的部分覆盖，完整通过少三次 |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | 整体浏览器观察区间相近 |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | 强劲的现成 1B 以下基线 |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | 部分证据多于完整答案 |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | 现成的起点 |

完整的[基准测试源码、截图、预期事实、评分代码以及已提交的结果文件都在 GitHub 上](https://github.com/webbrain-one/webbrain/tree/main/test/vision)。

我们有意将 LFM2.5-VL-3B 排除在本次对比之外。它的运行未能可靠地遵循带编号的六节输出契约，因此将其纳入紧凑模型排行榜大多衡量的是格式失败，而非有用的视觉理解。我们在微调故事中单独讨论该结果。

## 严格通过与平均评分标准衡量的是不同的东西

严格通过是在 WebBrain 生产契约下的完整答案。模型必须返回六个带编号的章节，涵盖页面用途、精确可见文本、输入项、状态信号、阻碍因素和未知项。它必须恢复该案例的加权事实，且不存在关键矛盾或自信的猜测。

平均评分标准得分给予部分学分。模型可能正确读取了页面标题、两个控件和一条错误消息，却因漏掉阻挡整个视口的模态框而未能通过该案例。该答案计入平均分，但不计入严格通过数。

这就是中间三行需要谨慎措辞的原因：

- WebBrain V2 的**完整通过次数**多于 Gemma E4B 和 Qwen 2B。
- Gemma 和 Qwen 的**平均评分标准得分更高**，意味着它们在全部 100 个案例中恢复了更多预期证据。
- 公允的结论是三者处于相似的任务表现区间——而不是 450M 模型普遍更好。

## 微调带来了什么

WebBrain V2 使用与单次通过基线行相同的 452,847,616 参数 LFM2.5-VL-450M 基础。只有 4,128,768 个 LoRA 参数——约占模型的 0.91%——是可训练的。合并后的检查点在训练后并不会变成数十亿参数的模型；它仍然是一个 453M 模型，其行为被重新导向浏览器截图和 WebBrain 的响应契约。

部署包使用 FP16 嵌入和视觉编码器权重，配合 symmetric-Q4 合并解码器。其完整的浏览器包约为 **0.81 GB**。作为参照，新对比中使用的本地产物大约为：Qwen 2B MLX 4-bit 1.75 GB，Qwen 4B MLX 4-bit 3.06 GB，Gemma E4B MLX 4-bit 6.86 GB。这些字节数并非完全可互换——WebBrain 使用 ONNX 而其他行使用 MLX——但它们描述了实际的下载与存储差异。

按标称参数量计算，WebBrain V2 的参数量大约**是 Qwen 2B 的四分之一**，**是 Gemma E4B 的九分之一**。这才是值得庆贺的效率成果。

![webbrain-vl-2、Qwen 3.5、gemma4-e4b 和 lfm-2.5-vl-1.6b 的性能对参数散点图](/assets/browser-vision-model-size.png)

*以参数为 X 轴、严格通过为 Y 轴，WebBrain V2 是明显的左上角效率离群点。Gemma 的 E4B 标签表示其等效 4B 类别。*

## Qwen 4B 仍然领跑本表格

Qwen 3.5 4B 是此处收集的模型中最强的一行：55 次严格通过和 83.4% 的平均评分标准得分。它的优势延续到更难的案例，并且在多语言 OCR 上比更小的行更可靠。

如果你的部署可以从容承载它，Qwen 4B 是该组中更高质量的通用选择。WebBrain 的结果解决的是另一项约束：浏览器专用视觉能在多大程度上装进一个通过 WebGPU 运行的、对扩展友好的本地边车。

## WebBrain V2 为何成为默认

WebBrain 通常先通过结构化来源读取浏览器：页面文本、DOM 状态、无障碍信息、URL 和工具结果。当像素包含那些来源遗漏的信息时——图表、画布内容、选中状态、叠加层、低对比度标签，或一次有意义状态变化后的截图——才会调用视觉。

这种架构奖励紧凑的专家模型。模型不需要取代规划器或解决每个多模态问题。它需要把浏览器视口转化为可靠的证据，频率足以解开主智能体的阻塞，同时让截图保持在本地并使下载量合理。

对于这一角色，V2 相比原始的 450M 回退是一次实质性升级：

- 在可比的部署/现成表格中取得 44 次严格通过，而非一次；
- 下载后没有 API 或每图 token 成本；
- 一次真实的 Transformers.js/WebGPU 冒烟通过，而不仅仅是服务器端 ONNX 推理；
- 一个开放权重检查点、公开数据集、评估产物和发布清单。

因此我们**将 WebBrain VL 2 450M 设为 WebBrain 中的默认本地视觉模型**，在此回退位置取代现成的 LFM2.5-VL-450M 行为。一如既往，智能体应在点击、提交、付款或更改账户状态之前佐证高影响的视觉声明。

## 微调的力量

WebBrain VL 2 450M 是一个开放权重的微型视觉模型，专注于浏览器任务并可在 WebGPU 上运行。在本次测试中，它以远少的参数量——约为四分之一到九分之一——取得了与 Qwen 3.5 2B 和 Gemma 4 E4B 相似的表现。

这并不会把每个视觉问题都缩小到 450M 参数。它表明，一个狭窄的生产契约、一个留出基准测试、有针对性的数据以及有纪律的微调，可以让一个小模型走得更远，远超其原始检查点所暗示的水平。

这正是微调的力量。

标签：#WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
