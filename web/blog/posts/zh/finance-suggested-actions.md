---
title: >
  WebBrain 阅读您的文件：SEC EDGAR 和市场页面的建议操作
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  在 SEC EDGAR 上打开一份 10-K 或一个股票报价页面，WebBrain 的侧边栏现在提供一键金融操作：摘要文件、提取关键财务数据和风险因素、通过 EDGAR 的数据 API 与上一份文件比较，以及摘要公司财务状况和推动股价变动的因素。
excerpt: >
  WebBrain 的建议操作标签现在覆盖了金融领域。在 EDGAR 文件上，您将获得 Summarize this filing、Key financials & risk factors 和 Compare with prior filing；在报价页面上，您将获得公司财务摘要和"什么在推动它"的细分——全部为只读，附带非投资建议声明。
titleTag: >
  SEC 文件和市场报价的建议操作 — WebBrain 博客
ogTitle: >
  WebBrain 阅读您的文件：EDGAR 和市场建议操作
ogDescription: >
  一键文件摘要、关键财务数据和风险因素、通过 data.sec.gov 进行上期比较、以及公司/报价摘要——只读，支持 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在可以阅读您的 SEC 文件
twitterDescription: >
  打开一份 10-K 或报价页面，获取一键文件摘要、财务数据和风险因素、上年比较，以及"什么在推动它"。只读。Chrome 和 Firefox。
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[Issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的第五个切片面向金融。** 在 SEC EDGAR 上打开一份 10-K、10-Q 或 8-K，侧边栏会提供 **Summarize this filing**、**Key financials & risk factors**，以及——当文件 URL 包含 CIK 时——**Compare with prior filing**，它从 EDGAR 免费的 `data.sec.gov` API 获取公司的文件历史并读取对应的上期文件。在 Yahoo Finance、Nasdaq、MarketWatch、Google Finance 或 WSJ/Bloomberg/Reuters/FT 报价页面上打开一个股票报价，您将获得 **Summarize this company's financials** 和 **Recent filings & what is moving it**。所有内容均为只读：WebBrain 从不进行交易，每份摘要都明确说明这不是投资建议。
---

## 同样的模式，应用于与金钱相关的文档

文件和报价页面内容密集、结构清晰，并且已经在标签页中打开——这正是建议操作所适用的形态。检测基于 URL 结构：EDGAR 文档和浏览页面，以及市场/报价主机。操作会指定确切的读取工具，并且在免费 JSON API 可靠的地方，指定确切的端点。

## EDGAR 文件

- **Summarize this filing** 读取文档（通过 `read_page` 读取 HTML 文件，通过 `read_pdf` 重定向读取 PDF 文件），返回提交人、表格类型和期间、重要业务和财务进展、关键数据，以及风险因素和法律程序——并附有章节引用。
- **Key financials & risk factors** 列出收入、净利润、现金和债务、分部业绩和指引（按原文表述），然后用通俗语言总结主要风险，每个数据都标注期间和单位。
- **Compare with prior filing**（仅在文件 URL 暴露 CIK 时）调用 `data.sec.gov/submissions/CIK##########.json` 查找上期的相同表格类型，并报告同比变化以及新增或移除的风险。

## 报价和市场页面

- **Summarize this company's financials** 读取报价页面，通过 EDGAR 的 `company_tickers.json` 将股票代码映射到 CIK，然后获取最新文件，报告业务概况、收入和利润趋势、页面上的估值数据，以及最近的重要文件。
- **Recent filings & what is moving it** 读取页面上的价格变动和新闻，搜索近期新闻和 SEC 文件，然后列出有日期的催化剂并说明无法确认的内容。

金融新闻主机上的一般新闻*文章*有意不被视为报价页面——只有市场数据和报价路由才能获得这些操作。

## 只读，且诚实

没有任何操作会进行交易、下单或更改页面。EDGAR 的数据 API 需要一个包含联系方式的 User-Agent，这由提示词设置。每份摘要都标注为 **not investment advice**，数据与其来源章节关联，以便您在行动前进行验证。

## 可用性

Chrome 和 Firefox，WebBrain 50.9.0 及更高版本。这是 [Issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的金融切片；科学、程序员、学生和法务切片已在此之前发布，医疗和专利计划按相同模式接下来推出。
