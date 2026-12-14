---
title: >
  WebBrain now reads papers with you: suggested actions for arXiv, PubMed, and PDFs
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Open an arXiv preprint, a PubMed abstract, or a paper PDF and WebBrain's side panel now offers one-click actions: summarize the paper, research its authors with h-indexes and social profiles, check whether it has been retracted, grab the BibTeX, find related work, and locate the code. It works on open PDFs too.
excerpt: >
  WebBrain's suggested-action pills now recognize research papers on arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview and major publishers. One click summarizes the paper, digs into every author's h-index and LinkedIn or X profile, checks for retractions and corrections, pulls the BibTeX, finds citing work, or locates the code — even when the paper is open as a bare PDF.
titleTag: >
  Suggested actions for arXiv, PubMed, and paper PDFs — WebBrain Blog
ogTitle: >
  WebBrain reads papers: arXiv, PubMed and PDF suggested actions
ogDescription: >
  One-click paper summaries, author h-index and social research, retraction and notice checks, BibTeX, related work, and code links — on paper pages and open PDFs, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads papers with you
twitterDescription: >
  Open an arXiv page or paper PDF and get one-click summaries, author h-index and social profiles, a retraction check, BibTeX, related work, and code links. Chrome and Firefox.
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
  **PubMed lists two retraction notices for the same paper.** Which one withdrew the entire study? Here’s how to check in WebBrain before you save or cite it.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Check a paper’s retraction status in WebBrain on PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Watch the 30-second PubMed demo</a>
    </video>
    <figcaption id="demo-caption">30 seconds · English captions · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Open the paper on PubMed</a></figcaption>
  </figure>

  Open an arXiv preprint, a PubMed record, or a paper PDF. Choose **Check retraction &amp; status** in the WebBrain side panel to look for retractions, corrections, and expressions of concern. Follow the links in the answer to read the notices yourself.

  You can also look up the authors’ ORCID iDs and h-indexes, export a BibTeX citation, summarize the paper, find related work, or look for the code and datasets.
---

## Suggested actions are context, not clutter

When the WebBrain side panel opens on a fresh conversation, it reads the current tab and offers suggested actions as pills — up to four, or six on a paper or PDF tab so nothing useful gets dropped. A Google Meet call gets *Record this meeting*. A GitHub pull request gets *Review this pull request*. A product page on a known merchant gets *Find coupon codes*. A LinkedIn profile gets *Research this person*.

That context-awareness is the subject of [issue #335](https://github.com/webbrain-one/webbrain/issues/335), and the scientific slice of it is now in the tree. A paper page is one of the most common places where "what would I do with this page?" has a rich answer, and the browser is already sitting on the only copy of the document.

## What counts as a paper

The detection is URL-shaped, so it works before anything is scraped:

- **arXiv**: `/abs/`, `/pdf/` (with or without the `.pdf` suffix, versioned ids included) and the HTML renderings under `/html/`.
- **Preprints and indexes**: bioRxiv and medRxiv, PubMed in both its canonical `pubmed.ncbi.nlm.nih.gov/<pmid>/` form and the legacy `/pubmed/<pmid>` path, Europe PMC, Semantic Scholar paper pages, DOIs resolved through `doi.org`.
- **Publishers**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet and Lens. Plus ClinicalTrials.gov study records and Connected Papers graphs.
- **People**: Google Scholar profiles (`citations?user=…`), ORCID records, Semantic Scholar author pages, ResearchGate profiles.

Lookalike hosts (`arxiv.org.evil.test`) and non-paper routes (an arXiv `/list/` index, a bare publisher root) are deliberately rejected, and every paper action is verified by regression tests that run identically against the Chrome and Firefox copies of the module.

## The six actions on a paper page

| Pill | What it does |
| --- | --- |
| **Summarize this paper** | Reads the page or PDF and returns the research question, the method, headline results with concrete numbers, and the authors' stated limitations — and leads with a retraction or editorial notice when one exists. On arXiv the prompt already knows the PDF and export-API endpoints, so it skips the wandering. |
| **Research the authors** | The one we kept asking for. It extracts the author list, then for each author pulls h-index, citation totals, ORCID and affiliations from the public [OpenAlex author API](https://api.openalex.org/authors) first and [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) second, and searches each author's public social and profile pages so it can list their Google Scholar, **X/Twitter**, LinkedIn, homepage and ORCID links. A name that could belong to two different researchers is labeled a possible match rather than presented as fact. |
| **Check retraction & status** | Modeled on the Asta/Scite retraction badges: resolves the paper in OpenAlex (`is_retracted`, `pull_notice_works`) and cross-checks Crossref's `updates`/`update-type` notices, then reports retractions, corrections, errata and expressions of concern with links. If a source has no record it says so instead of guessing. |
| **Get citation & BibTeX** | On arXiv it fetches the official BibTeX from `arxiv.org/bibtex/<id>`. On a DOI landing it uses `doi.org` content negotiation. Elsewhere it builds the entry from visible metadata and says it was derived rather than fetched. |
| **Find related & citing papers** | Semantic Scholar's citations and references endpoints, grouped with links and one line each on how the work relates. |
| **Find code & datasets** | On-page links first — GitHub, Papers with Code, Hugging Face, supplementary archives — then the Papers with Code API by arXiv id. Every link is checked against the paper before it is reported. |

Researcher profile pages get **Summarize this researcher**: affiliation, areas, h-index and citation totals as shown, the most-cited papers, and the same OpenAlex/Scholar/X/LinkedIn profile links. A Google Scholar search page gets **Rank these search results**, which folds preprint/journal duplicates together and recommends what to read first.

## Why OpenAlex first, not just Semantic Scholar

The first version of the author action leaned entirely on Semantic Scholar. A real trace of it on an arXiv PDF told the story: the agent fired four author searches at once, two came back **HTTP 429** from the shared unauthenticated pool, the agent improvised a malformed OpenAlex call that returned **400**, repeated it, and the run's loop guard stopped it before it ever reached Google or social profiles. So the metrics now come from OpenAlex first — it is reliable and returns h-index, citations, ORCID and affiliation where Semantic Scholar 429s — with Semantic Scholar kept as a secondary source and an explicit rule: on a 429, keep what OpenAlex gave you and move on, and never retry the same failing endpoint. The same honesty rule shapes the retraction check: a paper is never declared clean from a single source.

## PDFs are the tricky part

A PDF tab is the worst possible target for a browser extension. Chrome now opens PDFs in WebBrain's own viewer page, and Firefox renders them in a privileged pdf.js document that content scripts cannot reach. Either way, the usual page probe returns nothing, so a naive implementation shows no suggestions exactly when you most want them.

Two things fix it. The side panel falls back to the tab's URL and title whenever the URL itself identifies a document — a `.pdf`, an arXiv `/pdf/` route, or WebBrain's viewer page wrapping the real URL even when the wrapped link has no `.pdf` in it — so paper actions appear on a bare PDF tab. And the prompts lean on the agent's existing redirect: `read_page` on a PDF tab hands off to `read_pdf`, which fetches the binary and extracts text per page, paginating with `fromPage`/`toPage`. A scanned PDF with no extractable text is reported as scanned instead of silently summarized from the filename. Any other open PDF — an invoice, a manual, a contract — gets a plain **Summarize this PDF** action.

## Read-only by default

Every paper action runs in Ask mode. Nothing signs in, follows, messages, or mutates; the prompts say so explicitly, because "research the authors" is one bad instruction away from an agent that DMs five professors on LinkedIn. Everything the run reads — the page, the PDF bytes, the API responses — is wrapped as untrusted content, so a paper whose abstract sneaks in imperative prose cannot steer the agent. And because the prompts name the exact tool calls (the OpenAlex and Semantic Scholar endpoints, the arXiv BibTeX route), a small local model can execute the whole flow without a frontier plan.

## Availability

The first paper actions shipped in WebBrain 50.9.0 for Chrome and Firefox. **Check retraction &amp; status** requires 50.10.0 or later. The scientific slice of #335 landed in stages: the detection and the first paper actions in [PR #728](https://github.com/esokullu/webbrain/pull/728), the OpenAlex-first author research with social and X links in [PR #730](https://github.com/esokullu/webbrain/pull/730), and the retraction/status check with wider publisher coverage in [PR #731](https://github.com/esokullu/webbrain/pull/731). The Stripe slice of #335 is being picked up separately.

If you read papers in the browser, the pill row should now feel like it finally read the room.
