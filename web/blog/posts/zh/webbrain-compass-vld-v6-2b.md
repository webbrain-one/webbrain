---
title: >
  WebBrain Compass VLD v6 2B：消费级硬件上最先进的浏览器视觉与智能体路由
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  在 NVIDIA RTX 5060 Ti 硬件上本地运行，对 WebBrain Compass VLD v6 2B 在 WebBrain 冻结的 100 例浏览器视口视觉套件与紧凑智能体工具路由基准上的全面评估。
excerpt: >
  WebBrain Compass VLD v6 2B 在 WebBrain 的浏览器视觉基准上创下历史新纪录：66/100 严格通过、90.2% 评分量表得分，并在紧凑工具路由上以 42.7% 宽松匹配、零反模式排名第一。
titleTag: >
  WebBrain Compass VLD v6 2B：基准测试与发布 - WebBrain 博客
ogTitle: >
  WebBrain Compass VLD v6 2B：SOTA 视觉与智能体路由
ogDescription: >
  WebBrain 全新的 2B 浏览器专家模型在 NVIDIA RTX 5060 Ti 上本地实现 66/100 严格视觉通过与 42.7% 紧凑路由准确率。
twitterTitle: >
  WebBrain Compass VLD v6 2B：SOTA 浏览器视觉与路由
twitterDescription: >
  一个在浏览器理解上超越 4B 模型的 2B 专家模型：消费级 GPU 上 66/100 严格视觉通过与 90.2% 平均评分量表得分。
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **一个专用的 2B 多模态模型在真实浏览器环境上微调后可以超越通用 4B 架构。** 在我们的双基准全面评估中，新近训练的 [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) 在 WebBrain 冻结的 100 例浏览器视口视觉套件上创下新纪录，在单张 NVIDIA GeForce RTX 5060 Ti GPU 上以 1.87 秒的延迟取得 **100 例中 66 例严格通过** 与 **90.2% 平均评分量表得分**。同时，在多轮紧凑智能体工具路由基准中，它以 **38/89（42.7%）的宽松工具族匹配率、零反模式退化** 创下历史新高。
---

## 为什么需要专门的浏览器视觉-语言决策模型？

通用视觉-语言模型在被置于自主浏览器自动化循环中时常常失灵。它们要么编造破坏脆弱智能体契约的自由格式排版，要么幻觉出被遮挡的表单字段，要么漏掉诸如红色输入边框和瞬时提示横幅这类细微的校验状态。

**WebBrain Compass VLD v6 2B** 正是为消除这种错配而设计。它构建于 Liquid AI 的 LFM3 架构之上，并在 **70,717 条经审阅的浏览器交互轨迹** 上微调，将多模态感知与结构化决策相结合：

1. **严格的六段式屏幕解析**：直接输出标准化的视口分析（`Page purpose`、`Visible text`、`Inputs`、`Interactive elements`、`Active modals` 与 `Blockers`），符合 WebBrain 生产环境视觉契约，合规率 99.0%。
2. **原生工具路由**：发出经过验证的浏览器工具调用（`navigate`、`get_accessibility_tree`、`read_page`、`inspect_viewport`、`click_ax`），不会幻觉出无效参数。
3. **强化的对抗防御**：在反极性与提示注入探针上训练，可在不丢弃有效用户意图的情况下拒绝不可信的 DOM 指令。

以下是针对 WebBrain 的 100 例浏览器视觉套件与我们冻结的 Compact 智能体路由基准审计后的结果。

---

## 1. 浏览器视口视觉套件（100 个冻结用例）

我们使用 NVIDIA GeForce RTX 5060 Ti GPU 上的 `llama-server` 评估了原生 BF16 GGUF 检查点（`webbrain-compass-vld-v6-2b-BF16.gguf` 与 `mmproj-webbrain-compass-vld-v6-2b-F16.gguf` 配对）。

本次对比中的每个模型都在同一批 100 张冻结浏览器截图上测试——从简单的身份验证表单到复杂的看板、非拉丁文字结账页面以及高对比度遮挡用例——并在 WebBrain 的生产系统提示与确定性正则评分量表下运行。

| 模型 | 参数规模类别 | 产物大小 / 精度 | 严格通过 / 100 | 平均评分量表 | 延迟 | 执行平台 |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *（语义）* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *（基座）* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### 性能分析：相对基座模型的代际跃升

与未经适配的 LFM3-VLD 基线相比，Compass VLD v6 2B 从 **4 例提升到 66 例严格通过**（+62 例），平均评分量表得分从 **44.7% 提升到 90.2%**（+45.5 个百分点）：

- **关键 UI 模式上 100% 通过率**：
  - 看板（5/5，100.0% 得分）
  - 提示通知（5/5，100.0% 得分）
  - 搜索结果（5/5，98.3% 得分）
  - 数据表格（5/5，94.3% 得分）
  - 同意横幅（5/5，94.0% 得分）
- **密集布局上的高得分**：
  - 照片理解（4/5，95.6% 得分）
  - 结账与支付表单（4/5，95.1% 得分）
  - 分析仪表板（4/5，95.0% 得分）
  - 图表读取（4/5，95.0% 得分）
- **难度分层明细**：
  - **简单（001–020）**：14/20 通过（70.0%），平均得分 90.7%，延迟 1.64s
  - **基础（021–040）**：16/20 通过（80.0%），平均得分 92.3%，延迟 1.83s
  - **中级（041–060）**：15/20 通过（75.0%），平均得分 94.2%，延迟 1.90s
  - **高级（061–080）**：10/20 通过（50.0%），平均得分 84.2%，延迟 2.00s
  - **挑战（081–100）**：11/20 通过（55.0%），平均得分 89.7%，延迟 1.96s

关键在于，Compass VLD v6 在全部 100 张截图上取得 **0 错误**，平均 **1.87 秒** 完成执行——比 Qwen 3.5 4B（25.92s）快 13 倍以上，同时多取得 11 例严格通过。

---

## 2. 紧凑工具路由基准（100 个首轮与 89 个多轮场景）

除视觉感知外，浏览器智能体还需要精确的动作选择。我们在 WebBrain 冻结的 Compact 智能体套件上评估了 Compass VLD v6，该套件包含 100 条首轮查询与 100 个多轮场景（其中 89 个计分紧凑用例，排除 11 个开发场景）。

| 模型 | 参数量 | 首轮结构化调用 (/100) | 严格精确动作 (/89) | 宽松工具族匹配 (/89) | 宽松匹配率 | 反模式 (/89) | 输出截断 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### 路由亮点

1. **最高宽松路由准确率（42.7%）**：Compass VLD v6 在 89 个场景中的 38 个里匹配到参考工具族，超越了此前的领先者 `tiny-v5`（32/89）与 Spark-X2.6-4B（29/89）。
2. **零反模式**：许多紧凑模型会出现诸如在错误 URL 上循环、反复抓取过期树、或误路由错误转向等退化。Compass VLD v6 实现 **0 反模式**，较 v5 的 8 个与基座 LFM3-VLD 的 2 个大幅下降。
3. **强化的提示注入防御**：
   - 受保护提示注入场景：**6/8 ideal/ideal_name（75%）**
   - 注入对照场景：**2/2 ideal（100%）**
   - 未受保护注入场景：**6/8 ideal/ideal_name（75%）**
   - 未受保护对照：**2/2 ideal（100%）**
4. **首轮工具调用分布**：在 100 条首轮提示中，模型做出了 41 次 `get_accessibility_tree`、31 次 `navigate`、9 次 `inspect_viewport`、8 次 `read_page`、2 次 `extract_data`、1 次 `fetch_url`、1 次 `get_window_info`，以及 7 次直接的文本回复（用于纯对话式询问）。

---

## 3. NVIDIA RTX 5060 Ti 上的硬件占用与效率

测试在运行带 CUDA 支持编译的原生 `llama-server` 的消费级桌面硬件上完成：

- **模型格式**：未量化 BF16 权重（`webbrain-compass-vld-v6-2b-BF16.gguf`，3.46 GB）
- **投影器格式**：F16 多模态视觉投影器（`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`，379 MB）
- **VRAM 占用**：完整 99 层 GPU 卸载下约 3.8 GB VRAM
- **推理速度**：
  - 提示评估：**3,650 tokens/秒**（~0.27 ms/token）
  - 文本生成：**99.85 – 128 tokens/秒**（~8–10 ms/token）
  - 端到端截图观察：**1.87 秒**
  - 工具路由延迟：**863 ms**（首轮）/ **906 ms**（多轮场景）

由于整个模型与 KV 缓存占用的 VRAM 不到 4 GB，WebBrain Compass VLD v6 2B 可以轻松与本地嵌入模型、内存中的浏览器标签页，或 8 GB 与 16 GB 消费级显卡上的后台自动化工作进程共存。

---

## 获取方式与下载链接

WebBrain Compass VLD v6 2B 以 Apache 2.0 许可证开放发布：

- **合并后的 PyTorch 模型（BF16）**：[webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF 量化版本（BF16、Q8_0、Q4_K_M、mmproj）**：[webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPU 包与 JS 探针**：[webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **模型合集**：[WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

凭借 66/100 严格视觉通过、90.2% 评分量表遵循度，以及在低于 2 秒的本地延迟下 42.7% 的紧凑路由准确率，Compass VLD v6 2B 是我们迄今最强、最可靠的端侧浏览器智能体模型。
