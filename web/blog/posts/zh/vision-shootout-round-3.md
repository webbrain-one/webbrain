---
title: >
  第 3 轮：小米 MiMo V2.5 加入视觉模型对决——并进入 "Unknowns: None" 俱乐部
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  面向浏览器智能体的视觉模型基准测试第三轮。小米的 MiMo-V2.5——我们研究笔记中那个"看起来有前途"的模型——在同一块 Google 登录界面上接受同一个探针的检验。OCR 很强，图像 token 很贵，没有经过校准的不确定性。
excerpt: >
  这是上周 MiMo 推测文章的实证后续。同一个探针，同一个 Google 登录界面，同一个提示词。IQ3_S 下的 MiMo 在 OCR 和状态提取上命中了 Qwen 3.6 那一档——但它没有指出红色边框的歧义，而是和 Nemotron、Gemma 一样写下了 "Unknowns: None"。Token 成本追平最贵的一档；延迟则是另一个量级。另外探针做了一次大升级，让大型推理模型不再踩中 fetch 默认响应头超时。
titleTag: >
  第 3 轮：小米 MiMo V2.5 加入视觉模型对决——并进入 "Unknowns: None" 俱乐部 - WebBrain 博客
ogTitle: >
  第 3 轮：小米 MiMo V2.5 对决视觉模型评测——全模态旗舰能推翻 Qwen 3.6 吗？
ogDescription: >
  IQ3_S 下的 MiMo-V2.5 在 OCR 和状态提取上表现出色，但和 Nemotron、Gemma 一起加入了 'Unknowns: None' 俱乐部。Token 成本与 Qwen 27B-dense 持平——最贵的一档。推测文章与实证数字正面相遇。
twitterTitle: >
  第 3 轮：小米 MiMo V2.5 加入视觉模型对决
twitterDescription: >
  OCR 强，不确定性弱，token 贵。我们 MiMo 推测文章的实证后续。
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  一周前，我们写过一篇[关于小米 MiMo V2.5 的研究笔记](/blog/mimo-v25-pro-vs-flash)，称它是 WebBrain 的一个有前途的候选——设计上多模态、长上下文、厂商基准强劲。本文是其实证后续：与[第 2 轮](/blog/vision-shootout-round-2)相同的探针、相同的 Google 登录界面、相同的提示词。推测在大多数维度上站住了脚。而在浏览器智能体最看重的一个维度上，MiMo 加入了错误的俱乐部。
---

## 实验设置，再来一次

还是仓库里的 `test/vision-probe.mjs`，还是 WebBrain 视觉子调用自带的那份 6 段式结构化描述提示词，还是那张图片（Google 登录页：聚焦的密码输入框、红色错误边框，以及带下拉箭头的邮箱标签）。MiMo-V2.5 以 **IQ3_S** 加载在 `llama.cpp`（`localhost:8080`）上——约 3.0 bpw 下共 308B 参数，是测试机器上能装下的最小合理量化。运行时同时设置了 `chat_template_kwargs.enable_thinking: false`、`think: false` 和 `thinking: false`；MiMo 遵守了其中一个，视觉调用期间没有输出推理 token。

## 一段插曲：探针升级

第一次尝试：`UND_ERR_HEADERS_TIMEOUT`。Node 的 `fetch`（undici）最多等待响应头 5 分钟就会放弃。对于一个带多模态预填充的 308B-IQ3_S 模型，仅 prompt-eval 就可能超过这个时限——服务器在第一个生成 token 到来之前不会发出响应头，而第一个生成 token 要等图像嵌入加上在受内存带宽瓶颈限制的量化上完成数千 token 的预填充之后才会到来。

两行修复：弃用 `fetch`，直接使用没有默认响应头超时的 `node:http`。顺手之间，探针还获得了流式输出（你可以看到 token 逐个到达，而不是盯着一个卡死的进程）、独立的 `reasoning_content` 捕获（MiMo 和 DeepSeek-R1 系列在自己的通道上输出推理增量，与可见输出分离），以及一个 `timings` 读数，在服务器提供时显示 prompt-eval 和 predict 的每秒 token 数。仓库里的探针现在会自动处理这一切——无需标志，无需动刀。

这正是第 2 轮文章列为未来工作的那类问题：*"行为 X 有多少来自模型，有多少来自引擎 / 量化？"* 探针必须对两者都诚实。现在它做到了。

## MiMo 做对了什么

OCR 和状态提取落在 Qwen 3.6 这一档，而这正是应该落入的档位：

- **全部 12 个可见字符串**，逐字不差，包括没有任何字符漂移的 `esokullu@gmail.com`。保真度与 Qwen 3.5/3.6 相同——明显好于 Gemma 那种 `esokullullu` 级别的 OCR 错误。
- **红色错误状态**：同时呈现了边框、感叹号图标和 "Enter a password" 提示——完整的视觉三件套，而不只是其中之一。
- **推断出的语义阻塞**："密码框为空且显示错误状态……需要密码才能继续。" 对于规划器而言框架正确。
- **页面用途**："Google 账号密码验证页面。" 一句话，正确。没有华丽辞藻。

## MiMo 在表格中的位置

### 图像 token 成本：追平最贵的一档

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — 基本与 Qwen 27B-dense 持平

MiMo 的视觉编码器（在该分辨率下是一个源自 Qwen2.5-VL 的 patch tokenizer）与 Qwen 27B-dense 落入同一个昂贵区间。约为 Gemma 574 的 9.7 倍，比 Nemotron 高约 53%。如果你在托管端点上按图像 token 付费，那么在这张榜单上 MiMo 和 Qwen-dense 系列是最贵的选项。

### 延迟：瓶颈在量化上

在 KV 缓存完全冷的情况下，27 token 提示的纯文本 TTFB 为 93 秒——这是这台硬件以 IQ3_S 跑 308B 的下限，说话的是模型/量化，不是引擎。一旦提示被缓存（热运行中 5557 个里的 `cached_tokens: 5553`），视觉调用在 61 秒内返回了 209 个补全 token。冷缓存的视觉没有被干净地测量，因为第一次尝试超时了；但根据 prompt-eval 速率和提示规模外推，冷多模态预计在两分钟以上——足以触发 `fetch` 默认的响应头超时，事实也正是如此。

作为对比，第 2 轮中 Qwen 3.6-35B-A3B 在同一硬件上端到端为 5.3 秒。IQ3_S 下的 MiMo 处于另一个延迟量级。

### 可供性分类：漏掉了下拉菜单

邮箱标签——`esokullu@gmail.com` 加一个小箭头——在结构上是一个下拉菜单。MiMo 在第 2 段正确捕获了文本，但在第 3 段没有把该标签分类为输入控件：

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

与 Gemma、Qwen 27B-dense 和 Qwen 3.6-A3B（它只在括号里顺带提到箭头）一样的遗漏。比 Nemotron 差，后者是迄今唯一一个在第 3 段明确写出 `Type: dropdown` 的模型。对于靠扫描第 3 段来找可点击输入控件的规划器来说，这就是"我可以在这里换账号"与"邮箱只是个标题"之间的区别——对浏览器智能体而言，Nemotron 的框架才是对的。

### "Unknowns: None" 的失误

提示词第 6 段原文如下：

> 如果有什么读不清楚，请直说。不要猜测数字、名称或标识符。

密码框上的红色边框确实存在歧义：在 Material 风格的组件上，聚焦环和校验错误使用同样的颜色处理，而规划器在采取行动之前需要知道它看到的到底是哪一种。第 2 轮的头条发现是：**Qwen 3.6-35B-A3B 是唯一标记出这一歧义的模型**——它明确说了"边框可能是聚焦，也可能是错误；与 DOM 交叉核对"。

MiMo 写的是：

```
6) Unknowns: None.
```

于是 MiMo 加入了 Nemotron、Qwen 27B-dense、Gemma 4-E2B 和 Gemma 4-31B 所在的"明明有东西可标却写了 None"俱乐部。第 2 轮论证过，这一条对浏览器智能体来说是一锤定音的要点——可供性遗漏可以通过无障碍树补救，OCR 遗漏可以通过 DOM 交叉核对补救，但过度自信在结构上无法补救。没有第 6 段，模型的感知就成了事实基准，而事实基准里包含了模型幻觉出来的一切。

## 重访推测

[Pro vs Flash 文章](/blog/mimo-v25-pro-vs-flash)是一篇研究笔记：厂商基准看起来强劲，全模态定位契合 WebBrain 以截图为主的循环，建议是把 MiMo 放在一个可选的路由标志后面，让评测装置做决定。实证结果：

- **"设计上多模态"站住了。** OCR 和状态提取是真实的，不是理论上的。
- **长上下文的主张未被这个探针检验**——它是单截图基准，不是智能体轨迹回放。我们会测到那里。
- **基准强劲的姿态没有转化为经过校准的不确定性。** MiMo 在与传统 VLM 基准重叠的可见文本和状态提取段落上表现出色。第 6 段的诚实不确定性条目不在任何标准基准上，这一点也体现出来了。

这些都不能排除 MiMo——但"浏览器智能体的视觉任务是否应该默认路由到它？"的答案是：不，至少在 IQ3_S 上不，在经过校准的不确定性这个维度上不。同一 VRAM 档位下的 Qwen 3.6-35B-A3B 在最重要的指标上胜过它。

## 量化注意事项——第 2 轮提出过的同一个，现在多了一个数据点

第 2 轮以一个问题收尾：*"具体到 Qwen 3.6-35B-A3B：能保留其经过校准的不确定性行为的最小量化是哪个？在第 6 段回落到 'None' 之前，临界点在哪里？"*

IQ3_S 下的 MiMo 给了我们一个姊妹数据点：**在 308B 模型上取 3.0 bpw 时，第 6 段崩溃了。** 我们还不知道 MiMo 的 Q4_K_M、Q6_K、Q8_0 或 BF16 是否会有不同表现。我们也不知道这份名单上其他任何模型对应的量化-第6段曲线。一旦有足够的存储和耐心去跑，探针让绘制这条曲线变得很便宜。开放问题，实打实的后续工作。

## 完整表格，已更新

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| 架构 | 稠密，~2B | 稠密 31B | 稠密 27B | MoE 35B / ~3B 激活 | MoE 30B / ~3B 激活 | MoE 308B（全模态） |
| 引擎 | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| 延迟（热） | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| 冷启动 TTFB（纯文本） | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| 提示 token（图像） | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| 邮箱标签 OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 全部 12 个可见字符串 | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11（邮箱被挪到第 3 段）</span> | <span class="win">12</span> |
| 可供性：标签 = 下拉菜单 | <span class="lose">漏掉</span> | <span class="lose">漏掉</span> | <span class="lose">漏掉</span> | <span class="meh">仅括号提及</span> | <span class="win">明确 <code>Type: dropdown</code></span> | <span class="lose">漏掉</span> |
| 红色错误状态 | <span class="lose">漏掉</span> | 仅文本 | <span class="win">边框 + 图标 + 文本</span> | <span class="win">边框 + 图标 + 文本 + 标记</span> | <span class="win">边框 + 图标 + 文本</span> | <span class="win">边框 + 图标 + 文本</span> |
| 推断出的阻塞 | <span class="lose">否</span> | 否 | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> |
| 诚实的 "Unknowns" 第 6 段 | <span class="lose">否</span> | <span class="lose">否</span> | <span class="lose">否</span> | <span class="win">是——唯一模型</span> | <span class="lose">否</span> | <span class="lose">否</span> |
| 多语言 | 弱 | 部分 | <span class="win">原生</span> | <span class="win">原生</span> | <span class="lose">仅英文</span> | <span class="win">原生（此处未测试）</span> |

## 结论

**Qwen 3.6-35B-A3B 仍然是首选**，用于自托管的浏览器智能体视觉。第 2 轮的论证——最快、唯一具有经过校准的不确定性的模型、多语言、能在消费级硬件上运行——在第 3 轮之后原封不动地成立。IQ3_S 下的 MiMo V2.5 属于中游：token 成本和输出质量两方面都大致与 Qwen 27B-dense 相当，但延迟量级重得多，而且缺少让 A3B 变体脱颖而出的那种校准。它是一个真实的模型，面对的是一个可能比其训练分布预期更难的探针。

### MiMo 依然合理的地方

- 你需要 MiMo 宣称的全模态覆盖（音频 + 视频 + 图像），而不仅仅是静态截图。
- 你需要 MiMo 在多步智能体轨迹上的长上下文推理行为——这个探针是单发的，无法对此发言。
- 你愿意跑更高的量化（Q4_K_M 或以上），去看更高精度下第 6 段的校准能否恢复。我们还不知道。探针让验证这件事变得很便宜。

对于浏览器智能体循环内部专用的单截图视觉子调用，IQ3_S 下的答案是：还不到时候。对于 Pro vs Flash 文章中设想的推测性路由层——保持可选，在不确定时升级到它，但不要把它设为默认。

## 下一步

- **MiMo 的量化阶梯。** IQ3_S → Q4_K_M → Q6_K → Q8_0。第 6 段的校准会在某个点恢复吗，还是说这是模型层面的行为而非量化伪影？
- **对 Qwen 3.6-35B-A3B 跑同样的阶梯。** 第 2 轮的开放问题——在哪个 bpw 上，经过校准的不确定性行为会回落到 "None"？知道下限，对任何想在更紧的 VRAM 预算里塞下这个模型的人都有用。
- **多语言截图。** MiMo 纸面上是多语言的；我们还没在土耳其语、西班牙语或中文页面上测试过。第 2 轮在没有给 WebBrain 用户展示基准的情况下就在这一维度上淘汰了 Nemotron；MiMo 也许能在这里扳回一城。
- **带正规测量的冷启动。** 这台硬件上的冷多模态延迟是一个我们应该发布、而不是外推的真实数字。

探针保持原样——三行命令，与扩展的实际子调用镜像一致：

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>再说一次，方法论注意事项。</strong> 一张截图，一种量化，一个引擎。探针是在你真正关心的页面和量化上比较模型的最便宜方式——但单张 Google 登录界面无法泛化到所有浏览器智能体工作负载。如果一个模型在这里通过、却在 Stripe 仪表盘上失败，那么在把它接入路由策略之前，这一点值得知道。
</div>
