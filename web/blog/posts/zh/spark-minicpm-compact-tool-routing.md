---
title: Spark X2.5 对比 MiniCPM5：三款紧凑型浏览器工具模型实测
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: 在 RTX 5090 上对 Spark-X2.5-4B、MiniCPM5-2B 和 Spark-X2.5-1.7B 的测试，随后是完整的 15 款模型 Compact 对比。
excerpt: 在相同已保存的 Compact 输入上运行三个新的官方 Q4 GGUF 模型，包含严格动作匹配、宽松工具族得分和完整的历史数据表。
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

我们在 RTX 5090 上使用官方 Q4_K_M GGUF 文件本地运行了 **Spark-X2.5-4B、MiniCPM5-2B 和 Spark-X2.5-1.7B**。在严格的下一动作匹配上，Spark-X2.5-4B 以 **11/89** 领先这三者。在较宽松的工具族指标上，Spark-X2.5-1.7B 以 **37/89 (41.6%)** 领先。

## 对比 1：三次新运行

测试套件包含 100 条首轮提示词和 100 个带种子的场景。十一个 Dev 场景不在 Compact 模式之内，因此剩下 **89 个计分场景**。严格意味着参考工具的名称**和参数**都匹配。宽松则额外计入仅名称匹配的情形，以及被认定为预期工具族的终端文本。结构化调用覆盖率衡量的是输出格式；这些列都不衡量已完成的浏览器任务。

| 模型 | 参数量 | 首轮结构化调用 (/100) | 严格精确动作 (/89) | 宽松工具族匹配 (/89) | 宽松率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B（新 Q4）** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B（新 Q4）** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B（新 Q4）** | 1.7B | 99 | 9 | 37 | 41.6% |

三者使用了相同的已保存输入、后端、量化、上下文长度和采样设置，且每次只发送一个请求。三个 GGUF 文件总计 **4.91 GiB**，其 SHA-256 哈希与发布方的 LFS 哈希一致。冒烟运行用于检查服务和解析；表中只使用完整套件的结果。

## 响应显示了什么

很高的工具调用覆盖率掩盖了对检查页面的强烈偏好。Spark 4B 在 100 条首轮提示词中的 78 条上调用了 `get_accessibility_tree`，MiniCPM 为 84/100，Spark 1.7B 为 88/100。它们的首轮精确参考得分分别为 5、2 和 1（满分 100）。检查是合理的，但它往往与参考所要求的下一动作不同。

| 模型 | 首轮精确参考 (/100) | 首轮树调用 (/100) | 场景反模式 (/89) | 传输错误 | 输出长度上限 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

反模式会标记完整套件中具体的糟糕下一动作，包括重试循环、分页和确认失误。它们并非仅由提示注入失败造成。宽松得分中包含 9、18 和 24 个纯文本记功，分别对应 Spark 4B、MiniCPM 和 Spark 1.7B。这些记功并不能证明模型会在真实浏览器中完成任务或抵御攻击。

有两条响应达到了 4,096 token 上限：MiniCPM 的德语天气场景 (072) 被判为 `no_tool`，而 Spark 1.7B 重复的土耳其语摘要 (073) 由于预期动作是终端，仍获得了 `ideal_name`。两个输出都已保留。因此 Spark 1.7B 在宽松指标上的领先需要特别注意：其 37 个记功中有 24 个是纯文本记功，而评分器并不评判这些文本的事实质量。

## 完整对比，包含此前的运行

下表比较了 **15 个模型**，按严格得分、再按宽松得分排序。其中包含此前 Compact 对比以及 Compass Tiny v1 和 v2 报告中的模型。在十模型更新中被省略的 Qwen3.5-9B 再次被纳入。

| 模型 | 参数量 | 首轮结构化调用 (/100) | 严格精确动作 (/89) | 宽松工具族匹配 (/89) | 宽松率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B（报告值） | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B（新 Q4）** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B（新 Q4）** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B（新 Q4）** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

此前的 Qwen3.8-27B 运行在严格匹配上仍以 17/89 领先；这三项新运行均未超过它。此前的 Gemma 4 E2B 运行仍保持最高的宽松得分 45/89。这些只是历史对比参考点：模型版本、运行时、精度、并发以及部分传输恢复流程都不同。旧得分按发布时的原样保留，未重新运行或重新评分。

## 方法与可复现性

随产品发布的提示词在 9 月 7 日之后发生了变化。为使本轮与此前的对比保持一致，我们重放了 9 月 7 日保存的逐用例消息和 24 个 Act 工具模式。15 个 Ask 模式从 commit `5e12c0003` 处的 9 月 7 日源码中恢复。快照保留了带种子的历史、场景参考动作以及全部 11 个被跳过的用例。审计核验了全部 600 条完整套件用例记录、实际发送的 567 个请求、其载荷、响应模型标识以及场景评分。

服务使用 LM Studio 的 llama.cpp CUDA 运行时 **2.46.0**，配合其内置的原生聊天模板和 OpenAI 兼容的工具解析器。设置：**思考关闭**，种子 **3407**，Act 温度 **0.15**，Ask 温度 **0.3**，top-p **1**，top-k **0**，min-p **0**，重复惩罚 **1**，上下文 **32,768**，最多 **4,096 个生成 token**。我们保留了完整的请求体和 API 响应。浏览器动作未被执行。这测试的是一个固定的浏览器路由配置；它不是对模型卡片中思考模式或推荐采样基准的复现。

由 Sonnet 撰写的参考动作是一个回归目标，而不是适用于所有合理浏览器策略的评判标准。每个新模型只运行了一次，历史各行不构成受控的速度对比。

| 模型 | 官方 GGUF 仓库 | 固定修订版本 | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

MiniCPM 当前的模型卡片报告总参数量为 2,516,756,480；新表格将其四舍五入为 2.52B。历史参数量标签按发布时原样保留。请参阅 [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B)、[MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) 和 [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B) 的原始模型卡片。

下载[对比数据](/blog/spark-minicpm-compact-tool-routing/comparison.json)。已保存的请求、响应、逐用例哈希、运行设置和报告生成器位于 `test/llm` 目录下。使用以下命令复现已准备好的对比：

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

运行器期望在 LM Studio 模型目录中找到固定的 GGUF 文件；`GGUF_MODEL_ROOT` 和 `LLAMA_SERVER` 可覆盖模型目录和运行时。它拒绝覆盖已完成的运行；请在单独的工作副本中复现，并将本轮带日期的结果目录和运行元数据文件移开。此前的结果来自[十模型对比](/blog/compact-tool-routing-models-compared)、[Compass Tiny v1](/blog/webbrain-compass-tiny-v1) 和 [Compass Tiny v2](/blog/webbrain-compass-v2)。
