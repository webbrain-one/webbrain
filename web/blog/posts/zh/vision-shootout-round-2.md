---
title: >
  第 2 轮：Nemotron Omni 30B 对阵 Qwen 3.6 — 更便宜的图像 token 能战胜校准的不确定性吗？
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  针对浏览器代理的第二轮视觉模型基准测试。NVIDIA 的 Nemotron Omni 30B-A3B-Reasoning 与稠密的 Qwen 3.6-27B 双双入场 — 而且其中一个每张图像便宜 17%。我们测量对于真实浏览器代理工作负载来说，什么改变了，什么没有改变。
excerpt: >
  针对浏览器代理的第二轮视觉模型基准测试。NVIDIA 的 Nemotron Omni 30B-A3B-Reasoning 每张图像便宜 17%，输入分类也优于 Qwen 3.6-35B-A3B — 但在校准的不确定性上落败，并且仅支持英文。外加与稠密版 Qwen 3.6-27B 的正面对决，解释为什么 MoE 是自托管视觉的正确架构。
titleTag: >
  第 2 轮：Nemotron Omni 30B 对阵 Qwen 3.6 — 更便宜的图像 token 能战胜校准的不确定性吗？ - WebBrain 博客
ogTitle: >
  第 2 轮：Nemotron Omni 30B 对阵 Qwen 3.6 — 面向浏览器代理的视觉模型对决
ogDescription: >
  NVIDIA 的 Nemotron Omni 30B 每张图像便宜 17%，输入分类更好 — 但在对浏览器代理最重要的那一个维度上落败。另外：哪个模型适合非英语用户。
twitterTitle: >
  第 2 轮：Nemotron Omni 30B 对阵 Qwen 3.6 视觉对决
twitterDescription: >
  更便宜的图像 token 对阵校准的不确定性 — 还有一个决定胜负的多语言陷阱。
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  上周我们进行了一场[四方视觉模型对决](/blog/vision-model-shootout)，Qwen 3.6 35B-A3B 赢下了这一轮。自那之后出现了两位新竞争者：NVIDIA 的 **Nemotron Omni 30B-A3B-Reasoning**，以及稠密的 **Qwen 3.6-27B**，用于在同一模型家族内部做 MoE 对比。Nemotron 相对 Qwen 有两个真正的优势 — 还有一个它惨败的维度。外加一个多语言陷阱，无需我们碰基准测试就为大多数读者决定了胜负。
---

## 再次说明测试设置

同样的探针（仓库中的 `test/vision-probe.mjs`）、同样的提示词（WebBrain 视觉子调用使用的 6 段结构化描述）、同样的图像（Google 登录界面：密码框处于焦点状态，红色错误边框，以及一个带下拉 affordance 的小邮箱 chip）。该探针向任意 OpenAI 兼容端点发送与我们扩展的视觉子调用完全相同的系统提示、用户消息和参数。

如果你错过了第 1 轮：我们测试过 Gemma 4-E2B、Gemma 4-31B、Qwen 3.5-27B 和 Qwen 3.6-35B-A3B。核心发现是 Qwen 3.6 的 MoE 变体在每个维度上都击败了稠密的 27B — 相同显存、更好质量、更低延迟。[第 1 轮在这里](/blog/vision-model-shootout)。本文在此基础上新增两个模型。

## 一段关于抑制推理的插曲，然后是数据

对 Nemotron 的首次测试：**18.4 秒**。对于一个 30B-A3B、生成了 195 个 completion token 的模型来说，这个数字不对。探针设置了 `chat_template_kwargs.enable_thinking: false` — 即 Qwen 风格的开关 — 但 Nemotron 使用的是 `think: false`，所以我们的参数被忽略了。模型在输出结构化描述之前一直在静默推理。

同时加上两个键（`enable_thinking: false` 和 `think: false` — 服务器会忽略未知的 kwargs，所以两个都发送是无害的）把时间降到了 **12.0 秒**。我们还按 NVIDIA 文档尝试在系统提示前加 `/no_think`；在已有 kwarg 的基础上这几乎没有作用。仓库里的探针现在发送全部三个键（`enable_thinking`、`think`，以及面向 DeepSeek 家族的 `thinking`），这样未来的推理模型更可能在无需手动干预的情况下正常表现。

开关设置正确之后，比较就不再关乎等待，而开始关乎描述质量。精彩之处正在于此。

## Nemotron 做得更好的两件事

### 1. 它每张图像比 Qwen 3.6-A3B 便宜 17%

同一张截图，prompt token 数量：

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374**（比 Nemotron 高 20%）
- Qwen 3.6-27B dense: **5570**（比 Nemotron 高 53%）

完全是不同代的视觉编码器 — Nemotron-3-Nano 的 tile 预算比 Qwen2.5-VL 更紧凑。如果你在本地 5090 上运行，这无关紧要（你付出的是 prompt 评估时间，而不是钱）。如果你把专用视觉模型指向付费端点，这就非常重要了 — 对于完全相同的输入，Nemotron 比 Qwen 各变体便宜 17–53%。

### 2. 它确实把邮箱 chip 分类成了下拉框

测试图像里的邮箱 chip — `esokullu@gmail.com`，旁边有一个小 chevron — 在视觉上是一个下拉 affordance。点击它，会出现账号选择器。尽管它的主要内容是文本，但它不是标题、链接、按钮、标签页或菜单项。

Nemotron 的分类是正确的：

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B 注意到了同样的 affordance，但把它作为"可见文本"下的*括号元数据*，而不是结构化输入：

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

对于一个必须在 `click({text: "esokullu@gmail.com"})`（Qwen 的表述 → "点击可见文本" → 没有定义的行为）与在 combobox 角色上调用 `click_ax({ref_id: "..."})`（Nemotron 的表述 → 点击以切换选择器）之间做决策的规划模型来说，Nemotron 的解读是正确的。它把 affordance 直接编码在规划器寻找可操作元素的位置。

不过这有真实的代价：把 chip 分类为输入，Nemotron *从技术上违反了提示词的第 2 节*（"列出按钮、链接、标题、标签页和菜单项上的 EXACT 字符串"）。它把 email 从可见文本列表中省略了，因为它判定这个 chip 不属于上述任何一类。这个解读站得住脚 — 但如果下游代码对 §2 做 `.includes("@")` 检查来寻找 email 地址，Nemotron 会悄悄漏掉它。你是否把这算作胜利，取决于你更信任你的提示词还是你的模型。

## Nemotron 做得更差的一件事 — 以及它为何重要

我们视觉提示词的第 6 节要求列出"Unknowns"— 模型无法读清的文本、模糊的状态，任何它不确定的东西。指令原文如下：

> 如果你无法清楚地读出某个内容，请说明。不要猜测数字、名称或标识符。

在我们测试过的所有模型中，这一条是最不被重视的。大多数模型默认写 "None"，即便它们有明显理由不确定。第 1 轮的核心发现是 **Qwen 3.6-35B-A3B 是唯一真正诚实使用第 6 节的模型** — 它把密码框的红色边框标记为模糊（可能表示焦点，也可能表示错误），并注明该解读应与 DOM 交叉核对。

Nemotron 也写了 "Unknowns: None" — 尽管它同样有红色边框的模糊之处需要标记。稠密的 Qwen 3.6-27B 也是如此。

对浏览器代理而言，这一条决定了其他一切。affordance 分类错误是可挽回的 — 规划器有 `get_accessibility_tree` 来交叉核对某个元素是否真的是 combobox。OCR 误读也是可挽回的 — `verify_form` 读取的是 DOM，不是像素。但**过度自信不可挽回。** 如果视觉模型断言"这是焦点指示器，不是错误"，而规划器把它当作事实真相，你最终就会基于一个幻觉状态采取行动，而且没有任何信号表明出了问题。"Unknowns" 一节是规划器的逃生舱 — 没有它，模型的感知就变成了事实真相。

因此，尽管 Nemotron 的图像 token 更便宜，affordance 分类也更好，它却在浏览器代理最看重的唯一一个维度上落败。两胜一负 — 但这一负是结构性的，两胜只是锦上添花。

## 为大多数读者决定胜负的 Nemotron 短板

**Nemotron Omni 30B 仅支持英文。**

使用西班牙语、法语、土耳其语、中文、德语、阿拉伯语、日语、韩语、俄语的 WebBrain 用户 — 任何在自己语言的页面上运行代理的人 — 从 Nemotron 得到的描述都不可用。页面文本会以乱码、半翻译或音译的形式返回。Qwen 3.x 家族在设计上就是多语言的，原生处理非英文页面文本。

对于在英文页面上运行的英文代理、且使用付费视觉端点的情况，Nemotron 的 17% token 折扣是一个真实的理由。对其他所有人来说，无论每张图像多便宜，它都不是一个真正的选项。

## 完整表格

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| 架构 | 稠密，约 2B 有效参数 | 稠密 31B | 稠密 27B | MoE 35B / 约 3B 激活 | MoE 30B / 约 3B 激活，推理 |
| 测试引擎 | llama.cpp | llama.cpp | vLLM（Intel int4 AutoRound） | llama.cpp | vLLM（NVFP4） |
| 延迟 | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span>（修复推理之后） |
| Prompt token 数（图像） | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| 邮箱 chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 全部 12 个可见字符串 | <span class="lose">12 个中的 5 个</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">§2 中 11 个（email 被移到 §3 作为输入）</span> |
| Affordance 分类（邮箱 chip = 下拉框） | <span class="lose">漏掉</span> | <span class="lose">漏掉</span> | <span class="lose">漏掉</span> | <span class="meh">以括号形式注明</span> | <span class="win">显式 <code>Type: dropdown</code></span> |
| 红色错误状态呈现 | <span class="lose">漏掉</span> | 仅文本 | <span class="win">边框 + 图标 + 文本</span> | <span class="win">边框 + 图标 + 文本 + 模糊标记</span> | <span class="win">边框 + 图标 + 文本</span> |
| 推断的语义阻塞项 | <span class="lose">否</span> | 否 | <span class="win">是</span> | <span class="win">是</span> | <span class="win">是</span> |
| 诚实的 "Unknowns" 一节 | <span class="lose">否</span> | <span class="lose">否</span> | <span class="lose">否</span> | <span class="win">是 — 唯一做到的模型</span> | <span class="lose">否</span> |
| 多语言 | 弱 | 部分 | <span class="win">原生</span> | <span class="win">原生</span> | <span class="lose">仅英文</span> |

## 正面对决：Qwen 3.6-35B-A3B 对阵 Nemotron Omni 30B-A3B

对于现实中真正在争夺专用视觉模型位置的两个 A3B MoE：

| 维度 | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR 保真度（email 等） | 平手 | 平手 — 两者都正确 |
| 状态提取（红色边框、错误、焦点） | 平手 | 平手 |
| Affordance 分类（邮箱 chip = 下拉框？） | 括号注释 | <span class="win">§3 中显式 <code>Type: dropdown</code> ← Nemotron 领先</span> |
| 校准的不确定性（§6 Unknowns） | <span class="win">✓ 标记了红色边框的模糊之处 ← Qwen 领先</span> | ❌ "None" |
| 图像 token 成本 | 4374 | <span class="win">3636 (-17%) ← Nemotron 领先</span> |
| 延迟（修复推理之后） | <span class="win">5.3s ← Qwen 领先</span> | 12.0s |
| 多语言页面文本 | <span class="win">原生 ← Qwen 领先</span> | 仅英文 |

## 面向消费级设备的结论

**Qwen 3.6-35B-A3B 仍然是首选**，第 2 轮让这个理由更强，而不是更弱：

- **它更快。** 5.3s 对 Nemotron 的 12s，即便在修复了 Nemotron 的推理开关之后。
- **它比自己的稠密兄弟更快。** 稠密的 Qwen 3.6-27B 是 5.9s — 比更大的 35B-A3B 还慢，因为 MoE 每个 token 只激活约 3B 参数。两者以相当的量化方式压缩后处于相同的显存区间，但 MoE 在推理成本上胜出。
- **它是唯一会标记不确定性的模型**，而浏览器代理对这一点的重视超过 Nemotron 的任何锦上添花。
- **它是多语言的。** WebBrain 有西班牙语、土耳其语、法语、中文用户 — Nemotron 仅支持英文的天花板把它从这些人的一切选择中排除，无论每张图像多便宜。

推理 + 视觉 + 比稠密 27B 更快 + 多语言，在单个可装进消费级硬件的 35B-A3B 上，这是了不起的组合。我们测试用的 5090 可以舒适地运行它；配好合适的量化，4090 也可以。对自托管的浏览器代理视觉来说，这就是需要被击败的模型。

### Nemotron 依然合理的地方

如果你满足以下全部条件：

- 你只在英文页面上以英文运作。
- 你按图像 token 向付费视觉 API 付费（17% 的折扣会真正体现在账单上）。
- 你愿意放弃校准不确定性的逃生舱。
- 你能通过工程手段应对 Nemotron 把交互元素从 §2 挤到 §3 的倾向。

那么 Nemotron 是一个真实的选项。否则，它只是一个有趣的数据点 — 不是默认选择。

## Gemma 4 落在什么位置

第 1 轮对 Gemma 就已经不留情面。第 2 轮也没有改变这一点 — 在对浏览器代理重要的指标上，Gemma 4-E2B 和 Gemma 4-31B 都明显落后于所有 Qwen 和 Nemotron 变体。Gemma 的主要吸引力是 574 的图像 token 数（远比 Qwen / Nemotron 的 3636–5570 区间便宜），但它的 OCR 不断把标识符弄错（`esokullu` → `esokullullu`、`emreillu` 等），而且第 6 节永远是 "None"。对一个需要根据读到的内容采取行动的浏览器代理来说，这不是取舍 — 这是根本不可行。如果你不需要在名称、ID 或美元金额上精确，Gemma 用于非常高层的页面用途检测是可以的。对做真实表单填写或登录界面处理的代理来说，两个变体都没有竞争力。

## 下一步

我们会继续用这个探针测试不断出现的新模型 — 特别关注能在消费级 GPU（8–32 GB 显存）上以可用延迟运行的模型。Gemma 与其他模型之间的差距已经大到除非那边有重大变化，我们很可能会停止在核心表格中包含 Gemma。

我们想要弄清楚的另一个维度：**量化与推理引擎的影响。** 有几个我们还没有清晰回答的问题：

- 同一个模型在 llama.cpp、vLLM 和 LM Studio 上，在相同 prompt token 数下会产生相同的描述质量吗？还是各引擎对图像做了不同的预处理并改变了成本？
- Gemma 的 `esokullullu` 失败有多大比例是模型的问题，多大比例是量化的问题？Q8 能修好吗？FP16 能修好吗？
- 具体到 Qwen 3.6-35B-A3B：最小的、能保留其校准不确定性行为的量化是什么？到什么程度 §6 会退回 "None"？
- 在 5090 上，NVFP4 真的比 int4 AutoRound 更快吗？还是实际上打平或落后？

这些就是接下来的文章。探针原地不动 — 小巧、可复现、每次都用同一个提示词。如果你想自己跑对比，只需三行：

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>方法论说明。</strong> 一张截图就是一个数据点 — 与第 1 轮相同的提醒。不同的页面会暴露不同的模型弱点。这个探针是在你真正关心的页面上比较模型的最便宜的方式；如果一个候选模型在 Google 登录页面上通过、但在 Stripe 仪表盘上失败，那在你接入它之前值得知道。在投入之前，先在你自己的界面上跑一遍。
</div>
