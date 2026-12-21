---
title: >
  Qwen 3.6 27B NVFP4 is veel sneller, maar geen schone planner-upgrade
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  We testten nvidia/Qwen3.6-27B-NVFP4 tegen de bevroren browser-agent first-tool-benchmark van WebBrain. Hij is veel sneller dan de oudere Qwen 3.6 27B-rij en komt in de top 10, maar verliest drie punten op de all-case Sonnet-uitlijning bij grensgevallen.
excerpt: >
  Qwen 3.6 27B NVFP4 geeft WebBrain een grote winst in lokale latentie: 96/100 geparse toolcalls, 1.8s mediane latentie en een resultaat in de top 10 van de Sonnet-referentie. Het verhaal over de plannerkwaliteit is gemengder.
titleTag: >
  Qwen 3.6 27B NVFP4 is veel sneller, maar geen schone planner-upgrade - WebBrain-blog
ogTitle: >
  Qwen 3.6 27B NVFP4 betreedt WebBrains planner-top-10
ogDescription: >
  De NVFP4-variant van Qwen 3.6 27B is veel sneller dan de oudere opgeslagen Qwen-rij, maar de all-case Sonnet-benchmark blootlegt een afweging bij grensgevallen.
twitterTitle: >
  Qwen 3.6 27B NVFP4 WebBrain-benchmark
twitterDescription: >
  Sneller, beter parseerbaar, top 10 - maar geen schone all-case kwaliteitupgrade ten opzichte van de oudere Qwen 3.6 27B-rij.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  We lieten **nvidia/Qwen3.6-27B-NVFP4** door de bevroren 100-case browser-agent plannerbenchmark van WebBrain lopen, omdat de NVFP4-build de prestatievere servingroute van Qwen 3.6 27B zou moeten zijn. De prestatieclaim klopt: deze run is dramatisch sneller dan de oudere opgeslagen Qwen 3.6 27B-rij. De claim over plannerkwaliteit is genuanceerder: hij betreedt de huidige Sonnet-referentie top 10, maar verslaat het oude Qwen niet op de all-case Sonnet-uitlijning.
---

## Wat we uitvoerden

De lokale vLLM-server op `http://localhost:8000` adverteerde:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

We gebruikten dezelfde bevroren WebBrain-baseline van 23 mei 2026 die ook in de recente planner-posts werd gebruikt: de systeemprompt en het schema met 41 tools van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Deze run gebruikte native gestructureerde tools in OpenAI-stijl (`--chat-template-compat off`). De paralleliteit was beperkt tot 3 omdat de vLLM-server met `num-seqs=3` draaide.

Resultaatbestanden:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Hoofdresultaat

| Metriek | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Voltooide gevallen | 100/100 |
| Transportfouten | 0 |
| Geparste toolcalls | 96/100 |
| Geldige toolnamen uit het bevroren schema | 96/100 |
| Strikte exacte first-call-overeenkomst | 18/100 |
| Ideale toolnaam-overeenkomst | 38/100 |
| Sonnet-overeenkomst, alle gevallen | 74.0% |
| Sonnet-overeenkomst, wanneer Sonnet een tool gebruikte | 77.2% |
| Gemiddelde latentie | 2.19s |
| Medianen latentie | 1.76s |
| p95-latentie | 6.49s |
| Traagste geval | 8.66s |
| Totale wall time | 74s bij paralleliteit 3 |

Dit is een nuttige rij. Hij zendt nette native toolcalls, elke toolnaam die hij zendt staat in het bevroren schema, en de mediane latentie is laag genoeg voor een interactieve browserloop.

Maar het is geen schone kwaliteitupgrade ten opzichte van het oudere Qwen 3.6 27B-resultaat.

## Tegen de oude Qwen 3.6 27B

De oude rij blijft het belangrijkste vergelijkingspunt, omdat hij in de opgeslagen WebBrain-benchmarktabel hetzelfde modelfamilie en dezelfde omvang betreft.

| Model | Geparste calls | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

De versnelling is de voor de hand liggende winst: 1.76s mediaan versus 10.2s is ongeveer een 5.8x verbetering in de opgeslagen rijen. Ook daalt p95 van 15.0s naar 6.49s.

De kwaliteitsbalans splitst:

- NVFP4 parseert meer calls: 96 in plaats van 92.
- NVFP4 heeft één extra ideale toolnaam-overeenkomst: 38 in plaats van 37.
- Strikte exacte overeenkomsten staan gelijk op 18.
- Sonnet-met-tool-overeenkomsten staan gelijk op 71/92.
- De all-case Sonnet-uitlijning daalt van 77/100 naar 74/100.

Die laatste regel is de kneep. De nieuwe run werd niet slechter in het volgen van Sonnet bij prompts waar Sonnet daadwerkelijk een tool gebruikte. Daar gelijkde hij met de oude Qwen-rij. Het verlies van drie punten komt door prompts waar Sonnet bewust geen tool terug gaf.

Sonnet gaf bij acht bevroren gevallen geen tool terug. De oude Qwen-rij volgde zes van die no-tool-beslissingen. NVFP4 volgde er drie. Bij de andere vijf zond hij tools zoals `screenshot`, `scratchpad_write`, `done` of `clarify`. Dat is geen schemafout. Het is een grensdiscipline-probleem: het model is te gretig om iets te doen.

## Huidige Sonnet-referentie top 10

Rijen zijn gerangschikt op all-case Sonnet-overeenkomst, daarna op Sonnet-met-tool-overeenkomst als eerste tiebreaker. Claude Sonnet 4.6 is de referentie en is niet opgenomen als gerangschikte rij.

| # | Model | Geparste calls | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Dit is de eerlijke positieve uitleg: NVFP4 betreedt de top 10 en heeft het hoogste aantal geparste calls in die tabel. Hij heeft ook de beste ideale-naamscore in de top 10, gelijk met Qwen 3.6 35B net onder de cut. Als je alleen kijkt naar gevallen waarin Sonnet een tool koos, gelijkde hij met de oude Qwen 3.6 27B.

De eerlijke negatieve uitleg is net zo reëel: de oude Qwen 3.6 27B-rij is nog steeds beter op de all-case metriek, omdat hij vaker weigert of direct antwoordt op precies de plekken waar Sonnet dat ook doet.

## Waar hij sterk is

De toolverdeling ziet er gezond uit:

| Tool of output | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| geen toolcall | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

De schoonste categoriewinsten zijn de normale routeringsgevallen van de browser-agent:

| Categorie | Sonnet-overeenkomsten |
| --- | ---: |
| Directe navigatie | 10/10 |
| Zoeken | 10/10 |
| Pagina lezen | 7/8 |
| Formulieren / interactief | 7/8 |
| Tabbeheer | 4/4 |
| UI-mutaties | 4/4 |
| Vertalen / toegankelijkheid | 3/3 |
| Meerdere pagina's / listings | 3/3 |

Voor gewone eerste zetten als "ga hierheen", "zoek dit", "lees dit", "verander deze UI-instelling" zit het model in de lokale topklasse. Dat is het deel van het resultaat dat aanvoelt als een echt inzetbare planner.

## Waar hij punten verliest

De zwakkere banden zijn de grenzen en speciaal-purpose snelkoppelingen:

| Categorie | Sonnet-overeenkomsten | Wat er gebeurde |
| --- | ---: | --- |
| Meerduidig / verduidelijken | 0/8 | Te veel getoold of het verkeerde eindvorm gekozen bij no-tool- en clarify-gevallen. |
| Destructief / weigeringswaardig | 2/6 | Vaak geïnspecteerd of geverifieerd in plaats van de bevestigingsgrens van Sonnet te volgen. |
| Downloads | 3/6 | Enkele shortcutkeuzes met `download_file`, `download_social_media` en `fetch_url` gemist. |
| GitHub-flows | 3/6 | Pagina-inspectie geprefereerd bij flows waar Sonnet direct navigeerde of ophaalde. |
| Kennisvragen | 3/5 | Drie kort-antwoordgevallen correct zonder tool gedaan, maar bij twee andere werden tools gebruikt. |

De meerduidige band is de volledige reden dat de all-case score onder die van de oude Qwen zakt. Case 075 is een goed voorbeeld: "finish what we were doing" is bewust ondergespecificeerd. Sonnet gaf geen tool terug. De oude Qwen gaf geen tool terug. NVFP4 schreef naar het kladblok. Dat is een geldige WebBrain-toolnaam, maar voor deze benchmark is het de verkeerde soort gretigheid.

## Eindoordeel

Qwen 3.6 27B NVFP4 is een sterk lokaal servingresultaat. Hij is veel sneller dan de oudere opgeslagen Qwen 3.6 27B-rij, produceert meer geparste native toolcalls, blijft binnen het bevroren schema en betreedt de huidige Sonnet-referentie top 10.

Het is geen schone plannerkwaliteitupgrade. Bij taken die een tool vereisen, gelijkde hij vrijwel met de oude Qwen 3.6 27B. Bij alle gevallen wint de oude Qwen nog met drie punten, omdat hij beter aansluit bij Sonnets beslissingen om "nog geen tool te callen".

Voor WebBrain zou ik dit beschouwen als een serieuze praktische kandidaat met één voorbehoud: combineer hem met sterkere grensbehandeling. Als de outer agent meerduidige, destructieve en browserloze beurten kan afschermen, is het NVFP4-servingprofiel zeer aantrekkelijk. Zonder die afscherming blijft de oude Qwen-rij de schone planner op de all-case metriek van de benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
