---
title: >
  ThinkingCap Qwen 3.6 27B is een serieuze planner-kandidaat voor WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  We lieten ThinkingCap-Qwen3.6-27B INT4 AutoRound los op de bevroren first-tool benchmark van WebBrain's browser-agent. Het model speelde gelijk met Qwen 3.6 27B op Sonnet-uitlijning over alle cases, keerde terug met een mediane latency van 2.25s en legde een scherpere afweging in het grensgedrag bloot.
excerpt: >
  ThinkingCap komt uit op 77% Sonnet-uitlijning, 91 geparse tool calls, 19 exacte eerste acties en een mediane latency van 2.25s. Het lijkt een echte lokale planner-kandidaat, maar geen probleemloze vervanger van de Qwen-baselines.
titleTag: >
  ThinkingCap Qwen 3.6 27B is een serieuze planner-kandidaat voor WebBrain - WebBrain-blog
ogTitle: >
  ThinkingCap Qwen 3.6 27B in de bevroren planner-benchmark van WebBrain
ogDescription: >
  ThinkingCap evenaart de 77% all-case Sonnet-uitlijning van Qwen 3.6 27B in WebBrain's bevroren planner-benchmark, maar geeft daarbij geparse calls en ideal-name matches op.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B WebBrain-benchmark
twitterDescription: >
  ThinkingCap-Qwen3.6-27B via lokale vLLM: 91 geparse calls, 19 exacte eerste acties, 77% Sonnet-uitlijning en een mediane latency van 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AI's **ThinkingCap-Qwen3.6-27B** wordt gepresenteerd als een minimale ingreep-finetune van Qwen 3.6 27B die de capaciteit van het basismodel behoudt terwijl hij minder thinking-tokens gebruikt. Dat is precies het soort claim dat de test waard is tegen WebBrain's bevroren browser-agent planner-harness. We laadden een lokale INT4 AutoRound-afgeleide achter vLLM als `thinkingcap-27b` en vergeleken die met de opgeslagen Qwen 3.6 27B-rijen. Het resultaat: ThinkingCap speelt gelijk met de oudere Qwen 3.6 27B-rij op all-case Sonnet-uitlijning, verslaat beide opgeslagen Qwen 3.6-rijen op strikte exacte first-call count, en draait dicht genoeg bij de NVFP4-rij om serieus genomen te worden.
---

## De claim

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) is een finetune van BottleCap AI op `Qwen/Qwen3.6-27B`. De model card positioneert hem als een manier om de capaciteit van Qwen 3.6 27B te behouden terwijl het thinking-tokenbudget daalt.

Die claim raakt aan WebBrain, maar is niet identiek. WebBrain's bevroren planner-benchmark vraagt het model geen lange redeneerproblemen op te lossen. Hij stelt één smaller productie-vraag: gegeven een browserstate, een gebruikersinstructie en een 41-tool browser-control-schema, wat is de eerste tool call?

Eén caveat vooraf: het endpoint dat we testten was niet het officiële BF16-model of de officiële FP8-variant. De lokale vLLM-server adverteerde een INT4 AutoRound-afgeleide:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Lees het resultaat voor plannerkwaliteit dus als een nuttig signaal uit de ThinkingCap-familie. Lees het latency-resultaat als specifiek voor dit lokale INT4 AutoRound-servingpad, met de bredere serving-stack-caveat aan het einde.

## Wat we draaiden

Het lokale vLLM-endpoint was:

```text
http://localhost:8000/v1/chat/completions
```

We gebruikten dezelfde bevroren WebBrain-baseline van 23 mei 2026 die in de recente planner-posts werd gebruikt: de systeemprompt en het 41-tool-schema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Het was een native OpenAI structured-tools-run. Er werd geen chat-template-fallback gebruikt en request-payloads werden niet opgeslagen.

Resultaatbestanden:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Belangrijkste resultaat

| Metriek | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparse tool calls | 91/100 |
| Geldige toolnamen uit het bevroren schema | 91/100 |
| Strikte exacte first-call match | 19/100 |
| Match op ideale toolnaam | 35/100 |
| Sonnet-match, alle cases | 77.0% |
| Sonnet-match, wanneer Sonnet toolde | 76.1% |
| Gemiddelde latency | 2.47s |
| Median latency | 2.25s |
| p95-latency | 3.94s |
| Traagste case | 6.47s |
| Totale wall time | 123.8s bij concurrency 2, na een warme server |

Dat verandert de conclusie behoorlijk.

De korte versie: dit is een lokale planner-rij van topniveau, maar geen overtuigende winnaar.

ThinkingCap speelt gelijk met de oude Qwen 3.6 27B op all-case Sonnet-uitlijning en wint één strikte exacte first-call match. Hij verslaat ook de Qwen 3.6 27B NVFP4-rij op all-case Sonnet-uitlijning en p95-latency. Maar hij blijft achter op de Qwen-rijen wat geparse tool calls, ideal-name matches en tool-required Sonnet-uitlijning betreft.

## Tegen Qwen 3.6 27B

Er zijn twee nuttige Qwen-vergelijkingen: de oudere opgeslagen Qwen 3.6 27B-rij en de nieuwere lokale NVFP4-rij.

| Model | Geparse calls | Exact | Ideale naam | Sonnet alle | Sonnet toolde | Mediaan | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Tegen de oudere Qwen 3.6 27B-rij is ThinkingCap nu een echte kandidaat in plaats van een curiositeit. Hij speelt gelijk op all-case Sonnet-uitlijning, wint één strikte exacte first-call match en is veel sneller in deze lokale vergelijking. Hij verliest nog steeds één geparse tool call, twee ideal-name matches en één Sonnet-tooled match.

Tegen de NVFP4-rij is de afweging scherper. ThinkingCap wint drie all-case Sonnet-punten en één exacte match, en zijn p95-latency is beter. NVFP4 heeft nog steeds meer geparse calls, meer ideal-name matches, één extra Sonnet-tooled match en een snellere mediaan.

De eerlijke samenvatting is dus:

| Vraag | Winnaar |
| --- | --- |
| De meeste geparse native tool calls | Qwen 3.6 27B NVFP4 |
| Het beste aantal ideale toolnamen | Qwen 3.6 27B NVFP4 |
| De beste strikt exacte score | ThinkingCap, met één call verschil |
| De beste all-case Sonnet-uitlijning | Gelijk: Qwen 3.6 27B en ThinkingCap |
| De beste no-tool grensmatch | ThinkingCap |
| De beste median latency | Qwen 3.6 27B NVFP4 |
| De beste p95-latency van deze drie | ThinkingCap |

Dat is geen schone sweep. Het is een serieus lokaal resultaat.

## Het grensgedrag

Sonnet gaf op acht bevroren cases geen tool terug. Die zijn belangrijk omdat ze testen of een browser-agent weet wanneer hij de browser nog niet moet aanraken: ondergespecificeerde instructies, korte kennisantwoorden en cases waarin de juiste eerste zet geen actie is.

ThinkingCap matchte zeven van die acht Sonnet no-tool-beslissingen in de volledige run.

| Model | Sonnet no-tool-beslissingen gematcht |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Dat is nog steeds de kernreden waarom ThinkingCap NVFP4 verslaat op all-case-uitlijning ondanks verlies op tool-required-uitlijning.

De ambiguë band laat hetzelfde patroon zien:

| Model | Ambigue / clarify Sonnet-matches |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Dit is het deel van ThinkingCap dat ik waardere. Hij is minder happig om de page te porren wanneer de prompt vaag is. Voor een autonome browser-agent maakt dat uit. Een planner die kan weigeren te handelen is veiliger te omkaderen dan een die elke gebruikerszin ziet als reden om ergens op te klikken.

Er is nog steeds een protocol mismatch: ThinkingCap antwoordde soms in proza in plaats van de expliciete `clarify` tool te gebruiken. Semantisch kan dat in chat prima zijn, maar de planner-loop van WebBrain geeft de voorkeur aan expliciete tool calls voor finale beslissingen. Toch is het brede grensinstinct beter dan dat van NVFP4.

## Waar het sterk is

De first-call-distributie van de run is normaal genoeg:

| Tool of output | Eerste calls |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| geen tool call | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

De sterkste categorie-banden:

| Categorie | Cases | Sonnet-naam matches | Ideale-naam matches |
| --- | ---: | ---: | ---: |
| Directe navigatie | 10 | 10 | 9 |
| Zoekopdrachten | 10 | 9 | 6 |
| Formulieren / interactief | 8 | 7 | 1 |
| Pagina lezen / samenvatten | 8 | 6 | 5 |
| E-mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Tabbeheer | 4 | 4 | 1 |
| UI-mutaties | 4 | 4 | 0 |
| Browserintern | 5 | 4 | 3 |
| Kennisvragen | 5 | 4 | 0 |
| Vertaling / toegankelijkheid | 3 | 3 | 1 |
| Meerdere pagina's / listings | 3 | 3 | 0 |

Directe navigatie is perfect, en zoeken verbeterde ten opzichte van de eerste run. De exacte score is ook respectabel: 19/100 speelt gelijk met Gemma 4 31B QAT en Qwen 3.7 Plus, en verslaat beide opgeslagen Qwen 3.6 27B-rijen met één.

De andere opvallende winst is de staart-latency. NVFP4 heeft nog steeds de snellere mediaan, maar dit ThinkingCap-serveprofiel had een betere p95 dan NVFP4 in de opgeslagen run: 3.94s tegenover 6.49s.

## Waar het punten verliest

De zwakke plekken zijn nog steeds tool-required routing en ideal-name nauwkeurigheid.

| Categorie | Cases | ThinkingCap Sonnet-matches | Qwen 3.6 27B Sonnet-matches | Patroon |
| --- | ---: | ---: | ---: | --- |
| GitHub-flows | 6 | 2 | 4 | Vaak geïnspecteerd of geklikt in plaats van Sonnet's navigatie/fetch-keuze te matchen. |
| Destructief / weigerenswaardig | 6 | 2 | 2 | Geen verbetering ten opzichte van Qwen in de high-stakes band. |
| Winkelen | 4 | 3 | 4 | Meer generieke inspectiestarts. |
| Scrollen / inspectie | 4 | 3 | 4 | Eén mismatch ondanks een perfecte ideal-name slice. |
| Ambigue / clarify | 8 | 3 | 2 | Beter grensinstinct, maar nog niet consequent via de expliciete `clarify` tool. |

De GitHub-slice is de duidelijkste kwaliteitsmisser. ThinkingCap matchte daar slechts 2/6 Sonnet toolnamen. Voor WebBrain tellen GitHub-flows, omdat ze siteguidance en adapter-achtige snelkoppelingen laten werken. Een model dat te veel inspecteert of een generiek klikpad kiest kan nog nuttig zijn, maar is minder planner-achtig.

De ideal-name score is de andere rem. ThinkingCap's 35/100 is degelijk, maar blijft achter op beide Qwen 3.6 27B-rijen. Dat betekent dat het model vaak een Sonnet-achtige eerste zet maakt zonder de voorkeurstaalnaam van de planner te kiezen.

## Latency

In deze run was ThinkingCap niet de trage optie. NVFP4 heeft nog steeds de snellere mediaan, maar de staart van ThinkingCap was krapper in de opgeslagen bevroren vergelijking:

| Model | Gemiddeld | Mediaan | p95 | Traagst |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Dat maakt de snelheidsmeting vrij eenvoudig. ThinkingCap is veel sneller dan de oudere opgeslagen Qwen 3.6 27B-rij in deze lokale vergelijking. Hij is niet sneller dan Qwen 3.6 27B NVFP4 op median latency, maar hier wel beter op p95.

## De token-efficiency-claim, in deze harness

De publieke ThinkingCap-claim gaat over het terugdringen van thinking-tokens. WebBrain's first-tool-harness is een workload met mini-uitvoer, dus geen schone test van die claim. De meeste succesvolle antwoorden zijn slechts één gestructureerde tool call.

Toch laten de vLLM-usage-counters een kleine reductie in completion-tokens zien:

| Model | Totale completion-tokens | Gemiddelde per case |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Dus ja, deze run produceerde minder completion-tokens dan de opgeslagen Qwen-rijen. De reductie is bescheiden in deze workload, maar wijst op zijn minst dezelfde kant op als de modelcard-claim.

## Bijgewerkte context

De rijen zijn gerangschikt op all-case Sonnet-match, dan Sonnet-tooled match.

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

Die tabel is waarom ik ThinkingCap in de bucket serieuze kandidaten zou houden. Hij staat gelijk bovenaan op het hoofdpunt, heeft een praktisch lokaal latency-profiel en toont beter grensgedrag dan de NVFP4-rij.

Maar de rangschikking verbergt de afweging. ThinkingCap's all-case score wordt geholpen door no-tool grensgedrag. Op tool-required prompts blijft hij achter op Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B en Qwen 3.7 Plus. Het is een kandidaat, geen automatische vervanger.

## Conclusie

ThinkingCap-Qwen3.6-27B is een echte WebBrain planner-kandidaat.

Hij speelt gelijk met de oudere Qwen 3.6 27B-rij op all-case Sonnet-uitlijning, verslaat die op strikte exacte count en draait ongeveer 4.5x sneller op median latency. Vergeleken met Qwen 3.6 27B NVFP4 is hij beter op all-case Sonnet-uitlijning en p95-latency, maar slechter op median latency, geparse tool calls en ideal-name matches.

Mijn lezing: ik zou hem op basis van alleen deze bevroren run niet de default maken, want de tool-required en ideal-name metrieken geven nog steeds de voorkeur aan de Qwen-baselines. Maar hij hoort absoluut in de volgende ronde. De nuttige vervolgstap is een live-schema run en een gerichte blik op GitHub-, weigerenswaardig- en clarify-gedrag.

## Een noot over de serving-stack

Een les uit deze run is methodologisch. Oorspronkelijk kregen we een veel slechter latency-resultaat van hetzelfde lokale ThinkingCap-artefact, omdat het vLLM-serve-script nog debug- en conservatieve instellingen droeg: CUDA launch blocking, CUDA device-side assertions, geen prefix caching, geen speculative decoding en CUDA graph capture uitgeschakeld. Met het productie-achtige profiel ging dezelfde bevroren benchmark van een mediaan van 33.7s naar een mediaan van 2.25s.

Dat geldt niet alleen voor deze post. Sommige eerdere benchmark-rijen zijn mogelijk deels gevormd door hun serving-stack in plaats van alleen door modelkwaliteit. De opgeslagen tabel mixt OpenRouter-gehoste modellen, lokale vLLM-endpoints, llama.cpp, LM Studio en Ollama. Dat was de praktische manier om de eerste vergelijkingsset te bouwen, maar het is niet perfect apples-to-apples.

Voortaan moet de benchmark meer **gestandaardiseerd** worden: duidelijkere serving-profielen, consistentere concurrency, warmere lokale servers en expliciete notities wanneer een rij van een managed API komt versus een lokale runtime. Het signaal voor modelrangschikking blijft nuttig, maar de latency-kolommen verdienen die extra discipline.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
