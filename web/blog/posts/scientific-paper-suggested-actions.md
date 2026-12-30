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

When you start a chat, WebBrain uses the current tab to suggest actions. Recognized papers show six shortcuts and a collapsed **More paper actions** menu. During a conversation, open **Page actions** to find them again.

That context-awareness is the subject of [issue #335](https://github.com/webbrain-one/webbrain/issues/335), and the scientific slice of it is now in the tree. A paper page is one of the most common places where "what would I do with this page?" has a rich answer, and the browser is already sitting on the only copy of the document.

## What counts as a paper

WebBrain checks the tab URL before it reads the paper. The domain and the path both matter. A search page and a paper on the same site can have different menus.

- **alphaXiv** supports individual paper pages, including localized views, versioned arXiv papers and native alphaXiv preprints. The prompts ask the model to distinguish the original paper from reader comments and AI summaries.
- **arXiv** supports abstract, PDF and HTML views under `/abs/`, `/pdf/` and `/html/`, including version numbers.
- **PubMed and PubMed Central** both work. Open a [PubMed record](https://pubmed.ncbi.nlm.nih.gov/9500320/) for the abstract or a [PMC article](https://pmc.ncbi.nlm.nih.gov/articles/PMC8692462/) for the full text. WebBrain also recognizes PMC article PDFs, older NCBI links under `/pmc/articles/` and `/pubmed/`, and Europe PMC records.
- **Preprints** include bioRxiv and medRxiv papers with either DOI prefix (`10.1101` or `10.64898`), eLife reviewed preprints, Copernicus preprints, Research Square and Preprints.org.
- **Research platforms** include OpenReview forums and paper PDFs, Semantic Scholar papers, ResearchGate publications, Academia.edu papers, Connected Papers graphs, APA PsycNet records and DOI links on `doi.org`.
- **Conference proceedings** include [ACL Anthology](https://aclanthology.org/N19-1423/), [PMLR](https://proceedings.mlr.press/v119/chen20j.html), NeurIPS and CVF Open Access. Open the paper or its main PDF. Conference programs and supplementary files have different menus.
- **Working papers** include [NBER papers](https://www.nber.org/papers/w25719) and SSRN records. On SSRN, keep the numeric `abstract_id` in the link.
- **Medical journals** include JAMA Network full articles, The Lancet, NEJM, BMJ and BioMed Central.
- **Other publishers and repositories** include Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, ACM Digital Library, IEEE Xplore, Physical Review (APS), Cell, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, eLife, ACS, PNAS, Karger, SPIE, SciELO and Lens. WebBrain recognizes specific article, full-text, DOI and PDF paths on these sites.

On **PLOS**, open the article or its printable PDF. Keep the `?id=10.1371/…` part of the address when sharing a link. It tells WebBrain which paper you mean. The menu also recognizes Oxford Academic abstract pages, MDPI articles with an X in the journal identifier, and both classic and Brazilian SciELO article links.

If you opened a single figure on PMC or a supplementary file on PLOS, go back to the main article for the complete menu. A publisher may show only an abstract. WebBrain can work with the text you can access.

Google Scholar search results and author profiles have separate suggestions. ClinicalTrials.gov study records retain the six original shortcuts. PubChem compound records and PDFs from unrelated sites have their own actions.

## The six main actions on a paper page

| Pill | What it does |
| --- | --- |
| **Summarize this paper** | Reads the page or PDF and returns the research question, the method, headline results with concrete numbers, and the authors' stated limitations — and leads with a retraction or editorial notice when one exists. On arXiv the prompt already knows the PDF and export-API endpoints, so it skips the wandering. |
| **Research the authors** | The one we kept asking for. It extracts the author list, then for each author pulls h-index, citation totals, ORCID and affiliations from the public [OpenAlex author API](https://api.openalex.org/authors) first and [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) second, and searches each author's public social and profile pages so it can list their Google Scholar, **X/Twitter**, LinkedIn, homepage and ORCID links. A name that could belong to two different researchers is labeled a possible match rather than presented as fact. |
| **Check retraction & status** | Modeled on the Asta/Scite retraction badges: resolves the paper in OpenAlex (`is_retracted`, `pull_notice_works`) and cross-checks Crossref's `updates`/`update-type` notices, then reports retractions, corrections, errata and expressions of concern with links. If a source has no record it says so instead of guessing. |
| **Get citation & BibTeX** | On arXiv it fetches the official BibTeX from `arxiv.org/bibtex/<id>`. On a DOI landing it uses `doi.org` content negotiation. Elsewhere it builds the entry from visible metadata and says it was derived rather than fetched. |
| **Find related & citing papers** | Semantic Scholar's citations and references endpoints, grouped with links and one line each on how the work relates. |
| **Find code & datasets** | On-page links first — GitHub, Papers with Code, Hugging Face, supplementary archives — then the Papers with Code API by arXiv id. Every link is checked against the paper before it is reported. |

Researcher profile pages get **Summarize this researcher**: affiliation, areas, h-index and citation totals as shown, the most-cited papers, and the same OpenAlex/Scholar/X/LinkedIn profile links. A Google Scholar search page gets **Rank these search results**, which folds preprint/journal duplicates together and recommends what to read first.

## Check the evidence with /paper and /lit

Open [Attention Is All You Need](https://arxiv.org/pdf/1706.03762v7) and type `/paper --verify Table 2, ConvS2S Ensemble [9], EN-DE`. The paper reports 26.36 BLEU. The cited [second version of the source](https://arxiv.org/pdf/1705.03122v2#page=7) agrees. The [third version](https://arxiv.org/pdf/1705.03122v3#page=7) reports 26.43. Check the version in the bibliography before treating the difference as an error.

You can also select a claim and choose **More → Verify this claim**. This sends the selection to your chosen model and lets it read the page and consult public sources. Look for the linked evidence and check whether the model could read the full text.

Try `/paper --review` for a critique or `/paper --audit` to compare a paper with its public code. The audit reads files without running them. For a broader question, try `/lit attention in machine translation` or `/lit --author Ashish Vaswani`. Use `/paper --help` and `/lit --help` to see all options.

## More ways to check a paper

Expand **More paper actions** under the six shortcuts. Each option starts a read-only question.

- **Chart results against top baselines** asks for a compact text chart using the strongest comparable result for each benchmark. Check that the methods used the same dataset, split and metric. A table can show values that would make a misleading bar chart.
- **Make a reproduction checklist** identifies the data, code, settings, controls and expected results. It flags details the authors left out. It does not run the experiment.
- **Build a five-paper reading path** asks for five other papers in a useful order, with a reason to read each. You may get fewer if the model cannot verify enough distinct sources.
- **Who tested or challenged the main claim?** looks for later work that examined the claim directly. A citation alone tells you very little about whether the result held up.

The last two questions can use a public identifier or published title to query research indexes. Check the linked evidence yourself, especially when only abstracts are available. See [WebBrain and alphaXiv compared for research reading](/ai-research-assistant/#webbrain-vs-alphaxiv).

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
