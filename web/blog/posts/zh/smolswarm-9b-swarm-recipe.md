---
title: >
  SmolSwarm-9B：Hugging Face 开源配方，教你训练充当蜂群队友的模型
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face 于 2026 年 12 月 15 日发布了 SmolSwarm-9B：一个基于 Qwen3.5 的 9B 微调模型，使用自身成功的多智能体协作轨迹训练而成，提供完全开源的配方、Apache 2.0 权重以及 5.68 GB 起的 GGUF 量化版。相同数学预算下，四个智能体以少 4.7 倍的 token 击败了十六个基座智能体。
excerpt: >
  SmolSwarm-9B 不是更大的规划器——它是一个在 4,119 条自身协作记录上微调而成的 9B 队友模型。在 AoPS-400 上，四个该模型达到了 76.0%，而四个基座智能体仅为 67.7%，且这一优势在 8 个和 16 个智能体的团队中依然成立。Apache 2.0 协议、开源数据集、开源训练代码以及仅 5.68 GB 的 Q4_K_M GGUF，使它成为低成本测试并行验证单元的理想选择。
titleTag: >
  SmolSwarm-9B 架构解析 - WebBrain 博客
ogTitle: >
  SmolSwarm-9B：蜂群队友模型的开源训练配方
ogDescription: >
  深入解析 Hugging Face 9B 多智能体队友模型的架构、自蒸馏配方、协作基准以及 GGUF 量化体积。
twitterTitle: >
  SmolSwarm-9B：9B 队友模型，GGUF 仅 5.68 GB
twitterDescription: >
  基于自身蜂群记录微调的 Qwen3.5-9B。无编排器、共享留言板、AoPS-400 上 Team@4 达 76.0%。Apache 2.0 许可。
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face 于 2026 年 12 月中旬发布了 [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B)，这是近期少有的并非靠堆砌规模、而是凭借结构思路脱颖而出的开放权重发布。它不是一个更大的规划器，而是一个专门为做好一件事而微调的 9B 模型：在由自身副本组成的蜂群（swarm）中担任队友。其权重采用 Apache 2.0 协议，训练数据与配方完全开源，官方 [GGUF 仓库](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF)体积低至 5.68 GB——小到在一张 16 GB 显卡上就能同时运行四个智能体。

## SmolSwarm-9B 究竟是什么

来自[模型卡](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B)的简要概括：多个智能体接收同一道题目，并在一个共享留言板上并行开展工作。它们发布计划与阶段性结果，用代码互相验算对方的工作，并且除非有人指出具体错误，否则坚持自己的答案。整个过程没有中心编排器——智能体在配有 shell 和 Python 解释器的沙盒中，通过三个工具（`message_board.post`、`message_board.read`、`message_board.wait`）在留言板上自行组织协作。

真正精彩的部分在于训练方式。这是**没有更强教师模型的自蒸馏（self-distillation）**：

- 让基座模型 Qwen3.5-9B 以四人小队的形式运行在 4,703 道竞赛数学题上。
- 团队仅筛选保留小队得出正确答案**且**智能体确实展开了协作（发布计划、交叉检查、阅读留言板后修正答案）的交互记录。
- 由此产出了 [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math) 数据集：覆盖 1,953 道题目的 4,119 条精选记录，共 1.024 亿 token，其中 5,260 万为助手损失 token。
- 在 Qwen3.5-9B 上进行 3 个 epoch 的全参数 SFT（387 步，峰值学习率 1e-5），仅对智能体自身的发言轮次计算损失，从而确保模型绝不会在队友的帖子上训练。训练配置已在 [smol-swarm 仓库](https://github.com/huggingface/smol-swarm)公开。

没有人类示范，没有更大的教师模型，没有强化学习。只是过滤自身成功的团队运行记录，然后在其上进行微调。

## 架构

SmolSwarm-9B 完整保留了 [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) 的架构，未做改动：

| 属性 | 数值 |
| --- | --- |
| 参数量 | 约 9B（稠密） |
| 基座 | Qwen/Qwen3.5-9B |
| 注意力 | 混合式：Gated DeltaNet 线性注意力与门控全注意力按 3:1 比例交错 |
| 视觉 | 保留原版 Qwen3.5 视觉编码器 |
| 上下文 | 支持 262,144 token；训练样本最长 131,072 |
| 思考模式 | 训练和评测均在 `enable_thinking=False` 下进行 |
| 默认采样参数 | temperature 1.0, top-p 1.0, top-k 40（源自 `generation_config.json`） |
| 许可协议 | Apache 2.0 |

有两个部署细节值得留意。第一，该检查点自带**前缀保留聊天模板**（prefix-preserving chat template）：早先的轮次会按完全一致的方式渲染，因此长程多轮智能体轨迹可以逐轮复用 KV 缓存——这与每轮留言板都会不断增长的蜂群循环直接相关。第二，模型通过 Qwen3 框架训练工具调用，Hugging Face 在 vLLM 上使用 `--tool-call-parser qwen3_coder` 与 `--max-model-len 262144` 来提供服务。

## 协作表现数据

来自模型卡的评测结果（全部为框架内部评测，基座与微调版采用完全相同的协议）：

| 配置 | AoPS-400 Team@4 | 备注 |
| --- | --- | --- |
| 4 个基座 Qwen3.5-9B 智能体 | 67.7% | 参考团队 |
| 4 个 SmolSwarm-9B 智能体 | **76.0%** | 训练设定 |
| 1 个智能体，相同总 token 预算 | 65.0% | 串行基线 |
| 4 个 SmolSwarm 智能体 vs 16 个基座智能体 | 持平 | **输出 token 减少 4.7 倍** |

其泛化能力宣称尤为值得关注：训练仅使用四人团队，但在 AoPS 上 8 人与 16 人团队的提升依然保持，并且迁移到了从未训练过的 SmallMath-600 基准上（85.2% 对比基座团队的 80.5%）。关键路径延迟比单智能体串行预算快约 2.5 倍。

模型卡对自身局限也罕见地坦诚：

- **仅限数学。** 所有训练数据均为竞赛数学。该配方在设计上可迁移至软件工程，但尚未在该领域训练或评测。
- **单兵推理并未变强。** 在同等团队级预算下，单个 SmolSwarm 智能体并不比单个基座智能体更强（AoPS-400 上为 65.0% 对比 65.5%）。收益来自协作本身，而非模型本体变强。
- **绑定特定框架。** 它学会的是在特定设置（共享留言板、沙盒、`team.md` 指令、唤醒检查清单）内协作。换用其他提示词或工具格式可能会表现不同。
- **协作并不完美。** 智能体很少指名道姓地与特定队友对话，作者也未测量它们不经核查就盲目附和的频率。

**目前尚无独立的第三方基准测试**——以上所有数字均来自 Hugging Face 自己的评测框架与模型卡。[HF 博客文章](https://huggingface.co/blog/smolswarm)和 [smol-swarm 仓库](https://github.com/huggingface/smol-swarm)刊载的也是同一组数据。

## 量化版本与本地硬件适配

官方 GGUF 仓库列出了每个量化版本的磁盘占用大小：

| 文件 | 大小 |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16（视觉） | 0.92 GB |

模型卡自带的 llama.cpp 启动命令使用 `Q8_0`，配合 `-ngl 999 -fa on`、量化 KV 缓存（`-ctk q8_0 -ctv q8_0`）、`-c 262144` 以及 `-np 4`——即四个并行槽位对应四名蜂群智能体。在 16 GB 显卡上，Q4_K_M 或 Q5_K_M 能为四个上下文留出空间；Q8_0 则可容纳一到两个。这是一款能让蜂群模式在本地负担得起的模型：它的核心意义就是同时运行多个智能体，而单智能体 5.68 GB 的体积让这件事在一张 GPU 上就能完成。

该模型**未上架 OpenRouter**（已于 2026 年 12 月 22 日通过 OpenRouter 模型 API 核实），因此本地运行或自行托管 vLLM 是仅有的部署途径。

## 对 WebBrain 的意义

WebBrain 的规划器研究主要围绕如何让一个强模型做出一个准确的下一步动作。SmolSwarm 则指向了另一条轴线：**低成本并行验证**。四个 9B 智能体在共享留言板上交叉核验一份计划，其失效模式与单个 35B 规划器截然不同——计算冗余度更高、推理单点故障更少，且当团队达成一致时 token 账单反而下降（即 4.7 倍那个数字）。

三条具体启发：

1. **配方比权重更具迁移价值。** 纯数学的 9B 队友并非 WebBrain 规划器候选，但“筛选自身成功的多智能体记录并做 SFT”是一套我们完全可以在自家智能体轨迹上跑起来的训练闭环——数据集结构、过滤规则和训练配置都已公开。
2. **前缀保留模板是被低估的基础设施。** 如果 WebBrain 未来要运行留言板式的多轮蜂群，跨轮次复用 KV 缓存将直接决定其成本是否可行。
3. **坦诚章节树立了标杆。** “单兵推理并未变强”、“绑定特定框架”、“请独立验证重要结果”——这张模型卡把数字背后的真实含义交代得清清楚楚，比绝大多数同类发布都要诚实得多。

当前状态：值得保持关注，暂不值得立即采用。如果 Hugging Face 或其他团队将该配方拓展到数学之外——仓库说明软件工程是计划中的下一个领域——一个价格如此低廉的 9B 队友模型将成为并行智能体系统的重磅积木。在此之前，它是一份值得研读的配方，也是一个可以暂存货架的模型。

## 参考来源

- 模型卡：https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF 仓库：https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- 训练数据：https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- 代码与配方：https://github.com/huggingface/smol-swarm
- HF 博客文章：https://huggingface.co/blog/smolswarm
- 蜂群框架：https://github.com/huggingface/legion