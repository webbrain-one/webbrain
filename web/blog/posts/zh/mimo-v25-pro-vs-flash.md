---
title: >
  Xiaomi MiMo V2.5 Pro 与 "V2.5 Flash"：WebBrain 是否应该两者都加入？
slug: mimo-v25-pro-vs-flash
sortOrder: 60
date: 2026-04-30
readTime: 6 min read
description: >
  关于 Xiaomi MiMo V2.5 Pro 与 V2.5/Flash 档位的调研笔记：为什么这些多模态模型相比纯文本替代方案对 WebBrain 颇具吸引力，以及它们如何与 Qwen 3.6 一起纳入我们的路由策略。
excerpt: >
  关于 Xiaomi 新发布的 MiMo V2.5 系列的调研笔记：多模态的 Pro+Flash 式路由为何可能在浏览器智能体工作负载上胜过纯文本技术栈，而 Qwen 3.6 在许多纯文本任务上依然性价比领先。
titleTag: >
  Xiaomi MiMo V2.5 Pro 与 "V2.5 Flash"：WebBrain 是否应该两者都加入？ - WebBrain 博客
ogTitle: >
  面向 WebBrain 的 Xiaomi MiMo V2.5 Pro 与 Flash — 调研笔记
ogDescription: >
  原生多模态设计、长上下文、亮眼的厂商基准。我们勾勒一套路由策略：MiMo Pro 负责高难度推理，MiMo Flash 负责常规吞吐，Qwen 3.6 作为纯文本锚点。
twitterTitle: >
  面向 WebBrain 的 Xiaomi MiMo V2.5 Pro 与 Flash
twitterDescription: >
  为什么 Xiaomi 的全模态 MiMo 看起来是浏览器智能体路由的有力候选，以及在哪些方面它并不能取代 Qwen 3.6。
keywords:
  - Xiaomi MiMo
  - MiMo V2.5 Pro
  - MiMo V2.5 Flash
  - multimodal model routing
  - browser agent
  - WebBrain
  - Qwen 3.6
  - DeepSeek-V4
  - MiniMax M2.7
  - Nemotron-3-Nano-Omni
  - OpenRouter
  - model routing
tags:
  - Xiaomi MiMo
  - MiMo V2.5 Pro
  - MiMo V2.5 Flash
  - Qwen 3.6
html: true
lede: >
  简答：是的，它们看起来是认真的候选者。它们将强推理与多模态输入结合，而这正是纯文本模型容易成为浏览器智能体瓶颈之处。详答：请继续阅读路由策略草案，并查看我们的[实证跟进](/blog/vision-shootout-round-3)，了解哪些结论真正站得住脚。
---

## 首先，澄清命名

Xiaomi 官方公开的模型卡是 **MiMo-V2.5-Pro** 和 **MiMo-V2.5**。在 API 生态中，人们常把较低成本的档位称为 "flash"，对比也常被写成 `mimo-v2.5-pro` vs `mimo-v2.5-flash`。本文中，"V2.5 Flash" 指更快/更便宜的 V2.5 档体验，而 "Pro" 是旗舰推理档位。

## MiMo 为何对 WebBrain 有吸引力

- **原生多模态设计。** Xiaomi 将 MiMo-V2.5 定位为原生全模态（图像 / 视频 / 音频 / 文本），相比包裹在一次独立视觉子调用中的纯文本模型，更契合 WebBrain 以截图为主的浏览循环。
- **长上下文智能体工作。** 两个档位都宣称最高 1M 上下文，对长工具轨迹和回放缓冲区很有用。
- **亮眼的基准表现。** Xiaomi 自家表格显示 Pro 在推理与智能体类任务上对 DeepSeek-V4-Pro/Flash 和 Kimi-K2 极具竞争力。

## 公开基准快照（据 Xiaomi 报告）

依据 Xiaomi 针对 MiMo V2.5 发布的公开表格，Pro 档在数学/编程/推理套件中交出顶级成绩，在许多重推理测试中总体与 DeepSeek-V4-Pro 和 Kimi-K2 处于同一梯队。非 Pro 的 V2.5 档落后于 Pro，但在常规智能体工作中仍处于强劲的性价比区间。

- **AIME 风格数学 + GPQA 风格科学推理。** 据报道，Pro 处于开源前沿模型的领先阵营。
- **代码基准（LiveCodeBench / SWE 风格切片）。** Pro 的竞争力足以成为处理高难度编程回合的现实首选。
- **智能体 / 工具基准。** Xiaomi 报告了智能体场景中的提升，这对 WebBrain 比纯单轮聊天分数更重要。

**重要提醒：** 这些是厂商自报的数字。在 WebBrain 自己的评测框架确认行为之前，请把它们当作优先级信号，而非最终结论。我们现已运行过这样一项测试 — 参见[视觉对决第 3 轮](/blog/vision-shootout-round-3) — 实际情况比头条基准所示更为微妙。

## 实际路由中的 Pro 与 Flash 式档位

| 工作负载 | 默认选择 | 原因 |
| --- | --- | --- |
| 复杂多步缺陷修复、架构重构、高难度规划 | MiMo V2.5 Pro | 为长程推理和工具轨迹提供更大余量。 |
| 常规编程回合、UI 检查、大批量智能体吞吐 | MiMo V2.5（"flash" 档） | 在保留多模态能力的同时具备更好的成本 / 延迟表现。 |
| 单轮纯文本转换 | Qwen 3.6 27B / 35B-A3B | 对许多 WebBrain 任务仍是极佳性价比且稳定可靠。 |

## 与当前基线模型集的对比

权衡并非“谁的基准最好谁赢”。对 WebBrain 而言，更好的问题是：*在文本 + 视觉混合的工作流中，哪个模型家族能提供每美元最佳的可靠性？*

从这个视角看：

- **DeepSeek-V4-Pro / DeepSeek-V4-Flash。** 文本推理很强，但当基于截图的理解是一等公民时契合度较弱。WebBrain 经常需要直接的视觉锚定，而不仅仅是文本抽象。
- **MiniMax M2.7。** 在纯文本推理和长上下文吞吐上很有吸引力，但当我们需要在浏览器循环内实现稳健、可复现的多模态锚定时，它并非最佳选择。
- **Qwen 3.6 27B and 35B-A3B。** 仍是性价比之王，应继续作为许多文本主导路由的默认选择。依据[第 2 轮](/blog/vision-shootout-round-2)，35B-A3B 也仍是我们为专用视觉子调用选定的模型。
- **Nemotron-3-Nano-Omni。** 并不差；是不错的低成本多模态兜底，值得保留在评测矩阵中 — 尽管仅支持英文对多语言用户来说是硬性天花板。

<div class="callout">
<strong>建议：</strong> 在模型路由开关之后，将 MiMo V2.5 Pro 和 MiMo V2.5 作为可选提供方加入。如果本地推理对你的硬件预算来说太重，先通过 <a href="https://openrouter.ai" target="_blank" rel="noopener">OpenRouter</a> 运行它们，再决定是否自托管。目前先不要把任何一个设为默认视觉子调用 — 原因见<a href="/blog/vision-shootout-round-3">第 3 轮</a>。
</div>

## 建议的 WebBrain 评测计划

- 运行一个 50 任务的混合基准：视觉信息提取、点击路径规划、表单填写，以及从模糊 UI 状态中恢复。
- 跟踪指标：任务成功率、重试次数、幻觉动作、工具调用效率，以及按 token 归一化的成本。
- 路由策略：第一遍使用 "flash" 档，当不确定性或重试超过阈值时自动升级到 Pro。
- 依据第 3 轮的发现：当 MiMo 在循环中时，密切留意 §6（“未知项”）的行为 — 在低量化下，校准不确定性信号会崩塌，这将使基于不确定性升级的初衷完全落空。

如果这些结果在更广泛的工作负载上成立，MiMo 可能成为当前以 Qwen 为主的技术栈的最佳多模态补充。跟进文章正是关于它们能否成立的第一手数据。
