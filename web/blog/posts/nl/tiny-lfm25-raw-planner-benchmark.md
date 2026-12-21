---
title: >
  Kleine ruwe LFM 2.5-checkpoints in de bevroren plannerbenchmark van WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  We hebben twee kleine ruwe Liquid LFM 2.5-checkpoints, 230M en 350M, door de bevroren 100-case first-toolbenchmark voor browseragents van WebBrain gehaald op een lokaal OpenAI-compatibel endpoint.
excerpt: >
  Zowel LFM 2.5 230M als 350M voltooiden de bevroren WebBrain-plannerrun zonder transportfouten. De ruwe kleine checkpoints zijn nog geen goede browserplanners, maar hun faalpatroon is nuttige fine-tuning-data.
titleTag: >
  Kleine ruwe LFM 2.5-checkpoints in de bevroren plannerbenchmark van WebBrain - WebBrain-blog
ogTitle: >
  Kleine ruwe LFM 2.5-checkpoints in de plannerbenchmark van WebBrain
ogDescription: >
  LFM 2.5 230M en 350M op de bevroren first-tool-harness voor browseragents van WebBrain: schone API-runs, zwakke planner-routering, nuttig fine-tuning-signaal.
twitterTitle: >
  Kleine ruwe LFM 2.5-plannerbenchmark
twitterDescription: >
  Twee ruwe kleine LFM 2.5-checkpoints voltooiden de bevroren 100-case tool-calling-run van WebBrain. De getallen zijn klein, en dat is grotendeels het punt.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  We hebben twee kleine ruwe Liquid LFM 2.5-checkpoints door de bevroren first-toolbenchmark voor browseragents van WebBrain gehaald: **lfm2.5-230m** en **lfm2.5-350m**, lokaal geserveerd vanaf `http://localhost:8000`. Beide runs voltooiden alle 100 cases zonder transportfouten. De kwaliteitscijfers zijn laag, maar dat is geen verrassing: dit zijn kleine ruwe checkpoints, geen door WebBrain afgestemde browserplanners. Het nuttige resultaat is de vorm van de fouten.
---

## Wat we hebben uitgevoerd

Beide runs gebruikten dezelfde bevroren WebBrain-baseline van 23 mei 2026 die ook in de gepubliceerde planner-tabel wordt gebruikt: de systeemprompt en het 41-tool-schema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`. Het endpoint was een lokale OpenAI-compatibele server op `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Een opmerking over de naamgeving: de tweede lokale server adverteerde `lfm2.5-350m` met root `LiquidAI/LFM2.5-350M`, dus dat is het label dat hier wordt gebruikt.

Resultaatbestanden:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Belangrijkste resultaten

| Metriek | LFM 2.5 230M ruw | LFM 2.5 350M ruw |
| --- | ---: | ---: |
| Voltooide cases | 100/100 | 100/100 |
| Transportfouten | 0 | 0 |
| Ontlede toolcalls | 100/100 | 86/100 |
| Geldige toolnamen uit bevroren schema | 90/100 | 75/100 |
| Strikte exacte match eerste call | 0/100 | 0/100 |
| Match ideale toolnaam | 4/100 | 4/100 |
| Match met Sonnet, alle cases | 19.0% | 25.0% |
| Match met Sonnet, wanneer Sonnet een tool gebruikte | 20.7% | 22.8% |
| Mediane latentie | 1.0s | 1.1s |
| p95-latentie | 65.5s | 5.3s |
| Totale doorlooptijd bij paralleliteit 16 | 71s | 12s |

Het schone positieve signaal: beide modellen waren bruikbaar via het OpenAI-compatibele API-pad. Er waren geen requestfouten, en de 230M-run emitteerde in elke case een ontlede toolcall.

Het planner-signaal is veel zwakker. Geen van beide modellen produceerde een exacte match met de ideale eerste call van de benchmark. Beide kwamen slechts vier keer overeen met de ideale toolnaam. Ten opzichte van de Sonnet 4.6-referentie voor het eerste tool deed het 350M-checkpoint het beter dan het 230M-checkpoint, maar beide blijven ver onder de kleine afgestemde en instructievolgende modellen die al in de tabel staan.

## Hoe ze faalden

Het 230M-checkpoint is syntactisch gretig en strategisch smal. Het roept voortdurend tools aan, maar kantelt richting inspectie:

| Tool | Toolcalls LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| alle andere eerste tools | 12 |

Daarom heeft het 100 ontlede toolcalls, maar slechts 19% uitlijning met het eerste tool van Sonnet. Het weet vaak dat een browseragent een tool moet gebruiken, maar nog niet welke eerste actie bij de bedoeling van de gebruiker past. Directe navigatie-opdrachten, browser-interne pagina's en zoektasks werden vaak generieke pagina-inspectie.

Het 350M-checkpoint is gevarieerder en dichter bij Sonnet, maar minder schemadisciplinair:

| Tool of uitvoer | Toolcalls LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| geen toolcall | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| alle andere eerste tools | 18 |

Die variatie helpt het om 25% uitlijning met het eerste tool van Sonnet te bereiken, maar het produceert ook meer ongeldige of niet-bevroren toolnamen: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` en `delete_all_emails` maken geen deel uit van het bevroren schema met 41 tools. Voor een browseragent-planner is dat eerst een fine-tuningprobleem en pas daarna een redeneerprobleem.

## Context ten opzichte van de oudere LFM- en kleine Qwen-rijen

De nuttigste vergelijking is niet met de kop van de leaderboard, maar met andere kleine of op efficiëntie gerichte modellen.

| Model | Ontlede calls | Geldige namen | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M ruw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M ruw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

De eerdere run van LFM 2.5-8B-A1B blijft het betere Liquid-vergelijkingspunt voor echt plannergebruik. Die kwam in 40% van alle cases overeen met Sonnet en had 23 matches op de ideale toolnaam. De kleine ruwe checkpoints halen dat niveau niet.

Qwen 3.5 0.8B is het scherpere kleine basispunt. Zelfs met minder dan een miljard parameters houdt het een hogere discipline op geldige tools en een aanmerkelijk betere uitlijning met Sonnet dan elke ruwe kleine LFM-run. Dat maakt de kleine LFMs niet oninteressant. Het laat wel zien dat ruwe schaal op 230M of 350M niet genoeg is voor browserplanning zonder taakspecifieke post-training.

## Wat dit betekent

Deze runs moeten niet worden gelezen als «LFM is slecht met tools». Ze lijken meer op een diagnostiek vóór fine-tuning. De benchmark van WebBrain stelt een heel specifieke planningsvraag voor de eerste beurt: gegeven een browserstatus, een gebruikersopdracht en 41 beschikbare tools, kies het eerste tool en de argumenten. Van kleine ruwe modellen wordt niet verwacht dat ze dat beleid ingebakken hebben.

Wat ze wél laten zien, is op smallere manier bemoedigend:

- Het lokale serveerpad werkt schoon met de OpenAI-compatibele runner van WebBrain.
- Het 230M-model heeft de «emit een toolcall»-opdracht sterk aangeleerd, zelfs als het inspectie overmatig gebruikt.
- Het 350M-model heeft een breder actiewoordenschat en een betere uitlijning met Sonnet, maar heeft schemacontrole nodig.
- Beide runs zijn klein genoeg zodat fine-tuning-experimenten goedkoop en snel moeten zijn.

Voor WebBrain is het volgende interessante experiment niet om deze ruwe checkpoints as-is te blijven benchmarken. Het is om ze af te stemmen op browserplanner-traces en dezelfde bevroren harness opnieuw te draaien. Als een 230M- of 350M-model uit de standaard `get_accessibility_tree` getraind kan worden naar betrouwbaar schema volgen, wordt het een veel interessantere kandidaat voor een on-device planner.

De bottom line: ruwe kleine LFMs zijn geen browserplanners die er klaar voor zijn. Dat is prima. Het zijn het soort modellen dat je via fine-tuning tot planner maakt, en deze run geeft ons een compact «voor»-beeld. Het nieuwe [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) van Liquid versterkt die zaak: als een 230M-model net zo goed presteert als het 350M-checkpoint terwijl het ongeveer 33% kleiner is, zou het de standaard kleine LFM-doel moeten worden voor fine-tuning-experimenten. Voor ruw kleinmodelgebruik zonder fine-tuning blijft Qwen 3.5 0.8B echter de de facto standaard om te verslaan.

Tags: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
