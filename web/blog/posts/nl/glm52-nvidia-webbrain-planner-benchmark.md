---
title: >
  GLM-5.2 is nog niet de nieuwe planner-referentie van WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  We hebben z-ai/glm-5.2 door de frozen, full, mid en compact browser-agent first-tool planner suites van WebBrain op NVIDIA gehaald. Het zou een sterkere frontier open-model kandidaat moeten zijn dan de oude Sonnet-referentie, maar dit smalle plannerresultaat is voorzichtiger.
excerpt: >
  GLM-5.2 voltooide vier WebBrain planner suites van 100 cases met nul transportfouten na hervatte runs. De frozen-rij landt op 69% Sonnet-uitlijning, 21 exacte eerste aanroepen en 36 ideale overeenkomsten op tool-naam.
titleTag: >
  GLM-5.2 is nog niet de nieuwe planner-referentie van WebBrain - WebBrain-blog
ogTitle: >
  GLM-5.2 is nog niet de nieuwe planner-referentie van WebBrain
ogDescription: >
  z-ai/glm-5.2 voltooide de frozen, full, mid en compact planner suites van WebBrain op NVIDIA, maar zijn first-tool resultaten maken het nog geen nieuw referentiepunt van WebBrain.
twitterTitle: >
  GLM-5.2 WebBrain planner benchmark
twitterDescription: >
  GLM-5.2 via NVIDIA: frozen/full/mid/compact WebBrain first-tool planner resultaten, met 69% frozen Sonnet-uitlijning en geen claims over serving-snelheid.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` is het soort frontier open-model kandidaat waar WebBrain aandacht aan zou moeten besteden. We hebben het door de frozen WebBrain planner set en de huidige Full, Mid en Compact prompt-tiers gehaald via het OpenAI-compatibele chat-completions endpoint van NVIDIA. De verwachting vooraf was hoog: modellen van deze klasse zouden in veel algemene opstellingen beter moeten zijn dan de oudere Sonnet-referentie. Maar in de first-tool browser planner harness van WebBrain is het resultaat nuttig, maar niet referiebepalend.
---

## Waarom deze run ertoe doet

[De API-referentie van NVIDIA vermeldt `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) als een Large Language Model dat beschikbaar is via zijn chat-completions API. Dat maakte het een makkelijk doelwit voor een WebBrain planner-check: dezelfde runner, dezelfde first-tool scoringslens, maar een model dat dichter bij de frontier zou moeten horen dan de oudere Sonnet-snapshot die we als stabiele referentielijn gebruiken.

Die laatste zin is belangrijk. We lezen "Sonnet match" **niet** als een universele intelligentiescore. In deze berichten betekent het iets smallers: koos het model dezelfde eerste tool-naam als de opgeslagen Claude Sonnet 4.6-rij van 23 mei 2026? Die Sonnet-rij is nuttig omdat hij ons een vaste, echte browser-agent-gedragstrace geeft. Hij is niet heilig.

De vraag hier was simpel: kan GLM-5.2 een betere WebBrain planner-referentie worden, of op zijn minst de oude Sonnet-vormige baseline duidelijk verdringen?

Niet uit deze run.

## Wat we hebben uitgevoerd

De frozen run gebruikte dezelfde WebBrain-baseline van 23 mei 2026 die de recente planner-berichten gebruikten: de systeemprompt en het schema met 41 tools van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Daarna voerden we de huidige WebBrain Act prompt-tiers uit met de huidige toolschema's:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Dit was een native OpenAI structured-tools run. Er werd geen chat-template fallback gebruikt, en request-payloads werden niet opgeslagen.

Eén operationele noot: we gebruikten het gratis tier van NVIDIA, dus de complete set duurde lang en had hervatte passes nodig. Ik zou deze run niet gebruiken om een uitspraak over serving-prestaties te doen.

Resultaatbestanden in de repo:

| Suite | Resultaatmap |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Resultaten

| Suite | Cases | Geparseerd / geldig | Exacte eerste aanroep | Ideale tool-naam | Sonnet-overeenkomst | Sonnet-overeenkomst toen Sonnet toolde |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Het gezondste deel van het resultaat is betrouwbaarheid: alle vier opgenomen suites eindigden op 100/100 cases, en elke geparseerde eerste tool-aanroep gebruikte een geldige tool-naam voor het schema van die suite.

De planner-kwaliteitsaflezing is gemengder. De frozen-rij is de schoonste appel-met-appel-vergelijking tegen de oude Sonnet-trace, en landt op 69/100 Sonnet-naam-uitlijning. Dat is respectabel, maar niet genoeg om van GLM-5.2 de nieuwe anker van deze benchmark te maken. De huidige Full, Mid en Compact tiers blijven allemaal ruwweg in dezelfde band, wat nuttig is omdat het suggereert dat het resultaat niet slechts een frozen-prompt-artefact is.

De exacte- en ideale-naamscores zijn ook voorzichtig. GLM-5.2 kan redelijke browsertools kiezen, maar landt niet consequent op de canonieke eerste actie van WebBrain in deze frozen cases.

## Aflezing

Mijn aflezing is: GLM-5.2 blijft een belangrijk model om in de WebBrain-matrix te houden, maar dit resultaat vervangt de oude Sonnet-referentie niet. Het zou sterker moeten zijn dan die oudere Sonnet-snapshot in bredere modelcapabiliteiten; deze harness stelt simpelweg een andere, smallere vraag.

De betere volgende vergelijking is waarschijnlijk niet nog een oude Sonnet-rij. Het is de volgende frontier-batch: ChatGPT 5.6 Sol, Claude Fable 5 en andere nieuwe top-tier systemen zodra ze praktisch door dezelfde suite te runnen zijn. We kunnen GLM-5.2 ook buiten het gratis tier opnieuw draaien, waar de operationele beperkingen schoner zijn.

Voor nu is de conservatieve conclusie:

> GLM-5.2 is een serieuze WebBrain planner-kandidaat, maar nog niet het nieuwe planner-referentiepunt van WebBrain.
