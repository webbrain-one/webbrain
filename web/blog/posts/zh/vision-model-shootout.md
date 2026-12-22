---
title: >
  四个视觉模型，一张截图：对浏览器智能体而言，哪一个才真正值得在本地运行？
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  我们在同一张浏览器截图上，使用 WebBrain 视觉子调用的原样提示词，对 Gemma 4-E2B、Gemma 4-31B、Qwen3.5-27B 和 Qwen3.6-35B-A3B 做了基准测试。以下是数据表现，以及为什么其中一个模型改变了我们的默认推荐。
excerpt: >
  我们把同一个 Google 登录页面分别喂给 Gemma 4-E2B、Gemma 4-31B、Qwen3.5-27B 和 Qwen3.6-35B-A3B，使用的是 WebBrain 视觉子调用自带的原样系统提示词。OCR 准确率、延迟和 token 成本的差距比你想的要大得多——而且有一个模型悄悄改变了我们对该选哪种架构的看法。
titleTag: >
  四个视觉模型，一张截图：对浏览器智能体而言，哪一个才真正值得在本地运行？ - WebBrain 博客
ogTitle: >
  四个视觉模型，一张截图 —— WebBrain 基准测试
ogDescription: >
  在同一张浏览器截图、同一个提示词下对比 Gemma 4-E2B、Gemma 4-31B、Qwen3.5-27B 与 Qwen3.6-35B-A3B。OCR、延迟与 token 成本——对浏览器智能体真正重要的是什么。
twitterTitle: >
  四个视觉模型，一张截图 —— WebBrain 基准测试
twitterDescription: >
  在浏览器智能体的视觉提示词上对比 Gemma 4、Qwen3.5 与 Qwen3.6-A3B。
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  我们把同一个 Google 登录页面分别喂给四个开放权重视觉模型，使用的是 WebBrain 视觉子调用自带的原样系统提示词。OCR 准确率、延迟和 token 成本的差距比你想的要大得多——而且有一个模型悄悄改变了我们对该选哪种架构的看法。
---

## 为什么这很重要（以及我们究竟在测量什么）

WebBrain 完全在你的浏览器内运行，并支持*分离提供商*的视觉配置：你的快速规划器（GPT-4o-mini、Sonnet、某个本地 Qwen，无所谓哪个）负责工具调用，而一个独立的视觉模型把截图读成简练的结构化文本，再回插到规划器的上下文中。这样更便宜、延迟更低，而且——重要的是——让你可以在自己的硬件上本地运行视觉，同时把规划器留在更聪明的云端模型上。

但前提是视觉模型真的能*看见*页面。对浏览器智能体来说，这意味着三件事，按重要性排序：

1. **逐字 OCR** —— 它能一字不差地引用按钮/链接文本吗？因为 `click({text: "Next"})` 只有在描述里写的是 "Next" 时才会触发，而不是 "next step" 或 "continue button"。
2. **状态信号** —— 它能发现红色边框、被禁用的按钮、错误文本、模态框、验证码吗？
3. **校准过的不确定性** —— 如果它读不清某个东西，是会说明，还是会幻觉？

我们视觉子调用的系统提示词要求一份 6 节的结构化描述，恰好覆盖这些关注点。我们写了一个很小的 CLI 探针（仓库里的 `test/vision-probe.mjs`），它发送与扩展所用的完全相同的提示词 + 相同的图像 + 相同的参数，因此你可以在自己的截图上对模型做公平对比。

<div class="callout">
<strong>测试图像。</strong> 一个真实 Gmail 账号的 Google 密码输入界面，密码框留空——因此页面上会出现红色错误边框、一个图标、<em>"Enter a password"</em> 提示，以及 "Try another way" 链接。这是一个贴近真实、信息密集的界面：12 个清晰可见的文本串、一个获得焦点的输入框、一个复选框、一个错误状态，以及一个带下拉指示的小邮箱标签。给它写一份描述很容易，写出一份不遗漏、不幻觉的描述很难。
</div>

## 四位选手

- **Gemma 4-E2B-It** —— Google 的 2B 有效参数模型，是最小的可行视觉选项。
- **Gemma 4-31B-It** —— 同一家族，稠密 31B 参数，高吞吐量化。
- **Qwen3.5-27B** —— 阿里巴巴的稠密 27B 多模态模型。
- **Qwen3.6-35B-A3B** —— 混合专家（Mixture-of-Experts）：总计 35B，每个 token 激活约 3B。

四个模型都通过 llama.cpp 在本地提供服务，相同的端点、相同的量化家族。完全相同的提示词、相同的温度（0）、相同的 max_tokens（800）、相同的 `chat_template_kwargs.enable_thinking: false`。

## 结果

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| 延迟 | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| 补全 token 数 | 187 | 183 | 262 | 311 |
| 提示 token 数（图像） | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| 邮箱标签 OCR | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">正确</span> | <span class="win">正确</span> |
| 全部 12 个可见文本串 | <span class="lose">12 个中的 5 个</span> | <span class="win">12 个中的 12 个</span> | <span class="win">12 个中的 12 个</span> | <span class="win">12 个中的 12 个</span> |
| 是否呈现红色错误状态 | <span class="lose">否</span> | 仅文本 | 文本 + 图标 | <span class="win">边框 + 图标 + 文本</span> |
| 推断出语义阻塞因素 | 否 | 否 | 是（1） | <span class="win">是（2）</span> |
| 诚实的 Unknowns 章节 | 否 | 否 | 否 | <span class="win">是</span> |

## 这些数字意味着什么

### Gemma 4-E2B 不是干这活的视觉模型

它很快——1.5 秒——也很便宜——每张图像 574 个提示 token——但它会幻觉出邮箱（把 `esokullu@gmail.com` 写成 `emreillu@gmail.com`）、凭空捏造一个并不存在的 "I agree" 按钮、漏掉大部分可见文本，还把整页登录称为 "modal dialog"。这些不是 OCR 的不足；这些是污染规划器的失败。喂了这份描述的浏览器智能体会去推理一个根本不存在的界面。

### Gemma 4-31B 可用，但有一个很窄的弱点

12 个文本串全部列出，字段和错误识别正确，没有捏造的标签。但它始终读错邮箱标签——一次读成 `ecookullu@gmail.com`，一次读成 `esokullullu@gmail.com`。不同的错误，同样的结构性问题：标签的小字号，加上紧邻的头像气泡和下拉箭头，似乎会干扰 OCR 这一遍，而模型在第 6 节里也没有标出不确定性。对大多数操作任务（点按钮、往输入框里打字）来说这没问题，因为基于 DOM 的 `verify_form` 才是事实基准。但如果规划器哪天把那份描述读回给你听（*"I've signed you in as ecookullu@gmail.com"*），或者用它去交叉核对它刚输入的字段，你就有了一个静默的数据损坏问题。入门代价：只要 574 个图像 token，用时不到 5 秒。

### Qwen3.5-27B 表现扎实，却被自己的继任者碾压

邮箱正确，12 个文本串全部命中，错误拆解正确，甚至推断出 *Next* 按钮很可能导致提交失败。代价是：4374 个图像 token（由于 Qwen 视觉编码器的分块分辨率，是 Gemma 费率的 7.6 倍）以及 7.9 秒延迟。质量不错，但马上你就会明白为什么你多半想要 A3B。

### Qwen3.6-35B-A3B 是安静的赢家

就是它改变了我们的想法。MoE 架构（总计 35B 参数，每个 token 激活约 3B）带来：

- **比稠密 27B 更快**——5.3s 对 7.9s——因为前向传播只触及活跃专家。
- **描述质量比稠密 27B 更好**，而不是更差。它是这场对决中*唯一*做到这些的模型：注意到邮箱标签上的下拉箭头指示；描述了红色边框在"字段获得焦点"与"字段处于错误状态"之间的歧义，而不是咬定一种解读；真正按我们提示词的要求使用了第 6 节（*Unknowns*）——标出它无法仅凭像素验证的东西——而不是编造一个说法然后声称 "None"。
- **与稠密 27B 相同的提示 token 成本**（4374 个图像 token），因为视觉编码发生在语言栈之前。

第三点比听起来更重要。"Honest uncertainty" 是我们视觉提示词里在所有被测模型中最不被遵守的一条。拿到一份写着 *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* 的描述，正是规划器想要的——它现在可以决定重新读取 DOM，而不是基于一次误判采取行动。其他每个模型要么忽略第 6 节，要么明明有可见的理由感到不确定，却写下 "None"。

## 本地视觉的 MoE 教训

如果你一直按稠密参数规模来挑选视觉模型——"27B 比 35B 小，所以跑起来更便宜"——这场对决提醒你，MoE 颠覆了这条启发式规则。在大致相同的显存下（同家族的 4-bit 量化两者都落在 18–22 GB 区间），A3B 变体在*每一个*维度上都胜过稠密 27B：延迟、描述质量、校准过的不确定性。你在加载时付出 35B 参数的代价，在推理时得到的却是每 token 约 3B 规模的延迟。

浏览器智能体的截图触发得很频繁——在 WebBrain 的 `state_change` 模式下，每次改变状态的工具调用之后都会来一张——所以单张图像的延迟会迅速累积。一次 10 步的任务里，每次自动截图 5 秒还是 8 秒，是切实可感的体验差异。

## 这会改变 WebBrain 中的什么

代码里什么都不改，但推荐的配置里有所改变。如果你在 **Settings → Models → Vision** 中设置专用视觉模型：

- **如果你的显存够（像样的量化约需 ~20 GB）：** Qwen3.6-35B-A3B 是新的默认推荐。
- **如果你受显存限制或对延迟敏感：** Gemma 4-31B 每张图像只要 574 个提示 token，很有吸引力，但你大概需要收紧提示词第 6 节的措辞——把 *"say so"* 升级为明确的 "if any text is a username, email, dollar amount, date, or ID and you are even slightly unsure of a single character, list it in Unknowns verbatim and leave it out of section 2"——这样它在标识符 OCR 上的失败模式就会自己暴露出来，而不是编造答案。
- **跑不了 A3B 之前，不要用 Qwen3.5-27B。** 同样的成本，更差的质量，更慢。
- **Gemma 4-E2B 对这个任务不是认真的选项。** 用它做投机解码，不要用它理解页面。

## 复现这次测试

探针是仓库里的 `test/vision-probe.mjs`。它向任意 OpenAI 兼容端点发送与扩展所用的相同系统提示词、用户文本和参数：

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

把它指向你自己的截图。如果描述改写了按钮文本、捏造了标签，或者对一张满是细小排版的图像写下 "Unknowns: None"，你就恰好复现了规划器将要面对的情况。这就是测试。

<div class="callout">
<strong>注意。</strong> 一张截图只是一个数据点。Gemma 的邮箱 OCR 弱点可能与具体字形有关（那个标签字号很小、略带斜体，还被头像气泡挤着）。其他弱点会在别的界面上浮现。可迁移的是方法论——相同的提示词、相同的参数、相同的图像。在确定采用某个模型之前，先在<em>你</em>真正希望智能体处理的页面上跑一遍。
</div>
