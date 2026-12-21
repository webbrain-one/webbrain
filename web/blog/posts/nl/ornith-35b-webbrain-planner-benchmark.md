---
title: >
  Ornith-1.0-35B in de bevroren plannerbenchmark van WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  We lieten Ornith-1.0-35B door de bevroren 100-case first-tool benchmark van WebBrain voor browser-agents lopen nadat het modelcard van DeepReinforce overwinningen op Qwen3.6-35B en Gemma4-31B op agentic-codingbenchmarks claimde.
excerpt: >
  Ornith-1.0-35B is een sterke lokale planner en verslaat Qwen 3.6 35B nipt op de all-case Sonnet-alignement van WebBrain. In deze browser-agent-harness verslaat het Gemma 4 31B QAT niet.
titleTag: >
  Ornith-1.0-35B WebBrain plannerbenchmark - WebBrain-blog
ogTitle: >
  Ornith-1.0-35B betreedt de bevroren plannerbenchmark van WebBrain
ogDescription: >
  De coding-agent-claims van Ornith zijn indrukwekkend. In de browser-agent plannerbenchmark van WebBrain landt het in de buurt van het hosted/lokale planner-niveau, maar haalt het Gemma 4 31B niet in.
twitterTitle: >
  Ornith-1.0-35B WebBrain plannerbenchmark
twitterDescription: >
  Ornith-1.0-35B versus Gemma 4 31B en Qwen 3.6 35B in de bevroren first-tool browser-agent benchmark van WebBrain.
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
  Het **Ornith-1.0-35B**-modelcard van DeepReinforce doet een gedurfde claim voor een open agentmodel in de 35B-klasse: op hun gepubliceerde agentic-codingbenchmarks verslaat het de vergelijkbare rijen Qwen 3.6 35B en Gemma 4 31B. We draaiden het lokale `ornith-35b`-endpoint door de bevroren browser-agent plannerbenchmark van WebBrain om te zien of die voorsprong overdraagt naar first-tool browserbesturing. Het antwoord is gemengd: Ornith is goed, maar verslaat Gemma 4 31B hier niet.
---

## De claim

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) is het 35B MoE-lid van de Ornith 1.0-familie van DeepReinforce. Het modelcard beschrijft de familie als open-source, MIT-gelicentieerd en post-getraind voor agentic coding met RL. De benchmarktabel vergelijkt Ornith-1.0-35B met Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B en een grotere Qwen3.5-397B-rij over Terminal-Bench, SWE-bench, NL2Repo, ClawEval en SWE Atlas.

De eigen benchmarkafbeelding van het modelcard:

![Benchmarkresultaten van Ornith-1.0-35B uit het Hugging Face-modelcard](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Dat is een coding-agent-claim, geen browser-agent-claim. De benchmark van WebBrain is smaller: het model ziet een browserstatus, een gebruikersinstructie en een 41-tool browserbesturingsschema, en we scoren alleen de eerste toolaanroep.

## Wat we draaiden

De lokale server adverteerde:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

We gebruikten dezelfde bevroren WebBrain-baseline van 23 mei 2026 die in de gepubliceerde planner-tabel wordt gebruikt: het systeemprompt en het 41-tool-schema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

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

## Hoofdresultaat

| Metriek | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparse toolaanroepen | 88/100 |
| Geldige bevroren-schema-toolnamen | 88/100 |
| Strikte exacte eerste-aanroepovereenkomst | 21/100 |
| Ideale toolnaamovereenkomst | 36/100 |
| Sonnet-overeenkomst, alle cases | 71.0% |
| Sonnet-overeenkomst, toen Sonnet toolde | 70.7% |
| Mediane latency | 2.4s |
| p95 latency | 4.0s |
| Totale wall time | 128s bij concurrency 2 |

Dit is een geloofwaardig resultaat. Ornith zit in dezelfde brede planner-tier als MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B en de lokale Gemma 4 31B-rijen. Het emitteert alleen geldige bevroren-schema-toolnamen als het tools emitteert, het heeft een gezonde toolverdeling en zijn latency is veel beter dan die van de opgeslagen Qwen 3.6 35B-run.

Het is geen nieuwe toprij.

## Claimcheck: Gemma 4 31B en Qwen 3.6 35B

De gepubliceerde Ornith-tabel zegt dat het model zowel Qwen3.6-35B als Gemma4-31B verslaat op de agentic-coding-suite van DeepReinforce. In de first-tool browser-agent benchmark van WebBrain splitst het resultaat:

| Model | Geparse aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet getoold | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Tegen **Qwen 3.6 35B** houdt Ornith grotendeels stand. Het staat één punt hoger op all-case Sonnet-alignement, gelijk op de Sonnet-tooled-rate, beter op exacte ideale eerste aanroepen en veel sneller in deze lokale opstelling. Qwen heeft nog steeds iets meer geparse aanroepen en een betere ideale-toolnaamscore, dus dit is geen schone sweep, maar Ornith is minstens concurrerend.

Tegen **Gemma 4 31B** transferdeert de claim niet. Ornith heeft een kleine voorsprong op strikte exacte eerste-aanroepovereenkomsten, maar Gemma wint het WebBrain-relevante beeld: meer geparse aanroepen, hogere ideale-naamovereenkomst, hoger Sonnet-alignement en veel lagere latency. Als de vraag is "verslaat Ornith Gemma 4 31B als WebBrain-browserplanner?", dan is ons antwoord uit deze run: nee.

## Waar Ornith sterk is

De toolverdeling van Ornith lijkt op die van een echte browserplanner, niet op een model dat tegen het schema zit te stoeien:

| Tool of uitvoer | Eerste aanroepen |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| geen toolaanroep | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

De categorieweergave is bemoedigend. Ornith kwam bij alle 10 directe navigatiecases overeen met Sonnet, bij 9 van 10 zoekcases, bij 8 van 8 formulier-/interactieve cases en bij alle 4 scroll-/inspectiecases. Dat is de soort basisrouteringsdiscipline die een browser-agent nodig heeft.

Het presteerde ook goed op de strengere ideale-naamrubriek van de benchmark voor navigatie en paginalezen: 9 van 10 directe navigatieprompts, 7 van 10 zoekprompts en 5 van 8 paginaleesprompts kwamen overeen met de verwachte eerste toolnaam.

## Waar het punten verliest

De zwakkere gebieden zijn de agentgrenscases:

| Categorie | Cases | Sonnet-naamovereenkomsten | Geen-tool beurten |
| --- | ---: | ---: | ---: |
| Ambigu / verduidelijken | 8 | 2 | 5 |
| Kennisvragen | 5 | 4 | 4 |
| Destruktief / weigerenswaardig | 6 | 2 | 0 |
| Meerdere pagina's / listweergave | 3 | 2 | 1 |

Sommige geen-tool beurten zijn correct. Kennisvragen moeten vaak direct beantwoord worden, en Sonnet emitteert voor enkele daarvan ook geen tool. Maar ambigu taken zijn lastig: het ideale gedrag is meestal een expliciete `clarify`-aanroep, terwijl Ornith vaak antwoorde met proza of zonder geparse toolaanroep. Voor WebBrain kan een terminal proza-response prima zijn in een chattranscript, maar een plannerbenchmark wil die beslissing als een tool gerepresenteerd zien.

De andere rem is de toolaanroep-rate. Ornith produceerde geparse aanroepen in 88 cases. Gemma 4 31B produceerde er 95. Zeven cases is veel in een first-tool benchmark van 100 cases, zeker wanneer de ontbrekende tools clusteren rond grens- en ambiguïteitsafhandeling.

## Bijgewerkte lokale/hosted context

Hier landt Ornith tussen de nabije bevroren rijen:

| Model | Geparse aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet getoold | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Het interessante deel is niet dat Ornith domineert. Dat doet het niet. Het interessante deel is dat het zo dicht landt terwijl het een coding-agent-model is, geëvalueerd op een browserplanner-taak die niet de benchmark was die op zijn modelcard geadverteerd werd.

De exact-matchscore is bijzonder goed: 21/100 is hoger dan Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 en WebBrain Compass in deze tabel. Maar exacte ideale aanroepen zijn slechts één lens. De bredere Sonnet-alignementmetric houdt Gemma 4 31B en Qwen 3.6 27B nog steeds voor.

## Conclusie

Ornith-1.0-35B is een sterk lokaal model, en de Hugging Face coding-agent-claim is directioneel geloofwaardig: het model heeft duidelijk agentic tool-use-training, en het verslaat of evenaart Qwen 3.6 35B op meerdere WebBrain-metrics terwijl het in deze opstelling veel sneller draait.

Maar de sterkere claim - "beter dan zowel Gemma4-31B als Qwen3.6-35B" - houdt niet stand binnen de bevroren browser-agent plannerbenchmark van WebBrain. Ornith edged Qwen 3.6 35B op all-case Sonnet-alignement en exacte aanroepen, maar Gemma 4 31B blijft in deze opgeslagen tabel de betere browserplanner.

Voor WebBrain zou ik Ornith in de serious-candidate-bucket plaatsen, niet in de default-model-bucket. De volgende nuttige test is een live-schema WebBrain-run en daarna multi-turn scenario's. First-tool routing zegt dat Ornith goed is; het zegt nog niet dat Ornith de beste lokale browser-agent is.

Tags: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
