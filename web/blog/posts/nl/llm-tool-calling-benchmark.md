---
title: >
  13 LLM's, 100 browsertaken, twee baselines: welk model kiest echt de juiste tool?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  We hebben 13 lokale en API-LLM's gebenchmarkt op 100 echte tool-callingtaken van browseragents, tegenover zowel consensusstemming als Claude Sonnet 4.6. De winnaar hangt af van welke vraag je stelt.
excerpt: >
  We hebben 13 lokale modellen en API-modellen gebenchmarkt op 100 echte tool-callingtaken van browseragents, tegenover zowel consensusstemming als Claude Sonnet 4.6. De consensuswinnaar (Qwen 3.6-35B-A3B met 94%) is niet de winnaar op Sonnet-overeenkomst (Qwen 3.6-27B met 77%) — en dat verschil vertelt je iets nuttigs over wat "correct" betekent voor tool calling.
titleTag: >
  13 LLM's, 100 browsertaken, twee baselines: welk model kiest echt de juiste tool? - WebBrain-blog
ogTitle: >
  13 LLM's, 100 browsertaken: welk model kiest de juiste tool?
ogDescription: >
  Benchmark van 13 modellen op echte browsertaken tegenover consensusstemming en Claude Sonnet 4.6. De consensuswinnaar is niet de winnaar op Sonnet-overeenkomst.
twitterTitle: >
  13 LLM's, 100 browsertaken: welk model kiest de juiste tool?
twitterDescription: >
  Consensuswinnaar ≠ winnaar op Sonnet-overeenkomst. Volledige data en interactieve explorer inbegrepen.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Eerdere blogposts van ons gingen over vision — welk model een screenshot het beste leest. Deze gaat over de andere helft van een browseragent: **toolgebruik en redeneren**. We hebben 13 modellen door 100 echte WebBrain-prompts gehaald en op twee manieren gescoord: tegenover meerderheidsconsensus en tegenover Claude Sonnet 4.6. De consensuswinnaar is niet de winnaar op Sonnet-overeenkomst — en dat verschil vertelt je iets nuttigs over wat "correct" betekent voor tool calling.
---

## De opzet

WebBrain stuurt browserautomatisering via tool calls — `click`, `type`, `scroll`, `navigate`, enzovoort. De planner-LLM ziet een pagebeschrijving en een gebruikersprompt, en kiest vervolgens een tool en de bijbehorende argumenten. We verzamelden 100 representatieve prompts uit echte sessies en draaiden ze door 13 modellen, meestal self-hosted op lokale hardware via llama.cpp en vLLM, plus één API-model (MiniMax M2.7 via OpenRouter).

Elk model kreeg dezelfde systeemprompt, dezelfde pagecontext en dezelfde gebruikersinstructie. We registreerden de eerste toolkeuze, latentie, aantallen tokens en kosten.

## Twee manieren van scoren

Voor deze 100 prompts bestaat geen met de hand gelabelde ground truth. In plaats daarvan gebruikten we twee referentiesignalen:

- **Consensusstemming** — neem per prompt de tool die de meerderheid van alle 13 modellen koos. Score elk model vervolgens op hoe vaak het het met de meerderheid eens was.
- **Sonnet 4.6-overeenkomst** — gebruik Claude Sonnet 4.6 (via API) als sterke referentie. Score elk model op hoe vaak zijn keuze overeenkwam met die van Sonnet.

Geen van beide is perfect. Consensus beloont populariteit, niet correctheid — als de meeste modellen dezelfde fout maken, is de consensus fout. Sonnet is een sterk model maar niet feilbaar, en het kan stijlvoorkeuren hebben die afwijken van even geldige alternatieven. Door beide baselines te gebruiken, komen modellen naar voren die *robuust* zijn (het eens zijn met de massa) versus modellen die *uitgelijnd zijn met een sterke referentie* (het oordeel van Sonnet volgen).

## Resultaten: consensusleaderboard

| # | Model | Overeenstemming | Tool-callrate | Geldige-toolrate |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Beide Qwen 3.6-modellen zijn hier uitstekend.** De 35B-A3B MoE domineert de consensus met 94%, en het dichte 27B-model volgt dicht op de hielen met 87%. De MoE-architectuur doet er toe voor implementatie: 35B in totaal maar slechts 3B actief betekent dat het op bescheiden hardware draait, met toegang tot een veel grotere parameterpool. De int4-kwantisatie van Intel's Gemma 4 belandt ook in de topklasse. Daaronder clusteren de meeste modellen in het bereik van 78–86%. De modellen onder 4B (0.8B en 2B) vallen uiteen — ze *maken* nog steeds met hoge rates tool calls, maar kiezen bijna de helft van de tijd de verkeerde tool.

## Resultaten: Sonnet 4.6-overeenkomst

| # | Model | Overeenkomst (alles) | Overeenkomst (alleen tool) | Tool-callrate |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referentie</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Hier schudt het leaderboard door elkaar. **Qwen 3.6-27B** (het dichte model, niet de MoE) pakt de eerste plaats met 77% overeenkomst, gelijk opgaand met MiniMax — waardoor het 27B het accuratere van de twee Qwen-modellen is wanneer gemeten tegen een frontier-referentie. De consensuskampioen, Qwen 3.6-35B-A3B, zakt naar plaats 6 met 70%.

## Het interessante verschil

Een en hetzelfde model kan op consensus plaats 1 zijn en op Sonnet-overeenkomst plaats 6. Wat is er aan de hand?

Qwen 3.6-35B-A3B is het model waarmee andere modellen het meest overeenkomen — het ankerpunt van de consensus. Maar Sonnet 4.6 maakt vaak *andere* keuzes die de 35B MoE niet volgt. Het dichte 27B-model volgt Sonnet nauwer, mogelijk omdat Sonnet ook een dicht model is en ze vergelijkbare redeneerpatronen delen voor meerduidige gevallen.

<div class="callout">
<strong>Wat dit in de praktijk betekent:</strong> als je een self-hosted browseragent bouwt en je wilt het model dat de veiligste, voorspelbaarste keuzes maakt, dan is Qwen 3.6-35B-A3B je beste keuze — het is het model waarmee iedereen het eens is. Wil je het model wiens oordeel het meest lijkt op dat van een frontier-API-model, dan staat het dichte Qwen 3.6-27B dichter bij het redeneren van Sonnet. Beide zijn geldige strategieën. Kies op basis van of je consensusveiligheid of frontier-uitlijning belangrijk vindt.
</div>

## Andere bevindingen

### Qwen-modellen onder 4B zijn niet klaar voor tool calling

Zowel Qwen 3.5-0.8B als 3.5-2B handhaven tool-callrates boven 82% — ze *proberen* tools aan te roepen. Maar ze kiezen 43–53% van de tijd de verkeerde. Een hoge tool-callrate met lage nauwkeurigheid is erger dan weigeren te callen, want de agent handelt vol vertrouwen op de verkeerde actie.

### Gemma 4 is razendsnel

Gemma 4-modellen zijn over de hele linie de winnaars op latentie. Median responstijden liggen rond 450–630 ms op llama.cpp — de snelste in de hele test. Qwen-modellen zijn merkbaar langzamer, met het dichte 27B op ~10.3 seconden verreweg als langzaamste. We pasten geen enkele inference-optimalisatie (speculatief decodëren, continue batching, kwantisatie-afstemming) toe op de Qwen-modellen, dus er is ruimte om dat gat te dichten. Maar out of the box, als je sub-seconde tool-routing nodig hebt, is Gemma 4 het antwoord.

### MiniMax M2.7: sterk maar met afwegingen

MiniMax M2.7 deelt de eerste plaats op Sonnet-overeenkomst met 77% en scoort goed op consensus. Het is een echt goed tool-calling-model. Maar het heeft geen vision-functionaliteit, en het is parameter-gewijs een veel groter model — je kunt het niet self-hosten op consumentenhardware. Voor een browseragent die zowel tool-routing *als* screenshotbegrip nodig heeft, kan MiniMax slechts een van die rollen vervullen. Het kostte $0.16 voor de volledige run van 100 prompts via OpenRouter, wat goedkoop is voor een API maar oneindig meer dan de $0 van de self-hosted modellen.

### Nemotron Omni 30B is degelijk

NVIDIA's Nemotron Omni 30B-A3B staat hier op geen enkel leaderboard bovenaan, maar het is een betrouwbare middenklasse keuze met 53% consensus en 66% Sonnet-overeenkomst. De lagere tool-callrate (76%) betekent dat het conservatiever is over routing — het weigert soms een tool te kiezen in plaats van fout te raden. Voor use cases waar false positives duur zijn, heeft die voorzichtigheid waarde.

### Qwen 3.5-4B: de grootste verrassing in de benchmark

Dit is het resultaat dat ons echt verraste. Met slechts 4B parameters haalt Qwen 3.5-4B 86% consensusovereenstemming en 73% Sonnet-overeenkomst — concurrentieel met modellen van 7× zijn omvang. Het presteert beter dan het 9B Qwen-model op beide metrieken. Het verslaat elke Gemma 4-variant op consensus. Het steekt zelfs MiniMax nipt voorbij op Sonnet-overeenkomst. Voor de hoeveelheid VRAM die het gebruikt (≤8 GB) is de kwaliteit van tool calling opmerkelijk. Als je een browseragent bouwt op beperkte hardware, verdient dit kleine model serieuze overweging.

### Onder 2B: Gemma 4-E2B is de beste van de kleinen

In de lichtste gewichtsklasse (onder 2B parameters) verslaat Gemma 4-E2B duidelijk zowel Qwen 3.5-0.8B als 3.5-2B. Het bereikt 82% consensusovereenstemming waar de twee Qwen-modellen onder 2B slechts 43–49% halen. De E2B heeft ook de snelste latentie in de hele benchmark. Het is niet nauwkeurig genoeg om onbeheerd te vertrouwen, maar als je een klein model nodig hebt voor voorfiltering of speculatieve routing op zeer beperkte hardware, is Gemma 4-E2B de enige sub-2B-optie die overwegen waard is.

## Duik in de ruwe data

Alle benchmarkdata is open. De repo bevat zowel spreadsheets als een interactieve HTML-explorer waarmee je de verschillen per taak kunt ingaan:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Bestanden inbegrepen:

- `llm_browser_agent_vs_consensus.xlsx` — volledige consensusbenchmark met uitsplitsingen per taak
- `llm_browser_agent_vs_sonnet.xlsx` — vergelijking met Sonnet 4.6 met uitsplitsingen per taak
- `llm_browser_agent_vs_sonnet_simple.html` — interactief leaderboard en matrix per taak (lokaal openen in een browser)

## Wat we hiermee doen

WebBrain gebruikt Qwen 3.6-35B-A3B al als standaardplanner voor self-hosted implementaties. Deze benchmark bevestigt die keuze voor consensusveilige routing. We verkennen ook een hybride aanpak: gebruik de MoE voor snelle routing op duidelijke prompts, en val terug op het dichte 27B (of een API-call naar Sonnet) voor meerduidige gevallen waarin frontier-oordeel belangrijker is dan snelheid.

De data per taak onthulde ook specifieke promptcategorieën waar alle lokale modellen van Sonnet afwijken — dit zijn kandidaten voor verbeterde systeemprompts of few-shot-voorbeelden in de tool-calling-pipeline.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
