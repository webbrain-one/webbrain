---
title: >
  Compact 工具路由对比：从 2B 到 35B 的 10 个模型
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  更新后的 WebBrain Compact 基准测试表，将 Compass Tiny 与 Gemma 4、Qwen 3.5、Qwen 3.6、Qwen 3.8、Nanbeige 以及 LFM2.5 基座模型进行对比。
excerpt: >
  六次新的本地运行扩展了 Compact 对比。Qwen3.8-27B 在严格的精确动作准确率上领先，而更宽松的仅名称包含式指标则给出了不同的排序。
titleTag: >
  Compact 工具路由对比：从 2B 到 35B 的 10 个模型 - WebBrain 博客
ogTitle: >
  Compact 工具路由：10 个模型对比
ogDescription: >
  Compass Tiny、Gemma 4、Qwen、Nanbeige 和 LFM2.5 的最新 WebBrain Compact 路由结果。
twitterTitle: >
  Compact 工具路由：更新后的 WebBrain 表格
twitterDescription: >
  从 2B 到 35B 的十个模型，在同一套 Compact 浏览器工具测试集上测量。
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **我们在 WebBrain Compact 路由基准测试中新增了六个本地模型。** 更新后的表格现在涵盖从 2B 到 35B 的 10 个模型。Qwen3.8-27B 在严格的精确动作准确率和首轮结构化调用覆盖率上领先。另一项更宽松的工具族度量给出了不同的排序，但不应被解读为端到端的场景成功。
------

## 更新后的结果

该测试集包含 100 条首轮提示和 100 个有状态场景。其中十一个场景有意放在 Compact 模式之外，因此计分场景为 89 个。**严格精确动作**要求参考工具的名称及其参数都匹配。**宽松工具族匹配**还会为仅名称匹配，以及映射到预期工具族的终端文本给予认可；它是诊断性的指标，不是任务成功分数。

| 模型 | 参数量 | 首轮结构化调用 | **严格精确动作 (/89)** | 宽松工具族匹配 (/89) | 宽松匹配率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B 报告值 | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## 值得注意的地方

- Qwen3.8-27B 拥有最强的严格精确动作结果，以及最高的首轮结构化调用率。
- Gemma 4 E2B 只在宽松度量上领先：在其 45 个获得认可的结果中，只有 8 个是精确匹配，其余 37 个是仅名称或等效文本的认可。Qwen3.8 记录了 17 个精确结果和 22 个额外的宽松匹配。
- 模型规模本身不是关键，宽松排序同样不是。严格列与宽松列衡量的是不同的行为，应当一起解读。

## 说明

六行新数据——Gemma 4 E2B、Gemma 4 E4B、Gemma 4 12B QAT、Nanbeige4.2-3B、Qwen3.5-4B 和 Qwen3.5-2B——是通过 LM Studio 以 4-bit 模型在本地运行的。并发数从一到四不等，因此这是一张质量表，而不是速度对比。显示的 E4B 行是它的第二次 concurrency-2 运行；第一次产生了 13 个精确匹配和 42 个宽松匹配，说明运行之间存在小幅波动。

运行器记录模型的下一个响应，而不执行浏览器动作。这些是路由结果，不是端到端的任务完成率。由 Sonnet 编写的参考动作是回归目标，而非 oracle：谨慎的模型在行动前先检查是合理的。在配对的 E2B/Qwen3.8 对比中，所有 19 个只归给 E2B 的场景都是宽松的 `ideal_name` 结果，而不是动作与参数的精确匹配。

标签：#WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
