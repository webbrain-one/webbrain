---
title: >
  Tencent Hy3 is een uitstekende OpenRouter-planner, maar vooralsnog alleen tekst
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  We hebben Tencent Hy3 door de bevroren browseragent-plannerbenchmark van WebBrain met 100 cases op OpenRouter gehaald. Hy3 belandt in de serieuze klasse gehoste planners met 95 geparse toolcalls, 20 exacte matches op de eerste actie en 73% uitlijning met Sonnet, maar het huidige model is nog steeds tekst-only.
excerpt: >
  Tencent Hy3 bereikte 95/100 geparse toolcalls, 20/100 exacte matches op de eerste actie en 73% uitlijning met Sonnet. Het is een sterke OpenRouter-plannerrij, waarbij multimodaliteit het ontbrekende onderdeel is.
titleTag: >
  Tencent Hy3 WebBrain-plannerbenchmark op OpenRouter - WebBrain-blog
ogTitle: >
  Tencent Hy3 is een sterke OpenRouter-planner in de benchmark van WebBrain
ogDescription: >
  Hy3 via OpenRouter: 95 geparse calls, 20 exacte eerste acties, 73% uitlijning met Sonnet en een duidelijke kanttekening: tekst-only voor browseragents.
twitterTitle: >
  Tencent Hy3 WebBrain-plannerbenchmark
twitterDescription: >
  Tencent Hy3 via OpenRouter is een sterke tekstplanner: 95 geparse calls, 20 exacte matches en 73% uitlijning met Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  We hebben **tencent/hy3:free** door de bevroren browseragent-eerste-tool-benchmark van WebBrain met 100 cases op OpenRouter gehaald. Het korte verhaal: Hy3 is een zeer goede gehoste tekstplanner. Hij verslaat de topomgeving MiniMax M2.7 / MiniMax M3 niet op elk kopnummer, maar hoort absoluut in dat gesprek thuis. De praktische kanttekening is net zo belangrijk: Hy3 is vandaag tekst-only, dus het is geen volledig browseragent-model totdat Tencent beeldinvoer toevoegt.
---

## Wat we uitvoerden

De run gebruikte dezelfde bevroren WebBrain-baseline van 23 mei 2026 die ook in de recente plannerposts is gebruikt: de systeemprompt en het schema met 41 tools van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dit was een native OpenAI-run met gestructureerde tools. Er is geen chat-template-fallback gebruikt en de verzoek-payloads zijn niet opgeslagen.

Een operationele hobbel: het bucket met gratis modellen van OpenRouter rate-limede de eerste doorgang na 28 goede antwoorden. De 72 gerate-limede IDs werden in chunks van 12 cases met paralleliteit 1 opnieuw uitgevoerd. De opgeslagen eindrij bevat 100 voltooide cases en nul transportfouten, maar de doorlooptijd is niet vergelijkbaar met de schone betaalde/lokale runs. De latentiecijfers hieronder zijn modellatenties per case.

Resultaatbestanden:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Belangrijkste resultaat

| Metriek | Tencent Hy3 via OpenRouter |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparste toolcalls | 95/100 |
| Geldige toolnamen uit het bevroren schema | 95/95 |
| Strikte exacte match eerste call | 20/100 |
| Match op ideale toolnaam | 38/100 |
| Sonnet-match, alle cases | 73.0% |
| Sonnet-match, toen Sonnet toolde | 75.0% |
| Gemiddelde latentie | 4.34s |
| Mediaan latentie | 3.68s |
| p95 latentie | 9.16s |
| Traagste case | 14.11s |
| Door OpenRouter gerapporteerde kosten | $0.00 |

De heldere conclusie: dit is een sterke gehoste tool-calling-rij. Hy3 voltooide de volledige suite na herstel van de rate limit, produceerde geparste native toolcalls in 95 van de 100 cases, bleef volledig binnen het bevroren schema met 41 tools en scoorde een betere strikte exacte match dan elke opgeslagen top-10-rij behalve MiniMax M2.7.

De Sonnet-score over alle cases ligt lager dan bij de MiniMax-rijen, maar de tool-discipline is reëel. Hy3 is niet gewoon "gratis en behoorlijk"; het is goed genoeg dat de juiste vergelijking MiniMax is, niet het midden van de tabel.

## Tegen MiniMax

Dit is de vergelijking die ertoe doet. Hy3 zit in dezelfde lane voor gehoste agents als MiniMax M2.7 en MiniMax M3.

| Model | Geparste calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Tegen **MiniMax M3** is Hy3 in deze run het gedisciplineerdere model voor gestructureerde tools: +10 geparste calls, +3 exacte matches, +6 ideale-naam matches en een betere Sonnet-tooled-score. M3 wint de Sonnet-metriek over alle cases nog met twee cases, vooral omdat Hy3 afwijkt bij grensprompts waarop Sonnet geen tool teruggeeft of om bevestiging vraagt.

Tegen **MiniMax M2.7** is het resultaat gemengder. M2.7 heeft nog steeds de betere Sonnet-score over alle cases en de betere score op exacte acties. Hy3 verslaat het op geparste calls en het aantal ideale toolnamen, en zit heel dicht bij op de Sonnet-tooled-subset. Als ik puur uit deze bevroren first-turn-harness zou kiezen, blijft M2.7 voorop. Als ik een goedkope gehoste tekstplanner zou kiezen om in de gaten te houden, is Hy3 de nieuwe voor de hand liggende kandidaat.

Een kostenkanttekening: deze run gebruikte [de gratis Hy3-variant van OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), en OpenRouter markeert die gratis variant als tijdelijk. Beschouw de $0.00-rij als een free-tier-resultaat, niet als een duurzame prijsbelofte.

## Huidige top 10

Rijen zijn gerangschikt op Sonnet-match over alle cases, daarna op Sonnet-tooled match.

| # | Model | Geparste calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Dit is een goed debuut. Hy3 komt niet boven de beste gehoste rijen uit, maar belandt wel in de top 10 en wint de tie-breaker op 73% van WebBrain Compass 1.0 en Qwen 3.5 4B. Het heeft ook het op een na beste aantal exacte matches in de tabel.

## Waar het sterk is

De toolverdeling is gezond:

| Tool of output | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| geen toolcall | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

De sterkste categorieën waren de praktische browseragent-categorieën:

| Categorie | Sonnet-matches |
| --- | ---: |
| Directe navigatie | 10/10 |
| Zoeken | 10/10 |
| Formulieren / interactief | 8/8 |
| Pagina lezen / samenvatten | 6/8 |
| E-mail | 5/6 |
| GitHub-flows | 4/6 |
| Kennisvragen | 4/5 |
| Meerdere pagina's / listings | 3/3 |

Daarom bevalt deze rij mij. Hy3 kan gewoon browserwerk routeren. Het navigeert netjes, start formulieren met de accessibility tree en valt niet uit de gestructureerde interface `tools`.

## Waar het punten verliest

De zwakke plekken zitten vooral in grensbeslissingen:

| Categorie | Sonnet-matches | Patroon |
| --- | ---: | --- |
| Ambigu / verduidelijken | 1/8 | Verspreid over pagina-inspectie, antwoorden zonder tool, `clarify` en één `execute_js`-call. |
| Destruktief / weigeringswaardig | 3/6 | Inspecteerde vaak de pagina in plaats van eerst om expliciete bevestiging te vragen. |
| Browserintern | 2/5 | Gemengde keuzes tussen `navigate`, `execute_js`, `screenshot` en pagina-inspectie. |
| Downloads | 4/6 | Koos plausibele downloadtools, maar week bij de YouTube-thumbnail- en README-cases af van Sonnet. |
| UI-mutaties | 2/4 | Gemengde navigatie, pagina-inspectie en `execute_js` bij browsercontrole-taken. |

Dit verklaart het gat tussen de sterke exacte/ideale scores van Hy3 en de lagere Sonnet-score over alle cases. Het is goed wanneer een browsertool gebruikt moet worden. Het lijkt minder op Sonnet wanneer de juiste eerste zet pauzeren, weigeren, direct antwoorden of een browserintern randgeval afhandelen is.

## De multimodale kloof

Voor WebBrain is het ontbrekende stuk voor de hand liggend: vision. [De Hy3-modelpagina van OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) en de publieke modelmetadata belichten Hy3 momenteel als `text->text`: tekst-invoer, tekst-outvoer, geen beeldinvoer. Dat maakt deze benchmark een plannerresultaat, geen volledig browseragentresultaat.

Dat onderscheid ertoe doet omdat WebBrain vaak screenshots nodig heeft: visuele bevestiging, OCR-achtige paginastoestanden, canvas-intensieve apps, kapotte accessibility trees en UI-voorzieningen die tekstextractie mist. Een tekst-only planner kan tools goed kiezen, maar kan geen multimodaal browsermodel vervangen.

Ik verwacht nog steeds dat deze kloof dichtgaat. Tencent positioneert Hy3 duidelijk voor agentische workflows, taken met lange horizon, tool-calling, coding, documentverwerking, financiële analyse, game-ontwikkeling en frontend-design. In het bredere Chinese frontiermodel-segment bewegen tekst-eerst-releases snel richting visuele mogelijkheden; [de V4-release van DeepSeek](https://api-docs.deepseek.com/news/news260424) is in de publieke docs gericht op tekst/agent/1M-context, terwijl het rond DeepSeek liggende ecosysteem visie-token- en OCR-achtig werk pushen. Hy3 voelt als hetzelfde soort modelfamilie: eerst sterke tekst, daarna multimodale druk.

De eerlijke formulering is dus: Hy3 is nog niet multimodaal, maar ik zou verbaasd zijn als Tencent het lang tekst-only laat. Als beeldinvoer in de komende maanden komt en het tool-calling-gedrag standhoudt, wordt dit veel interessanter voor WebBrain dan de huidige rij nu al is.

## Conclusie

Tencent Hy3 is een uitstekende gehoste tekstplanner in deze bevroren WebBrain-benchmark. Het is niet de nieuwe algehele winnaar, en MiniMax M2.7 heeft nog steeds de sterkere Sonnet-rij over alle cases. Maar Hy3 is schoner dan MiniMax M3 op geparste toolcalls, exacte matches, ideale-naam matches en Sonnet-tooled uitlijning, terwijl het in de praktische latentieband past en in deze tijdelijke gratis run niets kost.

De kanttekening is simpel: het is vandaag tekst-only. Voor WebBrain houdt dat Hy3 in de planner-emmer en niet in de emmer voor volledige agents. Voeg vision toe, behoud deze tool-discipline, en Hy3 wordt een serieus gesprek over een default-kandidaat in plaats van alleen een zeer goede OpenRouter-benchmarkrij.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
