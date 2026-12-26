---
title: >
  Gemma 4 31B QAT wordt stiljes de beste lokale Gemma-planner die we hebben getest
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  We testten google/gemma-4-31B-it-qat-w4a16-ct via vLLM tegen de bevroren first-tool-call-harness van WebBrain voor browser-agents. De run verbetert ten opzichte van de oudere Gemma 4 31B int4-run en klopt Qwen 3.6 27B nipt op strikte kwaliteit van de eerste actie, terwijl hij veel sneller draait.
excerpt: >
  Gemma 4 31B QAT draagt niet de branding van een nieuwe generatie, maar gedraagt zich in de lokale planner-bench van WebBrain als een betekenisvolle upgrade: 95/100 geparse calls, 19% exact, 37% overeenkomst op toolnaam en een mediane latency van 0.55s.
titleTag: >
  Gemma 4 31B QAT WebBrain planner-benchmark - WebBrain-blog
ogTitle: >
  Gemma 4 31B QAT wordt de beste lokale Gemma-planner die we hebben getest
ogDescription: >
  De QAT w4a16-run van Gemma 4 31B verbetert ten opzichte van het oudere Gemma 31B int4-resultaat en klopt Qwen 3.6 27B nipt op strikte kwaliteit van de eerste actie.
twitterTitle: >
  Gemma 4 31B QAT WebBrain planner-benchmark
twitterDescription: >
  QAT maakt van Gemma 4 31B een sterkere en snellere lokale planner voor browser-agents.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  We draaiden **google/gemma-4-31B-it-qat-w4a16-ct** door dezelfde bevroren first-tool-call-harness van WebBrain die we gebruiken voor vergelijkingen van lokale planners. Het resultaat is klein in branding en groot in de praktijk: de QAT-build verbetert ten opzichte van het oudere Gemma 4 31B int4-resultaat, klopt Qwen 3.6 27B nipt op strikte kwaliteit van de eerste actie en doet dat met een mediane latency onder de seconde.
---

## Wat we uitvoerden

Het eindpunt was een lokale vLLM-server die dit exposeerde:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

We gebruikten dezelfde bevroren legacy planner-harness als in de laatste post over lokale modellen:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Dat betekent 100 single-turn browser-agent-prompts, het WebBrain-systeemprompt van 23 mei voor Claude Sonnet 4.6 en het schema met 41 tools, compatibiliteit met legacy text-calls, geen native OpenAI `tools`-veld en telkens één actieve request.

De resultaatbestanden staan in:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Het resultaat

| Metriek | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparse calls | 95/100 |
| Exacte match eerste call | 19/100 |
| Overeenkomst toolnaam | 37/100 |
| Gemiddelde latency | 0.67s |
| Mediane latency | 0.55s |
| p95-latency | 1.07s |
| Traagste case | 5.01s |
| Waargenomen GPU-geheugen | ~30.1 GB gebruikt op RTX 5090 |

Dit is het beste resultaat voor een lokale planner uit de Gemma-familie dat we tot nu toe hebben opgeslagen.

De oudere Gemma 4 31B int4 AutoRound-run was al bruikbaar, maar de QAT-build verbetert elke metriek voor de eerste actie die hier ertoe doet:

| Model | Geparse calls | Exact | Naam | Mediaan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

De verbetering is niet alleen een opschoning van de opmaak. Het QAT-model bracht antwoorden zonder tool terug van 12 naar 5, verhoogde exacte matches op de eerste call met 5 punten en verminderde de overvoorzichtige `get_accessibility_tree`-gewoonte licht van 45 calls naar 41. Het inspecteert pagina's nog steeds vaak, maar het raakt minder vaak vast voordat het een bruikbare eerste zet doet.

## De vergelijking met Qwen 3.6 27B

Dit is het deel dat de run interessant maakt voorbij de Gemma-familie.

| Model | Geparse calls | Exact | Naam | Mediane latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Dus ja: in deze strikte replay van de eerste actie klopt Gemma 4 31B QAT Qwen 3.6 27B nipt op kwaliteit. Het is geen overtuigende zege. Het zijn +3 geparse calls, +1 punt exact en een gelijke score op toolnaam. Maar het latency-verschil is allesbehalve nipt: 0.55s mediaan versus 10.2s.

Dat geeft het een heel ander profiel dan de gebruikelijke afweging "een groter lokaal model is slimmer maar trager". Hier is de QAT Gemma-run in deze vLLM-opstelling zowel iets beter als enorm veel sneller.

De naamgeving is ook verfrissend letterlijk. Dit voelt als het soort verbetering dat mensen "Gemma 4.1 31B" hadden genoemd als het als een conventionele checkpoint-verversing was verschenen. Google noemde in plaats daarvan het mechanisme: QAT. Dat is waarschijnlijk eerlijker. Het model claimt niet dat het een nieuwe generatie is; het is een quantization-aware, op serving gerichte variant die zich gedraagt als een echte planner-upgrade.

De analogie met de sprong van Qwen 3.5 naar Qwen 3.6 is nuttig, maar met één voorbehoud: we hebben geen opgeslagen Qwen 3.5 27B-run in deze WebBrain-resultset. Dit is dus geen gemeten voor/na in Qwen-stijl. Het is een gedragsanalogie: dezelfde basisfamilie voelt opeens bruikbaarder voor agent-routing omdat de uitgerolde variant de praktische grens tussen kwaliteit en snelheid heeft verschoven.

## Sonnet 4.6 als referentie

De strikte replay van de ideale eerste call is nuttig, maar de oudere WebBrain-benchmark gebruikte een andere referentie: beschouw Claude Sonnet 4.6 als de waarheid en vraag hoe vaak elk model hetzelfde eerste tool koos.

Hier is dat overzicht bijgewerkt met de nieuwere runs. De oorspronkelijke rijen van mei komen uit de gepubliceerde Sonnet-export. De nieuwere rijen zijn gescored tegen dezelfde 100 Sonnet tool-naamkeuzes uit die export, dus deze tabel gaat over overeenkomst op het eerste tool, niet over gelijke argumenten.

| # | Model | Overeenkomst alle | Overeenkomst wanneer Sonnet tooled | Tool-call-rate | Rate geldige namen | Mediaan |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Dit is de sterkste versie van het QAT-resultaat. In de Sonnet-referentietabel evenaart Gemma 4 31B QAT de beste alle-cases-score uit de eerdere benchmark en wint het de tiebreaker op de 92 prompts waar Sonnet daadwerkelijk een tool aanriep. Het is slechts een kleine voorsprong op kwaliteit, maar ze komt met een enorm latency-verschil: 0.55s mediaan voor QAT versus 10.2s voor Qwen 3.6 27B.

De nieuwere kleine en gespecialiseerde runs kloppen ook beter door deze lens. DiffusionGemma blijft een verhaal over snelheid, niet over topprestaties in Sonnet-overeenkomst. Gemma 4 12B Coder en North zijn goed parsebaar maar minder Sonnet-achtig in de keuze van het eerste tool. VibeThinker blijft nabij de onderkant, wat past bij de waarschuwing op de eigen model-card over tool-calling en gebruik van autonome agenten. Molmo2 8B is in deze harness in feite geen planner die tekstuele tool-calls doet.

## Vision-probe

De vision-probe slaagde ook.

Tegenover de screenshot van de Google-wachtwoordverificatie identificeerde Gemma 4 31B QAT correct:

- de pagina voor wachtwoordverificatie van het Google-account,
- de zichtbare accounttekst,
- het wachtwoordveld en de lege waarde,
- het selectievakje "Wachtwoord weergeven",
- de foutstatus "Voer een wachtwoord in".

De timing was ook degelijk:

| Vision-probe metriek | Waarde |
| --- | ---: |
| TTFT | 1.31s |
| Totale tijd | 3.50s |
| Prompt-tokens | 595 |
| Completion-tokens | 152 |

Een kleine misser: het model vermeldde "Blockers: None" terwijl een authenticatieprompt uiteraard een blocker is om verder te gaan. Voor WebBrain is dat het soort detail dat een aanpassing van een vervolgprompt meestal wel strakker krijgt. Het belangrijke deel is dat het eindpunt image-invoer accepteerde en een gestructureerd bijschrift produceerde dat de planner kan gebruiken.

## Wat dit verandert

In de huidige tabel voor lokale planners van WebBrain hoort Gemma 4 31B QAT nu boven de oudere Gemma 31B int4-run en net boven Qwen 3.6 27B op het gebied van strikte kwaliteit van de eerste actie.

Het bredere leaderboard heeft nog sterkere action-routers. MiniMax M2.7, Sonnet 4.6 en Qwen 3.6 35B-A3B verslaan het in de opgeslagen runs nog steeds op exacte of alleen-op-naam overeenkomst. Maar Gemma 4 31B QAT heeft de beste balans die we van een lokale Gemma hebben gezien: hoge parseerbaarheid, concurrerende keuze van de eerste actie, werkende vision en latency die de browser-loop interactief laat aanvoelen.

De heldere conclusie: dit is niet alleen een kleiner bestand of een snellere serving-truc. In deze harness heeft QAT van Gemma 4 31B een betere planner voor browser-agents gemaakt.
