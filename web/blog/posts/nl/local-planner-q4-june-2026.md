---
title: >
  DiffusionGemma haalt 0.35s mediaan in de lokale planner-bench van WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code en VibeThinker-3B in de bevroren first-tool-call-harness voor browseragenten van WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code en DiffusionGemma voltooiden allemaal de bevroren legacy tool-call-bench via verschillende serving-paden. DiffusionGemma was de snelheidsverrassing onder vLLM en pakte ook de vision probe goed op, maar zijn diffusion-stijlgeneratie vraagt nog om meer WebBrain-specifiek betrouwbaarheidswerk. VibeThinker bevestigde zijn eigen modelcardwaarschuwing: het is geen browser-agent tool-calling-model.
titleTag: >
  DiffusionGemma haalt 0.35s mediaan in de lokale planner-bench van WebBrain - WebBrain-blog
ogTitle: >
  DiffusionGemma haalt 0.35s mediaan in de lokale planner-bench van WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code en DiffusionGemma voltooiden de bevroren lokale planner-run van WebBrain; DiffusionGemma is snel maar nog niet betrouwbaar genoeg voor WebBrain, en VibeThinker is geen tool-calling-agentmodel.
twitterTitle: >
  DiffusionGemma haalt 0.35s mediaan in de lokale planner-bench van WebBrain
twitterDescription: >
  Een praktische lokaal-serverenronde over vier nieuwe kandidaten voor browser-agent-planners voor WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  We haalden vier nieuwe lokale kandidaten de WebBrain-bench in: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** en **VibeThinker-3B**. Het praktische resultaat: Gemma en North voltooiden beide de bevroren legacy first-tool-call-run op Q4, DiffusionGemma kon het normale llama.cpp-serverpad niet gebruiken maar voltooide de harness wél via vLLM met zeer hoge snelheid, en VibeThinker kwam overeen met zijn eigen voorbehoud: hij is niet getraind voor tool-calling of autonome agenten. DiffusionGemma is veelbelovend, maar nog niet iets wat ik in het standaardpad van WebBrain zou zetten.
---

## Wat we uitvoerden

Dit was geen leaderboard-run. Het was een realitycheck op lokaal serveren: kunnen deze modellen achter WebBrain staan als browserplanner voor de eerste actie?

Voor de vergelijkbare runs gebruikten we de bevroren first-tool-call-harness:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Dat betekent:

- 100 single-turn browser-agent prompts.
- Het bevroren WebBrain-systeemprompt van Claude Sonnet 4.6 van 23 mei en het schema met 41 tools.
- Legacy tekstcall-compatibiliteit: er wordt geen native OpenAI `tools`-veld gestuurd.
- Telkens één actieve aanvraag.
- `Q4_K_M` GGUFs waar een GGUF-pad bestaat en kan draaien.

De strenge cijfers hieronder scoren alleen de eerste modelactie. **Exact** betekent dat toolnaam en args overeenkomen met de verwachte eerste call. **Name** betekent dat de toolnaam overeenkomt maar de args afwijken. **Parsed calls** meet betrouwbaarheid van het formaat, niet van de juistheid.

## Resultaten

| Model | Serving-pad | Parsed calls | Exact | Name | Mediaan | p95 | Geobserveerd VRAM | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Schone tekst-run |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Schone run met parser-workaround |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB gereserveerd | Zeer snel; vision probe werkt |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB gereserveerd | Gescoord, maar niet aanbevolen |

Twee VRAM-kanttekeningen:

- De llama.cpp-cijfers zijn observeerde desktop-metingen op een RTX 5090, geen geïsoleerde labmetingen. Ze omvatten 32k context, volledige GPU-offload, flash attention waar beschikbaar, q4 KV en één slot.
- De vLLM-cijfers zijn niet de minimale geheugenbehoefte van het model. Het DiffusionGemma-endpoint reserveerde vrijwel de hele RTX 5090, en de VibeThinker-server was geconfigureerd met 64k context en 8 gelijktijdige sequenties.

## Gemma 4 12B Coder

Model: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Lokaal bestand:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma was de schoonste llama.cpp-run in deze batch.

| Metric | Waarde |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Parsed calls | 94/100 |
| Exacte eerste-call-overeenkomst | 9/100 |
| Toolnaam-overeenkomst | 26/100 |
| Gemiddelde latentie | 2.34s |
| Mediaan latentie | 1.91s |
| p95 latentie | 2.81s |
| Traagste case | 40.5s |
| Geobserveerd VRAM | ~8.8-9.0 GB |

Het goede deel is de betrouwbaarheid van het formaat. Via het bevroren legacy-pad bracht Gemma in 94 cases parseerbare calls voort zonder transportfouten. Hij was ook snel: de meeste aanvragen landden rond de twee seconden.

De zwakte is de keuze van de eerste actie. Hij riep `get_accessibility_tree` 57 van de 100 keer aan. Dat is in een echte browsersessie vaak veilig gedrag, maar deze benchmark vraagt om de verwachte eerste actie. Als de gebruiker expliciet ergens naartoe wil, iets wil zoeken of een bekende pagina wil openen, is "inspecteer het huidige lege tabblad" meestal te conservatief.

We draaiden `test/vision-probe.mjs` ook tegen dezelfde server. De probe faalde met:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Deze specifieke GGUF is in de huidige opstelling dus alleen een kandidaat als tekstplanner.

## North Mini Code

Model: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF van [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Lokaal bestand:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North laadde succesvol in de gestage huidige llama.cpp-build:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Maar de eerste smoke test raakte een probleem op de serving-laag. Met de native template bracht North een verstandige actie voort:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

Het OpenAI-endpoint van llama.cpp wees dat af voordat het een normaal antwoord terug gaf:

```text
The model produced output that does not match the expected peg-native format
```

Voor de vergelijkbare run startten we de server opnieuw met `--skip-chat-parsing` en voegden we in de runner een smalle raw-action-extractor toe voor JSON in North/Cohere-stijl. Het prompt bleef hetzelfde bevroren legacy-prompt, en er werden geen gestructureerde OpenAI tools gestuurd.

| Metric | Waarde |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Parsed calls | 93/100 |
| Exacte eerste-call-overeenkomst | 9/100 |
| Toolnaam-overeenkomst | 24/100 |
| Gemiddelde latentie | 3.30s |
| Mediaan latentie | 3.19s |
| p95 latentie | 4.02s |
| Traagste case | 5.16s |
| Geobserveerd VRAM | ~19.5 GB |

North was trager en veel zwaarder dan Gemma, maar stabieler dan de eerste templatefout deed vermoeden. Ook hij gaf sterk de voorkeur aan `get_accessibility_tree`: 59 van zijn 93 parsed calls gebruikten die tool. Hij had 7 antwoorden zonder tool.

De vision probe faalde op dezelfde manier als bij Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

North is in deze lokale run dus ook tekst-only.

## DiffusionGemma

Model: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM-endpoint geworteld in `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. We testten ook de Q4 GGUF van [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) op lokale llama.cpp-compatibiliteit.

Lokaal bestand:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma was de verrassing waar de kop van stond.

De verwachting vooraf was simpel: als dit model ongeveer dezelfde actiekwaliteit als Gemma 4 26B-A4B kan behouden terwijl het veel sneller draait, verandert dat de tradeoff voor lokale agenten. Dat is grotendeels gebeurd. Hij versloeg de oude Gemma 26B-run niet op strenge actiekwaliteit, maar kwam dicht genoeg in de buurt om interessant te zijn en was dramatisch sneller zodra de vLLM-server warm was.

| Metric | Waarde |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Parsed calls | 79/100 |
| Exacte eerste-call-overeenkomst | 10/100 |
| Toolnaam-overeenkomst | 26/100 |
| Gemiddelde latentie | 0.38s |
| Mediaan latentie | 0.35s |
| p95 latentie | 0.65s |
| Traagste case | 0.88s |
| Geobserveerd VRAM | ~32.0 GB gereserveerd door vLLM |

De eerste smoke test van één case kostte 8.8s en koos `about:extensions` in plaats van het door Firefox verwachte `about:addons`. Na die opwarming was de volledige run van 100 cases in 37.8s wall time klaar, met de meeste cases tussen 200ms en 650ms. Dat is het opvallende deel: hij gedraagt zich als een groot lokaal model, maar het warme vLLM-pad voelde dichter bij een lichtgewicht router.

De kwaliteit was gemengder. Vergeleken met de eerdere opgeslagen run van Gemma 4 26B-A4B had DiffusionGemma:

- een iets hoger exact cijfer dan Gemma 4 12B Coder en North Mini Code,
- dezelfde 26% toolnaam-score als Gemma 4 12B Coder,
- een lagere parseerbaarheid dan Gemma 26B, met 21 antwoorden zonder tool,
- veel betere latentie dan elke andere lokale run in deze grote klasse in deze tabel.

De kanttekening is belangrijk: DiffusionGemma voelt nog niet betrouwbaar genoeg voor de standaardplanner van WebBrain. In interactief gebruik doet hij soms alsof een actie al heeft plaatsgevonden terwijl die nog niet is uitgevoerd. Onze werkende hypothese is dat het diffusion-generatiepad onderdeel is van die falenwijze: het is minder stapsgewijs deterministisch dan een gewone autoregressive planner, en browserautomatisering straft zulke statedrift snel af. De snelheid is echt; de kalibratie van de actiestatus moet nog gebeuren.

De andere verrassing is vision. In tegenstelling tot de Q4 GGUFs van Gemma 4 12B Coder en North accepteerde het vLLM-endpoint van DiffusionGemma de screenshot van `vision-probe.mjs` en maakte hij een bruikbare gestructureerde bijschrift van de Google-wachtwoordfoutpagina. Hij herkende het paginadoel, de zichtbare tekst, het gefocuste wachtwoordveld en de foutstatus "Enter a password". Dat maakt hem meer dan een curiositeit als tekstplanner.

Er is nog een serving-splitsing om rekening mee te houden. Standaard `llama-server` en `llama-cli` laadden de Q4 GGUF niet in de drie builds die we controleerden:

- de bestaande `G:\llama`-build van april,
- `G:\llama-b9286`,
- de gestage officiële Windows CUDA `b9714`-build.

Alle drie faalden met dezelfde architectuurfout:

```text
unknown model architecture: 'diffusion-gemma'
```

Dat is op dit moment te verwachten. DiffusionGemma is geen gewoon autoregressive model, en de GGUF-notities verwijzen naar de DiffusionGemma llama.cpp PR en de dedicated `llama-diffusion-cli` runner. De Hugging Face-discussie bij de Unsloth GGUF merkt ook op dat dit pad voorlopig CLI-only is, zonder `llama-server`-ondersteuning.

Dus bouwden we de PR-branch lokaal:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Smoke-opdracht:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Dat werkte. Hij bracht een coherant antwoord van één zin voort en piekte op ongeveer 21.3 GB totaal 5090-geheugen in de smoke run. De CLI rapporteerde ongeveer 1.3s totale generatietijd voor het canvas van 256 tokens, met entropy-bound early stopping.

Maar het WebBrain-cijfer hierboven komt van vLLM, niet van het GGUF-CLI-pad. Voor lokale llama.cpp-gebruikers is dit nog geen drop-in. Voor vLLM-gebruikers met genoeg VRAM is hij ineens een van de interessantste kandidaten in de batch.

## VibeThinker

Model: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

We probeerden VibeThinker op twee manieren.

Eerst haalden we een `Q4_K_M` GGUF en draaiden die via llama.cpp. Die cijfers zijn verworpen. De Q4-run liet repetitieve antwoorden zien, nooit eindigende responsen, hoge latentie en zwakke tool-call-patronen. Voor een 3B-model is deze kwantisering voor dit use case wellicht simpelweg te verlieslatend.

Daarna draaiden we het BF16-model opnieuw via vLLM op poort 8000. Dat gaf een schoner datapunt:

| Metric | Waarde |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Parsed calls | 84/100 |
| Exacte eerste-call-overeenkomst | 2/100 |
| Toolnaam-overeenkomst | 19/100 |
| Gemiddelde latentie | 6.20s |
| Mediaan latentie | 4.97s |
| p95 latentie | 15.13s |
| Traagste case | 24.4s |
| Geobserveerd VRAM | ~26.8 GB gereserveerd door vLLM |

Deze schonere run ondersteunt nog steeds de upstream-waarschuwing. De model card van VibeThinker zegt dat hij niet is getraind op tool-calling- of agent-based programmeergegevens en raadt hem af voor function calling, API-orkestratie of autonome codeeragenten. In plaats daarvan raadt hij taken in competitive-programming-stijl aan.

Dat bleek hier. VibeThinker bracht het grootste deel van de tijd calls voort, maar de routing van de eerste actie was zwak, antwoorden zonder tool waren talrijk, en het model koos vaak generiek lees- of inspectiegedrag waar de harness een concrete browseractie verwachtte.

De eerlijke interpretatie is dus smal: VibeThinker kan nog steeds interessant zijn voor redenerings- of competitive-programming-prompts, maar deze WebBrain-plannerresultaten mogen niet als bewijs voor of tegen zijn beoogde use case worden gebruikt.

## Wat ik blijven testen zou

De praktische lokale kandidaten uit deze batch zijn DiffusionGemma op vLLM, Gemma 4 12B Coder en North Mini Code.

Gemma is lichter en sneller in het llama.cpp-lane. North is zwaarder, iets trager en had een parser-workaround nodig, maar zodra raw actions werden doorgelaten voltooide hij de volledige run schoon. Beide hebben dezelfde exacte-score, en beide gebruiken `get_accessibility_tree` te vaak.

Dat suggereert dat het volgende nuttige experiment aan de prompt-kant ligt, niet aan de model-kant:

- maak directe navigatie-instructies sterker,
- ontmoedig inspectie wanneer het huidige tabblad duidelijk irrelevant is,
- houd het bevroren legacy-parserpad aan voor appels-met-apples-vergelijking,
- draai Gemma en North opnieuw na de promptwijziging.

DiffusionGemma is het spoor van de snelheid. Hij is het meest ongewone model in de batch, en de vLLM-run liet zien waarom mensen erover enthousiast zijn: gedrag van een groot model met routing-latentie onder de seconde wanneer warm. De open vraag is of promptwijzigingen zijn no-tool-rate kunnen verlagen zonder die snelheid te verliezen.

VibeThinker moet buiten de browser-agent-plannertabel blijven totdat er een tool-getrainde variant verschijnt.

## Vergelijking met eerdere planner-runs

Voor de context: hier is dezelfde strenge first-tool-vergelijking over de opgeslagen runs die we eerder hebben getest. Dit is niet dezelfde scorenlinze als het benchmarkpost van mei, dat modellen vergeleek met consensus en Sonnet. Deze tabel speelt elk opgeslagen resultaat af tegen de ideale eerste call in de huidige `expected/NNN.json`: exact is naam plus args, name is alleen de toolnaam.

| Model | Parsed calls | Exact | Name | Mediaan latentie |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

De nuttigere vergelijking is per klasse.

### Mid dense: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder staat in geest het dichtst bij Qwen 3.5 9B: middelgrote dichte lokale planners die comfortabel onder de laag van de gigantische modellen zouden moeten passen.

| Model | Parsed calls | Exact | Name | Mediaan latentie |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma wint op parseerbaarheid, maar Qwen 3.5 9B is in deze opgeslagen strenge replay nog steeds de betere router voor de eerste actie. De zwakte van Gemma is niet het formaat. Het is de keuze van de actie: te veel veilige maar generieke `get_accessibility_tree`-calls, waar Qwen vaker direct de verwachte tool kiest.

### Mini class: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

De vergelijking van kleine modellen is de plek waar VibeThinker moet bewijzen dat hij redeneren kan omzetten naar toolgebruik in een browseragent. Tegen de eerdere mini-class-runs lukt dat niet.

| Model | Parsed calls | Exact | Name | Mediaan latentie |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Dit maakt de conclusie over VibeThinker duidelijker. Zelfs met BF16/vLLM in plaats van de slechte Q4 GGUF-run blijft hij op exacte overeenkomst en naam-only overeenkomst ver achter zowel Gemma 4 E4B als Qwen 3.5 4B. Dat sluit aan bij de waarschuwing op de model card: VibeThinker is misschien een competitive-programming- of redeneringsmodel, maar hij is geen browser-agent-plannermodel.

### Large MoE class: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North hoort bij de grote lokale laag, waar de vraag is of een zwaarder model betere routing geeft dan de oudere grote MoE-kandidaten.

| Model | Parsed calls | Exact | Name | Mediaan latentie |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North is operationeel veelbelovend omdat hij laadde, paste en parseerbare acties voortbracht na de `--skip-chat-parsing`-workaround. Maar hij verslaat de oudere grote lokale modellen niet op kwaliteit van de eerste actie. Qwen 3.6 35B-A3B blijft de referentie voor actiekeuze in de grote laag. Gemma 4 26B-A4B heeft in deze opgeslagen replay nog steeds betere strenge routingkwaliteit dan DiffusionGemma, maar DiffusionGemma is de snelheidsuitzondering: 0.35s mediaan versus 1.4s voor Gemma 26B en 10.3s voor Qwen 35B.

Die Qwen-latentie moet niet als het laatste woord over het model worden gelezen. Met ruwweg tien seconden is hij veel trager dan de run van ongeveer één seconde van Gemma 4 26B en het warme vLLM-pad van DiffusionGemma onder de seconde, maar ik denk nog steeds dat er ruimte is om Qwen 3.6 35B-A3B te verbeteren met een betere vLLM-configuratie. Het kwaliteitssignaal is sterk genoeg dat de serving-stack meer tuning verdient voordat we de latentiekloof als permanent behandelen.

De nieuwe modellen versloegen de eerdere leiders niet op strenge nauwkeurigheid van de eerste actie. Hun sterkere signaal is operationeel: DiffusionGemma is echt snel via vLLM en vision-capable, Gemma 4 12B Coder is licht en parseerbaar, en North Mini Code is zwaar maar ook parseerbaar zodra zijn native actieformaat wordt doorgelaten. Alle drie hebben promptwerk nodig voordat ze de oudere Qwen-, MiniMax-, Sonnet- of Nemotron-runs kunnen uitdagen op actiekeuze.
