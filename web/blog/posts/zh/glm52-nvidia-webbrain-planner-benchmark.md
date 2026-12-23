---
title: >
  GLM-5.2 还不是 WebBrain 新的规划器参考基准
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  我们在 NVIDIA 上让 z-ai/glm-5.2 通过了 WebBrain 的冻结、完整、中等与紧凑浏览器 agent 首工具规划器套件。它本应是比旧的 Sonnet 参考更强的前沿开放模型候选，但这次狭窄的规划器结果更为谨慎。
excerpt: >
  在断点续跑之后，GLM-5.2 以零传输错误完成了四个 100 用例的 WebBrain 规划器套件。冻结行的结果为 69% 的 Sonnet 一致率、21 次精确首调用和 36 次理想工具名匹配。
titleTag: >
  GLM-5.2 还不是 WebBrain 新的规划器参考基准 - WebBrain 博客
ogTitle: >
  GLM-5.2 还不是 WebBrain 新的规划器参考基准
ogDescription: >
  z-ai/glm-5.2 在 NVIDIA 上完成了 WebBrain 的冻结、完整、中等与紧凑规划器套件，但它的首工具结果还不足以让它成为新的 WebBrain 参考点。
twitterTitle: >
  GLM-5.2 WebBrain 规划器基准
twitterDescription: >
  经由 NVIDIA 的 GLM-5.2：冻结/完整/中等/紧凑 WebBrain 首工具规划器结果，冻结套件 Sonnet 一致率为 69%，不含服务速度声明。
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` 正是那种应当引起 WebBrain 关注的开放前沿模型候选。我们使用 NVIDIA 的 OpenAI 兼容 chat-completions 端点，让它通过了冻结的 WebBrain 规划器集合以及当前的 Full、Mid 和 Compact 提示层级。此前的期望很高：这类模型在许多通用场景中应当优于旧的 Sonnet 参考。然而在 WebBrain 的首工具浏览器规划器测试框架中，结果有用，但不足以树立参考。
---

## 为什么这次运行重要

[NVIDIA 的 API 参考将 `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) 列为可通过其 chat-completions API 使用的 Large Language Model。这使它成为 WebBrain 规划器检查的一个理想目标：相同的运行器、相同的首工具评分视角，但这是一个应当比作为稳定参考线使用的旧 Sonnet 快照更接近前沿的模型。

最后这句话很重要。我们**并不**把 "Sonnet 匹配" 当作通用的智能分数。在这些文章中，它的含义更窄：模型是否选择了与 2026 年 5 月 23 日保存的 Claude Sonnet 4.6 那一行相同的首个工具名称？那条 Sonnet 记录之所以有用，是因为它提供了固定的、真实的浏览器 agent 行为轨迹。它并非神圣不可侵犯。

这里的问题很简单：GLM-5.2 能否成为更好的 WebBrain 规划器参考点，或者至少明显取代旧的 Sonnet 形态基线？

这次运行不能。

## 我们运行了什么

冻结运行使用了近期规划器文章所用的同一条 2026 年 5 月 23 日 WebBrain 基线：Claude Sonnet 4.6 的 system prompt 与 41 工具的 schema，系统哈希 `5c4fac1387025050`。

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

随后我们用当前的工具 schema 运行了当前的 WebBrain Act 提示层级：

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

这是一次原生 OpenAI structured-tools 运行。没有使用任何 chat-template 回退，也没有保存请求载荷。

一条操作说明：我们使用了 NVIDIA 的免费层级，因此整套运行耗时很长，并且需要断点续跑。我不会用这次运行来宣称任何服务性能。

仓库中的结果文件：

| Suite | Result directory |
| --- | --- |
| 冻结 | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| 完整 | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| 中等 | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| 紧凑 | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## 结果

| 套件 | 用例 | 已解析 / 有效 | 精确首调用 | 理想工具名 | Sonnet 匹配 | Sonnet 使用工具时的 Sonnet 匹配 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 冻结 | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| 完整 | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| 中等 | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| 紧凑 | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

结果中最健康的部分是可靠性：四个纳入的套件都以 100/100 用例完成，并且每个解析出的首个工具调用都使用了该套件 schema 中的有效工具名称。

对规划器质量的解读则更为复杂。冻结那一行是与旧 Sonnet 轨迹最干净的同口径比较，其结果为 69/100 的 Sonnet 名称一致率。这值得肯定，但不足以让 GLM-5.2 成为这个基准的新锚点。当前的完整、中等与紧凑层级都停留在大致相同的区间，这一点很有用，因为它说明结果并不只是冻结提示的产物。

精确调用与理想名称的分数同样谨慎。GLM-5.2 能够选择合理的浏览器工具，但在这些冻结用例中，它并不总是落在 WebBrain 规范的首选动作上。

## 解读

我的解读是：GLM-5.2 仍然是值得保留在 WebBrain 矩阵中的重要模型，但这个结果并不能取代旧的 Sonnet 参考。从更广泛的模型能力来看，它应当强于那个旧的 Sonnet 快照；这个测试框架只是在问一个不同的、更窄的问题。

更好的下一个比较对象大概不是另一条旧的 Sonnet 记录，而是下一批前沿模型：ChatGPT 5.6 Sol、Claude Fable 5，以及其他新的顶级系统，只要它们能通过同一套测试实际运行。我们也可能在免费层级之外重跑 GLM-5.2，那里的操作约束更干净。

目前，保守的结论是：

> GLM-5.2 是一个认真的 WebBrain 规划器候选，但还不是 WebBrain 新的规划器参考点。
