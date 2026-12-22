---
title: >
  WebMCP：作为 AI 智能体工具的网站，以及我们为何兴奋
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP 让网站向 AI 智能体暴露结构化工具。与 Google 的 Gemini-in-Chrome 团队的一次对话正推动我们走向集成，我们再兴奋不过了。
excerpt: >
  一项新的浏览器标准让网站可以向 AI 智能体递上一份动作菜单，而不是迫使它们眯着眼睛看截图。一个 GitHub issue 引发了一场可能改变 WebBrain 与网页协作方式的对话。
titleTag: >
  WebMCP：作为 AI 智能体工具的网站，以及我们为何兴奋 - WebBrain 博客
ogTitle: >
  WebMCP：作为 AI 智能体工具的网站，以及我们为何兴奋
ogDescription: >
  WebMCP 让网站向 AI 智能体暴露结构化工具。与 Google 的 Gemini-in-Chrome 团队的一次对话正推动我们走向集成。
twitterTitle: >
  WebMCP + WebBrain：对智能体化 Web 感到兴奋
twitterDescription: >
  WebMCP 让网站向 AI 智能体暴露结构化工具。与 Google 的 Gemini-in-Chrome 团队在 GitHub 上的一次对话，让我们重新思考 WebBrain 与网页交互的方式。
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

此刻，如果你观察一个 AI 智能体与网站交互，你会看到荒诞的一幕：一个拥有数十亿参数的模型眯着眼睛盯着截图，猜测哪个蓝色矩形是提交按钮，抓取 DOM 元素，并祈祷自上次刷新以来什么都没移动。它勉强管用。但这相当于向一位书法家口述一封信，逐字描述每个字母的形状。

有更好的方式，而且它正在进入浏览器。

## 什么是 WebMCP？

[WebMCP](https://github.com/webmachinelearning/webmcp) 是一项被提议的 Web 标准——由 Google 和 Microsoft 的工程师联合撰写，通过 W3C 的 Web Machine Learning Community Group 孵化——它让网站能够直接向浏览器中运行的 AI 智能体暴露结构化的"工具"。

智能体不再需要逆向拆解页面的 UI 来搞清楚如何搜索、筛选、预订或购买，页面自己声明它能做什么：这里是工具，这里是它们的输入，这里是输出。智能体读取菜单并调用函数。不需要截图。不需要猜测。不需要那些每次网站改版就会失效的脆弱 CSS 选择器。

API 表面很干净。页面通过 `document.modelContext.registerTool()` 注册工具——带名称、描述和 JSON Schema 输入定义的 JavaScript 函数。智能体发现它们，将用户意图匹配到正确的工具，然后调用它。整个过程由浏览器居中协调。

## Origin Trial

WebMCP 于 2026 年初随 Chrome 146 Canary 发布，截至 2026 年 6 月，Chrome 149 已开放 [Origin Trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241)。规范仍是 Community Group Draft——尚未进入 W3C 正式标准轨道——但趋势清晰。Angular 已有实验性支持。Cloudflare Browser Run 支持它。生态正在推进。

早期基准测试显示，与基于截图的智能体交互相比，计算开销大约降低 67%。Token 用量急剧下降——一些估计认为它比基于像素的方法效率高 89%。这不是边际改进。这是真正能帮上忙的本地模型，与连一个按钮都还没点击就淹没在上下文里的模型之间的区别。

## 这对 WebBrain 为何重要

WebBrain 读取 DOM 和无障碍树。它不截图。这已经让我们比基于像素的智能体处于更好的位置，但我们仍面临一个根本问题：页面是为人类的眼睛设计的，而不是为一个试图弄清楚该与哪个元素交互的语言模型设计的。

WebMCP 改变了这一等式。如果一个页面把自身能力作为结构化工具暴露出来，我们的规划模型就不需要解读模糊的 UI 状态就能行动——它只需要选对工具、填好参数。这更快、更便宜、更可靠，也更安全，因为智能体在一个定义好的表面上运行，而不是对页面上的每个元素拥有完全自由。

## 开启一切的对话

7 月 8 日，[Dominic Farolino](https://github.com/domfarolino)——WebMCP 和 Gemini-in-Chrome 团队背后的推动力量之一——在我们的仓库上开了 [issue #305](https://github.com/webbrain-one/webbrain/issues/305)。提议很简单：WebBrain 可以通过 Chrome DevTools Protocol 发现 WebMCP 工具，并把它们加载到模型的上下文中，让智能体在尝试做任何事之前，就获得页面能力的结构化视图。

这正是我们钟爱的那种对话。一个拥有深厚浏览器平台经验的外部团队，注视着 WebBrain 并问道：我们如何让这一切运作得更好？集成可能很直接——通过 CDP 发现工具，呈现给规划器，让模型选择——但其意义深远。这意味着 WebBrain 可以在两个层面上运作：当其他一切都不具备时读取 DOM 的通用后备路径，以及当页面提供声明式工具时使用它们的快速路径。

我们对此感到兴奋。发自内心。

## 一份邀请

这就是当来自生态不同角落的人相互碰撞时会发生的事。Dominic 在 Google 构建浏览器原生 AI。我们在构建本地优先的浏览器智能体。WebMCP 是两者之间的桥梁，而来自那个世界的人向我们伸出援手这一事实告诉我们：我们都在从不同角度解决同一个问题。

我们想要更多这样的碰撞。

如果你正在做与浏览器智能体相邻的事情——无论是浏览器扩展、本地模型、无障碍工具、MCP 服务器，还是依赖 Web 自动化的产品——来和我们聊聊。开一个 issue。发起一次讨论。分享你的"faydali"想法：有用的、奇特的、那些让你停不下来思考的。

智能体化的 Web 不会自己建成。但如果有足够多手握拼图不同碎片的人开始交换笔记，它也许会自己建成。

[加入 GitHub 上的对话](https://github.com/webbrain-one/webbrain/issues/305)——带上你最狂野的想法。
