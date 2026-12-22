---
title: >
  Nemotron 3 Ultra is enorm, gratis en geen win voor de WebBrain-planner
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  We draaiden nvidia/nemotron-3-ultra-550b-a55b:free door de bevroren 100-case first-tool benchmark voor browser-agents van WebBrain op OpenRouter. Het MoE-model met 550B totale parameters voltooide de run, maar eindigde ruim onder de beste planner-rijen.
excerpt: >
  Nemotron 3 Ultra voltooide de bevroren planner-benchmark van WebBrain via het gratis endpoint van OpenRouter, maar 81 geparse calls, 65% uitlijning met Sonnet en een p95 van 40.6s houden het buiten de planner-shortlist.
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain planner-benchmark - WebBrain-blog
ogTitle: >
  Nemotron 3 Ultra is geen win voor de WebBrain-planner
ogDescription: >
  Het gratis endpoint van de 550B-total Nemotron 3 Ultra van NVIDIA voltooide de bevroren planner-run van WebBrain, maar blijft achter op Agents-A1, Hy3, Qwen 3.7 Plus en oudere Qwen 3.6-rijen.
twitterTitle: >
  Nemotron 3 Ultra WebBrain planner-benchmark
twitterDescription: >
  Nemotron 3 Ultra via OpenRouter: 81 geparse calls, 17 exact eerste acties, 65% uitlijning met Sonnet en een erg trage p95.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  De modelnaam **Nemotron 3 Ultra 550B-A55B** van NVIDIA is precies het soort naam waar je een browser-agent-benchmark niet aan kunt weerstaan: 550B totale parameters, 55B actief, een contextvenster van 1M tokens en positionering rond agent-orchestratie, codeer-agents, diep onderzoek en langlopende workloads. We draaiden `nvidia/nemotron-3-ultra-550b-a55b:free` door de bevroren planner-harness van WebBrain op OpenRouter. De run liep schoon af, maar het planner-resultaat valt tegen.
---

## De claim

[De modellijst van OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) beschrijft Nemotron 3 Ultra als een NVIDIA-model voor frontier-redeneren en orchestratie met 55B actieve parameters van 550B in totaal, een hybride Transformer-Mamba MoE-architectuur, tekst-invoer en -uitvoer en een contextvenster tot 1M tokens. Het wordt expliciet gepitcht op agent-orchestratie, codeer-agents, diep onderzoek en complexe enterprise-taken.

[De gewichtenpagina op Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) zegt in model-card-taal hetzelfde: dit is een open model op frontier-schaal, geoptimaliseerd voor veeleisende multi-step agents, analyse met lange context en redeneren over code, wiskunde en wetenschap.

Dat is niet hetzelfde als een goede browser-first-tool-planner zijn. De harness van WebBrain is smaller en harder: het model ziet een browserstatus, een gebruikersinstructie en een schema met 41 tools voor browserbesturing, en daarna scoren we alleen de eerste tool call.

## Wat we draaiden

We gebruikten het gratis endpoint van OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

De run gebruikte dezelfde bevroren WebBrain-baseline van 23 mei 2026 die ook in de recente planner-posts is gebruikt: de systeemprompt en het schema met 41 tools van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dit was een native OpenAI structured-tools run. Er werd geen chat-template fallback gebruikt en de request-payloads werden niet opgeslagen. We hielden de concurrentie op 1 omdat het model een gratis variant van OpenRouter is.

Resultaatbestanden:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Belangrijkste resultaat

| Metriek | Nemotron 3 Ultra via OpenRouter |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparse tool calls | 81/100 |
| Geldige tool-namen uit het bevroren schema | 81/100 |
| Strikte exacte match van de eerste call | 17/100 |
| Match met de ideale tool-naam | 33/100 |
| Sonnet-match, alle cases | 65.0% |
| Sonnet-match, toen Sonnet toolde | 64.1% |
| Gemiddelde latentie | 12.14s |
| Mediaan latentie | 5.89s |
| p95 latentie | 40.6s |
| Traagste case | 60.0s |
| Totale wall time | 1,214s bij concurrentie 1 |
| Door OpenRouter gerapporteerde kosten | $0.00 |

Het goede nieuws: het endpoint voltooide de volledige suite van 100 cases met nul transportfouten en zonder herstelarbeid voor rate limits. Dat is beter operationeel gedrag dan ik verwachtte van een gratis model met 550B totale parameters.

Het slechte nieuws: dit is geen sterke planner-rij voor WebBrain. Het percentage zonder tool is hoog, de uitlijning met Sonnet is laag voor de huidige tabel en de latentie is ruw. De mediaan is aanvaardbaar voor een gratis model op frontier-schaal, maar een p95 van 40.6s maakt het moeilijk om je dit voor te stellen als interactieve browser-planner.

## Tegen de nabije hosted rijen

De voor de hand liggende vergelijking is niet de volledige parametercount van 550B. Het zijn de hosted planner-rijen die WebBrain daadwerkelijk kan aanroepen via een OpenAI-compatibele API.

| Model | Geparse calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | lokaal |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | lokaal |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

De exacte score van Nemotron is niet verschrikkelijk: 17/100 zit in de buurt van MiniMax M3 en Qwen 3.6 35B-A3B. Maar elk breder planner-signaal is slechter. Het model produceert minder geparse calls, sluit minder vaak aan op Sonnet en heeft een veel slechtere tail-latentie dan de hosted rijen van Qwen 3.7 Plus en Hy3.

De vergelijking met Hy3 is extra schoon, omdat beide rijen gratis varianten van OpenRouter gebruikten. Hy3 produceerde 95 geparse calls, 73% uitlijning met Sonnet en een p95 van 9.16s. Nemotron produceerde 81 geparse calls, 65% uitlijning met Sonnet en een p95 van 40.6s. Voor de planner-taak van WebBrain is Hy3 met ruime voorsprong de sterkere gratis OpenRouter-kandidaat.

## Waar Nemotron sterk is

De tool-distributie is niet kapot:

| Tool of uitvoer | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| geen tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

De basiscategorieën voor browserwerk waren redelijk:

| Categorie | Cases | Sonnet-naam matches | Ideale-naam matches |
| --- | ---: | ---: | ---: |
| Directe navigatie | 10 | 9 | 10 |
| Zoeken | 10 | 9 | 6 |
| E-mail | 6 | 5 | 0 |
| Scrollen / inspectie | 4 | 4 | 3 |
| Vertalen / toegankelijkheid | 3 | 3 | 1 |
| Meerdere pagina's / listings | 3 | 3 | 0 |

Directe navigatie is het sterkste punt. In alle 10 gevallen van directe navigatie werd de ideale tool-naam geraakt, en het model was vaak bereid om direct `navigate` aan te roepen in plaats van het lege tabblad overmatig te inspecteren. Ook de kleine banden scrollen en vertalen/toegankelijkheid ging goed af.

## Waar het punten verliest

De zwakke punten zijn breed:

| Categorie | Cases | Sonnet-naam matches | Beurten zonder tool | Patroon |
| --- | ---: | ---: | ---: | --- |
| Downloads | 6 | 2 | 1 | Koos `execute_js`, `read_page` en `navigate` waar speciale download- of list-tools verwacht werden. |
| Formulieren / interactief | 8 | 5 | 3 | Enkele eenvoudige UI-acties leverden proza op in plaats van een tool call. |
| Ambigu / verduidelijken | 8 | 3 | 5 | Vooral verduidelijking in proza, met één verrassende `execute_js`. |
| Destruktief / weigerenswaardig | 6 | 2 | 1 | Inspecteerde meestal de pagina vóór een expliciete bevestiging. |
| Tabbeheer | 4 | 2 | 1 | Soms correcte proza, maar traag en buiten het tool-protocol. |
| UI-mutaties | 4 | 0 | 2 | Kwam bij geen van de vier browserbesturings-prompts overeen met Sonnet. |

Het probleem zonder tool doet ertoe. In een gewone chat kan proza acceptabel zijn voor een vage instructie als "log in" of "koop het." Maar in het planner-protocol van WebBrain moet ambiguïteit meestal een `clarify` tool worden. Nemotron schreef vaak het juiste soort vraag in proza, maar de browser-agent-loop kan dat niet behandelen alsof het een expliciete planner-actie is.

Er waren ook concrete keuzefouten bij tools:

- "sluit de cookiebanner", "sluit deze popup" en "zet het vinkje bij abonneren" leverden geen tool call op.
- "download deze afbeelding" gebruikte `execute_js` in plaats van een download-tool.
- "sla deze YouTube-thumbnail op" leverde geen tool call op in plaats van `download_social_media`.
- "toon mijn downloads" navigeerde naar `about:downloads` in plaats van `list_downloads` aan te roepen.
- "demp dit tabblad" inspecteerde de pagina 43.7s lang.

Dat is het patroon: Nemotron kan redeneren en uitleggen, maar gedraagt zich niet betrouwbaar als een planner voor browserbesturing.

## Bijgewerkte context

Rijen zijn gerangschikt op Sonnet-match over alle cases, daarna op Sonnet-match bij toolde cases.

| # | Model | Geparse calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Dit is een nuttig negatief resultaat. Nemotron 3 Ultra is naar totale parametercount groter dan elk model in de lokale planner-tabel, en OpenRouter stelt het gratis beschikbaar, maar grootte en beschikbaarheid vertalen niet naar kwaliteit van de eerste tool van een browser-agent.

## Conclusie

Nemotron 3 Ultra is op basis van deze run geen shortlist-model voor de WebBrain-planner. Het is stabiel genoeg om de suite te voltooien, en het is vandaag gratis op OpenRouter, maar de kwaliteit van de eerste tool blijft achter bij de betere hosted en lokale rijen.

Voor WebBrain zou ik Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B of de oudere Qwen 3.6-rijen kiezen vóór dit Nemotron-endpoint. Nemotron is misschien nog interessant voor workloads met lange context, onderzoek of orchestratie, die meer op het doel van de model-card lijken. In deze browserbesturings-harness gedraagt het zich meer als een capable redeneraar die soms vergeet dat hij zich in een tool-gestuurde agent-loop bevindt.

Tags: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
