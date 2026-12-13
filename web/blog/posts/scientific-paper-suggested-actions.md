---
title: >
  WebBrain now reads papers with you: suggested actions for arXiv, PubMed, and PDFs
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 5 min read
description: >
  Open an arXiv preprint, a PubMed abstract, or a paper PDF and WebBrain's side panel now offers one-click actions: summarize the paper, research its authors with h-indexes and LinkedIn profiles, grab the BibTeX, find related work, and locate the code. It works on open PDFs too.
excerpt: >
  WebBrain's suggested-action pills now recognize research papers on arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview and major publishers. One click summarizes the paper, digs into every author's h-index and LinkedIn, pulls the BibTeX, finds citing work, or locates the code — even when the paper is open as a bare PDF.
titleTag: >
  Suggested actions for arXiv, PubMed, and paper PDFs — WebBrain Blog
ogTitle: >
  WebBrain reads papers: arXiv, PubMed and PDF suggested actions
ogDescription: >
  One-click paper summaries, author h-index and LinkedIn research, BibTeX, related work, and code links — on paper pages and open PDFs, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads papers with you
twitterDescription: >
  Open an arXiv page or paper PDF and get one-click summaries, author h-index and LinkedIn research, BibTeX, related work, and code links. Chrome and Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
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
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Open an arXiv preprint, a PubMed record, or a paper PDF, and the side panel now offers a row of one-click actions built for that exact page:** summarize the paper, research its authors, get a citation and BibTeX entry, find related and citing work, and locate the code and datasets. The flagship is the author action: WebBrain reads the author list off the page or out of the PDF, then pulls h-indexes, citation counts and affiliations from the public Semantic Scholar API and follows up Google Scholar, LinkedIn, ORCID and institutional pages, handing you a per-author summary with links. It is all read-only, it mirrors across Chrome and Firefox, and it keeps working when the paper is nothing but an open PDF with no scrapeable DOM.
---

## Suggested actions are context, not clutter

When the WebBrain side panel opens on a fresh conversation, it reads the current tab and offers suggested actions as pills — up to four, or five on a paper or PDF tab so nothing useful gets dropped. A Google Meet call gets *Record this meeting*. A GitHub pull request gets *Review this pull request*. A product page on a known merchant gets *Find coupon codes*. A LinkedIn profile gets *Research this person*.

That context-awareness is the subject of [issue #335](https://github.com/webbrain-one/webbrain/issues/335), and the scientific slice of it is now in the tree. A paper page is one of the most common places where "what would I do with this page?" has a rich answer, and the browser is already sitting on the only copy of the document.

## What counts as a paper

The detection is URL-shaped, so it works before anything is scraped:

- **arXiv**: `/abs/`, `/pdf/` (with or without the `.pdf` suffix, versioned ids included) and the HTML renderings under `/html/`.
- **Preprints and indexes**: bioRxiv and medRxiv, PubMed in both its canonical `pubmed.ncbi.nlm.nih.gov/<pmid>/` form and the legacy `/pubmed/<pmid>` path, Europe PMC, Semantic Scholar paper pages, DOIs resolved through `doi.org`.
- **Publishers**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu.
- **People**: Google Scholar profiles (`citations?user=…`), ORCID records, Semantic Scholar author pages, ResearchGate profiles.

Lookalike hosts (`arxiv.org.evil.test`) and non-paper routes (an arXiv `/list/` index) are deliberately rejected, and every paper action is verified by regression tests that run identically against the Chrome and Firefox copies of the module.

## The five actions on a paper page

| Pill | What it does |
| --- | --- |
| **Summarize this paper** | Reads the page or PDF and returns the research question, the method, headline results with concrete numbers, and the authors' stated limitations. On arXiv the prompt already knows the PDF and export-API endpoints, so it skips the wandering. |
| **Research the authors** | The one we kept asking for. It extracts the author list, then for each author pulls h-index, citation totals and affiliations from the [Semantic Scholar Graph API](https://api.semanticscholar.org/graph/v1/author/search) and follows Google Scholar, LinkedIn, ORCID or institutional pages. You get a per-author summary with links, and a name that could belong to two different researchers is labeled as a possible match rather than presented as fact. |
| **Get citation & BibTeX** | On arXiv it fetches the official BibTeX from `arxiv.org/bibtex/<id>`. On a DOI landing it uses `doi.org` content negotiation. Elsewhere it builds the entry from visible metadata and says it was derived rather than fetched. |
| **Find related & citing papers** | Semantic Scholar's citations and references endpoints, grouped with links and one line each on how the work relates. |
| **Find code & datasets** | On-page links first — GitHub, Papers with Code, Hugging Face, supplementary archives — then the Papers with Code API by arXiv id. Every link is checked against the paper before it is reported. |

Researcher profile pages get **Summarize this researcher**: affiliation, areas, h-index and citation totals as shown, and the most-cited papers, cross-checked against the author API when the profile itself lacks metrics. A Google Scholar search page gets **Rank these search results**, which folds preprint/journal duplicates together and recommends what to read first.

## PDFs are the tricky part

A PDF tab is the worst possible target for a browser extension. Chrome now opens PDFs in WebBrain's own viewer page, and Firefox renders them in a privileged pdf.js document that content scripts cannot reach. Either way, the usual page probe returns nothing, so a naive implementation shows no suggestions exactly when you most want them.

Two things fix it. The side panel falls back to the tab's URL and title whenever the URL itself identifies a document — a `.pdf`, an arXiv `/pdf/` route, or WebBrain's viewer page wrapping the real URL — so paper actions appear on a bare PDF tab. And the prompts lean on the agent's existing redirect: `read_page` on a PDF tab hands off to `read_pdf`, which fetches the binary and extracts text per page, paginating with `fromPage`/`toPage`. A scanned PDF with no extractable text is reported as scanned instead of silently summarized from the filename. Any other open PDF — an invoice, a manual, a contract — gets a plain **Summarize this PDF** action.

## Read-only by default

Every paper action runs in Ask mode. Nothing signs in, follows, messages, or mutates; the prompts say so explicitly, because "research the authors" is one bad instruction away from an agent that DMs five professors on LinkedIn. Everything the run reads — the page, the PDF bytes, the API responses — is wrapped as untrusted content, so a paper whose abstract sneaks in imperative prose cannot steer the agent. And because the prompts name the exact tool calls (the Semantic Scholar endpoints, the arXiv BibTeX route), a small local model can execute the whole flow without a frontier plan.

## Availability

Chrome and Firefox, in the next release. The change lands as [PR #728](https://github.com/esokullu/webbrain/pull/728) against `esokullu/webbrain`, with the detection, the five paper actions, the researcher and search variants, the PDF fallback, and their regression tests in one slice of #335 — the Stripe slice is being picked up separately.

If you read papers in the browser, the pill row should now feel like it finally read the room.
