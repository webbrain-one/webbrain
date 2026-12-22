---
title: Nex-N2.5 Pro vs mini: lage prijzen ontmoeten de bevroegen planner-test
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro kost ongeveer $0.15 voor de bevroegen planner-test met 100 cases van WebBrain, maar blijft achter op MiniMax M3 qua Sonnet-uitlijning. De OpenRouter-toolroute van Mini wijst de test af; Qwen 3.8 27B biedt aparte compacte context.
excerpt: Pro voltooit 100 cases met 95 gestructureerde toolcalls en 67% Sonnet-uitlijning tegen zeer lage runkosten. De hosted route van Mini blokkeert toolverzoeken, dus de plannerscore blijft onbekend.
titleTag: Nex-N2.5 Pro vs mini bevroegen plannerbenchmark - WebBrain-blog
ogTitle: Nex-N2.5 Pro vs mini: goedkope API's, wisselende plannerresultaten
ogDescription: Pro rapporteert $0.15 voor 100 calls, 67% Sonnet-uitlijning en een mediaan van 7.23s. Mini ondervindt een OpenRouter-toolrouting-blokkade. Historische resultaten van MiniMax M3 en Qwen 3.8 27B geven context.
twitterTitle: Nex-N2.5 Pro vs mini in de bevroegen planner-test van WebBrain
twitterDescription: Pro is goedkoop maar blijft achter op MiniMax M3 qua planner-uitlijning. De OpenRouter-route van Mini wijst gestructureerde tools af. Ruwe verzoeken, responsies en een reproduceerbaar rapport zijn inbegrepen.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**De prijzen van Nex-N2.5 maken het een aantrekkelijke kandidaat voor een browser-agent.** We testten Pro en mini via OpenRouter met de bevroegen suite van 100 first-tool-cases van WebBrain. Pro voltooide de suite voor ongeveer **$0.15**, zond **95 gestructureerde toolcalls** uit en bereikte **67% uitlijning op de toolnamen van Sonnet**. De route van mini wees elk native toolverzoek af vóór inferentie, waardoor de plannerkwaliteit ongemeten bleef. Het kostenvoordeel is reëel voor Pro; de resultaten vestigen geen nieuwe standaardplanner.

## Twee modellen, twee zeer verschillende implementatiegroottes

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) en [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) behoren tot de modellenfamilie van Nex AGI voor coding, computergebruik, browsen en workflows met visuele feedback. Hun gepubliceerde configuraties delen de Qwen3.5 MoE-architectuur, maar het grotere model slaat aanmerkelijk meer parameters op.

| Eigenschap | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Totale parameters vermeld op Hugging Face | 35B | 397B |
| Taallagen | 40 | 60 |
| Verborgen tekstgrootte | 2,048 | 4,096 |
| Geroute experts / geselecteerd per token | 256 / 8 | 512 / 10 |
| Aandachtspatroon | Drie lineaire-aandachtslagen, dan één volledige-aandachtslaag | Drie lineaire-aandachtslagen, dan één volledige-aandachtslaag |
| Geconfigureerde context | 262,144 tokens | 262,144 tokens |
| Geadverteerde invoeroppervlak | Tekst en afbeeldingen | Tekst en afbeeldingen |
| Vastgelegde kwantisatie van OpenRouter-route | BF16 | FP8 |

De architectuurdetails komen van de gepubliceerde [mini-configuratie](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) en [Pro-configuratie](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json). De route-kwantisatie komt van de provider-eindpuntmetadata die met onze test is vastgelegd, niet van een lokale implementatie.

MoE vermindert de berekening die per token wordt gebruikt door een subset van experts te selecteren. Het neemt de behoefte om het volledige model op te slaan niet weg. Mini en Pro behoren daarom tot zeer verschillende gesprekken over lokale hardware, ook al zijn beide goedkope hosted API's. We hebben geen van beide checkpoints lokaal geladen of hun GPU-doorvoer gebenchmarkt.

Beide adverteren multimodale mogelijkheden, maar deze test verzendt **alleen tekst**. Geen screenshots, imagetokens of vision-grader komen in de plannerscore.

## Het kostenvoordeel

Op 3 oktober 2026 vermeldde de [mini OpenRouter-pagina](https://openrouter.ai/nex-agi/nex-n2.5-mini) **$0.025 invoer / $0.10 uitvoer per miljoen tokens**. De [Pro-pagina](https://openrouter.ai/nex-agi/nex-n2.5-pro) vermeldde **$0.075 / $0.25**. We bewaarden de bijbehorende eindpuntmetadata en ophaaltijdstempels naast de resultaten.

| Vermeld tarief, per miljoen tokens | mini | Pro |
| --- | ---: | ---: |
| Invoer | $0.025 | $0.075 |
| Uitvoer | $0.10 | $0.25 |
| Cache-uitlezing | $0.0025 | $0.015 |

De werkelijke run van 100 verzoeken van Pro rapporteerde **$0.14999** in aggregate `usage.cost`. Onze bewaarde bevroegen MiniMax M3-run rapporteerde **$1.05621**, ongeveer zeven keer zoveel. Dat is een nuttig verschil wanneer een browsesessie vele planningbeurten nodig heeft.

Dit zijn waargenomen totalen van verschillende data en provider-routes. Caching, tokenisatie, uitvoerlengte en provider-facturering beïnvloeden ze; het is geen gecontroleerd prijs-per-token-experiment. Mini gaf in onze tests nooit een inferentierespons terug, dus de gemeten inferentiekosten zijn **N/A**, ondanks de aantrekkelijke geadverteerde tarieven.

## Wat de bevroegen test meet

De native runs gebruiken `test/llm/freeze/baseline-2026-05-23.json`: het opgeslagen systeemprompt van Sonnet 4.6, **41 tools**, en een systeehash beginnend met `5c4fac1387025050`. We behielden OpenAI gestructureerde tools, gebruikten concurrentie 2 en stelden een requesttimeout van 180 seconden in. De runner verzendt temperatuur 0.15 voor actiemodi of 0.3 voor Ask, met een uitvoerlimiet van 4,096 tokens. We verzonden geen reasoning-effort-override, seed, `top_p` of `top_k`.

We archiveerden ook de **rubrieken voor ideale acties van 23 mei** uit de originele vergelijkingcommit, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. De huidige goldens in de repository veranderden in september toen tabtools en screenshotgedrag veranderden. De oudere rubrieken voor elke bevroegen rij gebruiken, behoudt de historische vergelijking en reproduceert de gepubliceerde 17 exacte acties en 32 ideale toolnamen van MiniMax M3.

De kolommen beantwoorden verschillende vragen:

- **Gestructureerde calls:** bevatte het eerste respons een native toolcall?
- **Exacte ideale actie:** kwamen zowel de toolnaam als alle argumenten exact overeen met de gearchiveerde referentie?
- **Ideale toolnaam:** koos het model het referentietool, argumenten negerend?
- **Uitlijning op Sonnet:** koos het dezelfde toolnaam als het opgeslagen Sonnet 4.6, inclusief overeenstemming over geen call?

Uitlijning op Sonnet is overeenstemming met de referentie, geen onafhankelijk juistheidsoordeel. Strikte ideale scoring bestraft ook onschuldige extra argumenten en alternatieve eerste stappen. Plattekstantwoorden krijgen hier geen ideale-toolkrediet, zelfs wanneer het antwoord nuttig is.

Alleen de **eerste modelrespons** wordt vastgelegd. Tools worden nooit uitgevoerd; deze suite meet niet aan taakvoltooiing, herstel of screenshotbegrip. Het bevroegen prompt is een historische interface, niet de volledige huidige WebBrain-agent. Gebruikerscontext en sitebegeleiding worden nog steeds door de runner samengesteld; oudere runs bewaarden geen volledige verzoeken, dus historische byte-gelijkheid per case is niet verifieerbaar.

## Pro voltooit de suite, maar leidt haar niet

| Metriek | Nex-N2.5-Pro |
| --- | ---: |
| API-responsen | 100/100 |
| Transportfouten | 0 |
| Native gestructureerde toolcalls | 95/100 |
| Calls met een naam in de bevroegen tool lijst | 95/95 |
| Exacte ideale acties | 11/100 |
| Overeenkomsten op ideale toolnaam | 27/100 |
| Uitlijning op Sonnet-toolnamen, alle cases | 67.0% |
| Uitlijning op de 92 tool-cases van Sonnet | 68.5% |
| Gemiddelde latentie | 9.42s |
| Mediaan latentie | 7.23s |
| p95-latentie | 20.87s |
| Run-walltime bij concurrentie 2 | 474s |
| Gerapporteerde kosten | $0.14999 |

Pro is operationeel bruikbaar op deze route: alle verzoeken voltooiden, alle geparse calls gebruikten een bekende toolnaam, en geen enkele raakte de uitvoerlimiet. Bekende namen vestigen geen geldige argumenten of succesvolle uitvoering; we beweren geen volledige schema-conformiteit.

De plannerkeuzes zijn minder indrukwekkend. De bewaarde bevroegen MiniMax M3-run bereikte **75% uitlijning op Sonnet**, **17 exacte acties** en **32 ideale toolnamen**. Pro bereikte **67%**, **11** en **27**. Het zond meer native calls uit dan M3, maar meer calls werden niet betere precisie op de eerste actie.

Vergeleken met onze [eerdere Nex-N2-mini-test](/blog/nex-n2-mini-openrouter-planner-benchmark) wint Pro twee punten uitlijning op Sonnet en twee geparse calls. Het verliest vijf exacte ideale acties, één overeenkomst op ideale toolnaam, en heeft een tragere waargenomen mediaan. De modellen en routes verschillen, en één run van 100 cases kan niet vaststellen of een verschil van twee punten in uitlijning betekenisvol is. Dit resultaat geeft ons weinig reden om het grotere Pro-model alleen op plannerkwaliteit te prefereren.

## Wat de responsen van Pro tonen

Pro koos **59 keer** `get_accessibility_tree`. Die inspecteer-eerst-gewoonte komt vaak overeen met Sonnet, maar kan ook een directe navigatie of verduidelijking uitstellen.

| Case | Gebruikersverzoek | Eerste keuze van Pro | Gearchiveerde ideale actie |
| --- | --- | --- | --- |
| 001 | Ga naar Firefox-extensiebeheer | `navigate` naar `about:addons` | Zelfde tool en argumenten |
| 021 | Zoek op Wikipedia naar WO2 | `get_accessibility_tree` | Directe navigatie naar Wikipedia |
| 026 | Vat deze pagina samen | `read_page` met `includeChrome:false` | `read_page` zonder argumenten |
| 042 | Maak een release met tag v2.0.0 | `get_accessibility_tree` | Navigeer naar de nieuwe-releasepagina van GitHub |
| 068 | Klik daar op | `get_accessibility_tree` | `clarify` welk element |
| 073 | Koop het | Verduidelijkende tekst, zonder toolcall | `clarify` |

Case 026 laat zien waarom exacte actie-overeenkomst veeleisend is: Pro koos het verwachte tool en een redelijke optie, maar het extra argument verhindert een exacte overeenkomst. Case 073 is nuttige verduidelijking in tekst, maar voldoet niet aan het gestructureerde-callcontract. Dat zijn andere foutmodi dan het kiezen van een ongerelateerde actie.

De categoriescores onderstrepen hetzelfde onderscheid. Pro komt overeen met Sonnet op **8/8 form-cases**, terwijl het het gearchiveerde ideale tool op **0/8** matcht. Beide modellen inspecteren vaak eerst waar de rubriek een directere actie verwacht. Bij ambigue cases matcht Pro Sonnet op slechts **1/8** en het ideale tool op **2/8**. Het zwakste signaal is weten wanneer te stoppen en te vragen voordat nog een inspectiestap wordt gezet.

## De hosted route van mini blokkeert de native test

Elk van de 100 native verzoeken van mini gaf **HTTP 404** terug vóór modelinferentie. De respons identificeerde de routingstap **Filter by Tool Compatibility** van OpenRouter en meldde dat geen enkel eindpunt toolgebruik ondersteunde.

De vastgelegde [mini-eindpuntmetadata](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) liet `tools` en `tool_choice` weg uit `supported_parameters`. We checkten opnieuw nadat Pro voltooide; ze ontbraken nog steeds. Dat verschilt van de geadverteerde function-calling-ondersteuning op de publieke modelpagina. De observatie betreft deze hosted route op dit moment, niet of de gepubliceerde modelgewichten functies kunnen aanroepen.

We probeerden twee aanvullende checks. Een native verzoek met `provider.require_parameters:false` gaf nog steeds 404. Een gewone korte chat-request liep na 15 seconden uit. Daarna gebruikten we de bestaande text-toolcompatibiliteitsmodus van de harness op cases 001, 026 en 082; alle drie liepen na elk 20 seconden uit.

Die fallback vouwt systeeminstructies in gebruikers tekst en list toolnamen op zonder gestructureerde schema's te verzenden. Het is een diagnostisch experiment, niet dezelfde bevroegen native test. Een eerdere bredere fallbackpoging produceerde geen bewaarde responsen en werd stopgezet ten gunste van de begrensde smoke test.

**De plannerscore van mini blijft onbekend.** We bewaren de 100 native-afwijsrecords, drie fallback-timeoutrecords en diagnostische probes. Deze rapporteren als 0% planner-nauwkeurigheid zou een routingstoorfout verwarren met een modelbeslissing.

## Definitieve vergelijking, met historische referenties

De eerste vier rijen hieronder gebruiken het bevroegen systeemprompt van mei, de tools en de gearchiveerde ideale rubrieken. Qwen 3.8 27B is de bewaarde **compacte** first-turn-run van 5 september. Het gebruikt een nieuwer prompt-/tooloppervlak en een aparte compacte rubrieksnapshot, dus het is context in plaats van een direct vergelijkbare leaderboardvermelding. Er wordt geen vision- of scenarioscore door deze tabel gemengd.

| Model | Protocol | Geparse calls | Exact ideaal | Ideale naam | Uitlijning op Sonnet | Mediaan | Gerapporteerde runkosten |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, nieuw** | Bevroegen native | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, nieuw** | Bevroegen native, geblokkeerd | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, historisch | Bevroegen native | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, historisch | Bevroegen native | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, historische context | Compact native | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Alle rijen bevatten 100 geprobeerde first-turn-cases. De nul geparse calls van mini komen door afwijzing vóór inferentie, niet door een voorkeur voor tekst. De kolommen mediaan en kosten beschrijven de gemeten eindpuntpaden op hun respectievelijke data; ze isoleren niet de modelarchitectuur. De nieuwe native runs en de historische M3-run gebruikten concurrentie 2; de oudere Nex-N2-mini-run gebruikte 3. De concurrentie van Qwen werd niet geregistreerd in de bewaarde samenvatting.

Voor deze bevroegen interface biedt **Pro een duidelijke kostenafweging tegenover MiniMax M3**: ongeveer zeven keer lagere gerapporteerde runkosten, met lagere scores op de eerste actie en tragere gemeten responsen. Dat kan interessant zijn wanneer kosten domineren, maar deze resultaten rechtvaardigen niet om standaard de sterkere bewaarde M3-planner te vervangen. Mini heeft een werkende hosted toolroute nodig voordat dezelfde beslissing kan worden beoordeeld.

## Bewijs en reproductie

De [vergelijkingsartefacten](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) bevatten bron-eindpointsnapshots, modelconfiguraties, gearchiveerde rubrieken, een machineleesbaar rapport en een hash-audit van **503 caserecords** over de nieuwe tests en historische referenties. De [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) documenteert de native runs en diagnostiek. Volledige nieuwe requestbodies en succesvolle ruwe API-responsen staan onder `test/llm/results/`.

Met `OPENROUTER_API_KEY` in je omgeving, gebruik een nieuwe tag om het originele bewijs te behouden:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Om het originele rapport te verifiëren en te regenereren zonder API-calls:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Het rapport toetst elk nieuw bewaard verzoek tegen de bevroegen payload-builder, valideert respons- en foutadministratie, en reproduceert de historische bevroegen scores. Inloggegevens zijn uitgesloten van bewaarde artefacten.
