---
title: >
  WebBrain 33.0.0 为何采用 GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 以 GPL-3.0-or-later 发布，因为该扩展打包了 Xapian/libzim WebAssembly 运行时，用于维基百科 ZIM 归档的全文搜索。33.0.0 之前的版本仍为 MIT。
excerpt: >
  33.0.0 是 GPL，因为扩展中的维基百科全文搜索需要在包内包含一个 GPL 运行时。较早的标签仍为 MIT。
titleTag: >
  WebBrain 33.0.0 为何采用 GPL - WebBrain 博客
ogTitle: >
  WebBrain 33.0.0 为何采用 GPL
ogDescription: >
  在为离线维基百科搜索打包 Xapian/libzim Wasm 运行时后，我们将 33.0.0 重新授权为 GPL-3.0-or-later。较早的版本仍为 MIT。
twitterTitle: >
  WebBrain 33.0.0 为何采用 GPL
twitterDescription: >
  维基百科 ZIM 全文搜索需要在 Chrome 和 Firefox 包中包含一个 GPL 运行时。这就是 33.0.0 采用 GPL 的原因。
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 采用 GPL-3.0-or-later。** 此前的已标记版本仍为 MIT。
---

Apocalypse Mode 的维基百科阅读器需要在 ZIM 归档上进行真正的全文搜索，而不仅仅是标题查找。在浏览器中查询这些文件内部的 Xapian 索引的可行方式，是将 [libzim](https://github.com/openzim/libzim) 编译为 WebAssembly。该运行时是 GPL。一旦它被打包并接入 Chrome 和 Firefox 扩展包，组合作品就必须以兼容的 GPL 条款发布。一个隐藏 Apocalypse Mode 的设置开关不会改变已分发内容的许可证。

之所以选择 GPL-3.0-or-later，是因为 javascript-libzim 采用 GPL-3.0-or-later，而 libzim 和 Xapian 采用 GPL-2.0-or-later，"or later" 允许两者向上升级。GPL-3.0 也与我们已打包的 Apache-2.0 库保持兼容。

MCP 服务器和 LM Studio 插件仍为 MIT。第三方文件保留各自的声明。每个 33.x 版本都会发布所打包 Wasm 的对应源代码。更完整的记录见[许可决定](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md)。
