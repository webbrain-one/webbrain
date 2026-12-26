---
title: >
  WebBrain leest nu papers met u mee: voorgestelde acties voor arXiv, PubMed en PDFs
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Open een arXiv-preprint, een PubMed-abstract of een paper-PDF en het zijpaneel van WebBrain biedt nu acties met één klik: vat de paper samen, onderzoek de auteurs met h-index en sociale profielen, controleer of de paper is ingetrokken, haal de BibTeX op, vind verwant werk en localiseer de code. Het werkt ook bij geopende PDFs.
excerpt: >
  De pillen voor voorgestelde acties van WebBrain herkennen nu onderzoekspapers op arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview en grote uitgevers. Eén klik vat de paper samen, duikt in de h-index en het LinkedIn- of X-profiel van elke auteur, controleert op intrekkingen en correcties, haalt de BibTeX op, vindt citerend werk of localiseert de code — zelfs wanneer de paper als kale PDF geopend is.
titleTag: >
  Voorgestelde acties voor arXiv, PubMed en paper-PDFs - WebBrain-blog
ogTitle: >
  WebBrain leest papers: voorgestelde acties voor arXiv, PubMed en PDFs
ogDescription: >
  Papersamenvattingen met één klik, h-index en sociaal onderzoek van auteurs, controles op intrekkingen en kennisgevingen, BibTeX, verwant werk en codelinks — op paperpagina's en geopende PDFs, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu papers met u mee
twitterDescription: >
  Open een arXiv-pagina of paper-PDF en krijg samenvattingen met één klik, h-index en sociale profielen van auteurs, een intrekkingscontrole, BibTeX, verwant werk en codelinks. Chrome en Firefox.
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
  **PubMed toont twee intrekkingskennisgevingen voor dezelfde paper.** Welke trok de hele studie in? Zo controleert u het in WebBrain voordat u de paper opslaat of citeert.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Controleer de intrekkingsstatus van een paper in WebBrain op PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Bekijk de PubMed-demo van 30 seconden</a>
    </video>
    <figcaption id="demo-caption">30 seconden · Engelse ondertiteling · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Open de paper op PubMed</a></figcaption>
  </figure>

  Open een arXiv-preprint, een PubMed-record of een paper-PDF. Kies **Intrekkings- en statuscontrole** in het zijpaneel van WebBrain om te zoeken naar intrekkingen, correcties en uitingen van bezorgdheid. Volg de links in het antwoord om de kennisgevingen zelf te lezen.

  U kunt ook de ORCID-iD's en h-indexen van de auteurs opzoeken, een BibTeX-citatie exporteren, de paper samenvatten, verwant werk vinden of zoeken naar de code en datasets.
---

## Voorgestelde acties zijn context, geen ruis

Wanneer het zijpaneel van WebBrain opent in een nieuw gesprek, leest het het huidige tabblad en biedt het voorgestelde acties als pillen — maximaal vier, of zes op een paper- of PDF-tabblad zodat niets bruikbaars verloren gaat. Een Google Meet-oproep krijgt *Neem deze vergadering op*. Een GitHub pull request krijgt *Beoordeel dit pull request*. Een productpagina bij een bekende webshop krijgt *Vind kortingscodes*. Een LinkedIn-profiel krijgt *Onderzoek deze persoon*.

Die contextgevoeligheid is het onderwerp van [issue #335](https://github.com/webbrain-one/webbrain/issues/335), en het wetenschappelijke deel ervan zit nu in de broncode. Een paperpagina is een van de meest voorkomende plekken waar 'wat zou ik met deze pagina doen?' een rijk antwoord heeft, en de browser heeft al de enige kopie van het document in handen.

## Wat telt als een paper

De herkenning werkt op URL-vorm, dus nog voordat er iets wordt uitgelezen:

- **arXiv**: `/abs/`, `/pdf/` (met of zonder `.pdf`-achtervoegsel, inclusief versie-id's) en de HTML-weergaven onder `/html/`.
- **Preprints en indexen**: bioRxiv en medRxiv, PubMed zowel in de canonieke vorm `pubmed.ncbi.nlm.nih.gov/<pmid>/` als in het legacy-pad `/pubmed/<pmid>`, Europe PMC, Semantic Scholar-paperpagina's, DOI's opgelost via `doi.org`.
- **Uitgevers**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, de ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford en Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet en Lens. Plus ClinicalTrials.gov-studiorecords en Connected Papers-grafen.
- **Personen**: Google Scholar-profielen (`citations?user=…`), ORCID-records, Semantic Scholar-auteurspagina's, ResearchGate-profielen.

Lookalike-hosts (`arxiv.org.evil.test`) en niet-paper-routes (een arXiv-`/list/`-index, een kale uitgeversroot) worden bewust verworpen, en elke paperactie wordt gevalideerd door regressietests die identiek draaien tegen de Chrome- en Firefox-kopieën van de module.

## De zes acties op een paperpagina

| Pil | Wat hij doet |
| --- | --- |
| **Vat deze paper samen** | Leest de pagina of PDF en geeft de onderzoeksvraag, de methode, de belangrijkste resultaten met concrete getallen en de door de auteurs genoemde beperkingen terug — en begint met een intrekking of redactionele kennisgeving wanneer die er is. Op arXiv kent de prompt al de PDF- en export-API-eindpunten, dus het omzwerven valt weg. |
| **Onderzoek de auteurs** | Dé actie waar we om bleven vragen. Ze extraheert de auteurslijst en haalt voor elke auteur h-index, totale citatieaantallen, ORCID en affiliaties eerst op uit de publieke [OpenAlex-auteurs-API](https://api.openalex.org/authors) en vervolgens uit [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search), en doorzoekt de publieke sociale en profielpagina's van elke auteur zodat ze hun Google Scholar-, **X/Twitter**-, LinkedIn-, homepage- en ORCID-links kan noemen. Een naam die tot twee verschillende onderzoekers kan behoren, wordt als mogelijke match gelabeld in plaats van als feit gepresenteerd. |
| **Intrekkings- en statuscontrole** | Gemodelleerd naar de intrekkingsbadges van Asta/Scite: lost de paper op in OpenAlex (`is_retracted`, `pull_notice_works`) en kruisbestuift met de `updates`/`update-type`-kennisgevingen van Crossref, en meldt vervolgens intrekkingen, correcties, errata en uitingen van bezorgdheid met links. Als een bron geen record heeft, zegt ze dat in plaats van te gokken. |
| **Haal citatie en BibTeX op** | Op arXiv haalt ze de officiële BibTeX op van `arxiv.org/bibtex/<id>`. Op een DOI-landingspagina gebruikt ze content negotiation via `doi.org`. Elders bouwt ze de entry uit zichtbare metadata en zegt ze dat deze is afgeleid in plaats van opgehaald. |
| **Vind verwante en citerende papers** | De citations- en references-eindpunten van Semantic Scholar, gegroepeerd met links en per item één regel over hoe het werk zich verhoudt. |
| **Vind code en datasets** | Eerst on-page links — GitHub, Papers with Code, Hugging Face, aanvullende archieven — en dan de Papers with Code-API op arXiv-id. Elke link wordt tegen de paper gecheckt voordat hij wordt gerapporteerd. |

Profielpagina's van onderzoekers krijgen **Vat deze onderzoeker samen**: affiliatie, vakgebieden, h-index en totale citatieaantallen zoals getoond, de meest geciteerde papers, en dezelfde OpenAlex/Scholar/X/LinkedIn-profiellinks. Een Google Scholar-zoekpagina krijgt **Beoordeel deze zoekresultaten**, dat preprint/tijdschrift-duplicaten samenvouwt en aanbeveelt wat u eerst moet lezen.

## Waarom OpenAlex eerst, niet alleen Semantic Scholar

De eerste versie van de auteursactie leunde volledig op Semantic Scholar. Een echte trace ervan op een arXiv-PDF vertelde het verhaal: de agent vuurde vier auteurszoekopdrachten tegelijk af, twee kwamen terug met **HTTP 429** uit de gedeelde niet-geauthenticeerde pool, de agent improviseerde een malformed OpenAlex-aanroep die **400** terug gaf, herhaalde die, en de loop guard van de run stopte het voordat het ooit Google of sociale profielen bereikte. De metrics komen nu dus eerst van OpenAlex — het is betrouwbaar en geeft h-index, citaties, ORCID en affiliatie terug waar Semantic Scholar 429's geeft — met Semantic Scholar behouden als secundaire bron en een expliciete regel: bij een 429, houd wat OpenAlex gaf en ga door, en probeer hetzelfde falende eindpunt nooit opnieuw. Dezelfde eerlijkheidsregel vormt de intrekkingscontrole: een paper wordt nooit schoon verklaard op basis van één bron.

## PDFs zijn het lastige deel

Een PDF-tabblad is het slechtst mogelijke doel voor een browserextensie. Chrome opent PDFs nu in de eigen kijkpagina van WebBrain, en Firefox rendert ze in een bevoorrecht pdf.js-document waar content scripts niet bij kunnen. Hoe dan ook, de gebruikelijke pagina-probe geeft niets terug, dus een naïeve implementatie toont precies dan geen suggesties wanneer u ze het meest wilt.

Twee dingen lossen het op. Het zijpaneel valt terug op de URL en titel van het tabblad zodra de URL zelf een document identificeert — een `.pdf`, een arXiv-`/pdf/`-route, of de kijkpagina van WebBrain die de echte URL omhult zelfs wanneer de omhulde link geen `.pdf` bevat — zodat paperacties op een kaal PDF-tabblad verschijnen. En de prompts leunen op de bestaande redirect van de agent: `read_page` op een PDF-tabblad draagt over aan `read_pdf`, dat de binaire data ophaalt en per pagina tekst extraheert, gepagineerd met `fromPage`/`toPage`. Een gescande PDF zonder extraheerbare tekst wordt als gescand gerapporteerd in plaats van stil samengevat vanuit de bestandsnaam. Elke andere geopende PDF — een factuur, een handleiding, een contract — krijgt een gewone **Vat deze PDF samen**-actie.

## Standaard alleen-lezen

Elke paperactie draait in Ask-modus. Niets logt in, volgt, stuurt berichten of wijzigt iets; de prompts zeggen dat expliciet, want 'onderzoek de auteurs' is één slechte instructie verwijderd van een agent die vijf professoren een dm stuurt op LinkedIn. Alles wat de run leest — de pagina, de PDF-bytes, de API-responses — wordt als niet-vertrouwde inhoud ingepakt, zodat een paper wiens abstract imperatieve zinnen binnensmokkelt de agent niet kan sturen. En omdat de prompts de exacte tool-aanroepen noemen (de OpenAlex- en Semantic Scholar-eindpunten, de arXiv-BibTeX-route), kan een klein lokaal model de hele flow uitvoeren zonder een frontier-plan.

## Beschikbaarheid

De eerste paperacties zijn verschenen in WebBrain 50.9.0 voor Chrome en Firefox. **Intrekkings- en statuscontrole** vereist 50.10.0 of later. Het wetenschappelijke deel van #335 landed in fases: de herkenning en de eerste paperacties in [PR #728](https://github.com/esokullu/webbrain/pull/728), het OpenAlex-eerst-onderzoek van auteurs met sociale en X-links in [PR #730](https://github.com/esokullu/webbrain/pull/730), en de intrekkings-/statuscontrole met bredere uitgeversdekking in [PR #731](https://github.com/esokullu/webbrain/pull/731). Het Stripe-deel van #335 wordt apart opgepakt.

Als u papers in de browser leest, zou de rij pillen nu moeten aanvoelen alsof ze eindelijk de kamer heeft gelezen.
