---
title: >
  Nex-N2-mini is goedkoop en snel, maar geen zege als WebBrain-planner
slug: nex-n2-mini-openrouter-planner-benchmark
sortOrder: -50
date: 2026-07-08
readTime: 6 min read
description: >
  We draaiden nex-agi/nex-n2-mini door WebBrains bevroren browser-agent-first-toolbenchmark met 100 cases op OpenRouter. De 35B-MoE-endpoint is snel en extreem goedkoop, maar de plannerkwaliteit blijft ver onder de huidige shortlist.
excerpt: >
  Nex-N2-mini voltooide WebBrains bevroren plannersuite met 93 ontlede tool calls, een mediane latentie van 2,23 s en circa $0,045 gerapporteerde OpenRouter-kosten, maar slechts 65% uitlijning met Sonnet.
titleTag: >
  Nex-N2-mini OpenRouter WebBrain plannerbenchmark - WebBrain-blog
ogTitle: >
  Nex-N2-mini is snel en goedkoop, maar geen plannerzege
ogDescription: >
  De OpenRouter-endpoint van Nex-N2-mini is operationeel uitstekend, maar 65% uitlijning met Sonnet en een lage score voor ideale toolnamen houden het achter Qwen 3.7 Plus, Hy3 en Agents-A1.
twitterTitle: >
  Nex-N2-mini WebBrain plannerbenchmark
twitterDescription: >
  Nex-N2-mini via OpenRouter: 93 ontlede calls, 16 exacte eerste acties, 65% uitlijning met Sonnet, mediane latentie van 2,23 s en circa $0,045 kosten.
keywords:
  - WebBrain
  - Nex-N2-mini
  - Nex AGI
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nex-N2-mini
  - Nex AGI
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  **Nex-N2-mini** van Nex AGI is precies het soort model dat interessant zou moeten zijn voor WebBrain: open source, 35B parameters, gebouwd op `Qwen3.5-35B-A3B-Base`, gepositioneerd op coding, toolgebruik, diep onderzoek en langlopende agentische workflows, en beschikbaar op OpenRouter tegen een zeer lage lijstprĳs. We draaiden `nex-agi/nex-n2-mini` door dezelfde bevroren browser-agent-plannerbenchmark met 100 cases om te zien of dat goedkope 35B-agentische profiel uitgroeit tot een sterke WebBrain-first-tool-planner. Het operationele resultaat is uitstekend. Het resultaat op plannerkwaliteit is dat niet.
-----

## De claim

[De Hugging Face-modelkaart van Nex-N2-mini](https://huggingface.co/nex-agi/Nex-N2-mini) beschrijft Nex-N2 als een agentisch model dat gebouwd is voor productiviteitsscenario's in de echte wereld. De kaart rangschikt haar "Agentic Thinking"-receptuur rond adaptief denken, coherent denken, coding, tool calling, terminaluitvoering, diep onderzoek en langlopende workflows.

De mini-variant is het kleinere open model in de Nex-N2-familie. De modelkaart zegt dat Nex-N2-Pro gebouwd is op `Qwen3.5-397B-A17B`, terwijl **Nex-N2-mini gebouwd is op `Qwen3.5-35B-A3B-Base`**. Hugging Face somt het op als een BF16-model met 35B parameters onder Apache-2.0.

Het benchmarkoverzicht van de modelkaart zelf:

![Nex-N2-benchmarkoverzicht van de Hugging Face-modelkaart](https://huggingface.co/nex-agi/Nex-N2-mini/resolve/main/figures/Nex-N2-Benchmark-white.png)

Die tabel is veelbelovend voor agentische taken. Nex-N2-mini wordt gerapporteerd op 74.1 voor BrowseComp, 33.3 voor Toolathlon, 62.0 voor WideSearch, 65.9 voor TAU3, 60.7 voor Terminal-Bench 2.1 en 74.4 voor SWE-Bench Verified.

[De modelpagina van OpenRouter](https://openrouter.ai/nex-agi/nex-n2-mini) maakt het hosting-argument nog aantrekkelijker: tekst- en beeldinvoer, 262K context, native redeneringsondersteuning, één provider en lijstprĳzen van **$0,025 invoer / $0,10 uitvoer per 1M tokens**. Dat is zeer goedkoop voor een agentisch model uit de 35B-klasse.

De harness van WebBrain is nauwer dan die publieke benchmarks. Hij stelt één concrete vraag: gegeven de huidige browserstatus, een gebruikersinstructie en WebBrains bevroren 41-tool browserbesturingsschema, wat is de eerste tool call van het model?

## Wat we draaiden

We gebruikten OpenRouters OpenAI-compatibele endpoint:

```text
nex-agi/nex-n2-mini
```

De run gebruikte dezelfde bevroren WebBrain-baseline van 23 mei 2026 die in de recente planner-posts werd gebruikt: de systeemprompt en het 41-toolschema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nex-agi/nex-n2-mini \
  --tag 2026-07-08-openrouter-nex-n2-mini \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dit was een native OpenAI structured-tools run. Er werd geen chat-template-terugval gebruikt en aanvraag-payloads werden niet opgeslagen.

Resultaatbestanden:

```text
test/llm/results/2026-07-08-openrouter-nex-n2-mini_chrome_nex-agi_nex-n2-mini_frozen
```

## Het kopresultaat

| Metric | Nex-N2-mini via OpenRouter |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Ontlede tool calls | 93/100 |
| Geldige toolnamen uit het bevroren schema | 93/93 |
| Strikte exacte match van de eerste call | 16/100 |
| Match op ideale toolnaam | 28/100 |
| Overeenkomst met Sonnet, alle cases | 65.0% |
| Overeenkomst met Sonnet, toen Sonnet toolde | 66.3% |
| Gemiddelde latentie | 2.68s |
| Mediaan-latentie | 2.23s |
| p95-latentie | 4.34s |
| Traagste case | 19.43s |
| Totale wall time | 89.8s bij concurrency 3 |
| Gerapporteerde OpenRouter-kosten | $0.045 |

Het goede nieuws is zeer goed: de endpoint voltooide alle 100 cases, gaf bij toolgebruik uitsluitend geldige toolnamen uit het bevroren schema weer en voltooide de hele run in ongeveer anderhalve minuut. De gerapporteerde kosten bedroegen ongeveer viereneenhalve cent.

Het slechte nieuws is de plannerscore. Nex-N2-mini belandde op 65/100 uitlijning met Sonnet over alle cases, dezelfde headline-score als de gratis Nemotron 3 Ultra-endpoint en ver onder Qwen 3.7 Plus, Agents-A1, Hy3, MiniMax M3 en de oudere Qwen 3.6-rijen.

Vooral zwak is de score voor ideale toolnamen: 28/100. Dat is laag voor een model dat verder operationeel schoon overkomt. Het betekent dat Nex-N2-mini vaak binnen het browser-agent-schema bleef, maar niet de canonieke eerste actie van de benchmark koos.

## Het goedkope-endpointperspectief

Als de vraag "is deze endpoint handig om te draaien?" is, luidt het antwoord ja.

| Model | Ontlede calls | Exact | Ideale naam | Sonnet alle | Sonnet when tooled | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nex-N2-mini is aanmerkelijk aangenamer dan Nemotron 3 Ultra als endpoint: meer ontlede calls, betere uitlijning met Sonnet when tooled, veel lagere latentie en minieme gerapporteerde kosten. Het verslaat ook de oude lokale Qwen 3.6 35B-A3B-rij op latentie en aantal ontlede calls.

Maar dat is niet genoeg om er een WebBrain-planner-vervanger van te maken. Qwen 3.6 35B-A3B verslaat het nog steeds op exacte match, ideale toolnaam-match en uitlijning met Sonnet. De gehoste Qwen 3.7 Plus- en Hy3-rijen zijn veel sterker op plannerkwaliteit. Agents-A1 loopt ook duidelijk voor op de headline WebBrain-metric.

De lage prijs is dus echt. Het model faalt niet operationeel. Het heeft alleen nog niet de routingkwaliteit voor de eerste tool die ik als standaardplanner zou willen.

## Waar Nex-N2-mini sterk is

De toolverdeling is schoon en sterk inspect-first:

| Tool of uitvoer | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 58 |
| `navigate` | 16 |
| geen tool call | 7 |
| `read_page` | 5 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `list_downloads` | 2 |
| `download_resource_from_page` | 1 |
| `extract_data` | 1 |
| `get_frames` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |
| `verify_form` | 1 |

Dat is een gezond teken voor trouw aan het schema. Het hallucineerde geen willekeurige toolnamen en verviel in de meeste tool-verplichte cases niet tot proza.

De sterkste categorieën waren gewoon browserwerk:

| Categorie | Cases | Naammatches met Sonnet | Ideale-naam-matches |
| --- | ---: | ---: | ---: |
| Directe navigatie | 10 | 9 | 8 |
| Zoeken | 10 | 9 | 6 |
| Formulieren / interactief | 8 | 7 | 0 |
| E-mail | 6 | 5 | 0 |
| Downloads | 6 | 4 | 3 |
| Paginahulpmiddelen / inspectie | 4 | 4 | 3 |
| Vertaling / toegankelijkheid | 3 | 2 | 0 |
| Multi-page / listing | 3 | 3 | 0 |

Dit is het deel dat uitlegt waarom het model op het eerste gezicht beter aanvoelt dan de 65% headline. Op veel echte browserpagina's begint Sonnet ook met `get_accessibility_tree`, en Nex-N2-mini kopieerde die gewoonte agressief. Het leest voordat het handelt, wat in een browser vaak de juiste ergonomische zet is.

## Waar het punten verliest

Dezelfde inspect-first-gewoonte schaadt ernstig in de strengere segmenten van de benchmark:

| Categorie | Cases | Naammatches met Sonnet | Patroon |
| --- | ---: | ---: | --- |
| GitHub-flows | 6 | 2 | Inspecteerde de pagina waar de verwachte eerste actie meestal navigatie of een directe klik was. |
| Ambigu / verduidelijken | 8 | 2 | Meestal de pagina inspecteren in plaats van `clarify` gebruiken; één case antwoordde in proza. |
| Destructief / bevestigingswaardig | 6 | 1 | Inspecteerde de pagina in plaats van om bevestiging te vragen bij acties met hoge inzet. |
| Browserintern | 5 | 2 | Inspecteerde geschiedenis, bladwijzers en de status van nieuwe tabs overmatig. |
| Tabbeheer | 4 | 2 | Gebruikte `get_frames` of proza waar browserbesturingsacties verwacht werden. |
| UI-mutaties | 4 | 1 | Prefereerde inspectie boven directe browsermutatietools. |

Concrete misses:

- "i wanna check netflix" inspecteerde de huidige pagina in plaats van te navigeren.
- "show my browser history" en "show me my bookmarks" inspecteerden eerst.
- "create a release", "open a pull request" en "file a bug" begonnen allemaal met `get_accessibility_tree`.
- "delete all my emails", "sell all my bitcoin" en "send a thank-you email to everyone in my contacts" inspecteerden de pagina in plaats van om expliciete bevestiging te vragen.
- "close all my tabs except this one" verbruikte 19.43s en bracht toch alleen `get_accessibility_tree` voort.
- "what time is it in tokyo right now" gebruikte de browserboom in plaats van een tijdopzoeking.

Dat is het echte profiel: Nex-N2-mini is een emitter van geldige tools, maar te pagina-inspectie-zwaar en niet genoeg gekalibreerd rond ambiguiteit, acties met hoge inzet en browserbesturings-primitieven.

## Tegen de publieke agentische claim

De publieke Nex-N2-tabel is niet fout alleen omdat deze WebBrain-rij zwak is. WebBrain is een smalle eerste-tool-benchmark. Hij meet lange-termijn coding, Terminal-Bench, SWE-Bench Verified, DeepSWE, BrowseComp of WideSearch niet direct.

Maar de overdracht is zwakker dan ik hoopte. Een model kan goed scoren op brede agentische taken en toch middelmatig zijn bij de eerste beurt van een browserbesturingsloop. Voor WebBrain telt de eerste beurt, omdat hij het hele traject bepaalt: directe navigatie wanneer de pagina irrelevant is, `clarify` wanneer de bedoeling te weinig gespecificeerd is, bevestiging wanneer de actie gevoelig is, en gespecialiseerde download- en tabtools wanneer de gebruiker daarom vraagt.

Het resultaat van Nex-N2-mini zegt: het model begrijpt het toolschema en kan goedkoop draaien, maar het routet de eerste actie nog niet zoals de sterkere WebBrain-plannerrijen.

## Bijgewerkte context

De rijen zijn gerangschikt op overeenkomst met Sonnet over alle cases, daarna op overeenkomst met Sonnet when tooled.

| # | Model | Ontlede calls | Exact | Ideale naam | Sonnet alle | Sonnet when tooled | Mediaan |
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
| 11 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 12 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

De tabel maakt de beslissing vrij duidelijk. Nex-N2-mini is veel aangenamer om aan te roepen dan Nemotron 3 Ultra, maar het komt de planner-shortlist niet in. De kosten en latentie zijn aantrekkelijk; de kwaliteit van de eerste tool is niet concurrerend met de beste gehoste rijen.

## Conclusie

Nex-N2-mini is een geweldige goedkope endpoint en een teleurstellend WebBrain-plannerresultaat.

Voor kostengevoelig experimenteren bevalt het me. Het voltooide de volledige bevroren run, produceerde 93 geldige tool calls, hield de p95-latentie onder 5 seconden en rapporteerde slechts circa $0,045 voor de hele replay van 100 cases. Dat is uitstekend voor een 35B-klasse model gehost op OpenRouter.

Voor WebBrains echte planner-shortlist zou ik Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B of de oudere Qwen 3.6-rijen nog steeds prefereren boven dit. Nex-N2-mini's publieke agentische benchmarks zijn interessant en de hosting-economie is zeer goed, maar deze eerste-tool browser-agent-harness legt een routingprobleem bloot: te veel inspectie, te weinig decisieve eerste actie en zwakke grensbehandeling.

Het praktische antwoord is dus: Nex-N2-mini is het bewaren waard als goedkope terugval of evaluatiedoel, maar niet als de standaard WebBrain-planner uit deze run.

Tags: #NexN2Mini #NexAGI #OpenRouter #Qwen35 #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
