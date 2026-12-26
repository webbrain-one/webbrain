---
title: >
  我们其实不需要循环运行 Granite 4.0 H-Tiny：以 1B 激活参数在真实浏览器 Agent 任务中超越 Qwen3.5-4B
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  我们测试了 IBM Granite 4.0 H-Tiny（7B-A1B，36 层 Mamba-2 + 4 层 Attention）在长 DOM 浏览器自动化任务中是否需要权重共享的深度循环。结果是不需要：无循环的 LoRA SFT 结合领域校准的 REAP-50 专家剪枝在 969 ms TTFA 下达到了 94.4% Long-DOM（64K 下 83.3%）、72.0% BFCL v4 以及 47.46% 真实 WebBrain 工具准确率。
excerpt: >
  我们原本计划构建 GraniteLoop——IBM Granite 4.0 H-Tiny（总参数 7B，激活参数 1B）的深度递归版本——以突破其 50% 的基础 Long-DOM 定位得分。对照消融实验证明，4 层注意力混合架构根本不是瓶颈：标准的单次前向 LoRA SFT 在 2K–32K DOM 上达到 94.4%，64K 上达到 83.3%，在 177 个真实 WebBrain 回合上达到 47.46%（速度比 Qwen3.5-4B 和 LingLoop-2 快 2×–4×）。我们现已在 HuggingFace 上公开发布 64 专家（4.23 GB）和经领域剪枝的 32 专家 REAP-50（2.39 GB）模型的 BF16、LoRA 和 GGUF 版本。
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50：无需循环 - WebBrain 博客
ogTitle: >
  在真实浏览器 Agent 中，我们无需对 Granite 4.0 H-Tiny 进行循环
ogDescription: >
  无循环 LoRA SFT 与领域校准的 REAP-50 剪枝如何将 1B 激活参数的 Mamba-2 混合 MoE 模型转化为可在 8 GB GPU 内运行的 64K 浏览器 Agent。
twitterTitle: >
  无需循环：WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94.4% Long-DOM、64K 下 83.3%、72.0% BFCL v4，以及 969 ms TTFA 下 47.46% 的真实 WebBrain 工具准确率——直接运行于原版 llama.cpp。BF16、LoRA 与 GGUF 现已发布。
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

我们启动这个项目时，本打算构建 **GraniteLoop**：一个类似 LingLoop 风格的、权重共享的深度递归版 [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny)（7B 总参数、1B 激活参数；36 层 Mamba-2、4 层 Attention、64 个路由 MoE 专家）。在我们的 Phase 0 基线测试中，未经微调的 Granite 在 Query-First Long-DOM 13 位 `ref_id` 定位任务上仅得 **50.0%**（DOM-First 为 **20.8%**），在 64K 下仅为 **22.2%**——这是由于注意力层过少导致递归状态压缩的典型症状。

在承担深度递归约 ~50% 的速度损耗并维护自定义 `llama.cpp` 分支之前，我们做了一组严格的无循环对照实验：**如果我们修正剪枝校准，并为单次前向的 Granite 提供恰当的 WebBrain SFT，会发生什么？** 答案推翻了我们最初的假设。4 层注意力的 Mamba-2 混合架构从来不是瓶颈——缺失的后训练才是。

## 已发布模型（Apache-2.0）

完整的 64 专家模型（**4.23 GB Q4_K_M**）和经过 WebBrain 校准的 32 专家 REAP-50 剪枝模型（**2.39 GB Q4_K_M**，在 32K 上下文下可轻松放入 8 GB GPU）均已作为 **BF16 合并权重**、**LoRA 适配器（`r=32`）** 以及适用于原版 `llama.cpp` 的 **GGUF 量化版本（`Q4_K_M`、`Q5_K_M`、`Q6_K`、`Q8_0`）** 公开发布：

| 变体 | BF16 合并版 | LoRA 适配器 (r=32) | GGUF 量化版 |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## 基准测试结果（零数据泄漏）

所有模型均在相同的 RTX 5090 CUDA 测试环境（`llama.cpp` b13361；LingLoop-2 使用 `llama.cpp-ringloop`）下进行评估，训练集/校准集与 `bfcl_v4_single_400`、`long_dom_eval`（跨 2K–32K 的 72 个用例）、`long_dom_64k_eval`（18 个用例）以及 `sft-test.jsonl`（177 个真实留出 WebBrain 回合）之间零重叠：

| 模型 | Q4_K_M 大小 | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*在完全相同的 172K 字符 64K DOM 提示词下，由于 13 位 `ref_id` 字符串的切分方式不同，Granite 的分词器生成 **63,476 个 token**，而 Qwen3.5-4B 生成 **87,104 个 token（+37.3%）**。在 88K 上下文上限下，Qwen3.5-4B 有 11/18 个提示词能装入（11/11 正确，TTFA 为 6.93 s）；而 Granite 以 **3.86–4.06 s** TTFA 完成了全部 18/18 个用例。

## 真正有效的方法（以及失败的尝试）

### 1. 为什么取消了 GraniteLoop

在我们的受控 `v1` 实验（仅 1,181 条样本，截断至 4K token，在单张 RTX 5090 上训练 15.8 分钟）中，**无循环**的 Granite 在 Query-First Long-DOM 上从 **50.0% → 95.8%**（`8K=100%`、`16K=100%`、`32K=88.9%`），在 DOM-First 上从 **20.8% → 84.7%**——在零幻觉 ID 的前提下同时击败了 Qwen3.5-4B（77.8%）和 LingLoop-2（66.7%）。这直接敲定了 Go/No-Go 决策：深度递归只会让推理速度慢 2×，并且需要维护一套自定义推理引擎。

### 2. 为什么校准数据与显著性公式决定 REAP-50 的成败

AMD 公开的 `granite-4.0-h-tiny-reap-50-llmcompressor` 检查点使用 128 条数学样本将 64 个专家剪枝到 32 个。在浏览器任务上，这导致 BFCL 下降 **-14.25 pp**（`72.75% → 58.50%`），Query-First Long-DOM 下降 **-20.8 pp**（`50.0% → 29.2%`）。

我们在 160 条 WebBrain、不重叠的 Long-DOM 和通用函数调用轨迹（195.8K tokens）上通过单次前向传播重新校准了 REAP-50，并在不进行任何训练前对比了三种显著性公式：

- **`mean`（官方 REAP 平均公式）：** BFCL 60.50%，Long-DOM QF 34.7%。
- **`asst`（助手/工具调用加权）：** BFCL 达到 **69.50%**（比 AMD 高 +11.0 pp），但 32K Long-DOM 崩溃至 5.6%，因为负责长提示词阅读的专家被剪掉了。
- **`sum`（频率加权激活范数）：** BFCL 达到 **66.50%**（比 AMD 高 +8.0 pp）且 **Long-DOM QF 达 50.0%**——在 50% 剪枝率下实现**零定位损失**（`16K=50.0%`、`32K=44.4%`）。其与 AMD 掩码的逐层平均 Jaccard 重叠度仅为 **0.472**（每层约有 ~11.5 个不同的专家）。

更棒的是，我们确认 Q4_K/Q6_K GGUF 块从不跨越专家边界，因此将任意 64 专家 Granite GGUF 切片为精确的 2.39 GB 32 专家模型在 CPU 上仅需 **~20 秒**。

### 3. 修复两个隐蔽的训练 Bug（`v1 → v2 → v3 → v4`）

- **`v1` 中的 BFCL 下降（-6.25 pp）：** 逐行审计显示，80% 的净回退来自缺失 **0-call 无关拒答**和 **2–4 个并行工具调用**样本。补充均衡的非 BFCL 单调用、并行调用和拒答样本后，BFCL 立即恢复（`v2: 71.75%`、`v3: 75.00%`）。
- **`v1–v3` 中的真实 WebBrain `ref_id` 截断：** 在 177 个留出真实回合上，`v3` 在工具准确率上击败了 Qwen3.5-4B（`41.24%` vs `39.55%`），但在精确 `ref_id` 定位上落后（`11.8%`）。审计发现了两个原因：我们早期的上下文裁剪器有时会丢弃包含标准答案 `ref_id` 的 `<tool_response>` 轮次，且 6 工具精简菜单与生产环境的 46–50 工具菜单存在分布偏移。在 `v4`（`2,834` 条样本，`max_seq=10,240`）中，我们严格保证每个提示词都保留标准答案 `ref_id` 的观察结果，并在 35% 的真实回合中暴露完整的 46–50 工具菜单——从而将 **64e `v4` 推升至 47.46% 工具准确率（比基座高 +16.4 pp）、20.6% ref 精确匹配率，以及 64K 下 83.3%**。

## 使用 Triton 实现 393× 更快的 Mamba-2 训练

在默认情况下，HuggingFace `transformers 4.57` 中朴素的 `GraniteMoeHybridMambaLayer.torch_forward` 会具象化一个 6D fp32 张量，在 RTX 5090 上仅单次 1,024-token 前向传播就需要 **67.5 秒和 28.4 GB 显存**。由于无初始状态的 Mamba-2 SSD 在数学上等价于标量门控线性注意力（`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`），用 `fla-core` 中的融合 Triton 内核修补 `torch_forward` 后，将 `L=1024` 前向时间缩短至 **172 ms**（与朴素实现的前向和反向梯度在 bf16 下的相对 L2 误差仅 0.4–0.7%）。将其与用于 MoE 专家的 `torch._grouped_mm` 以及通过 `logits_to_keep` 实现的仅限助手端 `lm_head` 投影相结合，使完整的 `max_seq=10,240` LoRA 训练稳稳控制在 **18 GB 显存**以下。

## 在老旧 8 GB GPU 上运行（Polaris Vulkan 说明）

在一块 2016 年的 **AMD Radeon Pro WX 5100（8 GB，Windows Vulkan）** 上测试 34K 上下文：

- **Qwen3.5-4B（2.62 GB）** 和 **LingLoop-v1（5.13 GB）** 在 16K 预填充时均发生超时（`>600 s`）。
- **Granite REAP-50（2.39 GB）** 100% 运行在 GPU 上，显存占用仅 **5.35 GB**，在整个 **32K** 上下文范围内持续保持 **146.7–175.3 tok/s 预填充**和 **10.0–10.3 tok/s 解码**速度。

一个真实的硬件注意事项：在老旧的 **AMD Polaris（GCN 4.0）** 上，Vulkan 的 `ssm_scan` 着色器存在竞态条件，会在 Granite 混合模型上偶发触发 `'GGGG...'` 重复输出（在未微调的 IBM 基础检查点上也能复现）。仅将 `<2 MB` 的 SSM 标量/卷积张量卸载到 CPU 即可 100% 消除该问题（4/4 精确匹配，0 损坏），同时仍保持 **90–100 tok/s 预填充**：

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

在 NVIDIA CUDA、Apple Metal 以及更新的 AMD RDNA Vulkan 驱动上，可直接启用完整 GPU 卸载而无需任何 `-ot` 参数：

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## 尚存差距与下一步计划

在包含 49 个工具的真实多轮 JSON 转义 `pageContent` 回合中，Qwen3.5-4B 在精确复制 `ref_id` 上仍然领先（`44.1%` vs `20.6%`），这主要是因为当单份 `sft-train.jsonl` 回合数据在 10K token 以内仅包含 ~434 条可验证的 `ref_id` 行时，稠密注意力更擅长跨越嘈杂的 JSON 转义字符精确复制原始数字。扩展经过验证的多轮 `ref_id` 轨迹（并结合来自 `dpo-train.jsonl` 的 DPO 偏好对齐）是下一步最明确的提升方向——而且依然完全无需循环。
