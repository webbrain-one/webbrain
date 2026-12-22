---
title: >
  服务更新：上游 Novita 故障平息后 WebBrain Compass 已恢复
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  关于 Novita 基础设施问题导致的 WebBrain Compass 临时中断的简短状态更新，该问题现已解决。
excerpt: >
  由上游 Novita 基础设施问题引起的、影响 WebBrain Compass 的间歇性错误已得到解决。服务已恢复正常。
titleTag: >
  服务更新：WebBrain Compass 已恢复 - WebBrain 博客
ogTitle: >
  服务更新：WebBrain Compass 已恢复
ogDescription: >
  在基础设施提供商 Novita 的临时故障之后，WebBrain Compass 已完全恢复正常运行。
twitterTitle: >
  服务更新：WebBrain Compass 已恢复
twitterDescription: >
  由上游 Novita 错误导致的 WebBrain Compass 临时连接问题已得到解决。
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  如果您在过去几天里使用 WebBrain Compass 时遇到连接错误或超时，您并不孤单。我们的托管推理基础设施提供商 Novita 出现的上游问题，导致 Compass 流量出现间歇性波动。根本问题已查明并清除，Compass 已恢复平稳、正常的运行。
---

## 发生了什么

WebBrain Compass 是我们的托管路由服务，旨在让用户无需本地 GPU 硬件或自己的 API 密钥，即可开箱即用地测试和运行 WebBrain。为该服务提供支撑的推理托管在 Novita 的基础设施上。

本周早些时候，Novita 遭遇了一次上游平台错误，导致经由 Compass 路由的请求出现偶发的连接中断、响应时间下降以及推理失败。虽然并非完全瘫痪，但这意味着多个会话在轮次中途失败，或无法连接到远程 worker。

## 当前状态

Novita 已解决该事件，我们的遥测数据确认，请求成功率、错误计数和响应延迟均已恢复至基线水平。所有 WebBrain Compass 端点均运行正常。

如果您自带 API 密钥（通过 OpenRouter、Anthropic、OpenAI 等），或通过 Ollama、LM Studio 或 vLLM 以本地模型完全运行 WebBrain，那么您的配置在本地运行或直接连接到您选择的提供商，因此您从未受到此事件的影响。

感谢您在问题处理期间的耐心等待。如果您发现任何遗留问题，请在 [GitHub](https://github.com/webbrain-one/webbrain/issues) 上告诉我们，或在 Discord 中联系我们。

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
