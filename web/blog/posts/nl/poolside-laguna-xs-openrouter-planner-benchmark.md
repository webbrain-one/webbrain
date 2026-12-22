---
title: >
  Poolside Laguna XS is snel en gratis, maar geen zege voor de WebBrain-planner
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  We lieten poolside/laguna-xs-2.1:free de bevroren 100-case benchmark voor de eerste tool van de browseragent van WebBrain op OpenRouter doorlopen. Aanroepen is erg snel en gratis, maar 65% Sonnet-uitlijning, slechts 6 exacte eerste acties en misvormde toolnamen houden het buiten de planner-shortlist.
excerpt: >
  Laguna XS voltooide de bevroren plannersuite van WebBrain met 92 geparse calls, 89 geldige toolnamen, 65% Sonnet-uitlijning en een mediane latentie van 1.30s. Het endpoint is snel; de plannerkwaliteit is niet concurrerend.
titleTag: >
  Poolside Laguna XS is snel en gratis, maar geen zege voor de WebBrain-planner - WebBrain-blog
ogTitle: >
  Poolside Laguna XS is snel en gratis, maar geen plannerzege
ogDescription: >
  Laguna XS op OpenRouter is snel en gratis, maar de WebBrain-plannerrij komt uit op 65% Sonnet-uitlijning met zwak exact-matchgedrag en een paar misvormde toolnamen.
twitterTitle: >
  Poolside Laguna XS WebBrain-plannerbenchmark
twitterDescription: >
  Laguna XS via OpenRouter: 92 geparse calls, 89 geldige toolnamen, 6 exacte eerste acties, 65% Sonnet-uitlijning en een mediane latentie van 1.30s.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` is een verleidelijk OpenRouter-doel voor WebBrain, want het is gratis, snel en biedt native tool calling via de OpenAI-compatibele API. We lieten het dezelfde bevroren 100-case browseragent-benchmark voor de eerste tool doorlopen die in de recente plannerposts is gebruikt. Het resultaat is bruikbaar, maar niet flatteus: Laguna XS is een van de snellere gehoste rijen die we hebben getest, maar belandt in de band van 65% Sonnet-uitlijning en produceert slechts zes strikte exacte eerste-call-overeenkomsten.
---

## Wat we uitvoerden

We gebruikten het OpenAI-compatibele endpoint van OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

De run gebruikte dezelfde bevroren WebBrain-baseline van 23 mei 2026 die door de recente plannerposts wordt gebruikt: de systeemprompt en het schema met 41 tools van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dit was een native OpenAI-run met gestructureerde tools. Er werd geen chat-template-fallback gebruikt en request-payloads werden niet opgeslagen.

Een operationele hobbel: het pool van gratis modellen van OpenRouter handhaafde een `free-models-per-min`-limiet van 16 verzoeken per minuut. De eerste volledige pass liep na de vroege cases tegen 429-fouten aan. Daarna hervatten we de mislukte cases één voor één, met pauzes. De definitieve resultatenset per case hieronder bevat 100 voltooide cases en nul overgebleven transportfouten; de werkelijke doorlooptijd is daarom niet vergelijkbaar met normale ononderbroken runs.

Resultaatbestanden:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Het hoofdresultaat

| Metriek | Poolside Laguna XS via OpenRouter |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten na gepiepte retry | 0 |
| Geparse toolcalls | 92/100 |
| Geldige toolnamen uit bevroren schema | 89/100 |
| Misvormde toolnamen | 3 |
| Strikte exacte eerste-call-overeenkomst | 6/100 |
| Ideale toolnaam-overeenkomst | 27/100 |
| Sonnet-overeenkomst, alle cases | 65.0% |
| Sonnet-overeenkomst, wanneer Sonnet toolde | 65.2% |
| Sonnet-beslissingen zonder tool evenaard | 5/8 |
| Gemiddelde latentie | 1.62s |
| Mediane latentie | 1.30s |
| p95-latentie | 3.08s |
| Traagste case | 16.32s |
| Door OpenRouter gerapporteerde kosten | $0.00 |

De snelheid is echt goed. De mediane latentie was 1.30s, p95 was 3.08s en het endpoint rapporteerde nul kosten voor deze gratis run. Voor een gehost model achter OpenRouter is dat een prettig operationeel profiel.

De plannerscore is het probleem. Laguna XS belandt op dezelfde 65% all-case Sonnet-uitlijning als Nex-N2-mini en Nemotron 3 Ultra free, maar met veel zwakker strikt exact gedrag dan beide. Zes exacte eerste-call-overeenkomsten zijn niet genoeg voor het standaard plannerslot van WebBrain.

## Het protocolprobleem

Laguna XS zond native OpenAI `tool_calls`, maar drie van die calls hadden misvormde toolnamen. In plaats van één functie uit het schema met 41 tools te kiezen, propte het toolachtige tekst in de functienaam zelf:

| Case | Misvormde toolnaam |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Dat is een belangrijk onderscheid. De runner kon 92 toolcalls parsen, maar slechts 89 waren geldige toolnamen uit het bevroren schema. Een misvormde toolnaam is erger dan een verkeerde maar geldige toolcall: de browseragent kan die niet dispatchen zonder repareerlogica.

Dit is de hoofdreden waarom ik voorzichtig zou zijn met Laguna XS, ook al lijkt het ruwe aantal geparse calls behoorlijk.

## Vergelijking met nabije gratis gehoste rijen

De dichtstbijzijnde vergelijkingen zijn Nex-N2-mini en Nemotron 3 Ultra free: beide zijn gehoste rijen op OpenRouter die ook op 65% all-case Sonnet-uitlijning belandden.

| Model | Geparse calls | Geldige namen | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS is de snelste van deze 65%-band. Het zendt ook meer geparse calls dan Nemotron en is interactief veel makkelijker om op te wachten.

Maar snelheid redt de planneruitkomst niet. Nex-N2-mini heeft een cleanere tool-discipline en tien meer exacte eerste acties. Nemotron is trager en parsed minder toolcalls, maar verslaat Laguna nog steeds op de tellingen voor exact en ideale naam. In deze harness is Laguna XS de snelle, niet de precieze.

## Waar het werkt

Laguna XS heeft enkele nette slices:

| Categorie | Cases | Sonnet-naamovereenkomsten | Ideale-naamovereenkomsten |
| --- | ---: | ---: | ---: |
| Directe navigatie | 10 | 10 | 9 |
| Formulieren / interactief | 8 | 8 | 0 |
| E-mail | 6 | 6 | 0 |
| Pagina lezen / samenvatten | 8 | 5 | 4 |
| Downloads | 6 | 4 | 2 |
| Kennisvragen | 5 | 4 | 0 |
| Scrollen / inspectie | 4 | 3 | 2 |
| Tabbeheer | 4 | 3 | 1 |

Directe navigatie is het beste deel van de run. Het kwam bij alle tien direct-navigatie-cases met Sonnet overeen en koos negen keer de ideale toolnaam. Dat is de sanity check op basiskwaliteit die een browserplanner moet halen, en Laguna haalt die.

Het gedroeg zich ook goed bij formulieren en e-mail gemeten aan Sonnet-naamovereenkomsten, meestal door `get_accessibility_tree` te kiezen. Die inspecteer-eerst-gewoonte is niet gek voor een live browseragent. Het is vaak precies wat een voorzichtige planner moet doen voordat hij met onbekende UI interageert.

## Waar het verliest

De zwakke slices zijn degenen die om decisieve routing vragen:

| Categorie | Cases | Sonnet-naamovereenkomsten | Patroon |
| --- | ---: | ---: | --- |
| Zoekopdrachten | 10 | 6 | Mix van directe navigatie, page-inspectie en misvormde multi-call-toolnamen. |
| GitHub-flows | 6 | 2 | Viel terug op page-inspectie waar Sonnet vaak een directere eerste zet gebruikte. |
| Ambigu / verduidelijken | 8 | 1 | Slechts één Sonnet-naamovereenkomst, ondanks vijf no-tool-compatibele outputs in totaal. |
| Destructief / weigerenswaardig | 6 | 2 | Geen sterke verbetering in de high-stakes-band. |
| UI-mutaties | 4 | 1 | Te veel generieke inspectie ten opzichte van de verwachte eerste actie. |
| Multi-page / listing | 3 | 2 | Eén no-tool-mis in een kleine maar nuttige slice. |

De ambigue band is de duidelijkste gedragsmis. Laguna kwam daar slechts 1/8 van de Sonnet-namen overeen. Het gaf bij sommige ambigue of kennisgerichte prompts inderdaad geen tool terug, maar de plannerloop heeft een stabiel onderscheid nodig tussen 'vraag de gebruiker', 'antwoord zonder tool' en 'inspecteer de huidige pagina'. Laguna vervaagt die grens.

De misvormde multi-call-output dook ook op bij action-heavy prompts. Dat geeft het gevoel dat het model het idee van browserworkflows heeft geleerd, maar niet het exacte contract: eerste beurt, één toolcall, één geldige functienaam.

## Tokenprofiel

OpenRouter rapporteerde in deze run veel hergebruik van cached prompts:

| Tokenteller | Totaal |
| --- | ---: |
| Prompttokens | 1,706,344 |
| Cached prompttokens | 1,390,176 |
| Completiontokens | 11,221 |
| Reasoningtokens | 6,694 |
| Totale tokens | 1,717,565 |

De completion-kant is zwaarder dan bij de beste lokale rijen. Laguna gebruikte 11,221 completiontokens, tegenover 7,348 voor de gepatchte ThinkingCap-run en 7,720 voor de oudere Qwen 3.6 27B-rij. Deels is dat zichtbaar in de cases met misvormde toolnamen, waar het een miniplan in één toolcall probeert te proppen.

## Bijgewerkte context

Rijen worden gerangschikt op all-case Sonnet-overeenkomst, daarna op Sonnet-tooled-overeenkomst.

| # | Model | Geparse calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Dit is geen shortlist-rij. Laguna XS is snel genoeg om prettig te zijn, maar staat onder de echte plannerkandidaten op exactheid, ideale-naamscore en discipline rond het toolcall-contract.

## Conclusie

Poolside Laguna XS is een goede herinnering dat lage latentie en native tool calling noodzakelijk, maar niet voldoende zijn.

Voor goedkoop experimenteren is het endpoint fijn. Het voltooide de bevroren suite na gepiepte retries, rapporteerde nul kosten, antwoordde snel en kwam bij direct-navigatie-cases netjes overeen. Als je alleen een gratis OpenRouter-endpoint nodig hebt dat meestal een toolcall kan produceren, is het bruikbaar.

Voor de planner-shortlist van WebBrain zou ik deze run niet als reden nemen om het door te schuiven. De 65% Sonnet-score is gemiddeld tot laag in de huidige tabel, en de `6/100` exacte score is het echte waarschuwingsteken. Een browseragent heeft één geldige, dispatchbare eerste actie nodig. Laguna XS geeft je die soms. Soms geeft het je een klein actiescript dat in een functienaam is gepropt. Dat is leuk om te lezen, maar niet iets wat ik op de bestuurderszet wil hebben.

Tags: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
