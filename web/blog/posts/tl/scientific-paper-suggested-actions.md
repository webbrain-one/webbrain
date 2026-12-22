---
title: >
  Binabasa na ng WebBrain ang mga paper kasama mo: mga mungkahing aksyon para sa arXiv, PubMed, at PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Buksan ang isang preprint sa arXiv, abstract sa PubMed, o PDF ng paper at nag-aalok na ang side panel ng WebBrain ng mga one-click na aksyon: i-summarize ang paper, panagutin ang mga may-akda na may h-index at social profile, tingnan kung itinaulid ito, kunin ang BibTeX, humanap ng kaugnay na gawa, at matuklasan ang code. Gumagana rin ito sa mga bukas na PDF.
excerpt: >
  Kinikilala na ng mga suggested-action pill ng WebBrain ang mga research paper sa arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview at mga pangunahing publisher. Isang click ang nagbubuod ng paper, humuhukay sa h-index ng bawat may-akda at kanilang LinkedIn o X profile, nagsusuri ng mga pagtaulid at pagwawasto, hinahatak ang BibTeX, naghahanap ng mga gumamit sa pagsipi, o matuklasan ang code — kahit ang paper ay bukas bilang isang simpleng PDF.
titleTag: >
  Mga mungkahing aksyon para sa arXiv, PubMed, at PDF ng mga paper - WebBrain Blog
ogTitle: >
  Binabasa ng WebBrain ang mga paper: suggested actions para sa arXiv, PubMed at PDF
ogDescription: >
  Mga one-click na buod ng paper, pananaliksik sa h-index at social ng may-akda, pagsusuri ng pagtaulid at notis, BibTeX, kaugnay na gawa, at mga link sa code — sa mga page ng paper at bukas na PDF, sa Chrome at Firefox.
twitterTitle: >
  Binabasa na ng WebBrain ang mga paper kasama mo
twitterDescription: >
  Buksan ang isang arXiv page o PDF ng paper at makakuha ng one-click na buod, h-index at social profile ng may-akda, pagsusuri ng pagtaulid, BibTeX, kaugnay na gawa, at mga link sa code. Chrome at Firefox.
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
  **May listahan ng dalawang notis ng pagtaulid ang PubMed para sa iisang paper.** Alin ang bumura sa buong pag-aaral? Ganito ang pagsusuri sa WebBrain bago mo i-save o i-cite ito.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Suriin ang katayuan ng pagtaulid ng isang paper sa WebBrain sa PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Panoorin ang 30-segundong demo ng PubMed</a>
    </video>
    <figcaption id="demo-caption">30 segundo · Mga caption sa English · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Buksan ang paper sa PubMed</a></figcaption>
  </figure>

  Buksan ang isang preprint sa arXiv, record sa PubMed, o PDF ng paper. Pumili ng **Suriin ang pagtaulid &amp; katayuan** sa side panel ng WebBrain upang hanapin ang mga pagtaulid, pagwawasto, at mga pagpapahayag ng pag-aalala. Sundin ang mga link sa sagot upang basahin mo mismo ang mga notis.

  Maaari mo ring hanapin ang mga iD ORCID at h-index ng mga may-akda, mag-export ng citation BibTeX, i-summarize ang paper, humanap ng kaugnay na gawa, o maghanap ng code at datasets.
---

## Ang mga mungkahing aksyon ay konteksto, hindi kalat

Kapag nabubuksan ang side panel ng WebBrain sa isang bagong usapan, binabasa nito ang kasalukuyang tab at nag-aalok ng mga mungkahing aksyon bilang mga pill — hanggang apat, o anim sa isang tab ng paper o PDF upang walang kapaki-pakinabang ang mawala. Isang tawag sa Google Meet ay makakakuha ng *I-rekord ang pulong na ito*. Isang pull request sa GitHub ay makakakuha ng *I-review ang pull request na ito*. Isang product page sa isang kilalang merchant ay makakakuha ng *Maghanap ng coupon code*. Isang profile sa LinkedIn ay makakakuha ng *Panagutin ang taong ito*.

Ang kamalayan sa kontekstong iyon ang paksa ng [issue #335](https://github.com/webbrain-one/webbrain/issues/335), at ang siyensyang bahagi nito ay nasa tree na. Ang page ng paper ay isa sa mga pinakakaraniwang lugar kung saan mayaman ang sagot sa "ano ang gagawin ko sa page na ito?", at nakaupo na ang browser sa tanging kopya ng dokumento.

## Ano ang itinuturing na paper

Ang pagtukoy ay hugis-URL, kaya gumagana ito bago pa man i-scraper ang kahit ano:

- **arXiv**: `/abs/`, `/pdf/` (may o walang `.pdf` suffix, kasama ang mga versioned id) at ang mga HTML rendering sa ilalim ng `/html/`.
- **Preprints at indexes**: bioRxiv at medRxiv, PubMed sa parehong kanonikal na anyo `pubmed.ncbi.nlm.nih.gov/<pmid>/` at ang legacy na path `/pubmed/<pmid>`, Europe PMC, mga page ng paper sa Semantic Scholar, mga DOI na na-resolve sa pamamagitan ng `doi.org`.
- **Mga publisher**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet at Lens. Kasama na rin ang mga record ng pag-aaral sa ClinicalTrials.gov at mga graph sa Connected Papers.
- **Mga tao**: mga profile sa Google Scholar (`citations?user=…`), mga record ng ORCID, mga page ng may-akda sa Semantic Scholar, mga profile sa ResearchGate.

Sinasadyang tumatanggi ang mga host na kamukha (`arxiv.org.evil.test`) at ang mga route na hindi paper (isang index na `/list/` ng arXiv, isang hubad na root ng publisher), at bawat aksyon sa paper ay beripikado ng mga regression test na tumatakbo nang pareho sa mga kopya ng module sa Chrome at Firefox.

## Ang anim na aksyon sa isang page ng paper

| Pill | Ano ang ginagawa nito |
| --- | --- |
| **I-summarize ang paper na ito** | Binabasa ang page o PDF at ibinabalik ang tanong sa pananaliksik, ang pamamaraan, ang mga pangunahing resulta na may tiyak na mga numero, at ang mga limitation na ipinahayag ng mga may-akda — at nangunguna ang pagtaulid o editoryal na notis kung meron. Sa arXiv alam na ng prompt ang PDF at mga endpoint ng export-API, kaya iniiwasan ang paglibot-libot. |
| **Panagutin ang mga may-akda** | Ito ang patuloy naming hinihiling. Kinukuha nito ang listahan ng mga may-akda, tapos para sa bawat may-akda hinahatak ang h-index, kabuuang pagsipi, ORCID at affiliation mula sa pampublikong [OpenAlex author API](https://api.openalex.org/authors) una at [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) pangalawa, at hinahanap ang mga pampublikong social at profile page ng bawat may-akda upang mailista ang kanilang Google Scholar, **X/Twitter**, LinkedIn, homepage at ORCID link. Ang pangalang maaaring pag-aarian ng dalawang magkaibang researcher ay tinutukoy bilang posibleng tugma sa halip na ipakita bilang katotohanan. |
| **Suriin ang pagtaulid & katayuan** | Inilalarawan batay sa mga badge ng pagtaulid ng Asta/Scite: naa-resolve ang paper sa OpenAlex (`is_retracted`, `pull_notice_works`) at cross-check ang mga notis na `updates`/`update-type` ng Crossref, tapos iniuulat ang mga pagtaulid, pagwawasto, errata at mga pagpapahayag ng pag-aalala na may mga link. Kung walang record ang isang source, sinasabi ito sa halip na humula. |
| **Kunin ang citation & BibTeX** | Sa arXiv hinahatak ang opisyal na BibTeX mula sa `arxiv.org/bibtex/<id>`. Sa isang DOI landing ginagamit ang content negotiation ng `doi.org`. Sa ibang lugar binubuo ang entry mula sa nakikitang metadata at sinasabi na ito ay derived sa halip na fetched. |
| **Humanap ng kaugnay at sinusiping paper** | Mga endpoint ng citations at references ng Semantic Scholar, pinagrupo na may mga link at isang linya bawat isa tungkol sa kung paano kaugnay ang gawa. |
| **Hanapin ang code & datasets** | Mga link sa page una — GitHub, Papers with Code, Hugging Face, mga supplementary archive — tapos ang Papers with Code API ayon sa arXiv id. Bawat link ay sinusuri laban sa paper bago ito iniulat. |

Ang mga page ng profile ng researcher ay nakakakuha ng **I-summarize ang researcher na ito**: affiliation, mga larangan, h-index at kabuuang pagsipi na ipinapakita, ang pinaka-sinusiping paper, at ang parehong mga link sa profile ng OpenAlex/Scholar/X/LinkedIn. Ang isang search page ng Google Scholar ay nakakakuha ng **I-rank ang mga resultang ito ng paghahanap**, na pinagsasama ang mga kopya ng preprint/journal at inirerekomenda ang unang babasahin.

## Bakit OpenAlex muna, hindi lang Semantic Scholar

Ang unang bersyon ng aksyon ng may-akda ay umasa buo sa Semantic Scholar. Isang tunay na trace nito sa isang PDF ng arXiv ang nagsalaysay: pinalusot ng agent ang apat na paghahanap ng may-akda nang sabay, dalawa ang bumalik na **HTTP 429** mula sa shared na di-patunayang pool, improvised ng agent ang isang masamangpormang OpenAlex call na bumalik ng **400**, inulit ito, at hininto ng loop guard ng run bago pa man makarating sa Google o social profile. Kaya ang mga metrics ay galing na sa OpenAlex muna — maaasahan ito at nagbabalik ng h-index, citations, ORCID at affiliation kung saan 429 ang Semantic Scholar — na may Semantic Scholar bilang pangalawang source at isang tahasang panuntunan: sa 429, panatilihin ang ibinigay ng OpenAlex at magpatuloy, at huwag kailanman ulitin ang parehong failing endpoint. Ang parehong panuntunan ng pagiging tapat ang humuhubog sa pagsusuri ng pagtaulid: hindi kailanman idineklara na malinis ang isang paper mula sa iisang source.

## Ang mga PDF ang mahirap na bahagi

Ang isang PDF tab ang pinakamasamang target para sa isang browser extension. Binubuksan na ng Chrome ang mga PDF sa sariling viewer page ng WebBrain, at ini-render ng Firefox ang mga ito sa isang privileged na pdf.js document na hindi maabot ng content scripts. Kahit alin, walang ibinabalik ang karaniwang page probe, kaya isang naive na implementation ang walang ipinapakitang mungkahi sa eksaktong kailan mo pinaka nais ito.

Dalawang bagay ang nag-aayos nito. Bumabalik ang side panel sa URL at pamagat ng tab kapag ang URL mismo ang nakikilala ng dokumento — isang `.pdf`, isang route na `/pdf/` ng arXiv, o ang viewer page ng WebBrain na bumabalot sa tunay na URL kahit walang `.pdf` ang balot na link — kaya lumilitaw ang mga aksyon sa paper sa isang hubad na PDF tab. At umaasa ang mga prompt sa umiiral na redirect ng agent: ang `read_page` sa isang PDF tab ay nagpapasa sa `read_pdf`, na humahatak ng binary at nag-e-extract ng teksto kada pahina, na nagpa-pahina gamit ang `fromPage`/`toPage`. Ang isang naka-scan na PDF na walang nae-extract na teksto ay iniulat bilang naka-scan sa halip na tahimik na buodin mula sa filename. Ang kahit anong ibang bukas na PDF — isang invoice, manual, kontrata — ay nakakakuha ng karaniwang aksyon na **I-summarize ang PDF na ito**.

## Basahin lamang ang default

Gumaganang nasa Ask mode ang bawat aksyon sa paper. Walang nag-sign in, sumusunod, nag-memessage, o nagbabago; sinasabi ito ng mga prompt nang tahasan, dahil ang "panagutin ang mga may-akda" ay isang masamang tagubilin na lamang mula sa isang agent na nag-DM sa limang propesor sa LinkedIn. Ang lahat ng binabasa ng run — ang page, ang mga byte ng PDF, ang mga sagot ng API — ay binabalot bilang di-pinagkakatiwalaang nilalaman, kaya ang isang paper na pumasok sa utos na prosa ang abstract ay hindi makakapag-adya ng agent. At dahil tinatawag ng mga prompt ang eksaktong mga tool call (ang mga endpoint ng OpenAlex at Semantic Scholar, ang route ng BibTeX ng arXiv), kayang tumakbo ng isang maliliit na lokal na model ng buong daloy nang walang frontier plan.

## Pagkakavailable

Nailunsad ang mga unang aksyon sa paper sa WebBrain 50.9.0 para sa Chrome at Firefox. Nangangailangan ang **Suriin ang pagtaulid &amp; katayuan** ng 50.10.0 o mas bago. Dumaong ang siyensyang bahagi ng #335 sa mga yugto: ang pagtukoy at ang mga unang aksyon sa paper sa [PR #728](https://github.com/esokullu/webbrain/pull/728), ang pananaliksik ng may-akda na OpenAlex-muna na may mga link sa social at X sa [PR #730](https://github.com/esokullu/webbrain/pull/730), at ang pagsusuri ng pagtaulid/katayuan na may mas malawak na saklaw ng publisher sa [PR #731](https://github.com/esokullu/webbrain/pull/731). Ang bahagi ng Stripe sa #335 ay hiwalay na tinatanggap.

Kung nagbabasa ka ng mga paper sa browser, dapat na pakiramdam mo na wakas nang maunawaan ng hanay ng mga pill ang sitwasyon.
