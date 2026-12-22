---
title: >
  WebBrain 现在与你一起阅读论文：arXiv、PubMed 和 PDF 的推荐操作
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  打开一篇 arXiv 预印本、一条 PubMed 摘要或一份论文 PDF，WebBrain 的侧边栏现在提供一键操作：总结论文、用 h-index 和社交资料研究作者、检查论文是否被撤稿、获取 BibTeX、查找相关工作并定位代码。它同样适用于打开的 PDF。
excerpt: >
  WebBrain 的推荐操作按钮现在能识别 arXiv、PubMed、bioRxiv、Semantic Scholar、OpenReview 以及各大出版商上的研究论文。一键即可总结论文、深挖每位作者的 h-index 和 LinkedIn 或 X 主页、检查撤稿与更正、拉取 BibTeX、查找引用它的工作，或定位代码——即使论文只是以裸 PDF 形式打开。
titleTag: >
  WebBrain 现在与你一起阅读论文：arXiv、PubMed 和 PDF 的推荐操作 - WebBrain 博客
ogTitle: >
  WebBrain 阅读论文：arXiv、PubMed 和 PDF 推荐操作
ogDescription: >
  一键论文摘要、作者 h-index 与社交研究、撤稿与公告检查、BibTeX、相关工作和代码链接——支持论文页面和打开的 PDF，适用于 Chrome 和 Firefox。
twitterTitle: >
  WebBrain 现在与你一起阅读论文
twitterDescription: >
  打开一个 arXiv 页面或论文 PDF，即可获得一键摘要、作者 h-index 与社交主页、撤稿检查、BibTeX、相关工作和代码链接。支持 Chrome 和 Firefox。
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed 对同一篇论文列出了两条撤稿公告。** 哪一条撤回了整项研究？以下是在保存或引用之前，如何在 WebBrain 中核实。
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="在 PubMed 上用 WebBrain 检查论文的撤稿状态" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">观看 30 秒的 PubMed 演示</a>
    </video>
    <figcaption id="demo-caption">30 秒 · 英文字幕 · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">在 PubMed 上打开这篇论文</a></figcaption>
  </figure>

  打开一篇 arXiv 预印本、一条 PubMed 记录或一份论文 PDF。在 WebBrain 侧边栏中选择**检查撤稿与状态**，查找撤稿、更正和关注声明。按照回答中的链接亲自阅读这些公告。

  你还可以查询作者的 ORCID iD 和 h-index、导出 BibTeX 引用、总结论文、查找相关工作，或寻找代码和数据集。
---

## 推荐操作是上下文，不是杂乱

当 WebBrain 侧边栏在一个新会话中打开时，它会读取当前标签页，并以按钮形式提供推荐操作——最多四个，而在论文或 PDF 标签页上是六个，以免遗漏有用的东西。Google Meet 通话会得到*录制本次会议*。GitHub pull request 会得到*审阅这个 pull request*。已知商户的商品页面会得到*查找优惠码*。LinkedIn 个人资料会得到*研究此人*。

这种上下文感知是 [issue #335](https://github.com/webbrain-one/webbrain/issues/335) 的主题，而其中的科学部分如今已进入代码树。论文页面是“我能用这个页面做什么？”拥有丰富答案的最常见场景之一，而浏览器恰好就坐在文档唯一副本的位置上。

## 什么算作论文

检测基于 URL 形态，因此在抓取任何内容之前就能工作：

- **arXiv**：`/abs/`、`/pdf/`（含或不含 `.pdf` 后缀，包含带版本号的 id）以及 `/html/` 下的 HTML 渲染页。
- **预印本与索引**：bioRxiv 和 medRxiv、PubMed 的规范形式 `pubmed.ncbi.nlm.nih.gov/<pmid>/` 与旧版路径 `/pubmed/<pmid>`、Europe PMC、Semantic Scholar 的论文页面、通过 `doi.org` 解析的 DOI。
- **出版商**：Nature、Science、ScienceDirect、Springer、PLOS、MDPI、Frontiers、ACM Digital Library、IEEE Xplore、OpenReview、ResearchGate、Cell、The Lancet、NEJM、BMJ、牛津与剑桥大学出版社、Hindawi、Copernicus、SAGE、Taylor & Francis、Wiley、Academia.edu、eLife、ACS、PNAS、Karger、SPIE、BioMed Central、SciELO、APA PsycNet 和 Lens。此外还有 ClinicalTrials.gov 的研究记录和 Connected Papers 图谱。
- **人物**：Google Scholar 个人资料（`citations?user=…`）、ORCID 记录、Semantic Scholar 作者页面、ResearchGate 主页。

形似的主机（`arxiv.org.evil.test`）和非论文路由（arXiv 的 `/list/` 索引页、空的出版商根页面）会被刻意拒绝，而每一项论文操作都由回归测试验证，这些测试对 Chrome 和 Firefox 版本的模块以完全相同的方式运行。

## 论文页面上的六个操作

| 按钮 | 作用 |
| --- | --- |
| **总结这篇论文** | 读取页面或 PDF，返回研究问题、方法、带有具体数字的主要结果，以及作者声明的局限性——若存在撤稿或编辑部公告，则以其开头。在 arXiv 上，prompt 已经知道 PDF 和 export-API 端点，因此省去了四处摸索。 |
| **研究作者** | 这是我们被反复要求的那个。它先提取作者列表，然后对每位作者优先从公开的 [OpenAlex 作者 API](https://api.openalex.org/authors) 拉取 h-index、总引用数、ORCID 和所属机构，其次使用 [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search)，并搜索每位作者公开的社交和资料页面，从而列出其 Google Scholar、**X/Twitter**、LinkedIn、个人主页和 ORCID 链接。可能属于两位不同研究者的名字会被标注为可能匹配，而不是当作事实呈现。 |
| **检查撤稿与状态** | 参照 Asta/Scite 的撤稿徽章设计：在 OpenAlex 中解析论文（`is_retracted`、`pull_notice_works`），并与 Crossref 的 `updates`/`update-type` 公告交叉核对，然后带链接报告撤稿、更正、勘误和关注声明。如果某个来源没有记录，它会如实说明而不是猜测。 |
| **获取引用与 BibTeX** | 在 arXiv 上从 `arxiv.org/bibtex/<id>` 获取官方 BibTeX。在 DOI 落地页上使用 `doi.org` 的内容协商。其他情况下从可见元数据构建条目，并说明它是推导而来而非抓取而来。 |
| **查找相关与引用论文** | Semantic Scholar 的引用与被引端点，按链接分组，并各用一行说明该工作如何相关。 |
| **查找代码与数据集** | 先看页面内链接——GitHub、Papers with Code、Hugging Face、补充档案——再按 arXiv id 调用 Papers with Code API。每个链接在报告前都会对照论文进行核验。 |

研究者个人资料页面会得到**总结这位研究者**：按页面显示的所属机构、研究领域、h-index 和总引用数，被引最多的论文，以及同样的 OpenAlex/Scholar/X/LinkedIn 资料链接。Google Scholar 搜索结果页会得到**对这些搜索结果排序**，它把预印本与期刊的重复项合并，并建议先读哪篇。

## 为什么优先使用 OpenAlex，而不只是 Semantic Scholar

作者操作的第一版完全依赖 Semantic Scholar。它在一份 arXiv PDF 上的一次真实 trace 说明了问题：agent 同时发起四次作者搜索，两次从共享的未认证池中返回 **HTTP 429**，agent 临时拼出一个格式错误的 OpenAlex 调用，返回 **400**，又重复了一次，最后运行的循环保护在执行到达 Google 或社交主页之前就把它拦下。因此指标现在优先来自 OpenAlex——它可靠，并且在 Semantic Scholar 返回 429 的地方能给出 h-index、引用、ORCID 和所属机构——Semantic Scholar 作为次要来源保留，并有一条明确规则：遇到 429 时，保留 OpenAlex 已给的结果继续前进，绝不重试同一个失败的端点。同样的诚实原则塑造了撤稿检查：绝不凭单一来源就宣布一篇论文没有问题。

## PDF 是最棘手的部分

PDF 标签页是浏览器扩展最糟糕的目标。Chrome 现在在 WebBrain 自己的查看器页面中打开 PDF，而 Firefox 在一个内容脚本无法触及的特权 pdf.js 文档中渲染它们。无论哪种情况，常规的页面探测都返回空，因此朴素的实现恰恰在你最需要建议时不显示任何建议。

两件事解决了这个问题。只要 URL 本身就能标识一份文档——一个 `.pdf`、一条 arXiv `/pdf/` 路由，或 WebBrain 查看器页面包裹的真实 URL（即使被包裹的链接里没有 `.pdf`）——侧边栏就会退回到标签页的 URL 和标题，于是裸 PDF 标签页上也会出现论文操作。而 prompt 依赖 agent 已有的重定向：在 PDF 标签页上，`read_page` 会交接给 `read_pdf`，后者抓取二进制并按页提取文本，使用 `fromPage`/`toPage` 分页。没有可提取文本的扫描版 PDF 会被报告为扫描件，而不是根据文件名悄悄总结。任何其他打开的 PDF——发票、手册、合同——都会得到一个普通的**总结这个 PDF** 操作。

## 默认只读

每项论文操作都在 Ask 模式下运行。不会登录、关注、发消息或做任何修改；prompt 明确说明了这一点，因为“研究作者”离一个在 LinkedIn 上给五位教授发私信的 agent 只差一条糟糕的指令。执行过程读取的一切——页面、PDF 字节、API 响应——都被包装为不可信内容，因此一篇在摘要里偷偷夹带祈使句的论文无法左右 agent。而且由于 prompt 点名了确切的工具调用（OpenAlex 和 Semantic Scholar 端点、arXiv BibTeX 路由），一个小型本地模型无需前沿规划就能执行整个流程。

## 可用性

首批论文操作随 WebBrain 50.9.0 发布，支持 Chrome 和 Firefox。**检查撤稿与状态**需要 50.10.0 或更高版本。#335 的科学部分是分阶段落地的：检测与首批论文操作在 [PR #728](https://github.com/esokullu/webbrain/pull/728)，带社交与 X 链接的 OpenAlex 优先作者研究在 [PR #730](https://github.com/esokullu/webbrain/pull/730)，更广泛出版商覆盖的撤稿与状态检查在 [PR #731](https://github.com/esokullu/webbrain/pull/731)。#335 的 Stripe 部分正另行推进。

如果你常在浏览器里阅读论文，这一排按钮现在应该让你觉得它总算读懂了气氛。
