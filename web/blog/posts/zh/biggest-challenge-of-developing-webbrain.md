---
title: >
  开发 WebBrain 最大的挑战
slug: biggest-challenge-of-developing-webbrain
sortOrder: -410
date: 2026-10-19
readTime: 2 min read
description: >
  模型多样性与不断变化的网站：为什么构建一个能在多种浏览器中与所有 LLM——无论大小——协作的浏览器代理，是 WebBrain 最棘手的问题。
excerpt: >
  我们经常被问到最棘手的问题是什么。答案有两部分：支持所有模型——包括极小的模型——以及应对永不停歇变化的网站。
titleTag: >
  开发 WebBrain 最大的挑战 - WebBrain 博客
ogTitle: >
  开发 WebBrain 最大的挑战
ogDescription: >
  与 Claude for Chrome 不同，WebBrain 必须在多种浏览器中与所有模型协作——大的、小的和极小的——并在不断演化的网站上工作。这就是挑战所在。
twitterTitle: >
  开发 WebBrain 最大的挑战
twitterDescription: >
  在多种浏览器中支持所有模型，包括极小的模型——在每隔几周就会变化的网站上——这是我们最棘手的问题。
keywords:
  - WebBrain
  - browser agent
  - model diversity
  - tiny models
  - LLM quirks
  - cross-browser
  - web automation
  - challenge
tags:
  - model diversity
  - tiny models
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **一个经常被问到的问题：开发 WebBrain 最大的挑战是什么？** 答案包含两部分，而它们会相互叠加。
---

第一部分是模型多样性。Claude for Chrome 只针对一个模型和一个浏览器调优，而 WebBrain 必须确保在所有模型上都能工作——大的和小的，包括极小的模型。这本身就是挑战。每个 LLM 都有自己的怪癖：有的过度推理，有的跳过步骤，有的会幻觉出不存在但看起来合理的 CSS 选择器。因此我们努力让它在多种浏览器中与所有模型都兼容。

第二部分是网站在不断演化。你不能只为某个网站写一条例外规则，就指望它几个月都有效。运气好的话，它能撑几周，然后一次改版、一个被重命名的 class 或一个新的同意弹窗就会把它打破。任何为今天的 Web 硬编码的代理都已经在老化。

这就是挑战：你每增加一个模型，怪癖就成倍增加；每一周的正常运行都在侵蚀假设。它在两个轴向上都是移动的靶子。

但我们乐在其中。我们会继续下去。

标签：#WebBrain #BrowserAgent #TinyModels #LLMQuirks #CrossBrowser #WebAutomation
