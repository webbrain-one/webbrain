---
title: >
  读过头条：新闻文章的建议操作
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  在 NYT、Guardian、BBC、Reuters、AP 等主要媒体上打开一篇新闻文章，WebBrain 的侧边面板现在提供一键操作：把报道追溯到它的原始来源，核查是谁资助或拥有它，并在区分有来源支撑的说法与没有根据的说法的同时进行总结。
excerpt: >
  WebBrain 的建议操作按钮现在覆盖新闻与研究垂直领域。在一篇文章上你可以获得「追溯这篇报道的来源」「谁资助或拥有它」和「总结并标记未经证实的说法」——只读，不是正式的事实核查，而且从不改动页面。
titleTag: >
  新闻文章的建议操作：来源、资助与说法 - WebBrain 博客
ogTitle: >
  WebBrain 以批判的眼光读新闻：来源、资助、未经证实的说法
ogDescription: >
  在主要新闻媒体上一键从报道追溯到来源、核查资助与所有权，并逐条梳理说法的摘要——只读，支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在读新闻不止于头条
twitterDescription: >
  NYT、Guardian、BBC、Reuters、AP 等现在获得一键追溯到来源、资助与所有权、以及标记说法的操作。只读。Chrome 和 Firefox。
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第十个切片是为了批判性地阅读新闻。** 在 New York Times、Washington Post、Guardian、BBC、CNN、AP、Reuters、Bloomberg、Politico、Axios、NPR、Al Jazeera、The Atlantic、The Economist 或 ProPublica 上打开一篇文章，侧边面板会提供**追溯这篇报道的来源**——它会找到这篇报道所依据的研究、备案、数据集或新闻稿，并把文章与之核对——**谁资助或拥有它**（赞助、披露和媒体所有权），以及**总结并标记未经证实的说法**，把每个关键说法标记为有来源支撑或没有根据。首页和版块页面会被忽略，而且这一切都不是正式的事实核查：WebBrain 指出某个说法没有来源的地方，而不是对它下判断。
---

## 同样的模式，用在新闻周期上

新闻正是「这到底依据什么？」最重要的地方，而来源通常只有一击之遥——藏在超链接、研究名称或新闻稿里。检测方式是主要媒体的精选列表加上文章路径检查，每个操作都会读取打开的文章，并使用 `research_url` 抵达原始来源。没有可靠的 JSON API 能回答「这有来源吗」，所以它刻意以页面为驱动。

## 你能得到什么

- **追溯这篇报道的来源**会阅读文章，提取它所依赖的内容，并调查背后的研究、备案、数据集或官方文件——然后给出原始来源及链接，并注明文章的框架是否与之相符，标记没有来源的强烈说法。
- **谁资助或拥有它**会呈现资助、赞助、披露和利益冲突声明，并调查该媒体的所有权，让你看清这是新闻、观点还是赞助内容，以及背后是谁。
- **总结并标记未经证实的说法**会给出中立的总结，然后列出关键说法，把每一个标记为有来源支撑（并注明它引用了什么）或没有根据，并在不作评论的前提下指出带倾向的措辞或缺失的语境。

## 不是事实核查，它也这么说

这些操作不会交给你一个裁决。它们让你看到什么有来源、什么没有，以及原始来源在哪里，让你自己判断。版块、专栏、主题和作者的落地页不会获得新闻操作——只有文章页会——非媒体站点会被放过。

## 只读

一切都在 Ask mode 中运行，从不点击、评论或更改页面。

## 可用性

Chrome 和 Firefox，WebBrain 50.10.1 及更高版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的新闻切片；科学、程序员、学生、法律、医疗、金融、专利、求职和房产切片在此之前已经推出，旅行和支持按计划按同一模式随后推出。
