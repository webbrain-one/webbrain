---
title: >
  Spark-X2.6、LFM3、MiniCPM-V 4.7 与 WebBrain VLD 模型：在 NVIDIA RTX 5060 上运行紧凑智能体路由
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  冻结的紧凑智能体基准测试，在双 NVIDIA RTX 5060 Ti GPU 上本地比较 Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5 与 LFM3-VLD-2B。
excerpt: >
  Spark-X2.6-4B、LFM3-1.7B、MiniCPM-V 4.7、WebBrain-Compass-VLD-Tiny-v5 与 LFM3-VLD-2B 在 WebBrain 冻结浏览器基准上的官方 Q4 GGUF 运行，特点是在双 RTX 5060 Ti GPU 上并行执行，并扩展了包含 20 个模型的历史排行榜。
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

我们使用官方锁定修订版本的 Q4_K_M GGUF 检查点，在双 NVIDIA GeForce RTX 5060 Ti GPU 上本地评估了 **Spark-X2.6-4B、Liquid AI LFM3-1.7B、MiniCPM-V-4.7-1B、WebBrain-Compass-VLD-Tiny-v5 与 LFM3-VLD-2B**。该基准在 100 条首轮路由提示和 100 个带随机种子的多轮场景上执行了 WebBrain 于 9 月 7 日冻结的 Compact 契约。

在严格的精确动作匹配上，Spark-X2.6-4B 在所有受评模型中领先，成绩为 **11/89 (12.4%)**。在较宽松的工具家族匹配上，webbrain-compass-vld-tiny-v5 与 lfm3-vld-2b 领先，成绩为 **32/89 (36.0%)**。

## 对比：新评估的模型

该套件包含 100 条首轮提示和 100 个带种子的场景。其中 11 个 Dev 场景位于 Compact 模式之外，因此**计分场景为 89 个**。严格（Strict）指模型的下一次工具调用在工具名称**和参数**上都与参考工具一致。宽松（Loose）匹配还额外认可参数存在分歧但工具名称一致的调用，以及在不冗余调用工具的情况下直接回答用户问题的终端文本。结构化调用覆盖率衡量模型是否发出了有效的 JSON 工具调用。

| 模型 | 参数量 | 首轮结构化调用 (/100) | 严格精确动作 (/89) | 宽松工具家族匹配 (/89) | 宽松率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (新 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (新 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (新 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (新 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (新 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

所有模型都使用相同的冻结输入、量化方式 (Q4_K_M)、确定性采样种子 (3407)，并在专用的 RTX 5060 Ti 硬件上以 concurrency=1 运行。MiniCPM-V-4.7-1B 与 Liquid AI LFM3-1.7B 在两块可用的 RTX 5060 Ti GPU 上并行执行，随后 Spark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5 与 LFM3-VLD-2B 在 CUDA2 上运行。推理前已校验 SHA-256 摘要。

## 响应结果说明了什么

### 工具调用与检查偏好

**Spark-X2.6-4B** 与 **LFM3-1.7B** 在首轮路由中取得了 **100/100** 的结构化工具调用有效性，表明其对 OpenAI function calling 模式有很强的遵循度。**WebBrain-Compass-VLD-Tiny-v5** 与 **MiniCPM-V-4.7-1B** 均取得 **97/100**，它们对三个对话式查询直接作答而不调用不必要的工具；而 **LFM3-VLD-2B** 取得 **87/100**，用直接的终端文本解决了 13 个对话式查询。

与此前紧凑模型测试中观察到的一致，小模型在面对网页导航任务时表现出强烈的树结构检查偏好：

| 模型 | 首轮精确参考 (/100) | 首轮树调用 (/100) | 场景反模式 (/89) | 传输 / 服务器错误 | 输出长度限制 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** 在 100 条首轮提示中的 75 条上调用了 `get_accessibility_tree`，低于 Spark-X2.5-4B 的 78/100。它匹配了 11/89 的严格动作和 29/89 的宽松动作，追平前任模型的严格得分，同时表现出稳健的反模式抵抗力（仅 2 次反模式判定）。
- **LFM3-1.7B** 相比 LFM 2.5 一代有显著提升：其严格得分跃升至 **10/89**（LFM2.5-2.6B 为 4/89），首轮导航调用达到 27/100，且在整个场景套件中仅出现 1 次反模式。在 RTX 5060 Ti 上平均单步延迟为 190ms，是本次阵容中最快的模型。
- **MiniCPM-V-4.7-1B** 在初始工具选择上多样性更高（调用了 fetch_url、click、read_page 和 inspect_viewport），宽松工具家族匹配达到 **27/89 (30.3%)**，但由于参数分歧仅取得 2 次严格匹配，此外还有 4 次反模式和 1 次上下文长度错误。
- **WebBrain-Compass-VLD-Tiny-v5** 取得**最高的宽松匹配得分 32/89 (36.0%)**，超过 Spark-X2.6-4B (29/89) 与基座 MiniCPM-V-4.7-1B (27/89)。它还在首轮精确参考匹配上以 **8/100** 领先所有模型，同时表现出最低的树查询依赖度 (50/100)。该模型专为浏览器 GUI 定位与决策路由而微调，产生了 7 次严格场景匹配（超过基座 MiniCPM-V 的 2 次的三倍），并更偏好直接导航、表单输入 (`type_ax`) 与点击，而非被动地查询树结构。
- **LFM3-VLD-2B** 取得**并列最高的宽松匹配得分 32/89 (36.0%)**，与 WebBrain-Compass-VLD-Tiny-v5 持平。它使用 Pegasus VLD 方法在 Liquid AI 的混合卷积/注意力主干上进行微调，几乎完美地避免了反模式（整个场景套件中仅 2/89）且 0 错误，表明面向任务的决策定位显著提升了 Liquid AI 的紧凑路由能力（从 19/89 提高到 32/89）。

## 代际演进：Spark、LFM、MiniCPM 与 WebBrain VLD

在 WebBrain 冻结基准中将新发布版本与其直接前代对比，可以看出显著的架构改进：

1. **Spark-X2.6 对比 Spark-X2.5**：Spark-X2.6-4B 保持了顶尖的严格执行水平 (11/89) 和干净的 100% 结构化调用保真度，树检查偏好有所降低，并在现代 Ada/Blackwell 张量核心上提升了提示评估吞吐量。
2. **Liquid AI LFM3 对比 LFM2.5**：LFM3-1.7B 的严格得分相比 LFM2.5-2.6B 提升了一倍多 (10/89 对 4/89)，同时参数量减少 35%，在 llama.cpp 中总吞吐量接近 500 tokens/sec。
3. **WebBrain-Compass-VLD-Tiny-v5 对比基座 MiniCPM-V 4.7**：两者共享相同的紧凑 1B 架构和 672MB Q4_K_M 权重，但 WebBrain 面向任务对齐的 VLD 微调大幅提升了工具精度：严格匹配从 2/89 升至 7/89，宽松匹配达到 32/89。
4. **LFM3-VLD-2B 对比基座 LFM3-1.7B**：将 WebBrain 的 VLD 决策训练应用于 Liquid AI 的 2B 混合架构，使宽松工具匹配提升 +14.7 个百分点 (36.0% 对 21.3%)，同时保持极其干净的执行画像（2 次反模式、0 错误）。两个 WebBrain VLD 微调模型现在在所有受评紧凑模型的工具家族路由中并列第一。

## 与历史紧凑模型的完整对比

下表汇总了 WebBrain Compact 冻结契约上所有受评模型，按严格得分排序，其次按宽松得分排序：

| 模型 | 参数量 | 首轮结构化调用 (/100) | 严格精确动作 (/89) | 宽松工具家族匹配 (/89) | 宽松率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B reported | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (新 Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (新 Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (新 Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (新 Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (新 Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## 硬件设置与方法论

运行在 Ubuntu 24.04 上本地进行，配备双 **NVIDIA GeForce RTX 5060 Ti** GPU（每块 16GB VRAM）。MiniCPM-V-4.7-1B 在 CUDA2（端口 18080）上运行，LFM3-1.7B 同时在 CUDA1（端口 18081）上运行，随后 Spark-X2.6-4B、WebBrain-Compass-VLD-Tiny-v5 与 LFM3-VLD-2B 在 CUDA2 上运行。

服务后端为启用 CUDA 加速的 `llama.cpp` b11960 构建，Flash Attention 已开启，采样种子 3407，Act 温度 0.15，Ask 温度 0.3，top-p 1，top-k 0，min-p 0，重复惩罚 1。使用原生 Jinja 聊天模板，并关闭推理/思考模式，以评估核心智能体路由。

| 模型 | 官方 GGUF 仓库 | 锁定修订版本 | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

下载完整的[对比数据](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json)。原始的逐用例执行轨迹、日志与证据审计存放在 `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/` 下。
