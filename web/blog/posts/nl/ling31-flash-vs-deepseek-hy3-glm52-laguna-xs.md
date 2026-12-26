---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2 en Laguna XS: gratis inferentie, dure nieuwe pogingen
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash voltooit 100 vastgezette planner-cases met 80.7% tool-family-consensus, 32.8% exacte consensus, 92 geldige aanroepen en nul gerapporteerde kosten, na uitgebreide Novita rate-limit-herstel.
excerpt: Ling leidt in overeenstemming over toolfamilies en verslaat de vier tekst-only referenties op het aantal ideale tools, maar blijft achter op exacte-action-consensus. Zijn gratis Novita-route vereiste 298 rate-limit-responsen over de benchmark- en diagnostiekcampagne.
titleTag: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2 en Laguna XS: gratis inferentie, dure nieuwe pogingen - WebBrain-blog
ogTitle: Ling 3.1 Flash in de tekst-only planner-benchmark van WebBrain
ogDescription: Een vastgezette full-tier tool-calling-test tegen DeepSeek V4 Flash, Tencent HY3, GLM-5.2 en Laguna XS 2.1, met gemeten dekking, latentie en kosten.
twitterTitle: Ling 3.1 Flash vs vier tekst-only browserplanners
twitterDescription: Dezelfde vastgezette planner-inputs, historische peers en ruwe OpenRouter-bewijzen. Overeenstemming over de eerste actie en argumentgeldigheid worden apart gemeten.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash voltooide alle 100 planner-cases met nul gerapporteerde inferentiekosten, maar het verkrijgen van die responsen was moeilijk.** Het leidt de uitgebreide pool van veertien modellen op **tool-family-consensus met 80.7%**, produceert **92 schema-geldige aanroepen** en kiest **42 ideale tools**. Zijn **exacte-action-consensus van 32.8%** blijft achter bij alle vier tekst-only referenties, en zijn succesvolle verzoeken hebben een **mediaan van 3.19 seconden**. De eerste doorgang gaf slechts 15 responsen terug; uitgebreide nieuwe pogingen waren nodig om te voltooien. Dit is een nuttig tekstplannerresultaat met een serieuze serving-beperking op de geteste gratis route.

## Een nieuwe tekst-only route

[OpenRouter vermeldt Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) als de **hybride redeneer-MoE met 560B totaal / 25B actief** van inclusionAI, uitgebracht op 2 oktober. De route accepteert tekst en geeft tekst terug, met **262,144 tokens context** en native function calling. Het vastgelegde Novita-endpoint van 6 oktober vermeldt **nul input- en output-tokenprijzen**. Het ondersteunt `tools` en `tool_choice`, maar niet `response_format`.

Dat maakt het een interessante kandidaat voor een browserplanner die werkt vanuit toegankelijkheidsbomen en geëxtraheerde tekst. Deze route kan geen screenshots accepteren. Het actieve aantal van 25B beschrijft compute per token; het volledige model van 560B heeft nog steeds aanzienlijke opslag en geheugen nodig.

Onze vergelijking richt zich op de vier tekst-only routes in de [benchmark van Amerikaanse en Chinese open-modellen](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 en Poolside Laguna XS 2.1**. MiniMax M3 blijft een nuttige aanvullende referentie voor een bredere agent, hoewel zijn geteste route ook visuele input accepteert. Elk verzoek in deze plannersuite bevat tekst; geen enkel model krijgt een screenshot of video.

## De passende test reconstrueren

De hoofdranking gebruikt de **full-tier checkout van augustus `7182c21f`**. We nemen ook de modellen uit onze [Ling 3.0 Flash VL-vergelijking](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) op in een aparte historische tabel hieronder. Die test gebruikt de bevroren interface van mei, dus de percentages ervan komen niet in de augustus-ranking of de consensuspool van veertien modellen.

De augustus-runs lieten request bodies weg. We reconstrueerden alle 100 berichten en hun toolschemas vanuit de exacte vastgezette payload-builder, site-adapters, tooldefinities en vragen, en bewaarden een replay-snapshot. We archiveerden ook de rubrieken voor ideale acties uit die checkout. Ling's nieuwe ruwe casebestanden bewaren zowel zijn verzoek als de API-respons. De volledige byte-gelijkheid van de historische verzoeken kan niet worden bewezen omdat die bodies nooit zijn opgeslagen.

**Alleen Ling is een nieuwe run van 6 oktober.** De vergelijkingsmodellen behouden hun resultaten van 2 augustus. Dit zijn passende gereconstrueerde inputs over verschillende serving-datums, met mogelijk verschillende infrastructuur, cachetoestand en prijzen.

De source-audit vond **48 Act-tools**, waarmee de telling van 41 in het oudere artikel wordt gecorrigeerd. Alle 100 vragen zijn Act-mode-cases, dus elk nieuw verzoek gebruikt **temperatuur 0.15** en een **outputbudget van 4,096 tokens**. We versturen native gestructureerde tools via OpenRouter Chat Completions, zonder een reasoning-effort-override of een compatibiliteitsprompt. De timeout per verzoek is 180 seconden.

De test legt één respons vast en voert geen tools uit. Een model kan vóór het handelen een verstandige observatie kiezen en toch de canonieke eerste stap van de rubriek missen. Dit is een vergelijking van eerste-actie-planners, geen maat voor voltooide browsertaken, visueel redeneren of herstel tijdens een lange sessie.

## Wat elke score betekent

**Exacte-action-consensus** vergelijkt de eerste toolnaam en argumenten met de andere modellen op dezelfde case. Normalisatie sorteert objectkeys recursief; het behoudt argumentwaarden, arrayvolgorde, extra argumenten en expliciete standaarden. Twee responsen zonder tool komen met elkaar overeen. Een mislukt verzoek levert geen modelactie op.

**Toolname-consensus** laat de argumenten weg en vergelijkt alleen de openings-toolfamily. **Ideale tool** en **exact ideaal** gebruiken de gearchiveerde deterministische rubriek, onafhankelijk van de peerpool. Prozasresponsen krijgen geen ideale-toolkrediet. **Schema-geldig / uitgezonden** controleert of de tool bestaat en of zijn argumenten het gearchiveerde JSON Schema vervullen; een aanroep dispatchen alleen vestigt geen geldigheid.

Voordat we Ling introduceerden, reproduceerden we de percentages voor exacte-action- en toolname-consensus van alle dertien originele modellen en hun aantallen uitgezonden, geldige, ideale namen en exact ideale uit de 1,300 bewaarde casebestanden. Consensus meet overeenstemming in plaats van juistheid: een breed gedeelde gewoonte kan nog steeds een zwakke eerste stap zijn.

## De vergelijking: sterke toolkeuze, zwakkere exacte overeenstemming

We voegden Ling toe aan de oorspronkelijke peerpool van dertien modellen en herberekenden elke rij. Elk model heeft nu **dertien andere peers en 1,300 vergelijkingen**, in plaats van de oorspronkelijke twaalf peers en 1,200. Alle veertien modellen blijven peers, inclusief die buiten de tekst-only tabel. Deze bijgewerkte consensuspercentages verschillen daarom van de oudere post. Medianen worden ook consistent herberekend als het gemiddelde van de twee middelste waarnemingen; p95 gebruikt de nearest-rank-methode.

| Model | Exacte consensus | Toolconsensus | Geldig / uitgezonden | Ideale tool | Exact ideaal | Mediaan | p95 | Gerapporteerde kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, nieuw** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, multimodale referentie | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Elke rij heeft 100 inferentieresponsen. De 93 uitgezonden aanroepen van Ling zijn allemaal native; zeven responsen bevatten geen geparste toolaanroep. Geen enkele bereikt de limiet voor output-tokens. Kosten tellen de bewaarde `usage.cost`-velden op responsniveau bijeen; Ling heeft een kostenrecord voor elke respons. MiniMax wordt getoond als een aanvullende referentie, niet als een van de vier tekst-only routes.

**Ling staat op de twaalfde plaats van veertien qua exacte consensus, terwijl het de toolfamily-consensus aanvoert.** Die resultaten kunnen samengaan. Het kiest meestal de actiefamily die zijn peers kiezen, en levert dan andere argumenten. Het heeft ook het hoogste aantal ideale tools onder deze vijf tekst-only routes, hoewel een voorsprong van één case op HY3 te klein is om een brede capaciteitsclaim te ondersteunen. GLM behoudt het sterkere exact-ideale resultaat met 20 tegenover Ling's 15.

De paarsgewijze resultaten maken het onderscheid gemakkelijker te zien:

| Ling vergeleken met | Zelfde toolfamily, /100 | Zelfde exacte actie, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Een belangrijke bron van meningsverschil is de diepte van de toegankelijkheidsboom. Ling opent met `get_accessibility_tree` in 43 cases. Het gebruikt alleen `filter: "visible"` in acht van die aanroepen, terwijl negentien ook `maxDepth: 10` specificeren en andere andere diepten of filters kiezen. Extra geldige argumenten kunnen de exacte overeenstemming verminderen zonder een aanroep onveilig te maken. De score meet de voorgestelde actie in zijn geheel, inclusief deze keuzes.

Er is één daadwerkelijk schema-defect: **case 092 zendt `press_keys({key: "m"})` uit**, maar `m` valt buiten de key-enum in de verstuurde tooldefinitie. We behouden de ruwe respons en markeren die aanroep als ongeldig. De andere 92 uitgezonden aanroepen voldoen aan het gearchiveerde schema. Dit ondersteunt argumentvalidatie in een agent zelfs wanneer de dekking van native dispatch hoog is.

## Beschikbaarheid: 100 responsen kostten 398 vastgelegde verzoeken

De nieuwe sleutel authenticeerde succesvol. De fouten van OpenRouter identificeerden de **upstream-gedeelde pool** van Novita als tijdelijk rate-limited. Een minimale tekstproef en een controle met verse verbinding gaven ook HTTP 429 terug, dus het probleem reikte verder dan een bepaalde browserkwestie.

De eerste suite-doorgang gebruikte gelijktijdigheid drie en de nominale vertragingsoptie van 10 seconden na een case van de runner. We archiveerden alle 100 resultaten en hervatten daarna mislukte cases met **backoffs van 30 seconden en tot tien nieuwe pogingen per case**. De eerste herstelronde bracht de dekking op 91 cases. Een laatste doorgang herstelde de overige negen. Elke case behoudt zijn eerste succesvolle inferentie; nieuwe pogingen richten zich op afgewezen verzoeken.

| Campagnefase | HTTP-verzoeken | Inferentieresponsen | HTTP 429-responsen |
| --- | ---: | ---: | ---: |
| Eerste suite-doorgang | 100 | **15** | **85** |
| Hele benchmark plus beschikbaarheidsdiagnostiek | **398** | **100** | **298** |

Van de 398 vastgelegde verzoeken behoren **390 tot de benchmark-doorgangen en acht tot de beschikbaarheidsdiagnostiek**. De drie getimede benchmark-doorgangen bedragen samen **41.2 minuten**, inclusief runner-vertragingen en backoffs voor nieuwe pogingen, maar exclusief setup, diagnostiek en gaten tussen processen. De mediaan van 3.19 seconden in de tabel meet alleen succesvolle definitieve HTTP-pogingen, inclusief netwerk- en generatietijd. Het beschrijft niet hoe lang een aanroeper wacht door herhaalde mislukkingen.

Dit is de grootste praktische beperking in het resultaat. Een gratis tokenprijs helpt een batch-experiment, maar een browseragent heeft nog steeds tijdige responsen nodig. De historische vergelijkingsruns voltooiden zonder API-fouten of nieuwe pogingen op hun testdatum. Dat is een waarneming over verschillende datums en infrastructuur, niet een permanente betrouwbaarheidsranking van de modellen.

## Nul kosten heeft nog steeds serving- en cache-context nodig

Ling's 100 responsen melden **2,444,290 prompt-tokens**, **19,095 completion-tokens** en **14,888 redeneer-tokens** binnen completion-usage. De API meldt **2,308,288 gecachte prompt-tokens**, oftewel **94.4%** van het prompttotaal. Alle responsen identificeren Novita als provider, en hun opgetelde `usage.cost` is **$0**.

De vastgelegde route vermeldt nul prompt- en completion-tarieven op 6 oktober. Het resultaat met gratis prijs komt dus van de geboden endpoint-tarieven, terwijl het grote gemelde cacheaandeel relevant blijft voor latentie. Het vestigt geen uncached-snelheidsmeting of een toekomstige prijsgarantie. Historische facturen in de vergelijking weerspiegelen ook hun eigen cacheomstandigheden en augustusprijzen.

Onder de referenties blijft DeepSeek goedkoop met vijf cent voor zijn bewaarde replay van 100 responsen en heeft het een sterkere exacte consensus met een lagere mediaan. Laguna XS is het snelst met 1.15 seconden en kost zeven cent in zijn bewaarde run. Ling kiest meer ideale tools en zendt meer schema-geldige aanroepen uit dan beide, maar zijn exacte-action-overeenstemming is lager en zijn geteste route vereist aanzienlijk herstel via nieuwe pogingen. HY3 is trager op de mediaan, terwijl GLM meer exact ideale acties produceert.

Het resultaat geeft Ling een duidelijke reden om verder getest te worden: **goede toolfamily-keuze en brede native dispatch bij een waargenomen tokenfactuur van nul**. Het geeft ook een duidelijke implementatievraag: of een route met stabielere capaciteit dat gedrag behoudt. Deze gratis run op een gedeelde pool levert bemoedigend plannerbewijs, maar zijn beschikbaarheid bij de eerste doorgang is te zwak om het aan te bevelen als het enige synchrone browseragent-endpoint.

## Ling 3.0 Flash VL, Nex en de eerdere MiniMax-run

**Bijgewerkt 7 oktober:** dit zijn de bewaarde resultaten uit de eerdere Ling/Nex-vergelijking, hier toegevoegd voor lezers die beide generaties evalueren. Ze gebruiken **100 tekst-only planner-cases, de bevroren prompt van 23 mei, 41 tools en de gearchiveerde rubrieken voor ideale acties van mei**. Er werden geen screenshots verstuurd, ook niet naar Ling 3.0 Flash VL. De kolom referentieovereenstemming vergelijkt toolnamen met **één model, Claude Sonnet 4.6**, in plaats van de paarsgewijze consensus van veertien modellen hierboven.

| Model | Run-datum | Native aanroepen / 100 | Exact ideaal / 100 | Ideale tool / 100 | Sonnet-toolname-uitlijning | Mediaan | Gerapporteerde kosten / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 okt | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 okt | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 okt | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, mei-bevroren run | 21 jun | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Binnen dit mei-protocol geeft Ling 3.0 VL meer exact ideale acties en ideale toolnamen dan Nex Pro of MiniMax, met de laagste waargenomen mediaan en factuur. Nex Pro zendt meer native aanroepen uit, terwijl MiniMax vaker aansluit bij de toolkeuze van Sonnet. Ling's factuur bevat aanzienlijke prompt-caching en de promotietarieven van Novita; het is geen uncached-prijsvergelijking.

De route van Nex mini wees **alle 100 verzoeken af met HTTP 404 vóór inferentie** omdat het de gestructureerde tools niet kon accepteren. Een geauthenticeerde controle op 5 oktober reproduceerde de afwijzing. Zijn kwaliteit, inferentielatentie en factuur blijven **niet gescoord**, in plaats van die routeringsfouten als onjuiste modelantwoorden te tellen.

Aantallen native aanroepen in deze oudere tabel zijn dispatch-dekking, niet de schema-geldige aantallen in de augustustabel: Ling 3.0 heeft één bewaarde misvormde argument-JSON in zijn 90 native aanroepen. De twee MiniMax-rijen vertegenwoordigen gedateerde runs met verschillende interfaces. Ling 3.1's 15 exact ideale acties direct vergelijken met Ling 3.0's 22 zou daarom geen regressie tussen modelgeneraties vaststellen.

Het [vergelijkingsrapport van mei en de herkomst van de ruwe run](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) reproduceert deze tabel. De volledige protocolbespreking blijft in het [artikel over Ling 3.0, Nex en MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Bewijs en reproductie

De [ruwe Ling-cases](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) en [analyse-artefacten](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) begeleiden dit bericht. De volledige inputs zijn bewaard in `test/llm/freeze/full-replay-7182c21f.json`. Het voorbereidingsscript reconstrueert ze vanuit de vastgezette Git-revision en registreert SHA-256-hashes voor de sourcebestanden, vragen en rubrieken.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Na het instellen van `OPENROUTER_API_KEY` in de procesomgeving kan de runner die inputs replayen. De README van de analyse registreert de pacing- en retry-configuratie van de live run. API-inloggegevens ontbreken in bewaarde verzoeken en rapporten.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
