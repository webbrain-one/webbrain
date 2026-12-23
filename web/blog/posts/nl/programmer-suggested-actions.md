---
title: >
  WebBrain leest nu je stack: voorgestelde acties voor packagepagina's, Q&A, issues, CI en fouten
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Open een pagina op npm, PyPI, crates.io, Go, RubyGems of Packagist en het zijpaneel van WebBrain biedt nu één-klik-acties: vat de bibliotheek samen, controleer de versies en beveiligingsadvisories, en vind echte gebruiksvoorbeelden. Stack Overflow-vragen, GitHub-issues en Actions-runs, en elke stack trace krijgen hun eigen acties.
excerpt: >
  De pills met voorgestelde acties van WebBrain dekken nu een vertical voor programmeurs. Eén klik vat een package samen met licentie, populariteit en onderhoudsgezondheid, toetst versies tegen de GitHub Advisory Database, haalt het meest gestemdde Stack Overflow-antwoord op, vat een GitHub-issue samen, legt een mislukte CI-run uit, of decodeert een stack trace — allemaal alleen-lezen.
titleTag: >
  WebBrain leest nu je stack: voorgestelde acties voor packagepagina's, Q&A, issues, CI en fouten - WebBrain-blog
ogTitle: >
  WebBrain leest je stack: package-, Q&A-, issue-, CI- en foutacties
ogDescription: >
  Bibliotheeksamenvattingen met één klik, GitHub Advisory-controles op kwetsbaarheden, Stack Overflow-antwoorden, uitleg over GitHub-issues en CI, en het decoderen van stack traces — in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu je stack
twitterDescription: >
  Pagina's op npm/PyPI/crates/pkg.go.dev, Stack Overflow, GitHub-issues en Actions-runs, en stack traces krijgen nu één-klik-acties die alleen-lezen zijn. Chrome en Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **De acties voor wetenschappelijke papers waren een slice van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); dit is de programmeurs-slice.** Open een packagepagina op npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems of Packagist en het zijpaneel biedt nu **Vat deze bibliotheek samen**, **Controleer versies & kwetsbaarheden**, en **Vind gebruiksvoorbeelden**. Een Stack Overflow- of Stack Exchange-vraag krijgt **Leg deze Q&A uit** met het meest gestemdde antwoord. Een GitHub-issue krijgt **Vat dit issue & de repro samen**, en een GitHub Actions-run krijgt **Leg deze mislukte build uit**. Elke pagina waarvan de tekst op een stack trace lijkt, krijgt **Leg deze fout uit**. Stuk voor stuk zijn het alleen-lezen Ask-acties die het exacte gratis JSON-endpoint noemen, zodat zelfs een klein lokaal model ze kan uitvoeren — en geen enkele installeert, uitvoert, reageert of herstart iets namens jou.
---

## Zelfde patroon, nieuw publiek

Een voorgestelde actie is maar drie dingen: herken de pagina aan de URL, bepaal wat iemand hier het liefst wil doen, en geef het model een prompt die de exacte tools en endpoints noemt. De wetenschappelijke vertical deed dat voor papers; deze doet het voor de plekken waar ontwikkelaars werkelijk landen — packageregistries, Q&A-sites, issue trackers, CI-logs, en af en toe een muur van rode stack-tracetekst.

## Packages: wat is het, is het veilig, hoe gebruik ik het

| Pill | Wat het doet |
| --- | --- |
| **Vat deze bibliotheek samen** | Leest de registry-metadata en de README en rapporteert wat het package doet, zijn entry points en API-oppervlak, de nieuwste versie en releasecadans, licentie, populariteit (downloads of stars), belangrijke dependencies, en de gezondheid van het onderhoud. |
| **Controleer versies & kwetsbaarheden** | Vergelijkt de nieuwste versie met degene op de pagina, en bevraagt daarna de gratis [GitHub Advisory Database](https://github.com/advisories) op beveiligingsadvisories met ernst en de versie waarin het verholpen is. Als GitHub niets heeft, zegt het "geen advisories gevonden," niet "beslist veilig." |
| **Vind gebruiksvoorbeelden** | Haalt kopieer-en-plakbare import- en aanroepsnippets uit de README en de eigen documentatie van het project, met vermelding van welke versie erbij hoort en met markering van verouderde aanroepen. |

Het dekt **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (via deps.dev), **RubyGems**, en **Packagist**. Elke prompt hardcodet de echte API van dat ecosysteem en het bijbehorende ecosysteemlabel in de GitHub Advisory Database (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`), dus de agent hoeft niet te gokken — dezelfde les uit de paperacties, waar gokken over een API-vorm een reeks 400s opleverde. Het opzoeken van advisories is bewust een **GET** op `api.github.com/advisories`, omdat Ask-modus een POST als een mutatie beschouwt en die zou weigeren; dat is ook waarom OSV.dev, wiens query-endpoint alleen POST is, hier niet wordt gebruikt.

## Q&A, issues en CI

- **Leg deze Q&A uit** (Stack Overflow en het bredere Stack Exchange-netwerk): leest de vraag en de antwoorden, en haalt de gerangschikte antwoorden op uit de [Stack Exchange API](https://api.stackexchange.com), zodat het geaccepteerde of meest gestemdde antwoord, de kanttekeningen en betere alternatieven helder naar voren komen. Het brengt elke host in kaart bij zijn API-site-id (`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, of het subdomein `*.stackexchange.com`).
- **Vat dit issue & de repro samen** (GitHub-issues): herformuleert de melding, de reproducestappen en omgeving, verwacht versus werkelijk gedrag, de huidige triage, en welke code een fix zou aanraken — met het gestructureerde issue uit de GitHub API. Het reageert, labelt of sluit niets.
- **Leg deze mislukte build uit** (GitHub Actions-runs): leest het log van de mislukte job, wijst de mislukte stap en de foutregel aan, legt de waarschijnlijke oorzaak uit, en stelt de config- of code-wijziging voor. Als het log ingeklapt is, zegt het welk deel het niet kon lezen.

## Elke stack trace krijgt uitleg

Sommige fouten wonen niet op een vriendelijke site — het is een pagina vol `TypeError: … is not a function` en `at … (file:line:col)`-frames. Een stack-trace-signaal over de tekst van de pagina voegt **Leg deze fout uit** toe, dat de exception en het diepste frame in het project identificeert, de oorzaak uitlegt, en concrete herstlstappen geeft. Een gewone prozapagina triggert het nooit.

## Alleen-lezen, en eerlijk over dekking

Elke actie draait in Ask-modus en zegt dat ook: geen installaties, geen `npm add`, geen reacties, geen herstarts, geen pushes. En waar een bron onvolledig is — een lege advisorylijst, een ingeklapt CI-log, een afgebroken trace — zegt de prompt het model dat ronduit te rapporteren in plaats van veiligheid of volledigheid te claimen. Omdat de prompts de exacte endpoints noemen, kan een klein lokaal model de hele flow uitvoeren zonder een frontier-planner.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.9.0 en later. Dit is de programmeurs-slice van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke slice verscheen eerst, en de slices voor studenten, juridisch, finance, medisch en patents staan als volgende op hetzelfde patroon gepland.
