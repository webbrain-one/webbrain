---
title: >
  Loyal 6GB：仅 6.16 GB 的 27B 三值模型，面向本地规划器
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI 于 2026 年 12 月 16 日发布了 Loyal 6GB：一个基于 Qwen3.8-27B 构建的 26.90B 三值模型，可装入单个 6.16 GB 的 GGUF 文件。保留完整的 262K 上下文、思考模式与工具调用，且厂商报告的基准分数超越了 16 位原版和 Ternary Bonsai 2.5。
excerpt: >
  Loyal 6GB 将基于 Qwen3.8 的 27B 模型以三值权重打包进单个 6.16 GB 文件，同时保留完整的 262K 上下文窗口、思考能力与工具调用。厂商报告的分数在指令遵循和工具调用上领先 Ternary Bonsai 2.5。美中不足在于它需要打过补丁的 llama.cpp 构建版，且目前尚无独立基准测试。
titleTag: >
  Loyal 6GB：6.16 GB 的 27B 三值模型 - WebBrain 博客
ogTitle: >
  Loyal 6GB：仅 6.16 GB 的 27B 三值模型，面向本地规划器
ogDescription: >
  Loyal AI 的首个检查点将 Qwen3.8-27B 三值化为 6.16 GB GGUF，完整保留 262K 上下文、思考模式与工具调用。厂商基准领先 Bonsai 2.5；独立验证仍待完成。
twitterTitle: >
  Loyal 6GB：6.16 GB 的 27B 三值模型
twitterDescription: >
  Loyal AI 将 Qwen3.8-27B 三值化为 6.16 GB GGUF——支持 262K 上下文、思考与工具调用。厂商分数领先 Bonsai 2.5；尚无独立基准测试。
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI 于 2026 年 12 月 16 日在 Hugging Face 发布了 [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb)，此后一直在热门榜上攀升——五天内收获了约 265,000 次下载和 650 个赞。简而言之：这是一个基于 Qwen3.8-27B 构建的 26.90B 参数模型，几乎所有权重都存储为 `-1`、`0` 或 `+1`，打包进单个 6.16 GB 的 GGUF 文件——比同款模型的 16 位版本（53.8 GB）小了 8.7 倍。它保留了完整的 262K 上下文窗口，会在作答前进行思考并能调用工具，且厂商报告的基准成绩在指令遵循和工具调用上同时超越了 16 位基座模型与 Prism ML 的 Ternary Bonsai 2.5 27B。对于在 16 GB 显卡上运行本地规划器的用户而言，这是我们一直关注的三值 27B 细分领域中最新的挑战者。

## Loyal 6GB 是什么

Loyal 6GB 是 [Loyal AI](https://loyal.ai/) 推出的首个检查点（模型概览见 loyal.ai/6gb），模型卡也明确指出它仍在持续开发中：“This is the first checkpoint of Loyal 6GB. We are still training it.”（“这是 Loyal 6GB 的首个检查点，我们仍在继续训练。”）。其定位是个人助手型本地 AI——遵循指令、调用正确工具、善始善终地完成任务——并直白地亮明隐私主张：你的提问始终留在你自己的机器上。

对智能体工作至关重要的三项能力都已集成在这个单一检查点中：

- **完整的 262,144 token 上下文**——三值压缩并未缩短上下文窗口。
- **默认开启思考模式**——可通过单次请求参数 `chat_template_kwargs: {"enable_thinking": false}` 关闭推理输出。
- **工具调用**——通过 llama-server 提供兼容 OpenAI 的函数调用，针对工具密集型对话推荐将 presence penalty 设为 1.5。

## 架构：三值化的 Qwen3.8-27B

[模型卡](https://huggingface.co/LoyalAI/loyal-6gb)将其描述为基于 [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)（Apache 2.0）构建的 27B 级稠密（dense）Transformer，采用“混合线性与全注意力”（hybrid linear and full attention）。三值方案将解码器权重约束在 `{-1, 0, +1}`；模型卡中的文件表给出了精确布局：

| 组件 | 格式 | 大小 |
| --- | --- | --- |
| 解码器权重 | ternary (TQ1_0) | 5.13 GB |
| 输出头 | Q3_K | 0.55 GB |
| 词元嵌入 | Q2_K | 0.42 GB |
| **总文件** | `loyal-6gb.gguf` | **6.16 GB**（6,163,839,520 字节） |

整个模型——权重、分词器和聊天模板——全部封装在一个 GGUF 文件中，SHA-256 为 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079`（公布于 `SHA256SUMS`）。由于权重本身仅占 6.16 GB，16 GB 显卡还能留出约 9 GB 空间用于 KV 缓存——无需拆分模型即可运行长上下文。模型卡还指出，配合 `--gpu-layers 0` 也可纯 CPU 运行。

## 运行环境：需要打过补丁的 llama.cpp

这是当前采用的最大前提条件。由于三值权重存储在**旋转基**（rotated basis）中，该文件无法在原版 llama.cpp 上运行。你必须在固定提交 `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` 处构建 llama.cpp，并应用模型仓库中的 `runtime/llama-cpp-explicit-post.patch` 补丁，随后运行服务：

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

这会在 `http://127.0.0.1:8080/v1` 启动一个兼容 OpenAI 的 API。采样配方直接来自模型卡；`presence-penalty` 可防止模型篡改需要原样复述的名称或代码，遇到此类情况时也可将其向 0 下调。

## 基准测试：厂商自报，成绩亮眼

以下所有数据均来自 Loyal AI 自己的模型卡，并与两个参考对象并列对比：全精度 16 位的 Qwen3.8-27B，以及 Prism ML 的 Ternary Bonsai 2.5 27B（另一款基于同一基座的三值 27B 模型）：

| 能力 | 基准测试 | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| 指令遵循 | IFEval | 91.3 | 90.8 | **91.8** |
| 指令遵循（新规则） | IFBench | 71.0 | 71.0 | **75.9** |
| 解决用户问题 | τ²-bench | 80.6 | 82.0 | **82.4** |
| 工具调用 | BFCL v3 | 71.2 | 72.6 | **76.2** |
| 工具与记忆 | BFCL v4 | 70.8 | 67.2 | **75.0** |
| 任务完成 | τ³-bench | 72.8 | 73.9 | **84.2** |

在这组自报数据中，Loyal 6GB 在全部六行均居首位，包括在 τ³-bench 任务完成率上比 Bonsai 2.5 高出 10.3 个百分点。BFCL v4 细分数据为：non-live AST 84.4、live 78.2、无关检测 77.9、记忆 69.3，以及多轮对话（multi-turn）53.0——多轮得分是最薄弱的一环，在将其用于长周期智能体任务前很值得重点测试。

## 独立基准测试：尚无

该模型发布才五天，因此**尚无任何第三方独立基准测试**——上述所有分数均为厂商自报。待打过补丁的运行时完成端到端验证后，我们会将其放入冻结的浏览器规划器评测套件中运行，并用与 Bonsai 2.5 27B（我们已在 16 GB GPU 对比评测中测量过）及我们 LingLoop 构建版同台对比的结果来更新本文。

## OpenRouter：未上架

已于 2026 年 12 月 21 日通过 OpenRouter 模型 API 核查：Loyal 6GB **尚未上架 OpenRouter**。这是一次以本地优先为核心的发布——下载包本身就是产品，这个 6.16 GB 文件生来就是要与你的其他应用一起驻留在本地机器上的。

## WebBrain 视角：三值 27B 赛道迎来第三位选手

我们一直在密切跟踪这一细分领域：Prism ML 的 Ternary Bonsai 2/2.5 27B（约 6 GB，同样基于 Qwen3.8-27B）在我们的 [LFM 2.5 / Gemma 4 / Qwen 3.5 对比](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu)中成为面向 16 GB GPU 的首选规划器推荐，而 [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) 开源了三值化配方。Loyal 6GB 是同一基座模型上出现的第三个实力派选手，对 WebBrain 而言有两点关键差异：

1. **其宣称的工具调用分数优于 Bonsai 2.5**（BFCL v3/v4、τ-bench）——如果独立实测能证实其中哪怕一半的领先幅度，从纸面数据看它就将超越当前的首选规划器候选。
2. **阻力在于运行时。** Bonsai 运行在 Prism ML 的运行时之上；Loyal 则需要特定的 llama.cpp 提交外加补丁。WebBrain 的离线模型市场必须预先打包该定制构建版，才能让它成为开箱即用的候选——在此之前，它仍属于“保持关注并待实测”的模型，而非推荐项。

积极的一面在于：6.16 GB 的权重在 RTX 5060 Ti 16 GB 和 RTX 4060 Ti 16 GB 上都留出了充裕的 KV 缓存余量，思考与工具调用为原生内置而非事后微调拼接，且 Apache 2.0 保持了清晰的许可链条（基座 Qwen3.8-27B 同样采用 Apache 2.0）。

该实验室的节奏并未放缓：采用 Apache 2.0 许可的 Qwen4-35B-A3B 微调模型 [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups) 在 Loyal 6GB 发布仅一天后便接踵而至，且已登上热门榜。同样值得留意——但真正改变 16 GB GPU 规划器格局的，是 Loyal 6GB。

## 注意事项

- **首个检查点，仍在训练中**——模型卡已明确说明；预计后续指标还会变化。
- **仅有厂商基准测试**——目前尚无独立验证；在我们亲自实测之前，请将成绩表视为厂商宣称。
- **必须使用打过补丁的 llama.cpp**——尚不支持原版运行时；这阻碍了它在大多数本地技术栈中的即插即用。
- **多轮工具调用（BFCL v4 为 53.0）**即便是按模型卡自身的数据来看，也是最薄弱的环节。