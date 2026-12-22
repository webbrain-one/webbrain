---
title: >
  WebBrain 读取专利：Google Patents、Espacenet 和 USPTO 的建议操作
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  在 Google Patents、Espacenet、FreePatentsOnline 或 USPTO 上打开一项专利，WebBrain 的侧边栏现在提供一键专利操作：总结专利、查找现有技术和相似专利，以及提取权利要求和法律状态。
excerpt: >
  WebBrain 的建议操作按钮现已覆盖专利领域。一键即可总结一项专利，包含其标识符、相关方、日期和独立权利要求，在 Espacenet 和 Google Patents 上搜索现有技术，或列出权利要求和页面显示的法律状态——全部为只读，并附带非法律意见的免责声明。
titleTag: >
  WebBrain 读取专利：Google Patents、Espacenet 和 USPTO 的建议操作 - WebBrain 博客
ogTitle: >
  WebBrain 读取专利：摘要、现有技术、权利要求和状态
ogDescription: >
  一键专利摘要、跨 Espacenet 和 Google Patents 的现有技术搜索，以及权利要求/法律状态提取——只读，适用于 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在可以读取专利
twitterDescription: >
  Google Patents、Espacenet 和 USPTO 页面现在提供一键摘要、现有技术和权利要求/状态操作。只读。Chrome 和 Firefox。
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第七个切片面向专利。** 在 Google Patents、Espacenet、FreePatentsOnline 或 USPTO 上打开一项专利，侧边栏即提供 **总结此专利**（标识符、受让人和发明人、日期、技术领域、所解决的问题，以及对独立权利要求的通俗解读）、**查找现有技术和相似专利**（在 Espacenet 和 Google Patents 上的渲染搜索），以及 **提取权利要求和法律状态**（逐字的独立权利要求加上页面报告的状态）。一切均为只读：WebBrain 从不提交或编辑任何内容，且每份摘要都明确说明它不是关于范围或有效性的法律意见。
---

## 在最密集的文档上沿用同一模式

专利是"替我读这堆文字墙"页面的极致：一页标识符和日期，接着是用法律术语撰写的权利要求部分，然后是说明书。检测基于 URL——专利数据库和 USPTO——这些操作读取打开的页面，而对于现有技术，使用浏览器渲染的专利搜索，而非脆弱的 JSON API。

## 你能得到什么

- **总结此专利** 会报告标题、公开号和申请号、受让人和发明人、申请日和优先权日、技术领域、所解决的问题，以及独立权利要求的通俗摘要，并引用其所依据的权利要求编号。专利 PDF 走与论文和标签 PDF 相同的 `read_pdf` 路径。
- **查找现有技术和相似专利** 会提取标题、分类和权利要求，然后在 Espacenet 和 Google Patents 上搜索，并将更早或相关的文档按公开号和链接分组——标注为起始搜索，而非正式的现有技术意见。
- **提取权利要求和法律状态** 会完整复现独立权利要求，总结从属权利要求，并报告页面显示的状态（有效、过期、放弃、待审）以及同族和维持事件，同时注明未经独立核实。

## 只读，并对局限坦诚

专利的范围和有效性是法律问题，因此每个操作都声明自己不是法律意见，并说明页面反映的是哪种状态，而不是断言登记册是最新的。没有任何操作会提交、缴费或编辑记录。搜索根站点（`patents.google.com/`）和相似主机不会获得专利操作。

## 可用性

Chrome 和 Firefox，WebBrain 50.10.1 及更高版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的专利切片；科学、程序员、学生、法律、医疗和金融切片在此之前已发布，招聘、房地产、新闻、旅行和支持切片将按同一模式在后续推出。
