---
title: >
  Nemotron-Labs Cascade-3 30B-A3B：NVIDIA 开源智能体编程 MoE 终于迎来 GGUF 量化版
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA 于 2026 年 12 月 18 日发布了 Nemotron-Labs Cascade-3 30B-A3B：一款拥有 3B 激活参数的 30B Mamba 混合架构 MoE，经 Cascade RL 针对智能体编程进行后训练，现已推出约 16.7 GiB 起的 GGUF 量化版本。SWE-bench Verified 达 75.7，Terminal-Bench 2.1 达 85.3，目前均为厂商自报数据。
excerpt: >
  Cascade-3 是 NVIDIA 第三代开源智能体编程模型：采用 31.6B Nemotron-H 混合架构（23 层 Mamba、23 层 MoE、6 层注意力），激活参数 3B，并在近 100 万个编程与终端环境中训练而成。它在 Terminal-Bench 2.1 上以 3B 激活参数追平 Qwen4-35B-A3B，在 SWE-bench Verified 上取得 75.7 分；97 个量化仓库意味着它终于可以在本地运行——约 24.7 GB 的 Q4_K_M 可装入 32 GB 单卡或 2x16 GB 双卡栈。
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B 架构解析 - WebBrain 博客
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B：NVIDIA 开源智能体编程 MoE
ogDescription: >
  深度解析 NVIDIA 30B-A3B Nemotron-H 混合编程模型的架构、Cascade RL 训练、厂商基准、GGUF 量化体积与本地硬件适配。
twitterTitle: >
  Cascade-3 30B-A3B：智能体编程 MoE，GGUF 量化版现已上线
twitterDescription: >
  NVIDIA 31.6B Mamba 混合 MoE（3B 激活参数）：SWE-bench Verified 75.7，Terminal-Bench 2.1 85.3（厂商自报）。97 个量化仓库，Q4_K_M 约 24.7 GB。
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA 于 2026 年 12 月 18 日在 Hugging Face 发布了 [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)，它正是我们在 12 月 21 日巡检中标记却不得不跳过的智能体编程模型：当时它还没有 GGUF 量化版。本周情况已经改变——该模型现已有 97 个量化仓库，从约 16.7 GiB 的 Q2_K 直至 Q8_0，且近期的 llama.cpp 构建版已经具备运行它所需的 `nemotron_h` MoE 支持。作为一款采用开放许可、仅 3B 激活参数的编程模型，它本身就值得作为本地推理候选单独报道。

## Cascade-3 究竟是什么

[模型卡](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)将其描述为一个开源的 30B 混合专家（MoE）模型，每次约激活 3B 参数，基于 [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) 进行后训练——与 Nemotron-Cascade 2 同源。其后训练配方为 Cascade RL 结合多域在线策略蒸馏（MOPD），覆盖近 100 万个环境与任务，横跨软件工程、终端操作、前端开发、网络安全与 3D 创作。其采用 [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) 许可——较为宽松，但并非 Apache/MIT；可将其视为“附带 NVIDIA 条款的开放权重”，与我们此前报道的 Nemotron 3.5 Decision 模型属于同一家族。

## 架构：Mamba 混合 MoE

其架构标识为 `NemotronHForCausalLM`（`nemotron_h`），模型卡给出的数据极为精确：

| 属性 | 数值 |
| --- | --- |
| 总参数量 | 31,577,937,344（约 31.6B） |
| 激活参数量 | 约 3B（即 A3B 含义） |
| 层数 | 52 层：23 层 Mamba、23 层 MoE、6 层注意力 |
| 隐藏层维度 | 2,688 |
| 路由专家 | 128 个，每 token 选 6 个；1 个共享专家 |
| 注意力头 / KV 头 | 32 / 2 (GQA) |
| 词表大小 | 131,072 |
| 配置上下文上限 | 1,048,576 token |

有两个结构细节对本地部署尤为关键。第一，其层组合——23 层 Mamba-2、23 层 MoE 与仅 6 层注意力——属于 Nemotron-H 混合范式：由于绝大多数层不保留 KV 缓存，且仅有的 6 层注意力只使用 2 个 KV 头，长上下文的内存开销得以保持低位。第二，凭借 128 个路由专家、每 token 激活 6 个外加 1 个共享专家的设计，尽管总权重高达 31.6B，每 token 的计算量仍停留在 A3B 级别——你付出的是显存容量，而非算力 FLOPs。

聊天模板为 ChatML，默认开启思考模式（`enable_thinking=True`），同时提供指令模式（以空推理块开启助手轮次）；在多轮对话中默认保留历史推理，除非传入 `truncate_history_thinking=True`。工具调用采用 Qwen3-Coder 的 XML 格式，因此 vLLM 的 `--tool-call-parser qwen3_coder` 与内置的 `nano_v3` 推理解析器可同时兼容处理。

## 基准测试：成绩强劲，但全部来自厂商自报

模型卡中的主打成绩表，基于 mini-swe-agent 评测框架运行（temperature 1.0，top_p 0.95）：

| 基准测试 | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

客观来看：Cascade-3 仅凭 3B 激活参数，就在多数智能体项目上追平或超越了 Qwen4-35B-A3B（Terminal-Bench 2.1 上 85.3 对 85.7 几乎打平，NL2Repo 和 CyberGym 优势明显，DeepSWE 和 HLE 则落败）。BrowseComp 70.5 与 Tau3 72.9 是浏览器智能体开发者最应关注的两行——它们衡量的是通用网页与工具使用能力，而不仅仅是代码能力。

**目前尚无任何独立实测。** 上述所有分数均出自 NVIDIA 自己的评测框架，[Tokenstrom 的分析](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)也证实 Artificial Analysis 尚未收录该模型的评分。技术报告仍在等待发布，因此在有人完成复现之前，请将这些表格视作厂商宣称——这正是我们在信任它担任规划器之前，会在 WebBrain 自有框架中亲自验证的环节。

## 量化情况：97 个仓库，体积适配 32 GB 显卡

上次巡检被淘汰的原因——缺少 GGUF——已经不复存在。[模型文件树](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)显示已有 97 个量化仓库；最常用的两个来自 [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) 和 [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF)。典型体积如下（bartowski，十进制 GB）：

| 量化版本 | 大小 |
| --- | --- |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

请注意体积下限：由于 31.6B 总参数量实打实摆在那里，哪怕是 IQ2_XXS 也高达约 18 GB——这是一款重内存、轻计算的模型。对应到我们的参考硬件上：

- **RTX 5060 Ti / 4060 Ti 16 GB（单卡）：** 没有任何版本能完整装入单卡显存；约 16.7–18.2 GiB 的 Q2_K/Q3_K_S 需要将部分专家张量卸载到 CPU。得益于仅 3B 的激活参数，带卸载的 MoE 推理实际上相当可行——专家权重占大头，而热路径计算量很小。
- **Intel Arc Pro B70 32 GB：** Q4_K_M（约 24.7 GB）可以轻松装入并留出上下文空间。这是它最自然的单卡归宿。
- **2× 16 GB 双卡栈（总计 32 GB）：** Q4_K_M 可干净地拆分部署在两张卡上。

**OpenRouter：** 未上架——已于 2026 年 12 月 23 日核查 [models API](https://openrouter.ai/api/v1/models)；目前没有 Cascade-3 条目，因此只能本地运行或自行托管 vLLM。

使用 llama.cpp 时，你需要支持 `nemotron_h` MoE 的构建版本——各量化仓库基于 2026 年 12 月中旬的构建版进行过测试（例如 Jpluethe 的仓库注明了 llama.cpp `59b7165`；LM Studio 或 Ollama 等应用中打包的旧版可能尚不支持）。vLLM 自 `vllm>=0.25.1` 起提供官方支持，并附带 `nano_v3` 推理解析插件。

## WebBrain 视角

Cascade-3 明确瞄准编程智能体与终端智能体赛道，但 BrowseComp/Tau3 两项成绩也让它成为一个合理的**通用规划器候选**：具备智能体工具使用训练、思考/指令双模式，以及在消费级硬件上保持合理延迟的 3B 激活解码路径。Mamba 混合设计是一步有趣的押注——如果 NVIDIA 宣称的这些层可扩展至 1M 上下文在实践中成立，本地规划器就能承载超长的浏览历史，而不必撞上令 30B 稠密模型停摆的 KV 缓存墙。

顾虑与近期所有 NVIDIA 开放发布一致：OpenMDW-1.1 并非标准的宽松开源协议、所有基准均为厂商自报，且独立验证社区尚未跟上。请继续关注其技术报告与第三方 SWE-bench 复测；如果独立评测框架能在 3B 激活参数下复现接近 SWE-bench Verified 75.7 的成绩，它就将成为默认的本地智能体编程模型。在此之前，它的状态是“厂商数据很猛、终于可以本地跑通”——值得在 32 GB 卡上下载量化版试水，但还不到迁移规划器的时候。

**相关链接：** [模型卡](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA 研究博客](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom 分析](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)