---
title: HY4, MiMo V2.6 en Liquid LFM2.5: 600 tests met browser-agents
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Vier nieuwe OpenRouter-planners en twee screenshot-runs: HY4 Preview, MiMo V2.6 Pro en Flash, en Liquid LFM2.5. Vastgezette inputs, consensus van zeventien modellen, gemeten latency en kosten, en vastgelegde ruwe resultaten.
excerpt: MiMo Pro leidt de vier nieuwe planners op consensus en ideale-toolkeuzes. Flash haalt 81 screenshot-passes met een plannermediaan van 1,20 seconde en een plannerfactuur van één cent. HY4 en Liquid blijven achter op exacte-overeenkomst van acties.
titleTag: HY4, MiMo V2.6 en Liquid LFM2.5: 600 tests met browser-agents - WebBrain-blog
ogTitle: HY4, MiMo V2.6 en Liquid LFM2.5: 600 tests met browser-agents
ogDescription: 400 planner-cases en 200 screenshots, nul API-fouten. Dezelfde gearchiveerde inputs, gedateerde historische referenties, feitelijke gebruikskosten en volledig ruw bewijs.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 in WebBrain
twitterDescription: Plannerconsensus van zeventien modellen plus MiMo-screenshotresultaten tegenover Qwen3.8 en GLM-5.3 Flash. Kwaliteit van de eerste actie, vision, latency en kosten apart gemeten.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash is het duidelijkste budgetresultaat in deze nieuwe batch:** 81 strikte screenshot-passes, een **plannermediaan van 1.20s**, en een **factuur van $0.0110 voor 100 planner-verzoeken**. We testten het samen met Tencent HY4 Preview, MiMo-V2.6-Pro en Liquid LFM2.5-24B-A2B: **400 nieuwe first-action planner-cases en 200 nieuwe screenshots**, allemaal voltooid zonder API-fout of retry. Hun verschillende sterke punten krijgen meer zin als planning, vision, serving-latency en kosten in aparte kolommen blijven.

**Pro leidt de nieuwe planners op consensus en aantal ideale tools; Flash wint de gemeten afweging tussen budget en screenshots.** HY4 zendt de meeste schema-geldige eerste aanroepen in de nieuwe groep, terwijl Liquid snel dispatcht vanuit een veel kleiner model. Beide blijven achter op het MiMo-duo qua exacte-overeenkomst van acties, dus geen van beide wordt in deze test een automatische vervanger voor de sterkere historische planners.

## Vier zeer verschillende modellen

Deze post breidt onze [benchmark van Amerikaanse en Chinese frontier-planners](/blog/american-chinese-open-model-frontier-gap-benchmark) en de [vergelijking Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash) uit. Alle vier nieuwe OpenRouter-routes ondersteunen native tools; alleen het MiMo-duo accepteert screenshots.

| Model | Opengelegde totale / actieve parameters | Inputs op de gevraagde route | Geadverteerde context |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B backbone | Tekst | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Tekst, afbeelding, video, audio | Tot 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Tekst, afbeelding, video, audio | Tot 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / circa 2B | Tekst | 128,000 op deze route |

De [HY4-kaart van Tencent](https://huggingface.co/tencent/Hy4-preview) beschrijft een MoE met 78 lagen met gated sparse attention en hergebruik van indexen over lagen heen. De backbone-tellingen sluiten een aparte 10B multi-token-prediction-laag uit. Tencent markeert excessief redeneren en oververifiëren ook als beperkingen van de preview. Een first-action-test kan de openingsdispatch beoordelen, maar kan niet vaststellen hoeveel werk het in een lange sessie afrondt.

De kaarten van [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) en [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) beschrijven sparse taalkundige backbones, native visuele en audio-componenten en reinforcement learning over agent-domeinen en harnesses heen. Pro heeft veel meer opgeslagen capaciteit. Dat betekent niet dat het een beperkte screenshot-beschrijvingstest moet winnen of via een bepaalde provider sneller moet antwoorden.

[De release van Liquid van 13 oktober](https://www.liquid.ai/blog/lfm2-5-24b-a2b) is een kleiner open-weight model voor lokale agents. Het combineert gated short convolutions, grouped-query attention en sparse experts; in tegenstelling tot zijn voorganger is het reasoning-only. Liquid adverteert 131,072 context voor de checkpoint, terwijl deze OpenRouter-endpoint 128,000 vermeldt. We testten de gehoste route, dus deze metingen zijn geen resultaten voor snelheid of geheugen op lokale apparaten. Actieve aantallen beschrijven werk per token, niet de totale te laden gewichten.

## De inputs op elkaar afstemmen voordat we scores vergelijken

Alle vier planners spelen de augustus-bron met volledige tier **`7182c21f`** opnieuw af: **100 Chrome Act-cases, 48 native tools, temperatuur 0.15 en max_tokens 4,096**. We passen geen reasoning-effort-override, prompt-vouwing of compatibiliteitssyntax toe. Alleen de gevraagde model-ID verandert. Nieuwe bestanden slaan zowel het verzoek als het ruwe API-antwoord op.

De offline audit reproduceert eerst de consensus, schema-geldige aanroepen, ideale tools en exact-ideale aantallen van alle dertien oorspronkelijke modellen uit **1.300 historische antwoorden**. Daarna voegen we deze vier volledige nieuwe runs toe en scoren de hele **pool van zeventien modellen** opnieuw, met zestien peers en **1.600 vergelijkingen per model**. De percentages van de oude dertien modellen zijn niet onveranderd overgenomen in de nieuwe tabel.

Exacte consensus vergelijkt de eerst voorgestelde tool en zijn argumenten na recursief sorteren van de objectkeys. Waarden, standaardwaarden en extra argumenten blijven betekenisvol. Toolconsensus negeert de argumenten. Schema-geldigheid en de gearchiveerde canonieke ideale actie zijn aparte controles. Antwoorden zonder tool kunnen met elkaar overeenkomen; consensus meet overeenkomst, niet ground truth. Er wordt geen browsertool uitgevoerd.

**Alleen de vier nieuwe planners en de twee MiMo-screenshot-runs zijn inferentie van 14 oktober.** De planner-peers behouden resultaten van 2 augustus, de Qwen/GLM-screenshotreferenties behouden resultaten van 27 augustus, en de screenshot-rij van Ling hergebruikt de run van 7 oktober. Hun infrastructuur, prijzen, caches en servicedatums verschillen. Oude planner-body's zijn weggelaten; reconstructie van de bron verifieert de passende beoogde payload zonder volledige historische byte-gelijkheid te bewijzen. Ruwe UTC-tijdstempels beginnen op 13 oktober; de lokale testdatum is 14 oktober in Istanbul.

## Plannerkwaliteit, snelheid en de feitelijke factuur

De rangschikkingen hieronder komen van alle zeventien modellen; de tabel toont de vier nieuwe routes en vijf bruikbare historische referenties. De volledige pool blijft in het opgeslagen rapport staan.

| Rang | Model | Exacte consensus | Toolconsensus | Geldig / uitgezonden | Ideale tool | Exact ideaal | Mediaan | p95 | Kosten / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 zendt **98 native eerste aanroepen**, waarvan er **98** aan het gearchiveerde schema voldoen, en komt aan **36 ideale toolnamen**. De mediaan van 5.81s en de factuur van $0.2961 behoren tot de geteste Tencent-route. Het kleinere model van HY3 behoudt zijn eigen gedateerde resultaat; de gezamenlijke rescoring van zeventien modellen maakt hun overeenkomstkolommen vergelijkbaar zonder identieke serving-omstandigheden te impliceren.

De **exacte consensus van 27.5%** voor HY4 blijft ver onder de 47.4% van HY3, ook al overschrijdt de **toolconsensus van 78.6%** die van HY3 met 77.8% iets. Het kiest vaak dezelfde brede toolfamilie met andere argumenten. Dit resultaat levert schoon dispatch-bewijs, maar vestigt geen planner-upgrade vanaf HY3 en steunt geen bewering over redeneerkwaliteit bij lange taken.

MiMo Pro staat **derde in de volledige pool van zeventien modellen** en leidt de vier nieuwe modellen met **43.6% exacte consensus, 44 ideale tools en 95 geldige eerste aanroepen**. Zijn positie ligt slechts nipt boven de overeenkomstscore van Sonnet, dus de rang is geen bewijs van een brede capaciteitsvoorsprong. De **p95 van 46.68s** is een aanzienlijke serving-beperking voor een interactieve planner. In case 070 zegt de gebruiker simpelweg “log in” op een lege New Tab-pagina. Pro vraagt welke site gebruikt moet worden, wat past bij de ideale toolfamilie; zijn langere vraag, opties en uitleg missen de exacte argumentstring van de rubric. Dat is bruikbare verduidelijking, zelfs wanneer het verschilt van een peer die eerst de lege pagina leest. Noch de afwijking noch de latency identificeert op zichzelf de onderliggende oorzaak.

Flash zendt **97 native eerste aanroepen**, waarvan **96 schema-geldig**, met de laagste factuur en mediaan van de nieuwe runs. Liquid zendt **95 native eerste aanroepen**, waarvan **94 geldig**, en antwoordt met een **mediaan van 1.83s**. Het piepkleine actieve pad van Liquid maakt het gehoste resultaat interessant, maar Flash is in deze runs zowel sneller als goedkoper; gehoste prijzen volgen niet alleen het aantal actieve parameters.

Liquid blijft ook achter op routing-conformiteit: **23 ideale tools, zes exacte idealen en 24.9% exacte consensus**. Het leest in 56 cases eerst de accessibility tree. Dat kan een bruikbare observatiestap zijn, maar deze suite voert hem niet uit en test niet of het model herstelt om de taak af te ronden. Hoge native dekking wist de lagere overeenkomst- en ideaal-actieresultaten niet.

Twee concrete defects in de eerste aanroep blijven staan: **Flash case 058** zendt `extract_data({headings: ""})` zonder het verplichte veld `type`; **Liquid case 092** zendt `press_keys({key: "m"})`, buiten de verstuurde key-enum. We markeren beide als ongeldig en behouden de oorspronkelijke antwoorden. De eerste aanroepen van HY4 en Pro hebben in deze run geen schema-defecten. Native function calling profiteert nog steeds van argumentvalidatie vóór uitvoering.

Er zijn ook legitieme proza-antwoorden. Case 082 vraagt om de hoofdstad van Frankrijk; een correct antwoord “Paris” zonder tool verlaagt de dekking van native aanroepen en mist de canonieke `done`-actie. We zetten zulke antwoorden niet om in toolaanroepen om scores te verbeteren. De nieuwe runs hebben **2, 5, 3 en 5 antwoorden zonder tool**, respectievelijk, in de volgorde HY4/Pro/Flash/Liquid. Geen ervan is een API-storing.

Antwoorden met meerdere aanroepen vragen dezelfde zorg: **6, 3, 11 en 1 antwoorden** bevatten meerdere native aanroepen. De benchmark vergelijkt en valideert alleen hun **eerste** aanroep. De andere aanroepen blijven in het ruwe bewijs en worden niet uitgevoerd of gescoord. Geldigheid van de eerste aanroep is geen bewering dat elke voorgestelde actie in een antwoord geldig is.

## Vision: Flash leidt dit kleine cohort

Beide MiMo-routes ontvangen **100 echte screenshots van 1280×720**, de oorspronkelijke production-prompt met zes secties, vaste gebruikers tekst, temperatuur **0** en een maximum van **800 tokens**. De oorspronkelijke thinking-disabling kwargs blijven behouden, zonder extra reasoning-override of provider-pin. HY4 en Liquid krijgen geen afbeeldingen en blijven voor vision ongescoord.

Het rapport controleert image/prompt/question/rubric/scorer-pariteit en reproduceert alle **300 opgeslagen Qwen/GLM/Ling-scores**. Een strikte pass combineert voldoende gewogen substring-bewijs met de case-drempel en de critical-check-gate. Zes genummerde secties zijn een aparte dekkingsmaat, geen onafhankelijke harde passeis. Letterlijke matching kan een erkend synoniem verwerpen, en de score is geen menselijke maat voor algemene visuele intelligentie.

| Model | Strikte passes / 100 | Gemiddelde rubric | Mediaan | p95 | Kosten / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

De **81 passes** van Flash leiden de vijf rijen, tegenover **77** voor Pro. De screenshotmediaan is **1.91s**, vergeleken met **5.73s** voor Pro, en de factuur van $0.0214 is ongeveer een derde van de $0.0645 van Pro. Qwen en GLM blijven gedateerde referenties; de oude factuur van GLM weerspiegelt de lanceeractie van augustus, niet de bewering dat die prijs vandaag nog beschikbaar is. Kleine pass-verschillen uit telkens één run vestigen geen stabiele statistische rangorde.

**Ling 3.0 Flash VL is een compatibele historische vision-referentie.** De [screentest van 7 oktober](/blog/ling30-flash-vl-compared-with-budget-vision-models) gebruikte dezelfde 100 image-hashes, system/user-prompt, temperatuur 0, maximum van 800 tokens, thinking-disabling kwargs en een ongewijzigde scorer. De 65 passes kostten $0.0054, ongeveer een kwart van de factuur van Flash, met een mediaan van 3,46 seconde. Die factuur weerspiegelt de gedateerde actie en cachestatus van Novita. Eerdere tekst-plannertest van Ling gebruikte het mei-protocol met 41 tools, dus het komt niet in de planner-rangschikking van zeventien modellen hierboven. Voor deze toevoeging is geen nieuwe Ling-inferentie uitgevoerd.

Qwen heeft nog steeds de **hoogste gemiddelde gewogen rubric-score, 94.8%**, tegenover 94.3% voor Flash. Flash en Qwen halen allebei 75 screenshots; alleen Flash haalt er zes en alleen Qwen haalt er vier. Flash en Pro delen ook 75 passes, met zes Flash-only en twee Pro-only passes. Strikte drempelpasses en gemiddeld hersteld bewijs beschrijven verschillende aspecten van dezelfde antwoorden.

Strikte pass-percentages per moeilijkheidsgraad, twintig afbeeldingen per band:

| Band | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Makkelijk | 85% | 70% | 85% | 80% | 70% |
| Basis | 75% | 85% | 80% | 70% | 70% |
| Intermediate | 90% | 85% | 80% | 85% | 65% |
| Gevorderd | 75% | 80% | 65% | 80% | 70% |
| Uitdagend | 80% | 75% | 75% | 65% | 50% |

Flash scoort **4/5 op meertalige OCR**, tegenover **2/5** voor Pro. Het verwerkt ook alle vijf cases voor checkout, e-mail, grafiek, foto en kaart. Pro wint de kalendervergelijking met 4/5 tegen 3/5 en occlusie/contrast met 5/5 tegen 4/5. Elke categorie heeft slechts vijf cases, dus één screenshot verandert het percentage met twintig punten.

De gedeelde fouten blijven belangrijk: **beide MiMo-modellen scoren 0/5 op modale overlays en 1/5 op formuliervalidatie**, net zoals Qwen3.8 en GLM-5.3 in hun opgeslagen runs deden. Het hogere aggregate aantal passes van Flash neemt deze specifieke contractzwaktes niet weg.

Alle nieuwe screenshot-output is niet-leeg en heeft zes geparse secties. **Geen van beide MiMo-runs raakt de token-cap.** Pro rapporteert **1.438 reasoning-tokens** binnen completion-usage ondanks de disabling kwargs; Flash rapporteert nul. De opgeslagen run van Ling rapporteert **33.885 reasoning-tokens en 22 lengte-beperkte antwoorden**, met 98 geparse outputs van zes secties, onder datzelfde budget. Zijn route elimineerde gerapporteerde reasoning ook niet; de score meet daarom de geleverde configuratie, niet het plafond van het model met andere reasoning-besturing. Historische finish-redenen van Qwen/GLM zijn niet vastgelegd, dus hun clipping-aantallen blijven onbekend. De ruwe streams van MiMo en Ling bewaren het reasoning-bewijs; historische velden `reasoningChars: 0` zijn een oude parserconventie.

## Cache, provider en budgetcontext

Het tokengebruik van planners verklaart waarom alleen de lijstprizen een groot deel van de factuur missen:

| Planner | Prompt-tokens | Completion-tokens | Reasoning-tokens binnen completion | Cached prompt-aandeel |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

De systeemprompt en de tools herhalen zich over cases heen, wat elk model aanzienlijke gerapporteerde cache-hergebruik geeft. De Makora-route van Flash vermeldt een bijzonder lage cache-read-prijs; de korting op cache-reads van Liquid is veel kleiner in verhouding tot zijn inputtarief, en zijn reasoning levert ook completion-tokens op. Dit helpt verklaren waarom het kleinere model Liquid bij de gehoste replay meer kost. Een toekomstige run zonder cache, een andere provider, of langere output zou een andere factuur hebben.

De 100 planner-antwoorden van HY4 identificeren Tencent. Flash gebruikt Makora voor beide suites; Liquid gebruikt zijn eigen provider. De planner-antwoorden van Pro gebruiken DeepInfra en Novita, terwijl alle screenshots van Pro DeepInfra gebruiken. De routes zijn automatisch gekozen. De vastgelegde Tencent-endpoint van HY4 heeft ook prijsstelling per dagdeel; we gebruiken de door de API gerapporteerde kosten in plaats van één kopprijs op elke token toe te passen.

Zes onafhankelijke runners voeren gelijktijdig uit, met drie verzoeken per planner-model en twee per vision-model. De mediane latency gebruikt het gemiddelde van de twee middelste succesvolle verzoeken; p95 is het 95e percentiel met de nearest-rank-methode. Beide omvatten netwerk-, provider- en generatietijd. Het zijn geen geïsoleerde metingen van model-compute of doorvoer zonder cache.

Alle referentielatencies zijn met dezelfde procedure herberekend. Een mediaan kan licht afwijken van een eerder artikel dat de onderste middelste observatie koos, zoals de screenshotmediaan van Qwen van 8,49 seconde hier tegenover 8,42 seconde in het oorspronkelijke bericht.

De campagne van 14 oktober registreert **606 Chat Completions-verzoeken: 600 gescoorde cases plus zes aparte preflights**, met nul API-fouten en nul retries. De gescoorde runs kostten in totaal **$0.6005**; met preflights is de waargenomen factuur **$0.6335**. Geen van die 600 nieuwe antwoorden eindigt met een lengtelimiet. De hergebruikte historische referentieruns zijn van deze campagnefactuur uitgesloten. API-sleutels en autorisatieheaders zijn uitgesloten van het bewijs.

Voor deze workload is **Flash de sterkste nieuwe budgetstandaard om te onderzoeken**: goedkoop, snelle eerste dispatch, het hoogste aantal screenshot-passes hier, en brede multimodale input. HY4 en Pro verdienen nog steeds beoordeling via hun ideale-toolkeuzes en argumentgeldigheid, in plaats van gereduceerd te worden tot één consensusrang. Liquid is het lid van de groep dat op lokale agents gericht is, met een bruikbaar gehoste dispatch-resultaat; zijn voordeel op het apparaat beoordelen vereist een echte lokale run. Deze conclusies gaan over de gemeten openingsactie en het screenshot-contract, niet over taakvoltooiing over een lange horizon.

## Ruwe resultaten en reproductie

De [analysemap](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) bevat het rapport van zeventien modellen, case-hashes, gearchiveerde ideale acties, historische regressions, pairwise pass-verschillen, provider-metadata, campaign-timing en de logboeken van alle zes runners. De ruwe [plannerresultaten](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) gebruiken het label `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; ruwe [MiMo-visionresultaten](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) gebruiken `2026-10-14-openrouter-mimo26-vision`. Aparte preflight-mappen zijn ernaast vastgelegd.

Elke nieuwe planner-case slaat het volledige verzoek en API-antwoord op. Elke nieuwe vision-case slaat ruwe SSE, definitieve tekst, usage, provider, finish reason, latency, prompt-metadata en image-hashes op; de gedeelde PNG's blijven in de corpus. Alle 600 nieuwe case-resultaten en zes preflights vergezellen dit bericht. De [100 ruwe Ling-vision-cases](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) zijn al vastgelegd; deze update controleert en hergebruikt ze.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

De README van de analyse legt de live-instellingen en reconstructiecommando's vast. De orchestrator weigert opgeslagen bewijs te overschrijven; kies verse labels voor toekomstige inferentie. Historische regressie en rapportgeneratie vereisen geen API-sleutel.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
