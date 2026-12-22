---
title: >
  WebBrain Compass 已上线，以下是我们接下来要跑基准测试的本地模型
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass 现已在最新 main 分支上线，因此你无需运行本地 LLM，也无需自带 API 密钥即可试用 WebBrain。托管路径有请求限制，但足以感受浏览器智能体的体验。接下来：针对 VibeThinker-3B、Gemma 4 12B Coder、DiffusionGemma 26B 和 Cohere North-Mini-Code 30B，按实用本地显存档位做基准测试。
excerpt: >
  WebBrain Compass 已在最新 main 分支上线，意味着无需本地 LLM 或 API 访问即可试用 WebBrain。它有请求次数限制，但作为初次体验很实用。我们还在按硬件档位筹备下一组本地模型基准测试：4-12GB、12-24GB 和 24-64GB 显存。
titleTag: >
  WebBrain Compass 已上线，以下是我们接下来要跑基准测试的本地模型 - WebBrain 博客
ogTitle: >
  WebBrain Compass 已上线，外加下一份本地模型基准测试清单
ogDescription: >
  从最新 main 分支试用 WebBrain，无需本地 LLM 或 API 密钥，然后关注我们按显存档位划分的实用本地模型基准测试。
twitterTitle: >
  WebBrain Compass 已上线
twitterDescription: >
  有限的首次体验无需本地 LLM 或 API 密钥。下一步：按显存档位做本地模型基准测试。
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  两个更新。第一：**WebBrain Compass 现已上线**，位于最新 `main` 分支，因此你无需本地 LLM、也无需自带 API 访问即可开始使用 WebBrain。它仅限于少量托管请求，但足以看清产品闭环、测试浏览器智能体流程，并决定你是否要接入自己的本地或 API 支撑模型。第二：我们的下一轮基准测试将聚焦于适合人们实际拥有硬件的最佳本地模型，按显存分组。
---

## WebBrain Compass 已上线

到目前为止，认真试用 WebBrain 意味着要准备好两样东西之一：一个本地模型服务器，或某个托管模型提供商的 API 密钥。对于持续使用，这仍是最佳配置，但对初次体验来说摩擦太大。

新的云端路径移除了这一首次运行的阻碍。从 [WebBrain GitHub 仓库](https://github.com/webbrain-one/webbrain) 下载并安装最新 `main` 分支，然后照常运行 WebBrain。你可以在不配置本地 LLM 或外部 API 提供商的情况下，使用内置的 WebBrain Compass 路径完成有限数量的请求。

这并不打算成为一个无限制的托管层级。重点更简单：你应该能够安装 WebBrain、试用浏览器智能体，并在花时间做模型配置之前判断这套工作流是否合理。

<div class="callout">
<strong>推荐路径：</strong>从最新 <code>main</code> 分支安装，先试用有限次数的 WebBrain Compass 请求，等你准备好更重的使用时，再切换到本地或 API 支撑的模型。
</div>

## 接下来我们要测什么

下一组基准测试关注的是实用的本地部署。"最佳模型"不是一个类别。在 48GB 显卡上表现出色的模型，对只有笔记本 GPU 的人来说可能毫无意义；而一个小到运行飞快、令人愉悦的模型，可能在更难的浏览器智能体规划上太弱。

因此我们把下一批候选模型按大约的显存档位分组。

## 4GB 到 12GB 显存

| 模型 | 为什么在清单上 |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | 这是最有可能超水平发挥的小模型候选。社区的说法很简单：它在击败同尺寸级别的模型，并向大得多的模型发起挑战，而上一版本已经显示出很强的数学基准测试表现。对 WebBrain 而言，问题是这种推理能力能否迁移到工具选择和浏览器控制上。 |

3B 模型的有用之处不只是能装下。它可以快到让浏览器智能体循环在那些会让 12B+ 模型令人烦躁的硬件上依然保持交互感。如果 VibeThinker-3B 在工具调用上站得住脚，它就会成为入门级本地使用的一个严肃默认候选。

## 12GB 到 24GB 显存

| 模型 | 为什么在清单上 |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | 构建在本已强大的基座之上，面向编码调优，减少了拒答，并以 262k 上下文窗口目标发布。Fable 的痕迹让它对智能体式工作格外有趣——这类工作要求模型在记忆中维持长任务状态和编辑意图。 |

对于只有一块消费级 GPU 的 WebBrain 用户来说，这很可能是最重要的档位。一个好的 12B 编码模型可以大到足以对混乱页面进行推理，又小到足以本地运行而不把每个动作都变成等待。

## 24GB 到 64GB 显存

| 模型 | 为什么在清单上 |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B 早就是我们用例中最实用的开源本地模型家族之一。扩散变体之所以有趣，是因为人们报告在消费级硬件上有极高的吞吐量。如果这种速度能在保持工具质量的同时成立，它可能改变本地智能体的权衡。 |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | 来自一家一贯认真对待代码与检索的实验室的新 30B 编码模型。这是"抬高本地编码天花板"的候选：不适合最小的配置，但对想要更强本地规划和代码编辑行为的用户来说非常值得一测。 |

这一档位是本地方案开始在质量上与小型托管模型路径竞争、同时保住你自己硬件的隐私与延迟优势的所在。基准测试的问题不只是"哪个模型得分最高？"，也是"哪个模型每秒给出最佳动作质量？"

## 我们暂不先测什么

0xSero 更宽泛的推荐清单还提到了适合超大多 GPU 配置的 GLM-5.2-REAP。我们有意将其排除在这第一轮 WebBrain 本地基准测试之外。

这不是对模型的评价，而是范围决策。一旦某种配置需要多块工作站 GPU 或集群化的小型系统之类的东西，它就不再回答大多数 WebBrain 用户正在问的问题：在我已有的硬件上，本地应该跑什么？

## 我们将如何评分

第一轮将沿用我们近期浏览器智能体文章的基本标准：冻结的提示词和工具模式、首次动作的工具选择、可解析性、延迟和失败模式。我们关心的是能在真实浏览器循环中经受考验的模型行为，而不只是排行榜上的说法。

对每个模型，主要问题是：

- 它能可靠地调用工具，还是会退回聊天助手式的散文？
- 它能选对第一个浏览器动作吗？
- 它每次都能输出可解析的参数吗？
- 它能否保持足够快，让智能体仍然好用？
- 它拒绝正常浏览器工作的频率是否过高？

云端路径让每个人今天都能以低摩擦方式试用 WebBrain。本地基准测试应让下一个决策更清晰：当你准备好超越有限的托管请求时，你应该在自己的硬件上运行哪个模型？
