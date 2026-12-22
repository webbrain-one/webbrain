---
title: >
  WebBrain Compass Tiny v2：小巧模型，更敏锐的工具路由
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  认识 WebBrain Compass Tiny v2，我们基于 MiniCPM5-2B 的工具路由模型。将其合并后的 BF16 结果与其他 11 个模型（包括更大的参考模型）进行对比。
excerpt: >
  基于 MiniCPM5-2B 构建，Compass Tiny v2 在 89 个场景中达到 16 次精确动作和 41 次工具族匹配。这是迈向 WebBrain 集成的一步充满希望的进展。
titleTag: >
  WebBrain Compass Tiny v2：基于 MiniCPM5 的工具路由 - WebBrain 博客
ogTitle: >
  认识 WebBrain Compass Tiny v2
ogDescription: >
  一个小型专用工具路由模型：在我们的 Compact 路由基准中，16/89 精确动作和 41/89 工具族匹配。
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **认识 WebBrain Compass Tiny v2**，我们为选择 WebBrain 浏览器工具及其参数而推出的新的小型模型。它基于 MiniCPM5-2B 构建，相较其基座显示出显著的路由改进。我们预计很快将其纳入 WebBrain，但须通过运行时验证和发布检查。
---

## 一次专注的升级

Compass Tiny v2 是 [OpenBMB 的 MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) 的 LoRA 微调，约 2.6B 参数。我们在 7,311 个经过审阅的样本上训练了一个 epoch，并留出 213 个用于验证。它的职责是专用工具路由，而非取代通用规划器。

与单独测试的基座相比，合并后的 BF16 模型从 **9 次提升到 16 次精确动作**，从 **21 次提升到 41 次工具族匹配**。结构化调用覆盖率从 100 中的 96 降至 94。

## 一次对比，全部模型

按严格精确动作排序，其次按宽松匹配排序。更大的 Qwen 模型作为参考点纳入。两个条形列使用相同的 0–89 刻度。

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="模型对比图表；横向滚动以查看所有列">
<table>
<thead><tr><th scope="col">模型</th><th scope="col">参数量</th><th scope="col">结构化调用</th><th scope="col">严格精确动作</th><th scope="col">宽松工具族匹配</th><th scope="col">宽松率</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>合并 BF16 · 新</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B 报告值</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Compass Tiny v2 的基座</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 个首轮提示；89 个已评分的下一动作场景。严格标准要求参考工具及参数。宽松标准还认可仅名称匹配以及等效的终端文本。结构化调用衡量格式，而非正确性。条形显示计数，而非已执行的浏览器任务成功率。在窄屏上，请横向滚动图表。</figcaption>
</figure>

Compass Tiny v2 在这些运行中比 Qwen3.8-27B 少一次精确匹配，却多两次工具族匹配——以约十分之一的参数量取得的结果令人鼓舞，但并非宣称具备通用的 27B 级能力。

## 下一步

[BF16 研究预览](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) 在 Hugging Face 上为私有。ONNX 兼容性工作正在进行；集成已计划，尚未交付。运行时检查与训练数据许可清算仍是先决条件。

结果综合了我们[此前的对比](/blog/compact-tool-routing-models-compared)、作者单独的 MiniCPM5 基座运行，以及 Compass Tiny v2 的[合并 BF16 运行与已保存结果](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md)。后端与精度各不相同；这不是受控的速度对比。浏览器动作并未执行。Compass Tiny v2 保留了一次格式错误的 XML 响应，并且未达到我们此前相对于适配器的宽松匹配目标（41 对 43），因此仍处于实验阶段。

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
