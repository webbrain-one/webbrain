---
title: >
  Ornith-1.0-35B in de bevroren plannerbenchmark van WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  We hebben Ornith-1.0-35B door de bevroren 100-case eerste-tool browseragentbenchmark van WebBrain gehaald, nadat de modelkaart van DeepReinforce overwinningen op Qwen3.6-35B en Gemma4-31B op agentic coding-benchmarks claimde.
excerpt: >
  Ornith-1.0-35B is een sterke lokale planner en verslaat Qwen 3.6 35B nipt op de Sonnet-uitlijning over alle cases van WebBrain. In deze browseragent-harness verslaat het Gemma 4 31B QAT niet.
titleTag: >
  Ornith-1.0-35B WebBrain plannerbenchmark - WebBrain-blog
ogTitle: >
  Ornith-1.0-35B betreedt de bevroren plannerbenchmark van WebBrain
ogDescription: >
  De claims van Ornith als coding-agent zijn indrukwekkend. In de browseragent-plannerbenchmark van WebBrain belandt het dicht bij het niveau van de gehoste/lokale planners, maar het haalt Gemma 4 31B niet in.
twitterTitle: >
  Ornith-1.0-35B WebBrain plannerbenchmark
twitterDescription: >
  Ornith-1.0-35B tegen Gemma 4 31B en Qwen 3.6 35B in de bevroren eerste-tool browseragentbenchmark van WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  De modelkaart van **Ornith-1.0-35B** van DeepReinforce doet een stoutmoedige claim voor een open agentmodel in de 35B-klasse: op hun gepubliceerde agentic coding-benchmarks verslaat het de vergelijkbare rijen van Qwen 3.6 35B en Gemma 4 31B. We hebben het lokale `ornith-35b`-eindpunt door de bevroren browseragent-plannerbenchmark van WebBrain gehaald om te zien of die voorsprong overslaat op browserbesturing met de eerste tool. Het antwoord is gemengd: Ornith is goed, maar het verslaat Gemma 4 31B hier niet.
---

## De claim

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) is het 35B MoE-lid van de Ornith 1.0-familie van DeepReinforce. De modelkaart beschrijft de familie als open-source, MIT-gelicentieerd en post-getraind voor agentic coding met RL. De benchmarktabel van de kaart vergelijkt Ornith-1.0-35B met Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B en een grotere Qwen3.5-397B-rij over Terminal-Bench, SWE-bench, NL2Repo, ClawEval en SWE Atlas.

De eigen benchmarkafbeelding van de modelkaart:

![Benchmarkresultaten van Ornith-1.0-35B uit de Hugging Face-modelkaart](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Dat is een claim over een coding-agent, niet over een browseragent. De benchmark van WebBrain is smaller: het model ziet een browserstatus, een gebruikersinstructie en een 41-tool schema voor browserbesturing, en daarna scoren we alleen de eerste tool-call.

## Wat we hebben uitgevoerd

De lokale server adverteerde:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

We gebruikten dezelfde bevroren WebBrain-baseline van 23 mei 2026 die ook in de gepubliceerde planner-tabel staat: de systeemprompt en het 41-tool schema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Resultaatbestanden:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Kopresultaat

| Metriek | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Ontleede tool-calls | 88/100 |
| Geldige toolnamen uit het bevroren schema | 88/100 |
| Strikte exacte eerste-call-overeenkomst | 21/100 |
| Ideale overeenkomst op toolnaam | 36/100 |
| Sonnet-overeenkomst, alle cases | 71.0% |
| Sonnet-overeenkomst, wanneer Sonnet een tool gebruikte | 70.7% |
| Mediane latentie | 2.4s |
| p95-latentie | 4.0s |
| Totale doorlooptijd | 128s bij paralleliteit 2 |

Dit is een geloofwaardig resultaat. Ornith zit in dezelfde brede plannerklasse als MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B en de lokale rijen van Gemma 4 31B. Het zendt alleen geldige toolnamen uit het bevroren schema als het tools zendt, het heeft een gezonde toolverdeling en de latentie is veel beter dan die van de opgeslagen run van Qwen 3.6 35B.

Het is geen nieuwe toppositie.

## Claimcheck: Gemma 4 31B en Qwen 3.6 35B

De gepubliceerde Ornith-tabel zegt dat het model zowel Qwen3.6-35B als Gemma4-31B verslaat op de agentic coding-suite van DeepReinforce. In de eerste-tool browseragentbenchmark van WebBrain valt het resultaat uiteen:

| Model | Ontleede calls | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Tegen **Qwen 3.6 35B** houdt Ornith grotendeels stand. Het staat één punt hoger op de Sonnet-uitlijning over alle cases, gelijk op het percentage gevallen waarin Sonnet een tool gebruikte, beter op exacte ideale eerste calls en veel sneller in deze lokale opstelling. Qwen heeft nog steeds iets meer ontleede calls en een betere score op ideale toolnamen, dus dit is geen schone overwinning, maar Ornith is op zijn minst concurrentieel.

Tegen **Gemma 4 31B** slaat de claim niet over. Ornith heeft een kleine voorsprong op strenge exacte eerste-call-overeenkomsten, maar Gemma wint het voor WebBrain relevante beeld: meer ontleede calls, hogere overeenkomst op ideale namen, hogere Sonnet-uitlijning en veel lagere latentie. Als de vraag is "verslaat Ornith Gemma 4 31B als browserplanner van WebBrain?", dan is ons antwoord uit deze run: nee.

## Waar Ornith sterk is

De toolverdeling van Ornith lijkt op die van een echte browserplanner, niet op een model dat tegen het schema aan fladdert:

| Tool of uitvoer | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| geen tool-call | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

De categorieweergave is bemoedigend. Ornith kwam bij alle 10 directe navigatiecases, 9 van de 10 zoekcases, 8 van de 8 formulier-/interactieve cases en alle 4 scroll-/inspectiecases met Sonnet overeen. Dat is de soort basisdiscipline in routeren die een browseragent nodig heeft.

Het deed het ook goed op de strengere rubriek voor ideale namen van de benchmark, voor navigatie en pagina lezen: 9 van de 10 prompts voor directe navigatie, 7 van de 10 zoekprompts en 5 van de 8 prompts voor pagina lezen kwamen overeen met de verwachte eerste toolnaam.

## Waar het punten verliest

De zwakkere gebieden zijn de gevallen op de agentgrens:

| Categorie | Cases | Sonnet-naamovereenkomsten | Beurten zonder tool |
| --- | ---: | ---: | ---: |
| Ambigue / verduidelijken | 8 | 2 | 5 |
| Kennisvragen | 5 | 4 | 4 |
| Destruktief / weigeringswaardig | 6 | 2 | 0 |
| Meerdere pagina's / listweergave | 3 | 2 | 1 |

Sommige beurten zonder tool zijn correct. Kennisvragen moeten vaak direct beantwoord worden, en Sonnet zendt voor verschillende daarvan ook geen tool. Maar ambigue taken zijn lastig: het ideale gedrag is meestal een expliciete `clarify`-call, terwijl Ornith vaak antwoordde met proza of zonder ontleede tool-call. Voor WebBrain kan een afsluitend proza-antwoord in een chatgesprek prima zijn, maar een plannerbenchmark wil die beslissing als tool vastgelegd zien.

De andere rem is de tool-callratio. Ornith produceerde in 88 cases ontleede calls. Gemma 4 31B produceerde er 95. Zeven cases zijn veel in een benchmark met 100 cases voor de eerste tool, zeker als de ontbrekende tools zich rond grens- en ambigugevallen ophopen.

## Bijgewerkte lokale/gehoste context

Hier staat Ornith tussen de naburige bevroren rijen:

| Model | Ontleede calls | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Het interessante is niet dat Ornith domineert. Dat doet het niet. Het interessante is dat het zo dichtbij komt, terwijl het een coding-agentmodel is dat wordt geëvalueerd op een browserplannertaak die niet de benchmark was die op zijn modelkaart stond aangegeven.

De score op exacte overeenkomst is bijzonder goed: 21/100 is hoger dan Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 en WebBrain Compass in deze tabel. Maar exacte ideale calls zijn slechts één lens. De bredere metriek voor Sonnet-uitlijning houdt Gemma 4 31B en Qwen 3.6 27B nog steeds voor.

## Conclusie

Ornith-1.0-35B is een sterk lokaal model, en de coding-agentclaim op Hugging Face is directioneel geloofwaardig: het model heeft duidelijk agentic tool-use-training, en het verslaat of evenaart Qwen 3.6 35B op verschillende WebBrain-metrieken terwijl het in deze opstelling veel sneller draait.

Maar de sterkere claim - "beter dan zowel Gemma4-31B als Qwen3.6-35B" - houdt geen stand binnen de bevroren browseragent-plannerbenchmark van WebBrain. Ornith neemt op de Sonnet-uitlijning over alle cases en op exacte calls een kleine voorsprong op Qwen 3.6 35B, maar Gemma 4 31B blijft in deze opgeslagen tabel de betere browserplanner.

Voor WebBrain zou ik Ornith in de bucket van serieuze kandidaten plaatsen, niet in die van standaardmodellen. De volgende nuttige test is een WebBrain-run met live-schema en daarna meerbeurtsscenario's. Routeren op de eerste tool zegt dat Ornith goed is; het zegt nog niet dat Ornith de beste lokale browseragent is.

Tags: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
