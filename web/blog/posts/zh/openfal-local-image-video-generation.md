---
title: 推出 openfal：本地图像与视频生成
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal 通过 fal 风格的 API 在本地硬件上运行图像与视频模型，附带请求队列、Python SDK 和浏览器 Studio。
excerpt: >
  面向 Qwen-Image-2.1、Wan 2.2 和 MiniMax H3 的本地推理服务器，带有可供应用使用的 API 与队列。
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** 为应用提供用于生成图像和视频的本地 API。该项目源自 WebBrain 中对视频讲解的需求。要离线处理这些需求，就需要在与浏览器代理同一台机器上运行媒体生成的方式。

## 从提示词到文件

应用可以通过 fal 风格的 HTTP API 或 Python SDK 提交任务。服务器会为每个排队的任务返回一个请求 ID。客户端可以轮询状态或订阅服务器推送事件，然后获取已完成的图像或视频。基于浏览器的 Studio 让开发者可以交互式地试用同样的工作流。

API 涵盖使用 Qwen-Image-2.1 的图像生成与编辑、使用 Wan 2.2 的视频生成，以及使用 MiniMax H3 的部分图像与视频工作流。服务器默认监听 localhost。只要所需的模型文件和输入在磁盘上，生成就可以离线运行。

## openfal 如何使用内存

openfal 部分借鉴了 Strata 应对硬件限制的思路，可以在推理过程中在系统内存与计算设备之间移动模型块。这样同一时刻占用显存的模型权重就更少。内存需求因模型和配置而异。

## RTX 5090 测试测到了什么

在已发布的单张 RTX 5090 测试中，openfal 在 1344 × 768 分辨率、八步设置下，平均每个预热后的 Qwen-Image-2.1 Turbo 请求耗时 **3.98 秒**。该基准在四种工作负载上比较了与 ComfyUI 和 vLLM-Omni 的延迟和峰值显存。最快的引擎因工作负载而异。报告记录了各引擎设置的差异以及视频输出的时长。[RTX 5090 基准测试报告](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## 运行 openfal

- [源代码与安装指南](https://github.com/webbrain-one/openfal)
- [项目网站与快速上手](https://openfal.org/)

openfal 是一个独立项目。服务器代码采用 MIT 许可证，模型权重保留其上游许可证。

在更小的 GPU 上分享一次运行时，请注明 GPU 型号、可用显存、checkpoint 和生成设置。
