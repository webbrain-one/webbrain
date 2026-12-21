---
title: >
  Tiny Vision Models Compared III：WebBrain 严格浏览器评分标准下的 LFM3-VLD 与 MiniCPM-V 4.7
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  官方 100 例浏览器视觉基准测试，在双 NVIDIA RTX 5060 Ti GPU 上本地评测 LFM3-VLD-2B 与 MiniCPM-V 4.7 1B。格式合规、符合视觉真值的理解，以及本地 2B 以下的延迟。
excerpt: >
  在 WebBrain 冻结的 100 例浏览器视口视觉套件上测试 LFM3-VLD-2B 与 MiniCPM-V 4.7 1B，揭示出两个模型各有各的故事：一边是严格的格式纪律，一边是原始的视觉感知。
titleTag: >
  Tiny Vision Models Compared III：LFM3-VLD 与 MiniCPM-V 4.7 - WebBrain 博客
ogTitle: >
  Tiny Vision Models Compared III：LFM3-VLD 与 MiniCPM-V 4.7
ogDescription: >
  最新的紧凑视觉模型在 WebBrain 的 100 例截图基准下表现如何？LFM3-VLD-2B 与 MiniCPM-V 4.7 在 RTX 5060 Ti GPU 上完成本地评测。
twitterTitle: >
  LFM3-VLD 与 MiniCPM-V 4.7 接受 WebBrain 浏览器视觉套件测试
twitterDescription: >
  一场 100 例的浏览器视觉对决：在双 NVIDIA RTX 5060 Ti GPU 上考察格式合规、OCR 准确度与本地延迟。
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **一个小巧的多模态模型可以拥有敏锐的视觉感知，却仍然在脆弱的智能体契约上失败。**在我们最新的 100 例浏览器视口对决中，[webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) 与 [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) 在双 NVIDIA RTX 5060 Ti GPU 上正面交锋。LFM3-VLD-2B 表现出纪律性，严格遵循六段式契约，取得 4 次完整通过和 44.7% 的平均评分标准得分。MiniCPM-V 4.7 在我们精确的编号正则下得到 0 次严格通过，因为它舍弃了开头的数字 `1)` 到 `6)`，改用 markdown 标签；然而当按其真实段落内容评分时，MiniCPM 以惊人的 1.3 秒延迟跃升至 **37 次严格通过和 68.2% 的平均得分**。
---

## 扩充后的紧凑视觉模型表

在此前的 [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii) 报告之后，我们评测了 2026 年末发布的最新一代紧凑多模态模型。 

两个新模型都在专用 NVIDIA GeForce RTX 5060 Ti GPU 上，使用 `llama-server` 以 4-bit 量化（Q4_K_M GGUF）完全离线运行。本次基准中评测的每个模型都面对同样的 100 张留出浏览器截图（从简洁的落地页到密集的分析仪表盘、多语言结账页和被遮挡的模态框）、完全相同的生产系统提示词，以及确定性的评分标准。

| 模型 | 参数量级 | 产物大小 | 严格通过 / 100 | 平均评分标准 | 推理延迟 | 平台 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(语义解析)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(官方契约)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(严格契约)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*全部 100 例评分过程中零 HTTP 错误或超时。严格通过要求完全符合 WebBrain 的六段式观察模式，且不出现严重幻觉。*

---

## MiniCPM 异常现象：一个 1B 模型为何同时得到 0% 和 68%

MiniCPM-V 4.7 完成 100 例后，最初的评分报告看起来像是灾难：0 次严格通过，平均评分标准 9.4%。

然而当我们检查原始输出文件时，描述却出奇地生动。以 `001.png` 这一例（标准的账号登录界面）为例：

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM 识别出了每一个可见的 UI 元素，逐字提取了按钮文本，识别出密码占位符，并正确确认没有任何模态框或错误横幅遮挡视口。

为什么基准测试给了它 0%？

WebBrain 的生产视觉提示词要求六个编号段落：
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

为防止跨段幻觉（例如把照片背景里发现的一条错误信息计为 UI 阻碍项），WebBrain 的生产评分器使用一条严格的正则来切分每个段落：
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 提供了全部六个段落，标题名称完全正确，顺序也完全正确——只是省略了 `1)` 到 `6)` 的数字前缀。结果解析器找不到任何编号段落，作用域检查被求值为空字符串，关键检查随之失败。

当我们把段落标题归一化，使其无论是否存在前导数字都能识别 `Page purpose:`、`Visible text:` 和 `Inputs:` 时，MiniCPM 的得分发生了转变：
- **严格通过：** 0/100 &rarr; **37/100**
- **平均评分标准：** 9.4% &rarr; **68.2%**
- **速度：** 在 RTX 5060 Ti 上平均 **1,299 ms**

量化权重仅 641 MB，MiniCPM-V 4.7 展现出接近 Qwen 3.5 2B（39 次通过）的视觉敏锐度，而参数量只有一半，推理快五倍。但对于依赖结构化抓取器的自主智能体，它凸显了一条重要教训：**格式合规与感知能力同样关键。**

---

## LFM3-VLD-2B：来自决策专家的结构纪律

Liquid AI 的 LFM3 架构为紧凑多模态任务带来了混合线性计算基础。我们测试了 [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b)，这是一个 2B 检查点，配套其多模态视觉投影器（`mmproj-LFM3-VL-2B-VLDR-F16.gguf`）。 

与它的前代 LFM2.5-VL-3B——在编号提示结构上彻底崩溃——不同，LFM3-VLD-2B 在全部 100 条测试查询中都忠实地遵循了六段式格式。

- **严格通过：** 4/100（出现在同意横幅、数据表、导航地图和照片理解中）
- **平均评分标准得分：** 44.7%
- **平均延迟：** RTX 5060 Ti 上 2,199 ms
- **错误：** 0

按难度层级检视 LFM3-VLD 的回答，可以看到稳定的可靠性：

| 难度层级 | 用例数 | 严格通过 | 平均评分标准 | 平均延迟 |
| --- | ---: | ---: | ---: | ---: |
| **简单** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **基础** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **中等** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **高级** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **困难** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD 主要作为 **视觉-语言决策（VLD）** 模型进行微调——面向紧凑的工具路由、下一步动作选择，以及 WebBrain 浏览器循环中的动作真值校验（在我们的并行工具路由基准中，它以 36.0% 的宽松路由匹配率并列第 #1）。 

当被重新用作端到端的屏幕描述器时，它能可靠地识别主要表单输入、活动标签页和首要阻碍项，尽管会遗漏我们 100 例评分标准所奖励的细碎背景片段。

---

## 类别细分

我们的 100 例基准横跨二十个真实世界的 UI 类别：

![LFM3-VLD 与 MiniCPM-V 4.7 在 20 个浏览器 UI 类别上的类别细分](/assets/browser-vision-benchmark-strict-passes.png)

| 类别 | LFM3-VLD-2B（严格） | MiniCPM-V 4.7（语义） | 测试所施压的能力 |
| --- | ---: | ---: | --- |
| **照片理解** | **62.2%** | 22.2% | 自然场景上下文、图像标签 |
| **模态遮罩层** | **61.8%** | 71.4% | 识别遮挡背景与关闭按钮 |
| **不确定性校准** | **59.3%** | 50.0% | 拒绝为部分被遮挡的数据编造内容 |
| **地图与出行** | **58.2%** | 42.9% | 图钉、路线指引、缩放控件 |
| **数据表** | **53.3%** | 68.6% | 将列与行标题相关联 |
| **图表读取** | 47.5% | **65.0%** | 读取坐标轴、柱高、趋势线 |
| **搜索结果** | 45.8% | **73.3%** | 结果计数、摘要片段、搜索查询 |
| **邮件撰写** | 44.2% | **62.5%** | 收件人/抄送字段、附件、富文本工具栏 |
| **Toast 通知** | 41.8% | **58.3%** | 瞬时弹窗、自动消失横幅 |
| **多语言 OCR** | 32.7% | **54.5%** | 非拉丁文字（日语、西里尔、阿拉伯语） |
| **表单校验** | 26.0% | **64.0%** | 红色错误边框、行内错误提示文字 |
| **结账与支付** | 28.4% | **61.5%** | 银行卡表单、账单地址开关、合计金额 |

在以细粒度 UI 文本读取为主的类别中（结账与支付、表单校验、搜索结果和图表），MiniCPM-V 4.7 的视觉编码器表现出更高的文本保真度，能正确捕捉校验错误与货币金额。

在上下文推理与克制（不确定性校准、模态框检测和照片场景）方面，LFM3-VLD 更为谨慎，拒绝猜测不可读的字段，并准确标记遮罩状态。

---

## 在 NVIDIA RTX 5060 Ti 上的硬件占用

两次评测都在双张消费级 **NVIDIA GeForce RTX 5060 Ti (16 GB)** 显卡上进行，运行原生 `llama-server` 二进制文件并启用完整层卸载（`-ngl 99`）：

- **MiniCPM-V 4.7 1B：**
  - 基础模型：641 MB (Q4_K_M)
  - 多模态投影器：1.11 GB (F16)
  - 总计分配显存：~2.4 GB
  - 提示词评估：~32 ms/token（多模态投影 ~700 ms）
  - 生成速度：~28 tokens/秒
  - 每张截图总延迟：**1.30s**
- **LFM3-VLD-2B：**
  - 基础模型：1.25 GB (Q4_K_M)
  - 多模态投影器：379 MB (F16)
  - 总计分配显存：~2.8 GB
  - 提示词评估：~35 ms/token（多模态投影 ~1.2s）
  - 生成速度：~128 tokens/秒
  - 每张截图总延迟：**2.20s**

两个模型都远在消费级桌面 GPU 的显存余量之内，可以舒适地与本地语言模型或后台浏览器自动化实例共存。

---

## 给智能体构建者的实践要点

1. **警惕小型视觉模型的格式脆弱性：** 参数量低于 2B 的小型模型，在注意力被视觉编码与文本生成瓜分时，常常丢掉结构性约定（例如列表编号或特定前缀）。智能体框架应优先采用同时匹配编号与命名段落标题的正则解析器。
2. **专用与通用的取舍：** LFM3-VLD-2B 被优化为一个动作路由器——在这一角色上，它擅长决定点击/输入的目标。MiniCPM-V 4.7 则是一名强劲的通用视觉读取器，其 OCR 与视觉定位的战斗力远超其 1B 量级。
3. **本地视觉在消费级硬件上可行：** 两个模型都能在 RTX 5060 Ti 上以不到 3 GB 显存，实现低于 2.5 秒的本地截图观察，使本地浏览器智能体无需云端视觉 API。
