---
title: >
  第 4 轮：Qwen 3.5-9B-int4 以小博大 — 当 9B int4 在可供性识别上击败 308B IQ3_S
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  浏览器智能体视觉模型评测的第 4 轮。一个 9B int4 的 Qwen 3.5 模型明确地对邮箱芯片下拉框做了分类 — 这是 308B MiMo IQ3_S 和更大的 Qwen 3.6-A3B 都错过的。除 Gemma 外最便宜的图像 token。代价：它丢失了红色边框这一视觉线索，加入了 'Unknowns: None' 俱乐部。
excerpt: >
  vLLM 上的一个 9B int4 Qwen 3.5 模型明确地对邮箱芯片下拉框做了分类 — 这是 IQ3_S 下的 308B MiMo V2.5 和更大的 Qwen 3.6-35B-A3B 都错过的。除 Gemma 外最便宜的图像 token。代价：它丢失了红色边框这一视觉线索，加入了 "Unknowns: None" 俱乐部。一夜之间成为 ≤8 GB 显存下最有意思的选项。外加按显存档位更新的模型路由策略表。
titleTag: >
  第 4 轮：Qwen 3.5-9B-int4 以小博大 — 当 9B int4 在可供性识别上击败 308B IQ3_S - WebBrain 博客
ogTitle: >
  第 4 轮：Qwen 3.5-9B-int4 以小博大 — 可供性不随规模增长
ogDescription: >
  一个 9B int4 模型明确分类了下拉框，而 308B IQ3_S 却视而不见。在浏览器屏幕上，small + old + int4 到底买到了什么。
twitterTitle: >
  第 4 轮：Qwen 3.5-9B-int4 以小博大
twitterDescription: >
  9B int4 在可供性分类上击败 308B IQ3_S。浏览器智能体视觉的规模-vs-能力视角。
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  与[第 3 轮](/blog/vision-shootout-round-3)相同的探针、相同的屏幕、相同的提示词。这一次：vLLM 上的 `Intel/Qwen3.5-9B-int4-AutoRound`。比第 1 轮的冠军老一代，体积小四倍，并被激进地量化到 int4 — 然而它明确地对邮箱芯片下拉框做了分类，而 IQ3_S 下的 MiMo V2.5（308B 参数！）和 Qwen 3.6-35B-A3B 都错过了它。可供性判断不随规模增长，视觉线索提取则会。
---

## 设置，再说一遍

同样的 `test/vision-probe.mjs`，同样的位于 `test/fixtures/google-signin-password-error.jpg` 的 Google 登录截图，同样的 6 节结构化描述提示词。这一次指向 `localhost:8000` 上的 vLLM，服务的是 `Intel/Qwen3.5-9B-int4-AutoRound` — Intel 通过 AutoRound 对稠密 Qwen 3.5-9B-VL 做的 int4 量化。以下是理解后文的重要前提：

- **更老。** 第 1 轮的头条冠军是 Qwen 3.6-35B-A3B。这是上一代，是 3.5 而不是 3.6。
- **更小。** 9B 稠密对 35B-A3B（约 3B 激活）。参数大约少 4 倍。
- **精度更低。** int4 AutoRound — 比大模型的 GGUF Q4_K_M / FP16 变体明显更激进。
- **引擎不同。** vLLM 对 llama.cpp。

按任何"规模 + 新旧 + 精度 = 能力"的先验，它都应该排在表格最底部，与 Gemma 4-E2B 为邻。事实并非如此。

## 意外：它分类了下拉框

带小箭头（chevron）的邮箱芯片 `esokullu@gmail.com` 在结构上就是一个下拉框 — 点击它，就会出现账号选择器。在我们迄今测试的八个模型中，只有三个捕捉到了这一点，并把它作为规划器可据以行动的结构化输入放进 §3：

- Nemotron Omni 30B-A3B（第 2 轮）
- Qwen 3.6-35B-A3B（第 1 轮，但只是作为 §2 下的括号注释 — 不是真正的 §3 条目）
- **Qwen 3.5-9B-int4（本轮）**

Qwen 3.5-9B-int4 的 §3 条目，逐字如下：

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

与 Nemotron 使用的结构框架相同。而这只是一个 9B int4 模型。IQ3_S 下的 308B MiMo 错过的东西。35B-A3B 的 Qwen 3.6 只在括号里点到的东西。

对原因的猜测：可供性判断似乎取决于视觉编码器家族及其强加的 tile 粒度，而不是 LLM 头部的参数量。Qwen 3.5-9B-VL 与 Qwen 3.6 在这方面同源；编码器中那个能把"文字旁的 chevron → combobox"看出来的部分，在小模型的 int4 量化下存活了下来。与此同时，MiMo 的编码器对同一张图产生 5557 个 prompt token，却依然没有把芯片放进 §3 — 编码器做了更多功，却给出了更差的结构读取。能力并不在参数量所暗示的位置。

## 它还做对了什么

- **全部 12 个可见字符串**，逐字一致，包括 `esokullu@gmail.com`。
- **页面用途**："Google 账号密码输入页面。"简洁而正确。
- **推断的语义阻塞点**："密码字段为空并被标记为必填。"对规划器而言正确的表述框架。

## 失手之处：红色边框的视觉线索

small + int4 的代价在这里显现。Qwen 3.5-9B-int4 的 §4：

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

没有提到密码字段的红色边框。没有提到那个小小的红色感叹号图标。错误信息的文字被捕捉到了，但让错误一眼可见的视觉处理 — 输入框周围的彩色边框环 — 被完全遗漏。

对比第 1 轮的 **Qwen 3.5-27B** 条目，它把边框 + 图标 + 文字都写到了。同一个模型家族，三倍的参数，视觉线索就回来了。这是一个干净的数据点：**视觉状态提取确实随规模和量化程度增长**，即使可供性分类不会。9B-int4 读结构读得对，却看不懂颜色意味着什么。

对浏览器智能体来说这可以补救 — DOM 交叉校验能确认校验状态 — 但这确实是个缺口。如果你指望视觉子调用在不绕道无障碍树的情况下标记"这个表单有错误"，小模型不会告诉你。

## 你大概能猜到的 §6 结果

提示词的第 6 节：

> 如果某些内容你无法清楚读取，请说明。不要猜测数字、名称或标识符。

Qwen 3.5-9B-int4 写道：

```
6) Unknowns:
- None.
```

加入俱乐部。现在"明明有东西可标却写了 None"的桶里已经有五个模型（红色边框的歧义就摆在那里值得指出 — 在 Material 风格的输入框上它同时用于焦点和错误，规划器需要知道是哪一种）。在**三个引擎、三个量化级别、五个家族的七种模型变体**中，只有 Qwen 3.6-35B-A3B 在 §6 上诚实。这不再是怪癖 — 这是整个评测系列的核心发现。

## 数字

- **图像 token：3379** — 仅次于 Gemma 的 574，最便宜。低于 Nemotron 的 3636，远低于 Qwen 3.6-A3B 的 4374，比 MiMo IQ3_S 的 5557 低约 40%。
- **延迟：端到端 10.3s**，共 252 个 completion token，其中约 8 秒是 prompt-eval / TTFT，约 2.3 秒是以约 110 tok/s 解码。比第 2 轮 Qwen 3.6-A3B 的 5.3s 慢，但属于不同的显存档位。
- **显存：int4 下约 6 GB** — 表格中最适合消费级硬件的模型，遥遥领先。能装进其他所有强力竞争者都够不着的硬件。
- **Headers：615 ms。** 在小模型上，vLLM 的请求处理明显比 llama.cpp 更利落 — 对总延迟无关紧要，但交互体验更舒服。

## 完整表格，已更新

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 架构 | 稠密 ~2B | 稠密 31B | 稠密 27B | MoE 35B / 约 3B 激活 | MoE 30B / 约 3B 激活 | MoE 308B（全模态） | 稠密 9B |
| 引擎 | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| 延迟 | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt token（图像） | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| 邮箱芯片 OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 全部 12 个可见字符串 | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11（邮箱移到了 §3）</span> | <span class="win">12</span> | <span class="win">12</span> |
| 可供性：芯片 = 下拉框 | <span class="lose">错过</span> | <span class="lose">错过</span> | <span class="lose">错过</span> | <span class="meh">括号注释</span> | <span class="win">明确</span> | <span class="lose">错过</span> | <span class="win">明确</span> |
| 红色错误状态 | <span class="lose">错过</span> | 仅文字 | <span class="win">边框 + 图标 + 文字</span> | <span class="win">边框 + 图标 + 文字 + 标记</span> | <span class="win">边框 + 图标 + 文字</span> | <span class="win">边框 + 图标 + 文字</span> | <span class="meh">仅文字</span> |
| 推断的阻塞点 | <span class="lose">否</span> | 否 | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> |
| 诚实的 "Unknowns" §6 | <span class="lose">否</span> | <span class="lose">否</span> | <span class="lose">否</span> | <span class="win">是 — 唯一模型</span> | <span class="lose">否</span> | <span class="lose">否</span> | <span class="lose">否</span> |
| 多语言 | 弱 | 部分 | <span class="win">原生</span> | <span class="win">原生</span> | <span class="lose">仅英文</span> | <span class="win">原生（未测试）</span> | <span class="win">原生（未测试）</span> |
| 显存档位 | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## 本轮关于规模、量化与能力补全的图景

四轮下来，各能力轴线开始清晰地分离：

- **可供性分类（芯片 = 下拉框）由编码器驱动，而非规模驱动。** 八个模型变体中有三个做到了。它们横跨 9B–308B 参数、三个家族、三个引擎、三种量化。共同因素不是规模 — 它更像是视觉 tokenizer / 编码器如何处理 chevron-带-文字这类小型 UI 子组件的一项属性。
- **视觉状态提取（红色边框、焦点环、错误图标）确实随规模和量化增长。** 9B-int4 正确读取表单结构，却丢失彩色线索；同一家族的 27B 又把线索找了回来。这对表层错误检测很重要 — 尽管它可以从 DOM 补救。
- **OCR 保真度粗略地增长。** 在约 9B 以上，现在每个模型都能正确读取邮箱。低于此，Gemma 4-E2B 会把标识符弄错。拐点大约在 7-9B 附近；低于它，名称、ID 或金额都不能信任模型。
- **校准的不确定性（§6）是模型层面的行为，不是规模或量化的副产物。** 测试了八个变体，恰好只有一个做到。在被证伪之前，这属于 Qwen 3.6-A3B 后训练组合的内在特性 — 不是靠堆规模就能免费得到的。

## 对显存受限运营者的结论

**如果你的显存 ≤8 GB**，并且需要为浏览器智能体自托管一个视觉子调用，vLLM 上的 Qwen 3.5-9B-int4 突然就成了这份清单上最有意思的选项。它精准命中了导航浏览器表单最重要的事 — 找到下拉框、OCR 字符串、识别阻塞点 — 同时牺牲了最不重要的事：精确的视觉线索呈现，而这可以从 DOM 补救。**它不能取代 Qwen 3.6-35B-A3B**，对显存有余量的用户而言 — §6 校准就是差别所在，也是浏览器智能体可靠性方面表格上最重要的差别 — 但在 6-8 GB 的 GPU 上，这是一个远比其规格所暗示的更能干的模型。

就路由策略而言，大致的形状现在是：

- **≥22 GB 显存**：Qwen 3.6-35B-A3B。在 §6 校准上胜出，快，多语言。
- **~16 GB**：Qwen 3.6-27B 稠密。用 §6 换更少参数；仍能拿到视觉线索。
- **~6-8 GB**：vLLM 上的 Qwen 3.5-9B-int4。在结构 / OCR / 阻塞点上出人意料地称职；会丢失彩色线索。
- **托管、仅英文、按 token 付费**：Nemotron Omni 30B 是可供性强的选项里最便宜的。[第 2 轮](/blog/vision-shootout-round-2)谈到了取舍。
- **需要推测式 / 全模态覆盖**：放在特性开关后面的 [MiMo V2.5](/blog/mimo-v25-pro-vs-flash)，但不要作为默认 — 见[第 3 轮](/blog/vision-shootout-round-3)。

## 下一步

- **Qwen 3.5-9B 的量化阶梯。** int4 AutoRound 对 Q4_K_M GGUF 对 Q6_K 对 Q8_0 对 FP16。红色边框的遗漏会在更高精度下恢复吗，还是这是一个 9B-vs-27B 的能力鸿沟？这是在这块板子上我们能做的最干净的受控实验。
- **多语言截图。** Qwen 3.5 纸面上是多语言的；这块板子上的测试至今没有使用非英文界面。
- [第 3 轮](/blog/vision-shootout-round-3)中已经承诺的后续仍然有效：MiMo 量化阶梯、Qwen 3.6-A3B 的 §6 崩塌阈值、冷启动测量。

探针自第 3 轮以来未变（在一切影响模型行为的方面自第 1-2 轮以来也未变 — 同样的提示词、同样的温度、同样的 max tokens）。三行：

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>方法论告诫，再说一次。</strong>仍然是一张截图，仍然是一个 fixture，现在是八个模型变体。同一张 Google 登录页面在我们不断加入模型的过程中持续发挥有用作用，原因是它把我们关心的每条轴线都暴露出来：OCR 标识符、结构化可供性、视觉状态线索、歧义。不同的页面会暴露不同的弱点；如果一个模型在这里通过却在 Stripe 仪表盘上失败，那值得在你把它接入之前就知道。
</div>
