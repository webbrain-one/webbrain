---
title: >
  WebBrain liest jetzt Paper gemeinsam mit Ihnen: vorgeschlagene Aktionen für arXiv, PubMed und PDFs
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Öffnen Sie ein arXiv-Preprint, ein PubMed-Abstract oder ein Paper-PDF, und das Seitenpanel von WebBrain bietet jetzt One-Click-Aktionen: das Paper zusammenfassen, die Autoren mit h-Index und Social-Profilen recherchieren, prüfen, ob es retractiert wurde, das BibTeX abrufen, verwandte Arbeiten finden und den Code aufspüren. Es funktioniert auch bei geöffneten PDFs.
excerpt: >
  Die Pillen für vorgeschlagene Aktionen von WebBrain erkennen jetzt Forschungs-Paper auf arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview und bei großen Verlagen. Ein Klick fasst das Paper zusammen, recherchiert h-Index und LinkedIn- oder X-Profil jedes Autors, prüft auf Retraktionen und Korrekturen, holt das BibTeX, findet zitierende Arbeiten oder spürt den Code auf — selbst wenn das Paper als nacktes PDF geöffnet ist.
titleTag: >
  Vorgeschlagene Aktionen für arXiv, PubMed und Paper-PDFs - WebBrain-Blog
ogTitle: >
  WebBrain liest Paper: vorgeschlagene Aktionen für arXiv, PubMed und PDFs
ogDescription: >
  One-Click-Paper-Zusammenfassungen, h-Index und Social-Recherche zu Autoren, Prüfungen auf Retraktionen und Hinweise, BibTeX, verwandte Arbeiten und Codelinks — auf Paper-Seiten und geöffneten PDFs, in Chrome und Firefox.
twitterTitle: >
  WebBrain liest jetzt Paper gemeinsam mit Ihnen
twitterDescription: >
  Öffnen Sie eine arXiv-Seite oder ein Paper-PDF und erhalten Sie One-Click-Zusammenfassungen, h-Index und Social-Profile der Autoren, eine Retraktionsprüfung, BibTeX, verwandte Arbeiten und Codelinks. Chrome und Firefox.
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
  **PubMed listet zwei Retraktionshinweise für dasselbe Paper.** Welches hat die gesamte Studie zurückgezogen? So prüfen Sie es in WebBrain, bevor Sie es speichern oder zitieren.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Retraktionsstatus eines Papers in WebBrain auf PubMed prüfen" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Das 30-Sekunden-PubMed-Demo ansehen</a>
    </video>
    <figcaption id="demo-caption">30 Sekunden · Englische Untertitel · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Das Paper auf PubMed öffnen</a></figcaption>
  </figure>

  Öffnen Sie ein arXiv-Preprint, einen PubMed-Eintrag oder ein Paper-PDF. Wählen Sie **Retraktions- und Statusprüfung** im Seitenpanel von WebBrain, um nach Retraktionen, Korrekturen und Besorgnisbekundungen zu suchen. Folgen Sie den Links in der Antwort, um die Hinweise selbst zu lesen.

  Sie können auch die ORCID-IDs und h-Indizes der Autoren nachschlagen, ein BibTeX-Zitat exportieren, das Paper zusammenfassen, verwandte Arbeiten finden oder nach Code und Datensätzen suchen.
---

## Vorgeschlagene Aktionen sind Kontext, kein Ballast

Wenn sich das Seitenpanel von WebBrain in einer neuen Unterhaltung öffnet, liest es den aktuellen Tab und bietet vorgeschlagene Aktionen als Pillen an — bis zu vier, oder sechs auf einem Paper- oder PDF-Tab, damit nichts Nützliches untergeht. Ein Google-Meet-Anruf bekommt *Dieses Meeting aufnehmen*. Ein GitHub-Pull-Request bekommt *Diesen Pull-Request prüfen*. Eine Produktseite bei einem bekannten Händler bekommt *Gutschein-Codes finden*. Ein LinkedIn-Profil bekommt *Diese Person recherchieren*.

Diese Kontextsensibilität ist Gegenstand von [issue #335](https://github.com/webbrain-one/webbrain/issues/335), und der wissenschaftliche Teil davon ist jetzt im Code. Eine Paper-Seite ist einer der häufigsten Orte, an denen „Was würde ich mit dieser Seite tun?“ eine gehaltvolle Antwort hat, und der Browser sitzt bereits auf der einzigen Kopie des Dokuments.

## Was zählt als Paper

Die Erkennung ist URL-förmig, sie funktioniert also, bevor irgendetwas ausgelesen wird:

- **arXiv**: `/abs/`, `/pdf/` (mit oder ohne `.pdf`-Endung, versionierte IDs eingeschlossen) und die HTML-Darstellungen unter `/html/`.
- **Preprints und Indizes**: bioRxiv und medRxiv, PubMed sowohl in der kanonischen Form `pubmed.ncbi.nlm.nih.gov/<pmid>/` als auch im Legacy-Pfad `/pubmed/<pmid>`, Europe PMC, Semantic-Scholar-Paper-Seiten, über `doi.org` aufgelöste DOIs.
- **Verlage**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, die ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford und Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet und Lens. Dazu ClinicalTrials.gov-Studieneinträge und Connected-Papers-Graphen.
- **Personen**: Google-Scholar-Profile (`citations?user=…`), ORCID-Einträge, Semantic-Scholar-Autorenseiten, ResearchGate-Profile.

Ähnlich aussehende Hosts (`arxiv.org.evil.test`) und Nicht-Paper-Routen (ein arXiv-`/list/`-Index, eine nackte Verlags-Root) werden bewusst verworfen, und jede Paper-Aktion wird durch Regressionstests verifiziert, die identisch gegen die Chrome- und Firefox-Kopien des Moduls laufen.

## Die sechs Aktionen auf einer Paper-Seite

| Pille | Was sie tut |
| --- | --- |
| **Dieses Paper zusammenfassen** | Liest die Seite oder das PDF und gibt die Forschungsfrage, die Methode, die wichtigsten Ergebnisse mit konkreten Zahlen und die von den Autoren genannten Einschränkungen zurück — und beginnt mit einer Retraktion oder einem redaktionellen Hinweis, wenn es eine gibt. Auf arXiv kennt der Prompt bereits die PDF- und Export-API-Endpunkte, also entfällt das Umherirren. |
| **Die Autoren recherchieren** | Die Aktion, um die wir immer gebeten haben. Sie extrahiert die Autorenliste und holt dann für jeden Autor h-Index, Zitationsgesamtzahlen, ORCID und Zugehörigkeiten zuerst aus der öffentlichen [OpenAlex-Autoren-API](https://api.openalex.org/authors) und als Zweitquelle aus [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search), und durchsucht die öffentlichen Social- und Profilseiten jedes Autors, sodass sie dessen Google-Scholar-, **X/Twitter**-, LinkedIn-, Homepage- und ORCID-Links auflisten kann. Ein Name, der zu zwei verschiedenen Forschenden gehören könnte, wird als mögliche Übereinstimmung gekennzeichnet statt als Tatsache präsentiert. |
| **Retraktions- und Statusprüfung** | Nach Vorbild der Asta/Scite-Retraktions-Badges: löst das Paper in OpenAlex auf (`is_retracted`, `pull_notice_works`) und kreuzprüft die `updates`/`update-type`-Hinweise von Crossref, meldet dann Retraktionen, Korrekturen, Errata und Besorgnisbekundungen mit Links. Wenn eine Quelle keinen Eintrag hat, sagt sie das, statt zu raten. |
| **Zitat und BibTeX holen** | Auf arXiv holt sie das offizielle BibTeX von `arxiv.org/bibtex/<id>`. Auf einer DOI-Landingpage nutzt sie Content Negotiation über `doi.org`. Sonst baut sie den Eintrag aus sichtbaren Metadaten und sagt, dass er abgeleitet statt abgerufen wurde. |
| **Verwandte und zitierende Paper finden** | Die Citations- und References-Endpunkte von Semantic Scholar, gruppiert mit Links und je einer Zeile dazu, wie die Arbeit in Beziehung steht. |
| **Code und Datensätze finden** | Zuerst On-Page-Links — GitHub, Papers with Code, Hugging Face, ergänzende Archive — und dann die Papers-with-Code-API nach arXiv-ID. Jeder Link wird gegen das Paper geprüft, bevor er gemeldet wird. |

Forschenden-Profilseiten bekommen **Diesen Forschenden zusammenfassen**: Zugehörigkeit, Gebiete, h-Index und Zitationsgesamtzahlen wie angezeigt, die meistzitierten Paper und dieselben OpenAlex/Scholar/X/LinkedIn-Profillinks. Eine Google-Scholar-Suchseite bekommt **Diese Suchergebnisse bewerten**, das Preprint-/Journal-Duplikate zusammenfaltet und empfiehlt, was man zuerst lesen sollte.

## Warum erst OpenAlex, nicht nur Semantic Scholar

Die erste Version der Autorenaktion stützte sich völlig auf Semantic Scholar. Ein echter Trace davon auf einem arXiv-PDF erzählte die Geschichte: Der Agent feuerte vier Autorensuchen gleichzeitig ab, zwei kamen mit **HTTP 429** aus dem gemeinsamen unauthentifizierten Pool zurück, der Agent improvisierte einen fehlerhaften OpenAlex-Aufruf, der **400** zurückgab, wiederholte ihn, und die Loop Guard des Laufs stoppte ihn, bevor er je bei Google oder Social-Profilen ankam. Die Metriken kommen jetzt zuerst von OpenAlex — es ist zuverlässig und liefert h-Index, Zitationen, ORCID und Zugehörigkeit, wo Semantic Scholar 429s liefert — wobei Semantic Scholar als Zweitquelle bleibt, mit einer expliziten Regel: Bei einer 429 behalten, was OpenAlex geliefert hat, und weitermachen, und den gleichen fehlgeschlagenen Endpunkt niemals erneut versuchen. Dieselbe Ehrlichkeitsregel prägt die Retraktionsprüfung: Ein Paper wird niemals aufgrund einer einzigen Quelle für sauber erklärt.

## PDFs sind der knifflige Teil

Ein PDF-Tab ist das denkbar schlechteste Ziel für eine Browser-Erweiterung. Chrome öffnet PDFs jetzt in der eigenen Viewer-Seite von WebBrain, und Firefox rendert sie in einem privilegierten pdf.js-Dokument, das Content-Scripts nicht erreichen. So oder so liefert die übliche Seiten-Probe nichts, also zeigt eine naive Implementierung genau dann keine Vorschläge, wenn man sie am meisten braucht.

Zwei Dinge beheben das. Das Seitenpanel fällt auf die URL und den Titel des Tabs zurück, sobald die URL selbst ein Dokument identifiziert — eine `.pdf`, eine arXiv-`/pdf/`-Route, oder die Viewer-Seite von WebBrain, die die echte URL umhüllt, selbst wenn der umhüllte Link kein `.pdf` enthält — sodass Paper-Aktionen auf einem nackten PDF-Tab erscheinen. Und die Prompts stützen sich auf die vorhandene Umleitung des Agenten: `read_page` auf einem PDF-Tab übergibt an `read_pdf`, das die Binärdaten abruft und seitenweise Text extrahiert, paginiert mit `fromPage`/`toPage`. Ein gescanntes PDF ohne extrahierbaren Text wird als Scan gemeldet, statt still aus dem Dateinamen zusammengefasst zu werden. Jedes andere geöffnete PDF — eine Rechnung, ein Handbuch, ein Vertrag — bekommt eine schlichte **Dieses PDF zusammenfassen**-Aktion.

## Standardmäßig schreibgeschützt

Jede Paper-Aktion läuft im Ask-Modus. Nichts meldet sich an, folgt, schreibt Nachrichten oder verändert etwas; die Prompts sagen das ausdrücklich, denn „die Autoren recherchieren“ ist nur eine schlechte Anweisung von einem Agenten entfernt, der fünf Professoren auf LinkedIn eine DM schreibt. Alles, was der Lauf liest — die Seite, die PDF-Bytes, die API-Antworten — wird als nicht vertrauenswürdiger Inhalt verpackt, sodass ein Paper, dessen Abstract sich imperativen Prosatext einschmuggelt, den Agenten nicht steuern kann. Und weil die Prompts die genauen Tool-Aufrufe nennen (die OpenAlex- und Semantic-Scholar-Endpunkte, die arXiv-BibTeX-Route), kann ein kleines lokales Modell den gesamten Ablauf ohne einen Frontier-Plan ausführen.

## Verfügbarkeit

Die ersten Paper-Aktionen sind in WebBrain 50.9.0 für Chrome und Firefox erschienen. **Retraktions- und Statusprüfung** erfordert 50.10.0 oder später. Der wissenschaftliche Teil von #335 kam in Stufen: die Erkennung und die ersten Paper-Aktionen in [PR #728](https://github.com/esokullu/webbrain/pull/728), die Autorenrecherche mit OpenAlex zuerst samt Social- und X-Links in [PR #730](https://github.com/esokullu/webbrain/pull/730), und die Retraktions-/Statusprüfung mit breiterer Verlagsabdeckung in [PR #731](https://github.com/esokullu/webbrain/pull/731). Der Stripe-Teil von #335 wird separat angegangen.

Wenn Sie Paper im Browser lesen, sollte sich die Pillenreihe jetzt so anfühlen, als hätte sie endlich den Raum gelesen.
