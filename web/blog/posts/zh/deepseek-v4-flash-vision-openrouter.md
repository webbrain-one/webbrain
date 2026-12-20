---
title: >
  DeepSeek V4 Flash Vision Exp 实测：出色的规划器，实验性的眼睛
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  我们在 200 个 WebBrain 浏览器智能体用例上测试了 DeepSeek V4 Flash Vision Exp。它的文本规划胜过 Qwen3.8 Flash 和 GLM-5.3 Flash，但它的实验性视觉路径落后于两者。
excerpt: >
  DeepSeek V4 Flash Vision Exp 在我们三款新 Flash 模型中提供了最佳的首动作路由，规划器中位延迟为 2.60 秒。它的视觉侧很快，但 100 张截图中只有 68 张通过严格评分标准。
titleTag: >
  DeepSeek V4 Flash Vision Exp 在 OpenRouter 上的基准测试 - WebBrain 博客
ogTitle: >
  DeepSeek V4 Flash Vision Exp：200 次浏览器智能体测试
ogDescription: >
  一个总参数 284B、激活 13B 的 MoE 赢得了我们的文本规划对比，但在浏览器视觉上落后于 Qwen 和 GLM。架构、动态定价、延迟、成本与原始结果。
twitterTitle: >
  DeepSeek V4 Flash Vision Exp：规划很快，眼睛是实验性的
twitterDescription: >
  45 个规范或终止型规划结果，16 个完全匹配的路由，中位数 2.60s。视觉以 5.13s 的中位数很快，但严格通过只有 68/100。
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **DeepSeek 的实验性多模态路径是一个比名字听起来更好的浏览器规划器——也是一个比名字暗示的更弱的视觉模型。** 我们把 `deepseek/deepseek-v4-flash-vision-exp` 放到 OpenRouter 上，跑完 WebBrain 的 100 例 Chrome 规划语料和 100 张生产提示截图。全部 200 个请求都完成了。DeepSeek 产生的规范首动作多于 Qwen3.8 Flash 或 GLM-5.3 Flash，追平了 Qwen 出色的规划器延迟，并给出了最好的 p95。在截图上它是三者中最快的，但严格质量降到 **68/100**，比 Qwen 少十一次通过。这是一个带有实用实验性眼睛的强智能体文本模型——还不是最佳的全能多模态默认选择。
---

## 简短结论

DeepSeek V4 Flash Vision Exp 清晰地分裂成两种人格：

| 角色 | DeepSeek 结果 | 在三个 Flash 模型中的位置 |
| --- | ---: | --- |
| 文本规划 | **45** 个理想名或终止型结果；**16** 个完全匹配的理想 | **最佳路由一致性** |
| 规划器延迟 | 中位数 2.60s；**p95 8.55s** | 中位数上与 Qwen 基本打平；最佳尾部延迟 |
| 浏览器视觉 | 68 次严格通过；平均评分 89.5% | 第三，落后于 Qwen 的 79 和 GLM 的 76 |
| 视觉延迟 | **中位数 5.13s；p95 7.60s** | **最快** |
| 实测成本 | 200 次调用共 $0.0942 | 在我们的运行中略低于 Qwen；高于促销价的 GLM |

当文本、编码、推理或工具调用占主导、截图只是偶尔出现时，这条路径是合理的。如果浏览器视觉是一等业务负载，Qwen3.8 Flash 仍是更强的单模型默认选择。如果角色可以拆分，DeepSeek 配一个更好的视觉专家，是一个有吸引力的规划器。

## 视觉路径背后到底是什么？

[OpenRouter 对 DeepSeek V4 Flash Vision Exp 的描述](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp)是：它是 [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731) 的支持图像的实验版本。它接受文本和图像，返回文本，暴露 1,048,576 token 的上下文窗口，并支持工具调用以及 `low`、`high` 和 `max` 推理强度。

文档充分的部分是文本主干。具体的视觉附加组件尚未公开文档化。OpenRouter 表示该路径在保留基座模型文本能力的同时增加了图像理解，但无论它的列表还是 DeepSeek 公开的 0731 模型卡，都没有指明视觉编码器、投影器、图像 token 预算或多模态训练配方。这些细节不应从营销文案中反推，因此本文把视觉技术栈当作一个被测量过的黑箱来处理。

### 一个 284B 模型，热路径只有 13B

底层的 [DeepSeek V4 架构](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash)是一个稀疏专家混合模型，**拥有 2840 亿核心参数，每个 token 激活 130 亿**。它在存储容量上极其庞大，但在实时计算上是 Flash 级别。instruct checkpoint 以 FP4 存储 MoE 专家权重，而大部分注意力、归一化和路由参数仍保持 FP8。

DeepSeek 结合了两种长上下文机制：

- **Compressed Sparse Attention (CSA)** 检索一小组相关位置，而不是对整个序列做密集注意力。
- **Heavily Compressed Attention (HCA)** 维护更广泛历史的远小得多的表示。

官方报告称 V4 系列达到一百万 token 的上下文，而其 Pro 模型在该长度上只使用 DeepSeek V3.2 单 token 推理 FLOPs 的 27% 和 KV 缓存的 10%。Manifold-Constrained Hyper-Connections 加强了跨层信号流动，训练技术栈转向 Muon 优化器。DeepSeek 在超过 32 万亿 token 上预训练了 V4，用有监督微调和 GRPO 培养出领域专属专家，随后通过同策略蒸馏将它们整合。

0731 修订版在 checkpoint 中加入了 **DSpark 投机解码**。DeepSeek 的模型卡说明目标组件与草稿组件一同发布，并可在 vLLM 中每步提出七个投机 token。这也解释了一组否则令人困惑的数字：OpenRouter 把核心描述为 284B/13B，而 0731 仓库的 Hugging Face 元数据在附加的投机模块之后报告约 304B 存储参数。这一解释是从已发布的 checkpoint 结构推断出来的，并不是 DeepSeek 的另一项参数声明。

这是关键的架构要点：DeepSeek V4 Flash 不是小模型。它是一个非常大的稀疏模型，其设计目标是只让一小部分容量保持热态、激进地压缩长上下文记忆，并在解码时提前投机。

## OpenRouter 的定价带有时钟

2026 年 8 月 27 日，OpenRouter 的 models API 列出了这些标准费率：

| 模型 | 输入 / 1M | 输出 / 1M | 缓存读取 / 1M | 上下文 |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 促销** | **$0.25 促销** | $0.015 | 1,310,720 |

DeepSeek 并不是这一组里最便宜的路径。按标准费率，其未缓存输入比 Qwen 贵 47%，输出贵 40%。GLM 的临时上线促销让差距大得多。

还有一个不寻常的按小时覆盖规则。OpenRouter 上的实时模型记录在工作日 **01:00–04:00 UTC** 和 **06:00–10:00 UTC** 把 DeepSeek Vision Exp 的价格翻倍，变为**每百万 token $0.44 输入、$1.32 输出和 $0.014 缓存读取**。周末以及工作日的其余时段使用标准费率。因此生产成本模型应当包含 UTC 时段安排，而不只是标题价格。

我们的测试都在这些高峰窗口之外运行。OpenRouter 报告：

| 工作负载 | 提示 token | 补全 token | 实测成本 |
| --- | ---: | ---: | ---: |
| 100 次文本规划器调用 | 2.587M | 25.2K | $0.0495 |
| 100 次生产视觉调用 | 75.1K | 50.7K | $0.0447 |
| **合计** | **2.662M** | **76.0K** | **$0.0942** |

尽管 DeepSeek 的标价更高，这个总额仍比我们的 Qwen 运行低约百分之四，主要原因是各家提供商对图像的 token 化和计量方式不同。它比 GLM 的促销账单高 43%。请把这些实测总额当作路径与负载的测量结果，而不是 token 定价的替代品。

## 我们跑了什么

**常规 LLM 基准**在 Full 层级使用 WebBrain 的 100 例 Chrome 首动作语料。每个用例都带有当前的系统提示、页面上下文和生产用的 OpenAI 兼容工具 schema。运行器只捕获一次响应，并不执行该动作。我们使用了与 Qwen3.8 Flash 和 GLM-5.3 Flash 对比时相同的温度，也没有覆盖推理强度。

规范化的 `idealFirstToolCall` 有意只是一个路由提示，而不是完整的任务评分。一个谨慎的模型可能在夹具期望立即点击时先检查可访问性树，而在真实循环中依然表现良好。完全匹配对回归测试有用，但它们不等同于端到端的浏览器成功。

**视觉基准**通过 WebBrain 完全一致的生产视觉契约发送了 100 张浏览器截图：固定的六段式系统提示、温度 0、800 token 上限、加权事实核查以及关键事实门控。严格通过同时要求达到分数阈值和全部关键事实正确。

DeepSeek 建议在其最难的智能体任务上使用温度 1.0 和更大的推理预算。我们有意没有采用这些设置：本次运行衡量的是模型在 WebBrain 常规快速规划器和截图路径下的表现，与另外两个模型做同等条件对比——而不是 DeepSeek 的最大推理上限。

全部 200 个请求都成功返回。保存的结果中不存在 API key 或 authorization 头。

## 文本规划：DeepSeek 领先

| 模型 | 工具调用 | 理想名或终止型回答 | 完全匹配的理想 | 先读树 | 中位数 | p95 | 实测成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 次 + 7 次散文回答 | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 促销** |
| Qwen3.8 Flash | 97 次 + 3 次散文回答 | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek 在两个一致性列上都获胜。它在 39 个用例中选中了预期的工具名，并在六个 `done` 用例中给出了正确的终止型散文回答，产生 45 个理想名或终止型结果。另有十六次调用与规范参数完全匹配。结构化工具调用总数偏低，并不像乍看那样令人担忧：七次散文回答中有六次正是正确的终止型回答，第七次则用普通文本提出了预期的澄清问题，而没有调用 `clarify` 工具。

它也不那么条件反射式地去读可访问性树。DeepSeek 有 43 次首选 `get_accessibility_tree`，而 GLM 是 48 次，Qwen 是 54 次。当直接导航或专用工具已经合理时，这有助于规范化一致性；不过在真实浏览器会话中，先读一遍仍然可能是审慎的。

延迟是更具决定性的胜利。Qwen 在中位数上仍然快 43 毫秒——实际上打平——但 DeepSeek 把 Qwen 的 p95 缩短了整整三秒，把 GLM 的缩短了将近八秒。在整个测试集上，DeepSeek 平均每次响应 3.46 秒。

这个结果符合 0731 版本的定位。DeepSeek 专门为智能体工作重新做了 Flash 的后续训练，并内置原生工具 schema 加一个投机解码模块。在我们的测试框架中，这些改进同时体现为更好的首路由纪律和更紧的延迟尾部。

## 视觉：最快，但比 Qwen 少十一次通过

| 模型 | 严格通过 | 平均评分 | 中位数 | p95 | 输出 token | 实测成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 促销** / ~$0.042 标价 |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek 无疑很快。它在中位数和 p95 上都略微超过 GLM，并且比 Qwen 快得多。但质量差距太大，不能用阈值噪声一笔带过：DeepSeek 比 GLM 少八次严格通过，比 Qwen 少十一次，而其平均评分比 Qwen 低四分以上。

难度曲线让这个模式显现出来：

| 难度 | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| 简单 | 70% | **80%** | 70% |
| 基础 | 75% | 70% | **85%** |
| 中等 | 75% | **85%** | **85%** |
| 高级 | 65% | **80%** | **80%** |
| 挑战 | 55% | 65% | **75%** |

这条实验性路径在普通表单、表格和仪表盘上撑得住，但随着截图变得密集、多语言、被遮挡或需要大量校准，它的表现下降得更快。它在 toast 通知、同意横幅、图表读取、数据表格和看板这五类用例中全部通过。而在身份认证、日历和多语言 OCR 上只有 2/5，在表单校验上 1/5，在模态遮罩上 0/5。

其中一些失败是共有的。同一次运行中，Qwen 和 GLM 在模态遮罩上也是 0/5，在表单校验上也是 1/5。视觉路径并非只在那里坏掉。更值得担心的是挑战档：Qwen 保住 15 次通过，GLM 13 次，DeepSeek 11 次。

在 68 次严格通过这个水平上，DeepSeek 恰好与较早的 Qwen3-VL-30B-A3B 结果并列，并比我们在[性价比视觉对比](/blog/qwen-budget-vision-openrouter)中的 Qwen3-VL-32B 落后一次。对一个刚附加上的实验性能力来说这值得尊重，但它没有像 Qwen3.8 Flash 和 GLM-5.3 Flash 那样重置性价比视觉档位。

## 正确的部署方式

- **选择 DeepSeek 的最佳理由：** 文本密集的浏览器智能体。它在规范路由上领先，中位数几乎追平 Qwen，并拥有最好的 p95。
- **最佳单模型多模态默认：** Qwen3.8 Flash。它的规划器在中位数上同样敏捷，视觉质量则明显更强。
- **频繁截图下当前最佳性价比：** 在上线折扣持续期间选 GLM-5.3 Flash。它保留了 Qwen 的大部分质量，接近 DeepSeek 的视觉速度，而且今天便宜得多。
- **最佳拆分配置：** DeepSeek 作为主规划器，由 Qwen 或 GLM 负责截图描述。WebBrain 可以分别配置这两个角色。

当图像只是偶尔出现、又不希望切换提供商时，DeepSeek V4 Flash Vision Exp 作为单模型端点仍然有用。它接受图像，快速产出结构化描述，并为循环的其余部分保留出色的 V4 Flash 智能体主干。模型 ID 里的 `exp` 后缀应当被认真对待：视觉技术栈是可测量且可用的，但还不像文本侧那样成熟。

## 原始结果

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

基准测试框架、截图、评分标准和完整结果文件位于 [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) 和 [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision)。可直接对比的 Qwen3.8 Flash 与 GLM-5.3 Flash 分析见[我们上一篇博文](/blog/qwen38-flash-vs-glm53-flash)。

标签：#DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
