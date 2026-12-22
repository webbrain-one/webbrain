---
title: >
  LingLoop：受 Inkling 启发的 8B MoE，在工具调用上击败 27B 三值模型
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  我们像 Thinking Machines 对 Inkling 2 Mini 那样对 Ling-3.0-tiny 的核心层做循环，在底座冻结的情况下训练了一个 12.63M 参数的适配器，得到 WebBrain-LingLoop-8B-A1.3B。在我们匹配的量化运行中，5.62 GB 的 Q4_K_M 构建在我们采样的 BFCL 平均分上拿到 59.38%，而 5.99 GB 的三值 Bonsai 2.5 27B 为 57.50%。
excerpt: >
  LingLoop 取一个冻结的 8B 混合 MoE 底座，通过一个小型训练过的跨遍适配器把它的 16 个核心层跑两遍。结果在我们采样的 BFCL 工具调用平均分上得到 61.25%——比底座高 10.63 分——并且在一次匹配的量化运行中，其 5.62 GB 的 Q4_K_M 构建击败了 5.99 GB 的三值 Bonsai 2.5 27B（59.38% vs 57.50%）。
titleTag: >
  LingLoop：受 Inkling 启发的 8B MoE，在工具调用上击败 27B 三值模型 - WebBrain 博客
ogTitle: >
  面向 8 GB GPU 的 LingLoop：受 Inkling 启发的 8B MoE
ogDescription: >
  在冻结的 8B MoE 底座上实现循环深度：采样 BFCL 上比底座高 +10.63 分，并在一次匹配的 Q4_K_M 运行中击败 5.99 GB 的三值 Bonsai 2.5 27B。
twitterTitle: >
  LingLoop：8B 循环 MoE，1.3B 激活，装进 8 GB
twitterDescription: >
  冻结底座 + 12.63M 参数循环适配器。采样 BFCL 61.25%；在匹配的 Q4_K_M 运行中击败三值 Bonsai 2.5 27B。
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  我们取 [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny)，让它的 16 个核心层跑两遍，就像 [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) 循环其中间层那样，并在底座权重冻结的情况下训练了一个 **12.63M 参数的适配器**。成果是 [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)：总计约 8B 参数，每 token 激活 1.3B，量化后约 5.3 GB，并且**在一次匹配的量化运行中，在我们采样的 BFCL 工具调用平均分上拿到 59.38%**——领先于拿到 57.50% 的 5.99 GB 三值 Bonsai 2.5 27B。我们把全部细节发布到了 [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/)。
---

## LingLoop 是什么

LingLoop 是我们的第一个循环深度模型。这个想法来自 Thinking Machines 的 Inkling 2 Mini——一个循环 transformer，它的 12 个中间层每次前向传播运行三遍——我们此前已在自己的 OpenRouter 规划器测试台上对它做过基准测试。Inkling 2 Mini 很大——总计 26.4B，激活 5.4B，混合精度下约 20 GB——因此装不进 WebBrain 瞄准的 8 GB GPU 级别。

LingLoop 把同样的结构性想法应用到一个小的、已经开放的底座上：Ling-3.0-tiny，一个 24 层的混合专家模型，含 128 个专家（每 token 激活 8 个）。底座权重保持冻结；我们只训练一个小型跨遍适配器，让循环层的第二遍能读取第一遍的状态。大约 12.63M 个可训练参数就完成了这件事。

这个设计选择正是全部要点所在。循环深度通常被当作一次架构改动来呈现——你要重新训练或重新实现模型。而在这里它是一个附加件：底座 checkpoint 未改动，适配器很小，第二遍通过隔离的虚拟层而不是物理层运行，因此第一遍与原始模型的第一遍逐位相同。

## 循环如何工作

Ling-3.0-tiny 的 24 层组织成六个 `[3 KDA + 1 MLA]` 块——每块三个 KDA 注意力层加一个 MLA 层。LingLoop 的布局是：

- **Prelude，层 0..3：** 运行一遍
- **Core，层 4..19：** 运行两遍
- **Coda，层 20..23：** 运行一遍

Pass 0 使用物理槽位 `4..19`。Pass 1 再次运行同样的 16 个逻辑层，但通过**隔离的虚拟槽位 `24..39`**——为递归状态提供独立的权重集，因此第二遍无法覆盖第一遍。

两遍之间，状态通过训练好的适配器交换：

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

新增的 12.63M 参数就是这次交换中的深度注意力读取器和 rank-64 零初始化门控。零初始化意味着训练开始时适配器接近一次恒等传递，这让冻结底座的行为保持完好，同时循环学会在第二次遍历中做有用的事。

模型仍然是一台 8B 参数的机器，每 token 激活约 1.3B。对核心层做 2x 遍消耗的是算力而不是容量——这正是一个 5.3 GB 量化构建在 8 GB GPU 上负担得起的取舍。

我们先在更大的底座上验证了这个想法：[WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) 以 10.5M 新增参数循环 Ring-mini-2.0 的层 5..14。LingLoop 是更小的兄弟，应用在混合 KDA/MLA 底座上：

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| 底座 | Ring-mini-2.0 | Ling-3.0-tiny |
| 总计 / 激活 | 16.4B / 1.4B | ~8B / 1.3B |
| 物理层数 | 20 | 24 |
| 循环层 | `5..14` | `4..19` |
| 遍数 | 2 | 2 |
| 虚拟槽位 | `20..29` | `24..39` |
| 新增参数 | 10.5M | 12.63M |
| GGUF 架构 | `bailingmoe2_loop` | `bailingmoe3_loop` |

## 工具调用：比底座高 +10.63 分

基准测试是我们采样的 BFCL 工具调用评测：80 个单轮 Python AST 用例和 20 个多轮模拟器用例。下面六个模型都跑了相同的用例。我们从 safetensors checkpoint 评测 LingLoop，Inkling-2-Mini 用 IQ4_NL GGUF，其余基线用 Q4_K_M GGUF；平均值对两套题等权。

| 模型 | BFCL 两套平均分 |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

这个循环模型大幅击败了 35B 激活的 Qwen3.6 MoE 和 Inkling 2 Mini，并且在每 token 激活参数只有约三分之一的情况下，与 27B 稠密的 Qwen3.8 相差不到 6.25 分。

有意思的地方在分项上。对比 Ling-3.0-tiny 底座：

- 单轮：**73/80 → 74/80** —— 底座在一次性工具调用上已接近上限，所以循环几乎没有带来提升。
- 多轮：**2/20 → 6/20** —— 循环把多轮完成度增至三倍。

这个模式就是在 agent 场景中使用循环深度的论据：一次性工具调用对小 MoE 模型已是解决过的问题，而多轮工具使用才是 8B 级模型崩溃的地方，对核心层再走一遍是给模型第二次机会、让它维持多步工具对话主线的廉价方式。

## 匹配的 8 GB 运行：LingLoop Q4_K_M vs Bonsai 2.5 27B

在这个权重规模上做工具调用时，我们把 LingLoop 与当前最好的三值量化选项做了匹配：[Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF)，它在开源时我们报道过。两个 GGUF 构建以匹配过的提示词、token 上限和评分方式跑相同的用例。文件大小以十进制 GB 计。

| 匹配基准 | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL 单轮 | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL 多轮 | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop 拿下单轮和 IFEval 的优势，多轮打平。在我们的采样平均分上：**59.38% vs 57.50%**——一个 1.3B 激活参数的 8B 模型，在浏览器 agent 赖以生存的工具调用负载上，得分超过一个大 0.37 GB 的 27B 三值模型。

两点诚实的保留意见。多轮在两个模型上都仍是 25%，绝对值偏低；循环相对底座把 LingLoop 的多轮翻倍了，但整个模型类别还不擅长持续的工具对话。而且两个数字都来自我们的采样子集，不是完整的 BFCL 套件。

## LingLoop 不是什么

几条值得提前说明的边界，因为我们在模型卡里也写明了：

- **仅文本。** LingLoop 是一个文本模型。如果你想要一个也能看页面的本地模型，那是另一篇帖子的事。
- **需要特定的 llama.cpp 构建。** GGUF 架构是 `bailingmoe3_loop`，尚未进入 stock llama.cpp。请使用支持 `bailingmoe_loop` 系列的构建——我们的验证在 `bailingmoe2_loop`、`bailingmoe3_loop` 和 `inkling2_loop` 上让 `test-llama-archs -a loop` 全部通过。
- **量化构建是实验性的。** BF16 与量化 checkpoint 都紧密复现了单遍模型——在一条 58 token 的 parity 提示词上 PPL 为 4.326（Python）、4.424（GGUF BF16）、4.300（Q6_K）、4.290（Q4_K_M）——但在其上构建生产路径之前建议做独立评测。

不过 8 GB 能装下才是标题重点：Q4_K_M 构建在单张 8 GB GPU 上以完全卸载运行。

## 快速上手

下载（大小以十进制 GB 计，来自[模型页面](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)）：

| 文件 | 类型 | 大小 |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

使用支持 `bailingmoe3_loop` 的 llama.cpp 构建快速上手：

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

正是这条补全路径产出了我们的验证答案（17 × 23 得 `391`）。要用 `--single-turn` 替代 `--no-conversation` 以套用 Ling 底座的聊天模板；在聊天路径上模型可能在最终答案前输出一小段思维链。

## 社区讨论，以及我们在关注什么

[r/LocalLLaMA 帖子](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) 是细节和问题所在的地方。我们最密切关注的两件事：

1. **把循环架构上游化。** `bailingmoe3_loop` 在我们的 llama.cpp 构建里可用，但在循环 MoE 架构进入 stock 或广泛使用的构建之前，这个模型并不容易运行。每多一个支持它的生态构建，这次发布就对更多人成为现实。
2. **多轮才是真正的边界。** 匹配的 8 GB 运行上 25% 的多轮是我们在这个规模上最好的数字，但绝对值仍然很差。循环相对底座把它增至三倍，说明方向是对的；剩余差距的大小说明小模型 agent 训练还有很多工作要做。

而如果 8 GB 这条路线站得住，显而易见的后续就是面向 12–16 GB 级别的 16B RingLoop——同样的循环，更大的底座，已经在 Hugging Face 上。

## 结论

LingLoop 是对一个大想法的一次小注：循环深度是对小型开放 MoE 底座的一种廉价、可叠加的升级，而不是一次彻底的架构重写。一个冻结的 8B 模型加上 12.63M 可训练参数，在采样 BFCL 上比底座多得 10.63 分，在匹配的量化运行中击败了一个 35B 激活的 MoE 和一个 27B 三值模型，并且装得进单张 8 GB GPU。

它是纯文本的，需要特定的 llama.cpp 构建，多轮得分在绝对值上也偏低。但在 5.3 GB 的规模上，它是我们目前能让小 GPU 的 WebBrain 安装指向的最强工具调用模型——而且它是我们的，所以我们可以持续改进它。
