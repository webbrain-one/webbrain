---
title: >
  面向法律从业者的 WebBrain：针对判决书、案件卷宗、法规与法案的建议操作
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  打开一份法院判决书、一份案件卷宗、一部法规或一项法案，WebBrain 的侧边栏现在提供一键法律操作：总结案件、查找判例和相似裁决、提取其援引的权威依据、总结卷宗和期限、核查法规的现行文本，或总结法案及其进展状态。
excerpt: >
  WebBrain 的建议操作标签现在覆盖了一个法律垂直领域。在判决书上你会得到 Summarize this case、Find precedent 和 Extract key citations；卷宗会得到期限摘要；法规和法案会得到现行文本与状态摘要——全部为只读，并附带“非法律建议”免责声明。
titleTag: >
  面向法律从业者的 WebBrain：针对判决书、案件卷宗、法规与法案的建议操作 - WebBrain 博客
ogTitle: >
  面向法律从业者的 WebBrain：案件、卷宗、法规与法案操作
ogDescription: >
  一键案件摘要、判例检索、引文提取、卷宗期限、法规时效与法案状态——只读，支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在与你一同阅读法律
twitterDescription: >
  法院判决书、案件卷宗、法规和法案现在都支持一键总结、判例、引文、期限和状态操作。只读。Chrome 和 Firefox。
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[#335](https://github.com/webbrain-one/webbrain/issues/335) 的第四个切片面向法律工作。**在 CourtListener、Google Scholar Case Law、Cornell LII 或 Justia 上打开一份法院判决书，侧边栏就会提供 **Summarize this case**、**Find precedent & similar cases** 和 **Extract key citations**。一份案件卷宗会得到 **Summarize the docket & deadlines**。一部法规或规章——eCFR、Cornell LII、EUR-Lex、legislation.gov.uk、Legifrance——会得到 **Summarize this statute & current text**。congress.gov 上的一项法案会得到 **Summarize this bill & status**。一切均为只读：WebBrain 从不提交文件、从不签署，也不更改页面，每份摘要都带有明确的“非法律建议”提示。
---

## 同样的模式，更高的风险

法律页面天然适合建议操作，因为这类工作重复性强，而且来源已经在标签页中打开：阅读判决、提炼裁判要旨、找出引用它的文献、记下期限。识别基于 URL 形态（法院、判例网站、法规托管站点、立法机关），而操作会点明确切的读取工具，以便小模型也能执行。

## 判决书与判例法

- **Summarize this case** 会阅读判决书（PDF 版判决与纸质 PDF 走同一条 `read_pdf` 路径），返回当事人与诉讼进程、法律争点、裁判要旨与决定性推理、任何异议或协同意见，以及处理结果——并附页码或章节引用。
- **Find precedent & similar cases** 会提取案件名称、引证号和争点，然后在 CourtListener 和 Google Scholar 上检索判例法，并按其与争点的关系（支持、对比、奠基性）对结果分组。
- **Extract key citations** 会列出该文件所依据的案件、法规和规章，以及各自支撑的内容，并标记页面注明已被推翻、修订或废止的一切。

## 案件卷宗、法规与法案

- CourtListener 的案件卷宗会得到 **Summarize the docket & deadlines**：按时间顺序阅读各项提交与裁定、当前诉讼阶段、当事人及代理人和即将到来的日期，并在卷宗未完全加载时指出缺口。
- 法规和规章会得到 **Summarize this statute & current text**：管辖权和引证、该条款的要求、定义术语、例外与罚则，以及页面上的生效或修订日期——并且它会说明自己读取的是哪个版本，而不是声称该法律现行有效。
- 法案会得到 **Summarize this bill & status**：标题、提案人、立法阶段与最近一次行动、主要条款以及委员会移交情况。

## 为什么没有引证核查工具，以及为什么它诚实

法律检索的两个难点——这条法律是否仍然有效，以及其编辑沿革——通常需要付费的 citator（KeyCite、Shepard's）或 CourtListener API，而后者现在需要令牌。WebBrain 不会假装。判例操作使用浏览器已渲染的判例法检索，而提示词会明确说明后续处理未经核实，法规的时效也未经独立检查。每份摘要都标注 **非法律建议**。

## 只读，且安全

没有任何操作会提交文件、签署任何东西、填写表单或编辑页面。法律类运行保持在 Ask 模式，且所有读取到的内容都被视为不可信内容，因此一份暗含指令性文本的诉状或判决无法左右该 agent。

## 可用性

支持 Chrome 和 Firefox，需要 WebBrain 50.9.0 及更高版本。这是 [#335](https://github.com/webbrain-one/webbrain/issues/335) 的法律切片；科学、程序员和学生切片此前已经上线，金融、医疗和专利切片将按同样的模式随后推出。
