---
title: >
  MiniMax M3 en WebBrain Compass 1.0 betreden de bevroren WebBrain planner-benchmark
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  We hebben MiniMax M3 via OpenRouter en WebBrain Compass 1.0 via api.webbrain.one losgelaten op de bevroren 100-case first-tool benchmark voor browseragents van WebBrain, en daarna de vergelijkingstabel met Sonnet 4.6 bijgewerkt.
excerpt: >
  MiniMax M3 kwam uit op 75% first-tool-overeenkomst met Sonnet, onder de oudere MiniMax M2.7-run. WebBrain Compass 1.0 bereikte 73% overeenkomst met veel lagere runkosten, maar hogere latentie via dit testpad.
titleTag: >
  MiniMax M3 en WebBrain Compass 1.0 betreden de bevroren WebBrain planner-benchmark - WebBrain-blog
ogTitle: >
  MiniMax M3 en WebBrain Compass 1.0 in de bevroren planner-bench van WebBrain
ogDescription: >
  Twee nieuwe gehoste OpenAI-compatibele runs voegen zich bij de WebBrain first-tool benchmark: MiniMax M3 via OpenRouter en WebBrain Compass 1.0 via api.webbrain.one.
twitterTitle: >
  MiniMax M3 en WebBrain Compass 1.0 planner-benchmark
twitterDescription: >
  MiniMax M3: 75% overeenkomst met Sonnet. WebBrain Compass 1.0: 73%. Zelfde bevroren WebBrain-harness met 41 tools.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  We hebben twee gehoste OpenAI-compatibele planner-runs toegevoegd aan de bevroren first-tool benchmark van WebBrain: **minimax/minimax-m3** via OpenRouter en **webbrain-cloud 1.0** via `https://api.webbrain.one/v1`. De verrassing is dat MiniMax M3 in deze harness de oudere MiniMax M2.7-uitslag niet verslaat. WebBrain Compass komt dicht achter M3 op Sonnet-overeenkomst, kost veel minder voor de replay, maar was veel langzamer via dit endpoint-pad.
---

## Wat we hebben uitgevoerd

Beide runs gebruikten dezelfde 100 single-turn browseragent-prompts en dezelfde bevroren baseline die we gebruiken voor vergelijkbare planner-resultaten:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

De compatibiliteitsanker is de bevroren WebBrain-prompt en het 41-tool-schema van Sonnet 4.6 van 23 mei 2026, met systeemhash `5c4fac1387025050`. Deze gehoste endpoints ondersteunen allebei native OpenAI structured tools, dus de gepubliceerde runs gebruikten de oude bevroren toolset als native `tools`, niet de text-call-fallback die we voor experimenten met lokale chat-template-compatibiliteit gebruiken.

Resultaatbestanden:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Belangrijkste resultaten

| Metric | MiniMax M3 via OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Voltooide cases | 100/100 | 100/100 |
| Transportfouten | 0 | 0 |
| Geparse toolcalls | 85/100 | 90/100 |
| Strikte exacte match eerste call | 17/100 | 16/100 |
| Toolnaam-overeenkomst vs ideaal | 32/100 | 35/100 |
| Sonnet-overeenkomst, alle cases | 75.0% | 73.0% |
| Sonnet-overeenkomst, wanneer Sonnet toolde | 73.9% | 72.8% |
| Mediaan latentie | 3.1s | 8.8s |
| p95-latentie | 8.2s | 47.1s |
| Totale wall time | 214s bij concurrency 2 | 1,388s bij concurrency 1 |
| Gerapporteerde runkosten | $1.06 | $0.12 |

De heldere conclusie: MiniMax M3 is een degelijke gehoste planner, maar geen upgrade ten opzichte van onze opgeslagen MiniMax M2.7-uitslag voor deze specifieke first-tool benchmark. WebBrain Compass 1.0 is iets zwakker op Sonnet-overeenkomst, maar goedkoper in de gerapporteerde gebruiksvelden en produceerde meer geparse toolcalls.

Bij latentie is één kanttekening nodig. MiniMax M3 draaide met concurrency 2, passend bij de oudere run in OpenRouter-stijl. WebBrain Compass moest met concurrency 1 draaien; een poging met concurrency 2 gaf transportfouten vanuit deze omgeving. Vergelijk dus de mediaan per-case latentie direct, maar beschouw wall time als endpointspecifiek.

## MiniMax M3 vs MiniMax M2.7

Dit is de vergelijking die me het meest interesseerde.

| Model | Geparse calls | Exact | Naam | Sonnet alle | Sonnet getoold | Mediaan | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 is niet catastrofaal teruggevallen. Het volgt Sonnet nog steeds beter dan de meeste lokale runs. Maar de oudere M2.7-uitslag blijft sterker op elke kwaliteitsmetric die we hier publiceren: meer geparse toolcalls, meer exacte eerste acties, hogere toolnaam-overeenkomst en betere Sonnet-overeenkomst. M3 rapporteerde ook veel hogere kosten voor deze replay.

Dat betekent niet dat M3 over het algemeen het zwakkere model is. Het is een smalle routing-harness voor browseragents met first-tool, bevroren op een ouder WebBrain-schema. Het betekent wel dat we M2.7 niet stilzwijgend moeten vervangen door M3 in de planner-tabel alleen maar omdat de modelnaam nieuwer is.

## WebBrain Compass 1.0

WebBrain Compass 1.0 kwam net onder MiniMax M3 uit op Sonnet-overeenkomst:

| Model | Geparse calls | Exact | Naam | Sonnet alle | Sonnet getoold | Mediaan | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Het profiel is anders. WebBrain Compass produceerde meer toolcalls en een iets betere score op ideale toolnamen dan M3, maar kwam minder vaak overeen met de first-toolkeuzes van Sonnet en had veel hogere latentie in deze run. Het rapporteerde ook veel lagere kosten voor de replay van 100 cases.

Voor productgebruik is dit een redelijk default-cloudprofiel: goedkoop, OpenAI-compatibel, native tool-ondersteunend en dicht genoeg bij de top van de gehoste planner-tier om bruikbaar te zijn. Voor de benchmarkleaderboard staat het onder MiniMax M3 en boven de rij Qwen 3.5 4B op de Sonnet-score over alle cases.

## Bijgewerkte vergelijking met Sonnet 4.6

Deze tabel gebruikt de opgeslagen Claude Sonnet 4.6-run als first-tool-referentie. "Match all" telt alle 100 prompts. "Match when Sonnet tooled" telt alleen de 92 prompts waarin Sonnet een toolcall uitzond. "Exact" en "Name" zijn de strengere replay tegen `expected/NNN.json`, niet de Sonnet-referentie.

| # | Model | Match alle | Match wanneer Sonnet toolde | Toolcall-rate | Geldige-naam-rate | Exact | Naam | Mediaan |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

De top van de tabel raakt vol, maar de conclusie is niet veranderd. De beste opgeslagen Sonnet-overeenkomst blijft de cluster Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 sluit net onder die cluster aan. Omdat M3 ongeveer dub zo groot is als M2.7, is die uitslag voor deze taak moeilijk te rechtvaardigen: groter, duurder en zwakker in de bevroren planner-run is geen ruil die de moeite waard is.

WebBrain Compass 1.0 staat één rij lager, maar is hier het bruikbaardere productverhaal. Het is een goede nieuwkomer met een gratis tier, en het geeft mensen een werkend WebBrain-pad wanneer ze geen lokale LLM klaar hebben staan. Het zou ook verder moeten verbeteren naarmate we de optimalisaties aan de browserkant rond de gehoste route afstemmen.

## Wat verandert er

Voor gehoste planner-routing zou ik MiniMax M2.7 vóór MiniMax M3 in de tabel houden totdat M3 een rerun wint met een nieuwere prompt of een ander toolformaat. M3 is goed, maar de bevroren WebBrain-uitslag rechtvaardigt geen wijziging van het default-model, zeker niet wanneer het nieuwere model ongeveer dub zo groot is.

Voor WebBrain Compass is het resultaat meer productgericht dan leaderboardgericht. Het doorliep de oude interface voor structured tools zonder problemen, voltooide in de definitieve run alle 100 cases zonder transportfouten en bleef dicht bij de gehoste MiniMax-tier op Sonnet-overeenkomst. De latentie vraagt om werk aan de endpoints, maar de verhouding kwaliteit/kosten is bruikbaar, en de gratis tier maakt het een praktische default voor iedereen die WebBrain wil proberen voordat een lokaal model wordt opgezet.

De volgende eerlijke test is de actuele production-prompt en het actuele tool-schema, niet die van 23 mei. De bevroren run beantwoordt "hoe verhoudt het zich tot onze historische rijen?" De run met live-schema beantwoordt "waarop moet WebBrain vandaag routeren?"

Labels: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
