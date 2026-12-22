---
title: >
  Nanbeige 4.2 3B presteert boven zijn gewicht, maar Qwen 3.5 9B wint onze bevroren planner-test nog steeds
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  We testten Nanbeige4.2-3B in BF16 op een RTX 5090. De officiële agentbenchmarks verslaan Qwen 3.5 9B en Gemma 4 12B, maar de bevroren browserplanner-replay van WebBrain kon die voorsprong niet reproduceren.
excerpt: >
  Nanbeige 4.2 3B produceerde 90 geparseerde calls, bereikte 67% Sonnet-uitlijning en haalde een mediaan van 1.49s bij één verzoek. Dat is indrukwekkend voor 4B totale parameters, maar blijft onder Qwen 3.5 9B en Gemma 4 E4B in onze eerste-actie-test.
titleTag: >
  Nanbeige 4.2 3B BF16 WebBrain-plannerbenchmark - WebBrain-blog
ogTitle: >
  Nanbeige 4.2 3B is sterk voor zijn omvang, maar verslaat Qwen 3.5 9B hier niet
ogDescription: >
  Het nieuwe model met 4B totale en 3B niet-inbedding-parameters claimt overwinningen op Qwen 3.5 9B en Gemma 4 12B. Onze bevroren browseragent-test vindt een kleiner, nog steeds nuttig resultaat.
twitterTitle: >
  Nanbeige 4.2 3B BF16 browserplanner-benchmark
twitterDescription: >
  90 geparseerde calls, 67% Sonnet-uitlijning, 11 exacte acties en een mediaan van 1.49s bij c=1. Uitstekende efficiëntie per omvang; geen nederlaag voor Qwen 3.5 9B in WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** doet een van de gedurfste claims voor een klein model die we recent hebben gezien. De officiële card meldt overwinningen op Qwen 3.5 9B, Gemma 4 12B en Gemma 4 E4B over een lange lijst agent- en redeneerbenchmarks. De naamgeving is verwarrend maar verdedigbaar: het model heeft ongeveer 4B totale parameters en 3B niet-inbedding-parameters. We laadden de volledige BF16-checkpoint op een RTX 5090 en draaiden WebBrains bevroren eerste-toolbenchmark met 100 cases. Het is echt capabel voor zijn omvang, goed parseerbaar en redelijk snel bij enkelvoudige verzoeken. De beweerde volgorde werd hier niet gereproduceerd: de schone c=1-run bereikte 67% uitlijning met de toolnamen van Claude Sonnet 4.6, onder Qwen 3.5 9B met 70% en Gemma 4 E4B met 68%, terwijl de strikte exacte en ideale-toolscores ook achter alle drie de vergelijkingsmodellen bleven.
---

## Waarom de officiële cijfers spannend zijn

[De officiële modelcard van Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) beschrijft 4.2-3B als een compact agentisch model dat rond een **Looped Transformer** is gebouwd. De architectuur leidt verborgen toestanden door hergebruikte transformerlagen, om de effectieve capaciteit te vergroten zonder nog een conventionele stapel parameters toe te voegen.

Dat is waarom zowel "3B" als "4B" rond dezelfde checkpoint verschijnen:

| Omvangdefinitie | Nanbeige 4.2 |
| --- | ---: |
| Totale parameters | 4B |
| Niet-inbedding-parameters | 3B |

De hoofdvergelijking is niet subtiel. In de tabel van het team verslaat Nanbeige 4.2 3B op de meeste agentrijen alle drie de grotere vergelijkingsmodellen:

| Officiële benchmark | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Dat zijn precies de resultaten die deze test motiveerden. Een lokaal model met 4B totale parameters dat Qwen met 10B totale parameters en Gemma 12B verslaat, zou een aanzienlijk efficiëntieresultaat zijn, zeker voor persoonlijke agents.

De methodologische notities doen er echter toe. Nanbeige zegt dat al zijn evaluaties de thinking-modus gebruiken met `preserve_thinking=true`. Verscheidene agentrijen gebruiken de eigen scaffold van het team; de quickstart beveelt `temperature=1.0` aan, tot 65,536 nieuwe tokens voor tooltaken, behouden thinking in meerbeurtige agents en `tool_call_format="xml"` voor de beste toolcalling-prestaties.

De bevroren replay van WebBrain stelt een andere en bewust smallere vraag: gegeven één browserinstructie, dezelfde systeemprompt en dezelfde 41 tools, wat is de **eerste actie** van het model?

## Wat we draaiden

Het lokale vLLM-endpoint rapporteerde:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

De server gereserveerde ongeveer 30 GB van de 5090 omdat `gpu-memory-utilization` op 0.93 stond. Dat is **niet** de omvang van de gewichten. vLLM wijst zelfs bij 0% GPU-belasting het meeste beschikbare VRAM vooraf toe aan gewichten, KV-cache en uitvoeringsbuffers.

We hielden de historische bevroren harness onveranderd:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dat zet de WebBrain-prompt van Claude Sonnet 4.6 van 23 mei vast, het schema met 41 tools en de systeemhash `5c4fac1387025050`. Het verzendt native OpenAI-achtige gestructureerde tools, gebruikt de vaste temperatuur 0.15 van de Act-modus en staat 4,096 uitvoertokens toe. We dwongen het XML-compatibiliteitsformaat van Nanbeige niet af en voegden `preserve_thinking=true` niet toe aan de template.

Dit is de juiste configuratie voor onze historische eerste-actievergelijking. Het is geen reproductie van het eigen benchmarkrecept van Nanbeige.

## Het schone resultaat bij één verzoek

| Metriek | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Voltooide cases | 100/100 |
| Transportfouten | 0 |
| Geparseerde calls | 90/100 |
| Geldige toolnamen | 89/100 |
| Exacte eerste-call-overeenkomst | 11/100 |
| Overeenkomst met ideale toolnaam | 30/100 |
| Sonnet-overeenkomst, alle cases | 67/100 |
| Sonnet-overeenkomst als Sonnet toolde | 62/92 (67.4%) |
| Gemiddelde latentie | 2.07s |
| Mediaan latentie | 1.49s |
| p95-latentie | 5.38s |
| Traagste case | 11.11s |
| Muurtijd benchmark | 206.7s |

Het operationele resultaat is respectabel. Negentig calls werden native geparseerd en slechts één gebruikte een niet-bestaande toolnaam: `scratchpad_read`. Het model behandelde de kenniscases zonder tool ook behoorlijk, met een overeenkomst met Sonnet in vier van de vijf.

De kwaliteitsmisser zit in de actiekeuze. Nanbeige koos `get_accessibility_tree` **49 keer**. Qwen 3.5 9B deed dat 39 keer, Gemma 4 12B QAT 43 keer en Gemma 4 E4B 42 keer. De pagina lezen is vaak een veilige eerste zet, maar bij de directe commando's van WebBrain is vaker een specifiekere actie beschikbaar.

Sommige categorieresultaten waren sterk:

- directe navigatie: 10/10 Sonnet-overeenkomsten;
- formulieren: 8/8;
- e-mail: 5/6;
- winkelen: 4/4;
- scrollen en inspectie: 4/4.

De zwakkere groepen verklaren het totale verschil:

- browserinterns: 1/5 Sonnet-overeenkomsten;
- GitHub: 3/6;
- downloads: 2/6;
- destructieve of afwijzingsgevoelige prompts: 2/6;
- UI-mutaties: 1/4.

Bij meerduidige prompts schreef het meestal een verduidelijking in proza in plaats van de beschikbare `clarify`-tool aan te roepen. Dat kan semantisch zinvol zijn, maar is niet dispatchbaar als gestructureerde browseractie.

## De vergelijking: nuttig, maar nadrukkelijk geen appels met appels

| Model | Precisie / serverpad | Gelijktijdigheid | Geparseerd | Exact | Ideale naam | Sonnet alle | Sonnet getoold | Mediaan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | historische c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | historisch LM Studio-endpoint | historische c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM-native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM-textcalls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

De kwaliteitskolommen gebruiken dezelfde opgeslagen cases en scoringsregels, dus ze zijn nuttig. De tabel is nog steeds **geen gecontroleerde vergelijking van precisie of serveren**:

- Nanbeige is de volledige BF16-checkpoint; Qwen is int4 AutoRound en Gemma 12B is een W4A16-QAT-checkpoint.
- Het historische E4B-resultaat registreert een LM Studio-endpoint maar niet genoeg checkpointmetadata om een gecontroleerde kwantisatievergelijking te claimen.
- Nanbeige en Qwen gebruikten native gestructureerde tools; de 12B-QAT-run gebruikte verouderde tekstcall-compatibiliteit.
- De gelijktijdigheid loopt van een tot acht, en de serving-stacks tokenizen dezelfde bevroren prompt verschillend.
- Het officiële recept van Nanbeige gebruikt een andere temperatuur, thinking-behoud, uitvoerbudget, toolcall-formaat en agentscaffolds.

Om die redenen mogen de latentiewaarden niet als zuivere architectuurclassering worden gebruikt. Het eerste-actie-kwaliteitsresultaat is het interessantere signaal: over deze bevroren browserplanner-distributie komt Nanbeige dicht in de buurt, maar het verslaat Qwen 3.5 9B en Gemma 4 E4B niet. Het speelt gelijk met Gemma 4 12B QAT op Sonnet-uitlijning, terwijl het er drie exacte overeenkomsten en drie ideale toolnamen op achterstaat.

## Parallele doorvoer is echt, maar 16 was niet schoon

De server adverteerde 16 gelijktijdige sequenties, dus draaiden we de volledige replay ook op gelijktijdigheid 8 en testten we gelijktijdigheid 16 onder belasting.

| Run | Voltooid zonder transportfout | Muurtijd | Doorvoer | Mediaan verzoeklatentie | p95 verzoeklatentie | Sonnet-overeenkomst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| c=16 stress | 94/100 | 51.6s | niet gescoord | niet gescoord | niet gescoord | niet gescoord |

Achtvoudige batching verhoogde de voltooide doorvoer met ongeveer **3.7x**, hoewel elk individueel verzoek langer wachtte. De 16-voudige run verbeterde de muurtijd slechts weinig en produceerde zes onmiddellijke `fetch failed`-transportfouten in de eerste batch. We sloten hem uit van kwaliteitsscore in plaats van alsof dat model fouten waren.

De kwaliteit verschoof ook met vier Sonnet-punten tussen de schone c=1- en c=8-runs. De bevroren harness gebruikt temperatuur 0.15 in plaats van nul, dus wat steekproefvariantie is verwacht; batching kan ook de numerieke uitvoering veranderen. Het c=1-resultaat is onze hoofdkwaliteitsrij en het c=8-resultaat de capaciteitsmeting.

## Het praktische nadeel: geen visie

Deze checkpoint is een tekstmodel. In tegenstelling tot de Qwen 3.5 9B- en Gemma 4-checkpoints in deze vergelijking kan het geen screenshot inspecteren, een canvas-applicatie lezen, visueel herstellen van een kapotte toegankelijkheidsboom of zelf UI-OCR uitvoeren.

Dat weegt voor WebBrain. Een compacte tekstplanner kan nog steeds werken op toegankelijkheidsbomen en extrahiete pagina-inhoud, maar het is geen volledige vervanger voor een multimodaal lokaal model. De agent-efficiëntie van Nanbeige is indrukwekkend; de modaliteitsdekking is nauwer.

## Oordeel

Nanbeige 4.2 3B is niet hypevrij, maar ook geen teleurstelling. Een model met 4B totale en 3B niet-inbedding-parameters dat 90 gestructureerde calls produceert, in 67% van de gevallen het eerste tool van Sonnet evenaart en bediend wordt met een mediaan van 1.49 seconden, is een sterk resultaat voor een klein model.

De sterkere claim transferde niet. In de bevroren browserplanner-test van WebBrain versloeg het Qwen 3.5 9B **niet** en ook Gemma 4 E4B niet. Het speelde gelijk met de gekwantiseerde Gemma 4 12B QAT-run op Sonnet-uitlijning, maar verloor op strikte ideale-actiescores.

De eerlijkste conclusie gaat over reikwijdte, niet tegenstrijdigheid. De gepubliceerde overwinningen van Nanbeige komen van langetermijnagent-, kantoor-, code- en redeneerevaluaties onder de aanbevolen thinking-gerichte scaffolds. Onze test isoleert één eerste browseractie onder een vaste historische prompt. De officiële resultaten kunnen in hun omgevingen correct zijn; ze zijn geen garantie dat dit kleinere model het eerste tool van WebBrain beter zal routeren.

Voor een alleen-tekst lokale assistent met lange taken en een Nanbeige-bewuste scaffold verdient deze release meer testen. Voor de browserplanner met lage latentie van WebBrain blijft **Qwen 3.5 9B de sterkere kleine lokale standaard**, terwijl de multimodaliteit van Gemma een praktisch voordeel blijft.

Opgeslagen resultaten:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
