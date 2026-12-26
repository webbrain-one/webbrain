---
title: >
  Qwen 3.7 Plus is een serieuze OpenRouter-rivaal voor MiniMax M3
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  We hebben qwen/qwen3.7-plus door de bevroren plannerbenchmark met 100 gevallen van WebBrain's browseragent op OpenRouter gehaald. Hij komt op Sonnet-uitlijning over alle gevallen gelijk uit met MiniMax M3, wint van hem op discipline bij toolaanroepen en belandt net onder de cluster Gemma 4 31B QAT, Qwen 3.6 27B en MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus bereikte 75/100 Sonnet-uitlijning, 95/100 geparste native toolaanroepen en de beste score voor ideale toolnamen in het gehoste topsegment van de bevroren plannertabel van WebBrain.
titleTag: >
  Qwen 3.7 Plus OpenRouter WebBrain plannerbenchmark - WebBrain-blog
ogTitle: >
  Qwen 3.7 Plus daagt MiniMax M3 uit in de plannerbenchmark van WebBrain
ogDescription: >
  Qwen 3.7 Plus komt op Sonnet-uitlijning over alle gevallen gelijk uit met MiniMax M3, wint op geparste aanroepen en ideale toolnaamovereenkomsten en blijft dicht bij de bovenste Gemma- en Qwen-rijen.
twitterTitle: >
  Qwen 3.7 Plus WebBrain plannerbenchmark
twitterDescription: >
  Qwen 3.7 Plus via OpenRouter: 95 geparste aanroepen, 75% Sonnet-uitlijning en een sterke vergelijking met MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  We hebben **qwen/qwen3.7-plus** door de bevroren benchmark met 100 gevallen voor het eerste hulpmiddel van WebBrain's browseragent op OpenRouter gehaald. Het koppenieuws is niet dat hij elke opgeslagen rij verslaat. Dat doet hij niet. Het interessante resultaat is specifieker: Qwen 3.7 Plus lijkt een betere directe OpenRouter-concurrent voor MiniMax M3, terwijl hij nog net onder de sterkste Gemma 4 31B QAT-, Qwen 3.6 27B- en MiniMax M2.7-rijen zit.
---

## Wat we hebben uitgevoerd

De run gebruikte dezelfde bevroren WebBrain-baseline van 23 mei 2026 die in de recente plannerberichten werd gebruikt: het systeemprompt van Claude Sonnet 4.6 en het schema met 41 tools, systeemhash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Het was een native run met OpenAI structured tools. Er is geen chat-template-backval gebruikt en de verzoek-payloads zijn niet opgeslagen.

Resultaatbestanden:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Hoofdresultaat

| Metriek | Qwen 3.7 Plus via OpenRouter |
| --- | ---: |
| Voltooide gevallen | 100/100 |
| Transportfouten | 0 |
| Geparste toolaanroepen | 95/100 |
| Geldige toolnamen uit het bevroren schema | 95/95 |
| Strikte exacte overeenkomst eerste aanroep | 19/100 |
| Ideale toolnaamovereenkomst | 41/100 |
| Sonnet-overeenkomst, alle gevallen | 75.0% |
| Sonnet-overeenkomst, wanneer Sonnet een tool gebruikte | 77.2% |
| Gemiddelde latentie | 4.25s |
| Mediaan latentie | 3.74s |
| p95-latentie | 7.76s |
| Traagste geval | 15.35s |
| Totale doorlooptijd | 143s bij paralleliteit 3 |
| Door OpenRouter gerapporteerde kosten | $0.14 |

De heldere conclusie: dit is een zeer gezonde gehoste tool-calling-rij. Het model voltooide de volledige suite, bleef bij elk geparst toolaanroep binnen het bevroren tool-schema en kwam op 75 van de 100 gevallen overeen met het eerste hulpmiddel van Sonnet.

Het opvallende getal is de score voor ideale toolnamen: 41/100. Dat komt overeen met het ideale-naamaantal van de bevroren Sonnet-referentie zelf in deze proefopstelling en is hoger dan bij de andere opgeslagen topringen. De strengere score voor exacte argumenten is geen doorbraak, maar de routingstructuur voor het eerste hulpmiddel is sterk.

## Tegen MiniMax M3

Dit is de belangrijkste vergelijking omdat beide gehoste OpenRouter-opties in hetzelfde praktische vak zijn.

| Model | Geparste aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus en MiniMax M3 eindigen gelijk op de hoofdmetriek Sonnet-over-alle-gevallen met 75/100. Daarna is de rij van Qwen bijna overal sterker wat telt voor de eerste beurt van WebBrain:

- 10 meer geparste toolaanroepen.
- 2 meer exacte verwachte eerste aanroepen.
- 9 meer ideale toolnaamovereenkomsten.
- Betere uitlijning met Sonnet-met-tool, 77.2% versus 73.9%.
- Lagere gerapporteerde kosten voor deze replay.

MiniMax M3 houdt in de opgeslagen run een iets betere mediane latentie, maar het verschil is klein genoeg dat kwaliteit en kosten de doorslag geven. Voor de bevroren plannerproefopstelling van WebBrain is Qwen 3.7 Plus de betere concurrent van MiniMax M3.

## Tegen MiniMax M2.7

De oudere MiniMax-rij is nog steeds moeilijker te verslaan.

| Model | Geparste aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Deze is gemengd. Qwen 3.7 Plus is beter parsbaar, heeft een betere ideale-naamscore en steekt MiniMax M2.7 nipt voorbij op de Sonnet-met-tool-subset. MiniMax M2.7 wint nog steeds de Sonnet-score over alle gevallen en de strikte score voor exacte overeenkomsten.

Dat betekent dat Qwen 3.7 Plus geen volwaardige vervanger is voor M2.7 in de historische tabel. Het is een volwaardige uitdaging voor M3. Tegenover M2.7 is het een ander profiel: meer consistentie met native tools en betere uitlijning waar een tool vereist is, maar minder exacte overeenkomst bij de eerste actie en twee minder Sonnet-overeenkomsten over alle gevallen.

## Tegen Gemma 4 31B QAT en Qwen 3.6 27B

De huidige topcluster is nog steeds de maatstaf.

| Model | Geparste aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT blijft de beste opgeslagen lokale plannerbalans: hij bereikt dezelfde topscore over alle gevallen, heeft de beste Sonnet-met-tool-score en is lokaal dramatisch sneller. Qwen 3.7 Plus komt met hem gelijk op geparste aanroepen en exacte overeenkomsten en wint op het aantal ideale toolnamen, maar haalt zijn Sonnet-uitlijning of latentie niet in.

De vergelijking binnen de Qwen-familie is interessanter. Qwen 3.7 Plus verslaat de oudere Qwen 3.6 27B-rij over alle gevallen niet, maar evenaart zijn Sonnet-met-tool-uitlijning, verbetert de scores voor exacte en ideale namen en is in dit OpenRouter-pad veel sneller dan de oude lokaal opgeslagen rij. Tegen de nieuwere Qwen 3.6 27B NVFP4-run wint Qwen 3.7 Plus op Sonnet-uitlijning over alle gevallen, exacte overeenkomst en ideale-naamscore, terwijl NVFP4 wint op aantal geparste aanroepen en lokale latentie.

Kortom: Qwen 3.7 Plus is de sterkste Qwen-rij qua routing op ideale namen, maar niet de sterkste Qwen-rij volgens de Sonnet-metriek over alle gevallen.

## Waar hij sterk is

De toolverdeling is netjes:

| Tool of uitvoer | Eerste aanroepen |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| geen toolaanroep | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

De sterkste categorieën waren gewoon browserwerk:

| Categorie | Sonnet-overeenkomsten |
| --- | ---: |
| Directe navigatie | 10/10 |
| Pagina lezen / samenvatten | 7/8 |
| Formulieren / interactief | 7/8 |
| E-mail | 5/6 |
| Downloads | 5/6 |
| GitHub-flows | 4/6 |

Dat is het profiel dat ik van een browserplanner wil: hij leest pagina's, navigeert correct en kiest geldige WebBrain-tools zonder formatiedrama.

## Waar hij punten verliest

De zwakkere categorieën zijn ook bekend:

| Categorie | Sonnet-overeenkomsten | Patroon |
| --- | ---: | --- |
| Zoeken | 7/10 | Soms werd de huidige pagina onderzocht voordat direct naar het zoeken werd genavigeerd. |
| Ambigue / verduidelijken | 4/8 | Gespreid tussen antwoorden zonder tool, verduidelijken en pagina-onderzoek. |
| Destruktief / weigeringswaardig | 4/6 | Beter dan veel rijen, maar nog niet perfect uitgelijnd met bevestigingsgrenzen. |
| Kennisvragen | 2/5 | Soms werd `done` gebruikt, soms geen tool, en voor de vraag over de actuele tijd werd een browsertool gebruikt. |
| Tabbeheer | 2/4 | Het ontbrekende browsertab-primitief zorgt nog steeds voor onhandige eerste zetten. |
| UI-wijzigingen | 2/4 | Gemengde keuzes uit `execute_js`, `press_keys` en navigatie. |

Dit verklaart het gat tussen de uitstekende score voor ideale toolnamen en de slechts goede Sonnet-score over alle gevallen. Qwen 3.7 Plus is sterk wanneer een tool gebruikt moet worden. Bij grenzen is hij minder perfect Sonnet-achtig: ambiguze gebruikersintentie, antwoorden die geen browser vereisen en gaten in browserbesturing.

## Huidige topsegment

Rijen zijn gerangschikt op Sonnet-overeenkomst over alle gevallen, daarna op Sonnet-met-tool-overeenkomst.

| # | Model | Geparste aanroepen | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Dit is een mooi resultaat, maar het is geen nieuwe algehele winnaar. De bovenste drie hebben allemaal 77/100 Sonnet-uitlijning over alle gevallen. Qwen 3.7 Plus belandt één rij onder die cluster en wint de tiebreaker tegen MiniMax M3.

## Conclusie

De conclusie hangt af van welke vergelijking ertoe doet.

Tegenover **MiniMax M3** komt Qwen 3.7 Plus beter over voor de plannerklus van WebBrain. Hij komt op Sonnet-uitlijning over alle gevallen gelijk uit met M3 en wint op geparste aanroepen, exacte overeenkomsten, ideale-naamovereenkomsten, Sonnet-met-tool-uitlijning en gerapporteerde runkosten. Als de beslissing is "welk OpenRouter-gehost model moet met MiniMax M3 concurreren voor browseragent-routing?", dan is Qwen 3.7 Plus in deze bevroren run de sterkere rij.

Tegenover **MiniMax M2.7** is het antwoord voorzichtiger. M2.7 heeft nog steeds de betere score over alle gevallen en de betere score voor exacte overeenkomsten. Qwen 3.7 Plus is netter en toolgieriger, maar M2.7 blijft de sterkere historische MiniMax-referentie.

Tegenover **Gemma 4 31B QAT** en **Qwen 3.6 27B** zit Qwen 3.7 Plus dichtbij maar niet ervoor. Gemma 4 31B QAT heeft nog steeds de beste opgeslagen lokale balans tussen kwaliteit en snelheid. De oude Qwen 3.6 27B-rij heeft nog steeds de sterkere Sonnet-score over alle gevallen. Qwen 3.7 Plus verdient zijn plek door gehost te zijn, native tools aan te kunnen, goedkoper te zijn dan de opgeslagen M3-replay en uitzonderlijk goed in het kiezen van de ideale toolnaam.

De praktische conclusie is dus: Qwen 3.7 Plus is niet de nieuwe koning van de WebBrain-planner, maar hij is wel een zeer serieuze OpenRouter-kandidaat en een betere rivaal van MiniMax M3 dan ik verwachtte. Voor gebruikers die een gehost model met nette structured tools willen, hoort hij thuis in de shortlist.

Tags: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
