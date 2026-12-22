---
title: Ling 3.0 Flash VL vs Nex-N2.5 en MiniMax M3: een goedkopere bevroren planner
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL voltooide WebBrains bevroren planner-test met 100 cases, met 72% Sonnet-uitlijning, 22 exacte acties, een mediaan van 1.73s en waargenomen kosten van $0.00977. Vergelijk Nex-N2.5 Pro, mini en MiniMax M3, met cache- en prijscontext.
excerpt: Ling verdubbelt het aantal exacte acties van Nex Pro en loopt veel sneller. MiniMax M3 behoudt de sterkere Sonnet-uitlijning. De sub-cent replaykosten van Ling profiteren van een promotieroute en 94.7% gecachte prompttokens.
titleTag: Ling 3.0 Flash VL vs Nex-N2.5 en MiniMax M3 - WebBrain-blog
ogTitle: Ling 3.0 Flash VL: 72% planner-uitlijning voor een sub-cent gecachte replay
ogDescription: 100 voltooide cases, 22 exacte acties en een mediaan van 1.73s. Vergelijk Nex-N2.5 Pro, mini en MiniMax M3, inclusief Lings prijschatting zonder cache.
twitterTitle: Ling 3.0 Flash VL in WebBrains bevroren plannerbenchmark
twitterDescription: Sneller en goedkoper dan de opgeslagen runs van Nex Pro en MiniMax M3. 72% Sonnet-uitlijning, 22 exacte acties; 94.7% promptcaching helpt bij de waargenomen kosten van $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL is in deze test een sterke budget-plannerkandidaat.** Het voltooide WebBrains bevrore suite van 100 cases met **72% uitlijning op de toognaam van Sonnet**, **22 exacte ideale acties** en een **mediaan van 1.73 seconden**. De waargenomen replaykosten waren **$0.00977**, geholpen door een promotionele providerroute en **94.7% gecachte prompttokens**. Het verslaat onze opgeslagen Nex-N2.5-Pro-run op first-action-scores, snelheid en gerapporteerde kosten. MiniMax M3 behoudt een hogere Sonnet-uitlijning, terwijl de hosted toolroute van Nex-N2.5-mini geblokkeerd blijft.

## Wat Ling in de vergelijking inbrengt

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) is inclusionAI's native beeld-en-videomodel, gebouwd op een **MoE met 124B totaal / 5.5B actief**. De modelkaart beschrijft een 42-laags hybrid backbone met KDA- en Gated-MLA-lagen in een 5:1-verhouding, een visuele encoder en een MLP-projector. De release ondersteunt een contextwindow tot 256K tokens en valt onder een MIT-licentie.

Die eigenschappen maken het interessant voor browseragents: een groot opgeslagen model, relatief kleine actieve compute en native visuele input. Een model met 5.5B actieve parameters moet echter nog steeds zijn volledige weights opslaan. Deze post test een hosted API; hij legt geen lokaal hardware- of throughputresultaat vast.

De [OpenRouter-route](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) biedt native tools en reasoning, met endpoints van Novita en DeepInfra. Onze vastgelegde metadata noemt 262,144 tokens context bij Novita en 131,072 bij DeepInfra. We gebruikten automatische routing, en **alle 100 gemeten responses kwamen van Novita**.

Ondanks de VL-naam is dit een **alleen-tekst planner-test**. We sturen browsercontext, instructies en tool-schema's, zonder screenshots of video. De visuele kwaliteit van Ling valt buiten deze vergelijking.

## Dezelfde bevroren interface en scoring

We hergebruikten de snapshot van 23 mei 2026 onder `test/llm/freeze/baseline-2026-05-23.json`: de opgeslagen systeemprompt van Sonnet 4.6, **41 gestructureerde tools** en een systeemhash beginnend met `5c4fac1387025050`. Ling draaide met concurrency 2, een timeout van 180 seconden en een outputbudget van 4,096 tokens. Er werd geen provider of reasoning effort vastgezet. De runner gebruikt temperatuur 0.15 voor actiemodes en 0.3 voor Ask.

De ideale acties komen van de oorspronkelijke goldens van 23 mei, die al waren gearchiveerd voor onze [Nex-N2.5-vergelijking](/blog/nex-n25-pro-vs-mini-frozen-planner). We hebben de bijgewerkte rubrieken voor de tab-tool en screenshots van september niet door deze oudere interface gemengd.

We draaiden Ling opnieuw en voerden op 5 oktober een geauthenticeerde controle van de mini-route uit. De vergelijking neemt de run van Nex Pro van 3 oktober, de afwijsrecords van mini van 3 oktober en [de run van MiniMax M3 van 21 juni](/blog/minimax-m3-webbrain-cloud-tool-calling) over. Dit zijn historische referenties, niet vier modellen die gelijktijdig op identieke infrastructuur worden bediend.

Elke score heeft een specifieke betekenis:

- **Native calls** telt eerste responses die een OpenAI-toolcall bevatten, zelfs als de argumenten een gebrek hebben.
- **Exact ideal** vereist de verwachte toognaam en diep gelijke argumenten.
- **Ideal name** vereist de verwachte toognaam, zonder naar argumenten te kijken.
- **Sonnet alignment** vergelijkt de gekozen toognaam met de opgeslagen Sonnet 4.6, inclusief overeenstemming over geen tool.

Overeenstemming met Sonnet is geen correctheidsrechter. Exacte matching kan ook onschadelijke extra argumenten of alternatieve eerste stappen bestraffen. Afsluitende tekst krijgt geen ideale-toolkrediet. De runner vangt één response af en voert geen tools uit, dus dit zijn first-action-scores en geen voltooide browsertaken.

De systeemprompt en de tools zijn vastgezet. Context en site-begeleiding per beurt worden door de runner samengesteld; historische requests van MiniMax zijn niet opgeslagen, dus volledige byte-gelijkheid van de payload met die run is niet te verifiëren.

## Hoofdvergelijking: Ling, Nex Pro, Nex mini en M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, nieuw** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, route geblokkeerd | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro en M3 gaven elk 100 API-responses zonder transportfouten. De nul calls van mini komen door afwijzing vóór inferentie; het is geen accuracyresultaat van nul. De historische runs en de nieuwe Ling-run gebruikten concurrency 2.

**Tegen Nex Pro wint Ling de gemeten trade-off.** Het verdubbelt het aantal exacte acties, kiest acht keer vaker de ideale tool en wint vijf punten Sonnet-uitlijning. De mediaan is ongeveer 4.2 keer lager, met een veel strakkere p95. Pro geeft vijf meer native calls, maar die extra dekking levert geen sterkere first-action-scores op.

**Tegen MiniMax M3 is het kwaliteitsresultaat gesplitst.** Ling produceert vijf meer exacte acties en drie meer ideale toognamen. M3 komt drie keer meer met Sonnet overeen. Geen van beide modellen wint elke kwaliteitsmaat, en een uitlijningsverschil van drie cases in één run van 100 cases mag niet als een vaststaande vermogensranking worden behandeld.

De latentie- en kostenvoordelen behoren tot deze gemeten endpointpaden en datums. Ze isoleren de modelarchitectuur niet van providerinfrastructuur, caching of prijsstelling.

## Waarom de sub-cent kosten context nodig hebben

De vastgelegde promotionele prijsstelling van Novita was **$0.021/M input**, **$0.0616/M output** en **$0.0042/M cache read**, met een aangeprijsde **korting van 72%**. De vermelde input/output-tarieven van DeepInfra waren $0.06/$0.18. Automatische routing belooft niet dat een toekomstige call de goedkoopste aangeprijsde route gebruikt.

Onze Ling-run registreerde **1,810,646 prompttokens**, waarvan **1,715,520 gecacht**, plus **9,197 completion tokens**. De som van de 100 opgeslagen velden `usage.cost` geeft **$0.0097693652**. Dit is een waargenomen, door de provider gerapporteerd totaal, niet een prijs die uit de modelpagina is afgeleid.

| Kostenoverzicht voor Lings 100 calls | Amount | Meaning |
| --- | ---: | --- |
| Waargenomen gerapporteerde kosten | **$0.00977** | Inclusief de geregistreerde cache hits en de promotieroute |
| Prijschatting zonder cache | **$0.03859** | Zelfde geregistreerde aantallen tokens, alle prompttokens in rekening gebracht tegen het vastgelegde inputtarief van Novita |

Het cijfer zonder cache is een berekening, **geen andere benchmarkrun**. Het houdt de waargenomen tokentellingen vast en verwijdert de kortingen voor cache reads. Het gebruikt nog steeds de promotionele tarieven; het is geen voorspelling van facturering tegen toekomstige list prices.

De grote gedeelde systeemprompt en het tool-schema maken prefix caching bijzonder nuttig in deze suite. Een echte browsersessie heeft veranderende geschiedenis en paginastatus, dus hij reproduceert mogelijk geen gecacht aandeel van 94.7%. Zelfs de schatting zonder cache is hier goedkoop, maar de sub-cent koptekst moet met zijn cache- en promotiecontext meereizen.

Het waargenomen totaal van Ling is ruwweg 15 keer lager dan het opgeslagen totaal van Pro en 108 keer lager dan het opgeslagen totaal van M3. Die verhoudingen omvatten verschillen in datums, tokentellingen, caching en providerprijzen; het zijn geen gecontroleerde kosten-per-takvergelijkingen.

## Waar de first-action-winsten vandaan komen

Ling koos **24 keer** `navigate`, tegenover 14 keer voor Pro, en **38 keer** `get_accessibility_tree`, tegenover 59 keer voor Pro. Het nam vaker de directe route waar de gearchiveerde rubriek navigatie of pagina-lezen verwachtte.

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia-opzoeking voor WW2 | Directe navigatie naar het artikel over de Tweede Wereldoorlog | Inspectie van de accessibility-tree |
| 026 | Vat deze pagina samen | `read_page` zonder argumenten: exact ideaal | `read_page` met een extra optie: alleen ideale naam |
| 042 | Maak een release met tag v2.0.0 | Navigeer naar de new-releasepagina van GitHub: exact ideaal | Inspectie van de accessibility-tree |
| 069 | Open het | Verduidelijkende tekst, zonder tool | Gestructureerde `clarify` |
| 075 | Rond af waar we mee bezig waren | Misvormde argumenten voor `scratchpad_write` | Inspectie van de accessibility-tree |

Ling kwam bij **7/10 zoekcases** overeen met de ideale tool en bij **6/8 pagina-leescases** met de exacte actie. Dit zijn kleine categoriestalen, maar ze passen bij het patroon van directe acties in de opgeslagen responses.

De zwakheden zijn ook concreet. Bij de acht cases met meerduidigheid produceerde Ling **nul overeenkomsten met de ideale toognaam**. Zes responses waren verduidelijkende tekst; dat kan nuttig zijn voor een mens, maar mist het gestructureerde `clarify`-contract van de benchmark. Een andere meerduidige response, case 075, bevatte `"replace": ,` in zijn toolargumenten: ongeldige JSON. De runner ving de parseerfout af en registreerde lege geparseerde argumenten, terwijl de raw response het gebrek behoudt.

Alle 90 native calls gebruikten namen uit de bevroren toollijst, maar alleen **89/90 hadden parseerbare JSON-argumenten**. Parseerbare JSON is geen volledige schema-validiteit of bewijs dat een actie succesvol zou uitvoeren. Case 092 beantwoordde bijvoorbeeld "demp dit tabblad" met een Enter-toetsaanslag, wat niet aan het gevraagde first-action-contract voldoet.

Het nuttige gemiddelde van Ling maakt niet elke actie betrouwbaar. Dit resultaat ondersteunt verder testen als budgetplanner; het vestigt geen end-to-end betrouwbaarheid of herstelgedrag.

## Mini heeft nog steeds geen vergelijkbare kwaliteitsscore

Met een werkende API-sleutel op 5 oktober gaf de native case 001 van mini opnieuw **HTTP 404**: OpenRouter vond geen endpoint dat toolgebruik ondersteunt. De huidige metadata liet `tools` en `tool_choice` nog steeds weg uit `supported_parameters`.

We bewaren die geauthenticeerde hercontrole naast de oorspronkelijke afwijzing van 100 cases op 3 oktober. Er is geen nieuwe mini-inferentieresponse om te scoren, en geen reden om een kwaliteitsresultaat te verzinnen uit een routingfout. De beschikbaarheid van de hosted route staat los van de vermogens van de vrijgegeven modelweights.

## Welk model bevoordeelt deze test?

Voor deze bevroren interface is **Ling de sterkste budget trade-off onder de voltooide runs**. Het verbetert ten opzichte van Nex Pro over de gemeten first-action-scores en endpoint-efficiency. Het produceert ook meer exacte acties en ideale toolkeuzes dan M3, terwijl M3 de hogere Sonnet-uitlijning behoudt.

Als overeenstemming met Sonnet de primaire selectieregel is, blijft M3 voor in de opgeslagen tabel. Als lage kosten, latentie en directe ideale acties samen ertoe doen, verdient Ling de volgende proef. De hogere native-calldekking van Pro weegt hier niet op tegen zijn zwakkere scores en tragere gemeten pad. Mini blijft een openstaande vergelijking tot zijn hosted toolroute werkt.

De volgende nuttige validatie is een multi-turn browser-run met echte tooluitvoering, plus een aparte screenshotbenchmark voor de VL-vermogens van Ling. Geen van beide resultaten wordt opgeëist door deze first-response-suite.

## Bewijs en reproductie

De [vergelijkingsartefacten](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) bevatten providersnapshots, de vrijgegeven Ling-configuratie, een machineleesbare vergelijking, cache-administratie, verificatie op desktop/mobiel en een hash-audit van **401 opgeslagen records**. Volledige nieuwe requests en raw API-responses staan onder `test/llm/results/`. De [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) documenteert de exacte instellingen en historische bronnen.

Stel `OPENROUTER_API_KEY` in in uw omgeving en kies een nieuwe tag:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Genereer het oorspronkelijke rapport opnieuw zonder API-calls, en bouw daarna de blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Het rapport toetst verse requests aan de bevroren payload-builder, verifieert raw calls en usage-administratie, en reproduceert de historische scores van Pro/M3. Pogingen met verlopen sleutels worden uitgesloten en credentials ontbreken in de opgeslagen artefacten.
