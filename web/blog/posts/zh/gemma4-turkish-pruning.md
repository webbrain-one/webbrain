---
title: >
  剪枝 Gemma 4 26B-A4B 以在小 GPU 上运行
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  一次实用的 Gemma 4 26B-A4B 专家剪枝实践：为土耳其语+英语工作负载移除低激活专家，再用简短的 LoRA 修复恢复质量。
excerpt: >
  Router 钩子 + 专家激活遥测 + 精准移除长尾 + 简短 LoRA 修复。早期运行：每层 128→101 个专家，26B→21B 参数，4-bit GGUF 约 11 GB，土耳其语流利度和代码性能表现稳健。
cardTitle: >
  为小 GPU 剪枝 Gemma 4 26B-A4B：土耳其语优先、语言无关的 MoE 手术
titleTag: >
  为小 GPU 剪枝 Gemma 4 26B-A4B：土耳其语优先、语言无关 - WebBrain 博客
ogTitle: >
  为小 GPU 剪枝 Gemma 4 26B-A4B
ogDescription: >
  每层 128→101 个专家，26B→21B 参数，约 11 GB 的 4-bit GGUF。Router 钩子 + 长尾专家移除 + 简短 LoRA 修复。
twitterTitle: >
  为小 GPU 剪枝 Gemma 4 26B-A4B
twitterDescription: >
  土耳其语优先的 PoC，语言无关的方法：router 遥测、精准专家剪枝、简短 LoRA 恢复。
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  我正在为土耳其语 + 英语的部署剪枝 Google 的 Gemma 4 26B-A4B。概念验证以土耳其语优先，但方法是语言无关的：测量哪些专家真正被使用，移除长尾，然后做一次简短的 LoRA 修复以从裁剪中恢复。
---

## 为什么这在 MoE 模型上有效

MoE 模型会形成隐性的专业化。实际上，Gemma 4 的专家会在文字体系和模式之间悄然分化：CJK 字符、西里尔字母、天城文、阿拉伯文字、谚文等等。对于土耳其语 + 英语的工作负载，相当一部分专家几乎不会被激活。

## 方法

- 挂接 router 钩子，在土耳其语 + 代码 + 数学 + 网页密集数据上收集每个专家的激活统计。
- 在层级上精准剪枝低效用的长尾专家。
- 在土耳其语指令数据上运行简短的 LoRA 修复，让模型适应缩减后的专家集合。

## 早期结果

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> 每层专家数</li>
        <li><strong>26B → 21B</strong> 参数（约小 <strong>21%</strong>）</li>
        <li>4-bit GGUF 大小：约 <strong>11 GB</strong></li>
        <li>可装入 <strong>24 GB</strong> GPU；使用 <strong>IQ4_XS</strong> 在 <strong>12 GB</strong> 上也可行</li>
        <li>实际测试中土耳其语流利度 + 代码 + 通用知识依然稳健</li>
      </ul>
</div>

## 为什么选择剪枝 + 修复，而不是重新预训练或单纯微调？

**从零预训练**需要数月时间和巨额预算，并浪费了 Gemma 预训练的价值。**只做微调**则保留了完整的大体积模型。**剪枝 + 修复**保留了有价值的基础，并移除该部署用不到的部分。

## 这对接下来为何重要

即便显存变得更便宜，我们仍然希望专用的小型模型并行运行（规划器、视觉、编码）。剪枝是正确的运维工具：从强大的基础出发，只保留服务于任务的部分。

模型链接：[huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

标签：#LLM #MoE #Pruning
