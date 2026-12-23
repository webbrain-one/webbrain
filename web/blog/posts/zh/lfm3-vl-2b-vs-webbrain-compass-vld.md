---
title: >
  Liquid LFM3-VL-2B 对比 WebBrain Compass VLD：发布日基准测试
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  在 LFM3 发布当晚，我们让 Liquid 全新的 LFM3-VL-2B 对阵 WebBrain Compass VLD Tiny v5——也就是我们基于 MiniCPM-V-4.7-1B 的微调模型——每个模型各跑 4,857 个 BenchKit 任务。LFM3 在九个测试套件中赢下六个。
excerpt: >
  LFM3-VL-2B 在九个通用视觉与文本测试套件中击败 Compass VLD Tiny v5 六次，战平三次，一场未输。Compass 仍是两者中唯一同时也是决策模型的。下一步：一个基于 LFM3 的 VLD。
titleTag: >
  LFM3-VL-2B 对比 WebBrain Compass VLD Tiny v5 - WebBrain 博客
ogTitle: >
  Liquid LFM3-VL-2B 对比 WebBrain Compass VLD：发布日基准测试
ogDescription: >
  同样的任务，同样的 llama.cpp 构建，同样的租用 GPU。LFM3-VL-2B 在九个 BenchKit 测试套件中对阵我们基于 MiniCPM-V 的 Compass 赢下六个。Compass 保留一项优势：它同时也是决策模型。
twitterTitle: >
  LFM3-VL-2B 对比 WebBrain Compass VLD Tiny v5
twitterDescription: >
  发布日每个模型各 4,857 个 BenchKit 任务。LFM3 在视觉与文本上取胜；Compass 仍把决策整合进同一个模型。我们下一步将构建一个基于 LFM3 的 VLD。
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid 于 10 月 27 日发布 LFM3，当晚我们就让 LFM3-VL-2B 对阵 WebBrain Compass VLD Tiny v5——也就是 WebBrain 内部那个小型端侧模型。** 同样的任务，同样的引擎，同样的 GPU：在租用的 RTX A4000 上每个模型各 4,857 个 BenchKit 任务。坦白说，Compass 输了：LFM3-VL-2B 在九个测试套件中赢下六个，Compass 一场未赢。Compass 仍是两者中唯一同时也是决策模型的，这一点决定了我们下一步要构建什么。
---

## Compass 究竟是什么

WebBrain Compass VLD Tiny v5 并不是我们从零训练的模型。它是我们对 [OpenBMB 的 MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) 的微调，在一块 RTX 5090 上分两轮训练，总计约 20 小时：

- **第一轮：** 对 344,139 个样本跑一遍：WebBrain 自己的截图数据、MolmoPoint GUI 定位、WebChain 轨迹以及 Compass 文本发布版。在语言模型的每一个线性层上使用 LoRA（rank 64），视觉到语言的融合层做全量训练，视觉塔保持冻结。
- **第二轮：** 再增加 51,811 个样本，加入 d1 页面状态决策数据、更大比例的文本，以及视觉数据的回放。

结果是一个检查点承担三项工作：视觉语言（读取截图、指向元素）、文本与工具调用，以及决策（任务是否完成、哪个选项符合当前页面）。这正是名字里 VLD 的含义。完整的配方见 [model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5)。

## 先看规模

两个模型的规模并不相同，参数的分配方式也各不相同。以下计数直接来自每个检查点的权重：

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| 总参数量 | 1.55B | 1.92B |
| 语言模型，层 | 498M | 1,467M |
| 语言模型，嵌入与输出头 | 508M | 262M |
| 视觉编码器 | 522M | 164M |
| 视觉到语言投影层 | 26M | 25M |
| 语言模型设计 | Qwen3.5-0.8B 风格：18 个 Gated DeltaNet + 6 个注意力层 | LFM3：13 个门控短卷积、5 个滑窗注意力层与 6 个全局注意力层 |

整体而言 LFM3-VL-2B 大约大四分之一。它把将近三倍的参数放进语言模型的层里，而 MiniCPM 则把大约三倍的参数放进视觉编码器里。下文请牢记这一点：偏重文本的测试套件更青睐更大的语言模型，而更小的那个解码更快。

## 我们如何运行

- **评测框架：** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1，无头模式，温度 0，每个任务 300 秒。九个测试套件：四个视觉（MMVP、V* Bench、OCRBench、ChartQA）和五个文本（BenchKit 的 sanity 集、IFEval、GSM8K、MMLU-Pro、BANKING77）。ChartQA、GSM8K、MMLU-Pro 和 BANKING77 在固定切片上运行，而 BenchKit 会把视觉切片按类别铺开。
- **引擎：** 发布当天，没有任何 vLLM 或 SGLang 发行版能够服务 LFM3-VL，而 llama.cpp 的支持还是一个未合并的 pull request，即 [#31252](https://github.com/ggml-org/llama.cpp/pull/31252)。我们在 pod 上构建了那个分支；它当天晚些时候被合并进 llama.cpp。两个模型都跑在这同一个构建上，BF16 权重配合 F16 视觉编码器，16 个并发请求。我们用 llama.cpp 自带的转换器把 Compass 从其合并后的权重转成了 GGUF。
- **设置：** 两者都关闭思考模式。Compass 没有思考模式，而 LFM3 默认开启，所以我们把它关掉以便公平对比。LFM3 保留了 Liquid 推荐的 1.1 重复惩罚；Compass 不使用任何重复惩罚。
- **硬件：** RunPod 社区云上的一块 RTX A4000 16 GB。整个会话耗时 121 分钟，包括两次 llama.cpp 构建、转换、下文的 d1-2B 运行以及末尾的一些空闲时间。
- **对移植的一次校验：** LFM3 关闭思考的得分与 Liquid 自家 model card 相差约一分之内：V* 79.6 对 80.6，OCRBench 81.5 对 82.2，ChartQA 82.0 对 81.4。预发布版的 llama.cpp 支持表现正常。

两个模型回答的是完全相同的任务，因此我们逐任务对比。下表给出配对差值及其 95% 区间，只有当该区间始终位于零的一侧时，一个测试套件才算作取胜。

## 结果

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>测试套件</th><th class="num">任务数</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>差值（95% 区间）</th><th>判定</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 到 +7.2)</td><td><span class="pill tie">差距过小</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 到 +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 到 +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 到 +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 到 +40.5)</td><td><span class="pill tie">差距过小</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 到 +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 到 +2.6)</td><td><span class="pill tie">差距过小</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 到 +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 到 +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B 在九个测试套件中赢下六个，三个因差距过小无法判定，Compass 一场未赢。** [附录](#appendix-charts)把这些数字做成了图表。

**视觉差距是真实存在的。** LFM3 在 V* Bench 上领先 14 分，该套件考察高分辨率图像中的细微细节；在 ChartQA 上领先 16 分；在 OCRBench 上领先 9 分。MMVP——只在某一细节上不同的图像对——战平。在 OCRBench 内部，Compass 落后最多的是文档问题（65.5 对 80.0）、关键信息抽取（64.5 对 79.0）和手写数学（46.0 对 70.0）。它在艺术字上领先（92.0 对 84.0）。在 ChartQA 上，差距在机器生成问题上最大（74.4 对 94.2），在人工撰写问题上仍有 13 分（56.8 对 69.8）。

**文本差距与语言模型的规模相吻合。** LFM3 在 IFEval 上领先 14.6 分，在 MMLU-Pro 上领先 23.7 分，在 BANKING77 上领先 6.4 分。GSM8K 是例外：统计上战平，Compass 以 70.6 对 68.2 略微领先。

**两种评测框架效应各有利弊。** BenchKit 把两者都计为错误答案。即使关闭思考，LFM3 仍会写出冗长的解释，每个 MMLU-Pro 问题约 1,080 个 token，其 300 个回答中有 52 个超过了 300 秒的限制。Compass 没有重复惩罚，陷入了被 BenchKit 中止的重复循环：IFEval 上 60 次，GSM8K 上 24 次。Compass 的回答也极为简短，每个 MMLU-Pro 问题平均 63 个 token，这既是它在该项得分偏低的部分原因，也是它速度快的部分原因。

**按 token 计，Compass 是更快的模型。** 在 A4000 上，一次一个请求时，它的解码速度为每秒 157 个 token，而 LFM3 为 91。这源于更小的语言模型，而在用户机器上这很关键：Compass 在 RTX 5090 上的浏览器中，约 0.94 秒就能回答一次页面状态决策请求。

我们让 LFM3 的思考模式保持关闭。Liquid 报告开启后得分更高（ChartQA 92.7，V* 86.4），代价是生成的 token 多得多。

## 这些是通用基准，而非 WebBrain 的任务

BenchKit 的测试套件考察的是通用的视觉与文本能力。WebBrain 自身的任务更窄：判断某个页面是否显示任务已完成、指向正确的元素、选择正确的浏览器工具。Compass 正是为这些而调优的，在我们自己的评测中，它在 d1 页面状态测试上取得 126 中的 120 分，零次误判完成，并在我们的视觉定位集上把 65.5% 的点落在距目标 0.05 之内。我们还没有让 LFM3-VL-2B 跑过这些测试，因此本文并不能判定哪个模型在 WebBrain 内部更好。

## Compass 同时也是决策模型

更大的差异在于每个检查点所做的事。Compass 是一个 VLD：读取截图、调用工具的同一个模型，也回答 WebBrain 的决策问题。它通过一次是/否验证加上其上的一个小探针为每个选项打分，全部在浏览器内完成。

Liquid 把这些工作拆分开来。LFM3-VL-2B 是视觉语言对话模型，而决策来自另一个独立的检查点 [d1-2B](https://huggingface.co/LiquidAI/d1-2B)，它构建在同一个 LFM3-VL-2B 主干之上。它在一趟前向中为每个选项返回经过校准的概率，不生成文本。如今没有任何单个 Liquid 模型能同时做这两件事。

我们也运行了 d1-2B，通过 llama.cpp 的决策端点（`/v1/systemone`，支持仍在 pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275) 中），在 BenchKit 能以决策模式打分的四个测试套件上。任务与上文相同：

<div class="table-wrap bench">
<table>
<thead><tr>
<th>测试套件</th><th class="num">d1-2B（决策）</th><th class="num">LFM3-VL-2B（对话）</th><th class="num">Compass v5（对话）</th><th class="num">校准误差</th><th class="num">中位延迟</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

每行中得分最高者被高亮。在 V* Bench 上，d1-2B 与 LFM3-VL-2B 落在彼此的 95% 区间之内，因此两者都被标记。

在列出的选项中挑选正是 d1 被构建来做的事，效果也显而易见。在 BANKING77 上，对话模型必须准确写出 77 个意图名之一，而 d1 只需挑一个。它的概率校准良好，一次决策在 A4000 上耗时 120 到 190 毫秒，在 V* 的大图像上约 1.9 秒。它在 MMLU-Pro 上输给了对话版 LFM3，因为在那里把推理写出来会有帮助。

BenchKit 无法让 Compass 进入决策模式，因为 llama.cpp 只通过该端点服务原生的决策架构。Compass 的决策数字来自上文我们自己的 d1 测试。

## 我们的收获

在通用视觉与文本上，LFM3-VL-2B 是明显强于 MiniCPM-V-4.7-1B 的基座，代价是多出约四分之一的参数，以及大约 60% 的解码速度。Compass 的优势在于它已经把决策整合进同一个模型，而 Liquid 的产品线没有做到这一点。

所以下一步是把这两个想法融合起来：**一个基于 LFM3 的 VLD**，即用 Compass 的配方（我们的截图数据、Compass 文本发布版和 d1 决策数据）微调的 LFM3-VL-2B。我们会着手研究，如果它在我们自己的决策、定位和路由测试上站得住脚，并且在浏览器中运行得足够快，我们预计在它微调完成后把它做成 WebBrain 默认的端侧模型。Liquid 已经发布了 LFM3-VL-2B 的 ONNX 构建，这有助于走 WebGPU 这条路。

与此同时，LFM3-VL-2B 已经可以通过 llama.cpp 作为本地模型在 WebBrain 中工作。

## 附录：图表

<figure class="bench-fig" id="chart-difference">
<h3>A. 每个测试套件的差值</h3>
<figcaption>LFM3-VL-2B 减去 Compass v5 的分值，并给出逐任务差值的 95% 区间。零的右侧对 LFM3 有利。只有当一个测试套件的区间始终位于零的一侧时才算作取胜。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>差距过小无法判定</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="每个测试套件 LFM3-VL-2B 减去 Compass v5 的差值，附 95% 区间" xmlns="http://www.w3.org/2000/svg"><title>每个测试套件 LFM3-VL-2B 减去 Compass v5 的差值，附 95% 区间</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass 更好</text>
<text class="tick" x="223.8" y="380">LFM3 更好 →</text>
<text class="grp" x="0" y="36">视觉</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">文本</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. 每个测试套件的得分</h3>
<figcaption>两个模型的准确率（满分 100），并给出 95% Wilson 区间。右侧的数字是两个得分。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="两个模型每个测试套件的得分，附 95% Wilson 区间" xmlns="http://www.w3.org/2000/svg"><title>两个模型每个测试套件的得分，附 95% Wilson 区间</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. 视觉测试套件内部</h3>
<figcaption>OCRBench、ChartQA 和 V* Bench 报告的各类别得分（满分 100）。在每个测试套件内，Compass 落后最多的行排在前面。</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="两个模型在 OCRBench、ChartQA 和 V* Bench 内部的各类别得分" xmlns="http://www.w3.org/2000/svg"><title>两个模型在 OCRBench、ChartQA 和 V* Bench 内部的各类别得分</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">手写数学</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">文档问题</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">关键信息抽取</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">非语义文本</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">手写体</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">常规文本</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">不规则文本</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">场景文本问题</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">数字串</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">艺术字</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">机器生成问题</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">人工撰写问题</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">对象属性</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">相对位置</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. 决策模式下的 d1-2B</h3>
<figcaption>Liquid 的决策模型与两个对话模型在相同任务上的对比（满分 100）。</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B（决策模式）</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="决策模式下的 d1-2B 与对话模式下的 LFM3-VL-2B 和 Compass v5 对比" xmlns="http://www.w3.org/2000/svg"><title>决策模式下的 d1-2B 与对话模式下的 LFM3-VL-2B 和 Compass v5 对比</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

标签：#WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
