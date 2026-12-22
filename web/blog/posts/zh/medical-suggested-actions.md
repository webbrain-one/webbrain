---
title: >
  WebBrain 读取药箱：面向药品标签、化合物和健康页面的建议操作
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  在 DailyMed 上打开一份 FDA 药品标签、在 PubChem 上打开一个化合物、打开一个 MedlinePlus 病症页面或 CDC/WHO 指南时，WebBrain 的侧边栏现在提供一键医疗操作：总结标签、提取副作用和相互作用、总结化合物、用通俗语言解释病症，或总结公共卫生指南。
excerpt: >
  WebBrain 的建议操作按钮现在覆盖了一个医疗垂直领域。在 DailyMed 标签上，你会得到“总结这份药品标签”和“副作用与相互作用”；PubChem 化合物会得到包含分子式和危害的摘要；MedlinePlus 页面会得到通俗语言的解释；CDC/WHO 指南会得到带日期的摘要——全部为只读，并附有非医疗建议免责声明。
titleTag: >
  WebBrain 读取药箱：面向药品标签、化合物和健康页面的建议操作 - WebBrain 博客
ogTitle: >
  面向健康的 WebBrain：药品标签、化合物、病症与指南
ogDescription: >
  一键药品标签摘要、副作用与相互作用、通过 PubChem 的化合物摘要、通俗语言病症解释，以及 CDC/WHO 指南摘要——只读，支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在能读取药箱
twitterDescription: >
  DailyMed 标签、PubChem 化合物、MedlinePlus 页面和 CDC/WHO 指南现在都能获得一键只读摘要和解释。支持 Chrome 和 Firefox。
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第六个切片面向医学参考。** 在 DailyMed 上打开一份 FDA 药品标签，侧边栏就会提供**总结这份药品标签**和**副作用与相互作用**。一个 PubChem 化合物会得到**总结这个化合物**，从免费的 PubChem API 中提取分子式和计算属性。MedlinePlus 的百科或药品信息页面会得到通俗语言的**解释这种病症**。CDC 和 WHO 页面会得到带发布机构和日期的**总结这份指南**。一切均为只读——WebBrain 从不给药、开处方或诊断——并且每份摘要都明确说明这不是医疗建议。
---

## 同样的模式，用于参考文档

药品标签、化合物记录和健康百科页面篇幅长、结构清晰，而且已经打开——这正是建议操作的用武之地。检测基于 URL 形态，而在存在免费可靠 API 的地方（PubChem 的 PUG REST），提示词会点名调用它；其余则直接读取页面。

## 药品标签（DailyMed）

- **总结这份药品标签**会读取标签（PDF 标签走的是与纸质 PDF 相同的 `read_pdf` 路径），并报告药品及其规格/剂型、获批适应症、剂量、禁忌症、重要警告、值得注意的相互作用和特殊人群，每项都关联到其所在章节。
- **副作用与相互作用**会提取常见和严重的不良反应、任何黑框警告、禁忌症，以及需要留意的具有临床意义的相互作用。

## 化合物（PubChem）

**总结这个化合物**会读取 PubChem 页面，并调用免费的 PUG REST 端点获取分子式、分子量和结构，然后报告其身份、用途和页面上的关键危害——作为快速导览，而非完整安全数据表的替代品。

## 病症与指南

- MedlinePlus 的百科或药品信息页面会得到**解释这种病症**：它是什么、病因和风险因素、症状、如何诊断和治疗，以及何时就医——全部用通俗语言。
- CDC 和 WHO 页面会得到**总结这份指南**：发布机构和日期、适用对象、关键建议，以及任何注意事项或证据强度。

## 只读，并坦诚说明它不是什么

这里没有任何操作会给药、开处方或诊断。每个操作都是 Ask 模式且只读，并且都带有**非医疗建议**免责声明，提醒你要与临床医生确认。ClinicalTrials.gov 已由科学论文切片处理，因此不再重复。

## 可用性

支持 Chrome 和 Firefox，需要 WebBrain 50.10.0 或更高版本。这是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的医疗切片；科学、程序员、学生、法律和金融切片已在此前发布，专利切片计划按同样的模式接下来推出。
