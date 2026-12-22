---
title: >
  Twee AI-kloven worden kleiner: Amerikaanse open weights en Chinese frontier-modellen
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Een consensusgebaseerde, kostbewuste WebBrain-plannertest van dertien OpenRouter-modellen van OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot en Tencent.
excerpt: >
  DeepSeek V4 Flash en Tencent HY3 leiden onze referentievrije eerste-actieconsensus, terwijl Gemini 3.6 Flash 100-van-100 geldige aanroepen haalt en Poolside Laguna XS een opmerkelijk goedkope Amerikaanse open-weight kandidaat wordt. De vrijgegeven Vision NVFP4-ent van GLM-5.2 verandert het modaliteitsverhaal, en Qwen 3.6 27B blijft onze praktische RTX 5090-keuze.
titleTag: >
  Benchmark van Amerikaanse open weights en Chinese frontier-modellen - WebBrain-blog
ogTitle: >
  Twee AI-kloven worden kleiner: onze plannertest met dertien modellen
ogDescription: >
  Dertien OpenRouter-modellen, 1,300 vergelijkbare aanroepen, geen referentiemodel als rechter: consensuskwaliteit, latentie, modaliteit, architectuur, aantal parameters en echte testkosten.
twitterTitle: >
  Plannertest met dertien modellen: twee AI-kloven worden kleiner
twitterDescription: >
  DeepSeek en HY3 leiden de consensus; Gemini is operationeel vlekkeloos; Laguna XS versterkt Amerikaanse open weights; Qwen 27B blijft de RTX 5090-keuze.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Twee kloven worden tegelijk kleiner.** Amerikaanse open-weight releases van Thinking Machines en Poolside maken het gesprek over goedkope, zelf-hostbare modellen eindelijk minder eenzijdig. Aan de frontier brengen Chinese labs modellen zoals Kimi K3 en GLM-5.2 veel dichter bij het operationele terrein dat Claude, Gemini, Grok en GPT innemen. We testten dertien OpenRouter-routes op dezelfde WebBrain browserplanner-payload met 100 cases en rankten ze vervolgens zonder Sonnet 5 — of welk ander enkel model dan ook — als de rechter te behandelen. Het resultaat is bemoedigend, gecompliceerd en veel nuttiger dan een leaderboard met één getal: goedkope Chinese tekstplanners leiden de eerste-actieconsensus, Gemini 3.6 Flash is uitzonderlijk schoon, de tiny-active Poolside Laguna XS is een reëel Amerikaans waardevol resultaat, Kimi K3 benadert bijna de dispatch-betrouwbaarheid van Sonnet 5, en Qwen 3.6 27B is nog steeds het model dat we in een enkele RTX 5090-workstation zouden zetten.
---

## De korte versie

We stuurden **1,300 vergelijkbare verzoeken**—100 per model—via dezelfde WebBrain Chrome planner-payload. Alle dertien resultatensets werden voltooid zonder finale API-fout. In plaats van “overeenstemming met Claude Sonnet 5” te meten, vergeleken we de genormaliseerde eerste actie van elk model met die van de andere twaalf modellen per case.

De belangrijkste bevindingen:

- **DeepSeek V4 Flash 0731 staat op plek één door exacte-actie consensus van peers**, gevolgd door Tencent HY3. Beide zijn uitzonderlijk goedkope tekst-only planners op de routes die we testten, dus dit is geen volledige browser-agent-ranking.
- **Claude Sonnet 5 blijft de schoonste dispatcher** door eenvoudigere harness-maten: 98 schema-geldige acties en 47 ideale toolkeuzes, beide de beste in de groep. Het kostte ook $7.22 voor deze replay omdat er geen prompt-cache reads werden gerapporteerd.
- **Gemini 3.6 Flash is de operationele verrassing.** Het zond 100 schema-geldige aanroepen uit, stond vierde in exacte peer-consensus, en hield een mediaan van 1.96 seconde vol terwijl het tekst, afbeeldingen, video, audio en bestanden accepteerde.
- **Poolside Laguna XS 2.1 is de Amerikaanse open-weight verrassing.** Het 33B/3B-active tekstmodel staat zevende, reageert met een mediaan van 1.15 seconde, en kostte $0.073 voor de replay. De precisie van de argumenten moet nog verbeterd worden, maar dit is niet langer een novelty-rij.
- **Kimi K3 blijft het sterkste bewijs dat de Chinese frontier-kloof kleiner wordt.** Het produceerde 97 geldige aanroepen en 44 ideale toolkeuzes, dicht bij Sonnet's 98 en 47, terwijl het op 86 cases overeenkwam met Sonnet's toolfamilie. Het was hier traag, en de geteste OpenRouter-lijstprijs was niet goedkoop.
- **MiniMax M3 blijft onze best gebalanceerde Claude-achtige value generalist**, ook al is het op deze smalle eerste-actie-meting niet het model dat het dichtst bij Sonnet staat. Het combineert een 1M-context, beeld- en video-invoer, een 23B-active MoE, een mediane latentie van 2.85 seconde en een replay-kost van $0.504.
- **GPT-5.6 heeft een twee-beurtentest nodig, geen afservering.** Luna en vooral Terra kozen vaak `get_accessibility_tree`, een voorzichtige observatiestap die deze uitsluitend-op-eerste-actie harness bestraft. Onze empirische ervaring met GPT-5.6 buiten deze harness is behoorlijk sterk; simpelweg de tree-rijen schrappen zou selectiebias introduceren.
- **Qwen 3.6 27B blijft onze keuze voor een enkele RTX 5090.** Het is het enige dense 27B-model in deze groep, is realistisch kwantiseerbaar in een 32GB consumer GPU, ondersteunt vision en video, en vermijdt per-token API-kosten. De huidige OpenRouter-rij vertoonde schema-ruwheid, dus lokale uitrol profiteert nog steeds van argumentvalidatie.

Die conclusies zijn uitrol-specifiek. Een tekst-only planner, een multimodale cloud-agent en een private agent op één GPU zijn verschillende producten. Eén globale rank verbergt meer dan hij onthult.

## Wat de dertien modellen werkelijk zijn

“Open source” wordt in modeldiscussies vaak losjes gebruikt. We gebruiken **open-weight** voor downloadbare checkpoints en houden gehoste gesloten modellen apart. De aantallen parameters hieronder komen van de modelkaarten van de labs wanneer ze openbaar zijn gemaakt; een gedachtestreep betekent dat de ontwikkelaar geen betrouwbare telling voor dat exacte model heeft gepubliceerd.

| Model | Lab / toegang | Architectuur | Totaal / actieve parameters | Inputs op de geteste route |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, VS, gesloten | Niet openbaar gemaakt | — / — | Tekst, beeld, bestand |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, open-weight | Sparse-attention MoE | 428B / ~23B | Tekst, beeld, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, VS, gesloten | Niet openbaar gemaakt | — / — | Tekst, beeld, bestand |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, VS, gesloten | Niet openbaar gemaakt | — / — | Tekst, beeld, video, audio, bestand |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, VS, gesloten | Niet openbaar gemaakt | — / — | Tekst, beeld, bestand |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, VS, open-weight | Mixed-attention MoE | 33B / 3B | **Alleen tekst** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, open-weight | MoE + MLA + DSA | 744B / 40B | **Alleen tekst op de geteste route** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, open-weight | MoE | 284B / 13B | **Alleen tekst** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, VS, gehoste preview; weights in afwachting | MoE | 276B / 12B | Tekst, beeld, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, open-weight | **Dense** | 27B / 27B | Tekst, beeld, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, open-weight | MoE | 2.8T / 104B | Tekst en beeld op deze route; officieel checkpoint is multimodaal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, VS, gesloten | Niet openbaar gemaakt | — / — | Tekst, beeld, bestand |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, open-weight | MoE | 295B + 3.8B MTP / 21B | **Alleen tekst** |

De parametertabel legt uit waarom “small” misleidend kan zijn. Laguna XS activeert slechts 3B parameters vanuit een 33B-checkpoint. Inkling Small is een 276B-totale MoE ondanks dat slechts 12B parameters actief zijn. DeepSeek activeert 13B van 284B, HY3 activeert 21B van 295B, en MiniMax M3 activeert ruwweg 23B van 428B. Kimi K3 zit in een andere infrastructuurklasse met 2.8 biljoen totaal en 104B actief. Qwen is de uitzondering in de andere richting: alle 27B dense parameters doen mee, maar het volledige model is compact genoeg om één-doos lokale inferentie praktisch te maken na kwantisatie.

Het laat ook zien waarom DeepSeek en HY3 niet zomaar tot de twee beste browsermodellen uitgeroepen kunnen worden. Hun geteste routes kregen tekstuele paginastaat en toolschemas, maar kunnen geen screenshot inspecteren. Laguna XS is ook tekst-only. De geteste OpenRouter-route van GLM-5.2 is tekst-only, hoewel een vrijgegeven Vision NVFP4-checkpoint zijn bredere uitrolverhaal verandert. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi en de GPT-5.6-routes hebben een breder invoeroppervlak. **Deze benchmark stuurde geen afbeeldingen, video, audio of bestanden naar enig model**, dus multimodaliteit is productcontext in plaats van een gescoord voordeel.

## Wat we uitvoerden

Dit was de **full-tier**, niet-bevroren plannersuite zoals die bestond op commit `7182c21f`: 100 Chrome eerste-actie cases per model, 48 beschikbare Act-tools, native gestructureerde tool-aanroepen, en geen opgeslagen verzoeklichamen. De [audit van de Ling 3.1 replay van 6 oktober](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) corrigeerde het eerdere toolaantal van 41; de gepinde bron exporteert 48 tools voor deze Act-mode cases.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

De checkout doet er toe. We draaiden de originele tien modellen op commit `7182c21f`, en spoelden de repository daarna vooruit vanaf `origin/main`. Bij het toevoegen van Laguna XS, Grok en Gemini detecteerden we dat de Chrome prompt/tool-bron veranderd was. Daarom draaiden we die drie opnieuw in een losgemaakte `7182c21f` worktree en gebruiken we alleen die `-7182` resultatmappen in de vergelijking van dertien modellen. De ruwe bestanden behouden de run-metadata; we mengen geen post-pull monsters in de ranking.

“Niet-bevroren” doet er ook toe. Eerdere WebBrain-posts gebruikten een bevroren baseline van mei 2026 en rapporteerden vaak overeenstemming met een opgeslagen Sonnet-referentie. Deze run gebruikt één gepinde code-checkout in plaats van dat historische bevroren momentopname. Het is geschikt om deze dertien runs met dezelfde payload onderling te vergelijken, niet om hun percentages in oudere bevroren tabellen te splijcen.

Tot slot is dit een eerste-actietest. Hij vraagt of een model de juiste openings-tool en -argumenten dispatcht. Hij staat een model niet toe twintig beurten te browsen, te herstellen van een voorzichtige observatie, een screenshot te interpreteren, code uit te voeren, of een plan te herzien na het zien van een toolresultaat. Dat zijn geen voetnoten; ze beïnvloeden GPT-5.6, multimodale modellen en long-horizon agentspecialisten materiëel.

## Een consensus-rank, geen Sonnet-rank

Voor elke case vergeleken we één model met elk van de andere twaalf modellen. De primaire score is het aandeel van die **1,200 paarvergelijkingen** waarin beide modellen dezelfde genormaliseerde volledige actie kozen: toolnaam plus genormaliseerde argumenten. De secundaire score vergelijkt alleen de toolnaam.

Dit is leave-one-out consensus. Sonnet levert één peer-stem wanneer een ander model gescoord wordt, net als elk ander model, en kan zichzelf niet beoordelen. Geen model wordt bevoordeeld als referentie.

| Rank | Model | Exacte-actie consensus | Toolnaam-consensus | Schema-geldig / uitgezonden | Ideale tool | Exact ideaal | Mediaan | p95 | Replay-kost |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Consensus is niet ground truth. Twaalf modellen kunnen dezelfde zwakke gewoonte delen, en een echt beter model kan om een goede reden afwijken. Daarom behoudt de tabel de deterministische ideale-tool- en exact-ideaal-kolommen van de harness. Toch is consensus een veel beter antwoord op “wat denken de modellen collectief?” dan stilzwijgend Sonnet 5 tot grondwet maken.

Het overeenstemmingssignaal is geen ruis. Alle dertien modellen kozen dezelfde toolfamilie op **30 van 100 cases**. Op 73 cases waren minstens tien van de dertien het eens. Slechts één case had een top-toolfamilie die door vijf of minder modellen werd ondersteund, en geen enkele case eindigde gelijk in meerderheid. Het gemiddelde meerderheidsaantal was 10.89 modellen van de dertien.

Sommige paar-overeenstemmingen op toolfamilie waren bijzonder sterk:

| Paar | Zelfde toolfamilie |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Dat is het kernresultaat over de frontier. Kimi K3 en Sonnet 5 kozen onafhankelijk dezelfde eerste tool op 86 van de 100 prompts. Grok en DeepSeek kozen ook 86 keer dezelfde toolfamilie, hoewel hun exacte genormaliseerde acties slechts 47 keer overeenkwamen. Toolfamilie-consensus en argumentprecisie zijn verschillende capaciteiten.

## DeepSeek en HY3 leiden; Gemini verandert het midden

DeepSeek V4 Flash is de schoonste kosten-prestatie verrassing. Het leidt de exacte-actie consensus, zendt 90 geldige aanroepen uit, komt overeen met 39 ideale toolnamen, en eindigt met een mediaan van 1.56 seconde. De volledige replay van 100 aanroepen kostte vijf cent. Zijn maximum van 39.63 seconden was een enkele uitbijter aan de staart; p95 bleef op 5.24 seconden.

HY3 is het stabielere resultaat op plek twee. Het staat 3.5 consensuspunten achter op DeepSeek, selecteert 41 ideale tools, en heeft geen schema-ongeldige output. Met $0.246 voor de replay blijft het goedkoop genoeg om achter retries of een verifier te zetten.

Sonnet stijgt naar plek drie wanneer de drie nieuwe peer-modellen de consensuspool betreden. Het bezit nog steeds de sterkste eenvoudige dispatch-rij: 98 geldige aanroepen en 47 ideale toolkeuzes. Gemini 3.6 Flash landt net daarachter op plek vier met het enige 100/100 aanroeppercantage in de groep, een mediaan van 1.96 seconde en een p95 van 3.71 seconden.

GLM-5.2 schuift naar plek vijf door exacte consensus maar behoudt de beste exact-ideaal telling van de groep met 20. Het is snel met een mediaan van 1.73 seconde en heeft een strakke p95 van 4.44 seconden. Drie aanroepen faalden op schemavalidatie omdat de accessibility-filter een los aanhalingsteken bevatte—`visible"`—wat een klein generatiedefect is met een grote productiekonsekwentie als de aanroeper de argumenten niet valideert.

DeepSeek en HY3 delen de belangrijke keerzijde: **hun geteste routes zijn tekst-only**. Ze kunnen plannen over URL's, accessibility-bomen, extracted page text en eerdere toolstatus, maar kunnen niet fungeren als WebBrain's enige model wanneer een canvas-app, grafiek, kapotte accessibility-boom of screenshot de beslissende informatie bevat. Gemini kan dat wel. De geteste route van GLM kan dat niet, maar zijn aparte Vision NVFP4-checkpoint maakt die beperking minder structureel dan hij in eerste instantie lijkt.

## Gemini 3.6 Flash en Grok 4.5

[Google's modelpagina](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) beschrijft Gemini 3.6 Flash als een productiemodel met een invoervenster van 1,048,576 tokens, tekst/beeld/video/audio/PDF-invoer, function calling, gestructureerde outputs, thinking, en preview computer use. Ons OpenRouter-monster valideert de dispatch-kant ongebruikelijk schoon: 100 uitgezonden aanroepen, 100 schema-geldige aanroepen, 36 ideale toolkeuzes, 14 exacte idealen, en geen API-fouten.

Gemini koos nog steeds `get_accessibility_tree` als eerste op 59 cases. Op zijn 41 direct-actie cases selecteerde het 36 keer de ideale tool—87.8%. Zesenveertig van zijn 59 observatieaanroepen kwamen overeen met de peer-meerderheid. Dat profiel lijkt minder op een zwakke router dan op een snel model wiens standaardbeleid het verversen van de status prefereren boven handelen. Een twee-beurtenevaluatie kan zijn schijnbare kwaliteit materiëel verbeteren, net zoals we dat voor GPT-5.6 verwachten.

[Grok 4.5](https://x.ai/news/grok-4-5) is anders. Het staat tiende op exacte consensus maar tweede op toolnaam-consensus met 79.7%. Het is meestal het eens over **wat voor soort actie** het wil nemen, en verschilt daarna in de argumenten. De route produceerde 94 geldige aanroepen, 36 ideale toolnamen, 17 exacte idealen, een mediaan van 2.61 seconde en een replay-kost van $2.274. Vijfenveertig van zijn 49 accessibility-tree aanroepen kwamen overeen met de peer-meerderheid. Het is een coherente, snelle frontier-planner, maar deze eerste-actie-argument-score ondersteunt niet dat het in de top geplaatst wordt.

## Kimi K3 is het resultaat over de frontier-kloof

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) is enorm: 2.8T totale parameters, 104B actief, 93 lagen, en een 1M-contextarchitectuur. De route voltooide 97 van de 100 cases met geldige tool-aanroepen, selecteerde 44 keer de ideale tool, en kwam op 86 cases overeen met Sonnet's toolfamilie.

Sonnet leidt nog steeds op de basis dispatch-maten—98 geldige aanroepen en 47 ideale tools—en was in dit monster meer dan drie seconden sneller op de mediaan. Kimi's mediaan van 7.54 seconde en p95 van 26.15 seconden waren de traagste in de groep. Maar het kwaliteitsverschil is niet langer categorisch. Op deze taak lijkt Kimi op een frontier multimodale peer met een slechter serving-profiel, niet op een apart modeltier.

De kosten behoeven zorgvuldige formulering. Kimi's **waargenomen replay-kost** was $1.563 tegenover Sonnet's $7.222, maar dat betekent niet dat Kimi de lagere lijstprijs had. Op testtijd listte OpenRouter Kimi op $3/$15 per miljoen invoer/uitvoer-tokens, terwijl Sonnet 5 een introductieprijs van $2/$10 had. De run van Kimi rapporteerde 91% van de prompt-tokens als cache reads; Sonnet rapporteerde er geen. De workload-factuur bevoordeelde Kimi omdat de route herhaalde tool-schema-invoer cachelde, niet omdat zijn kop-tokenprijs lager was.

Dat onderscheid is precies waarom we zowel prijs als waargenomen kosten opnemen.

## MiniMax M3: nog steeds de best gebalanceerde Claude-achtige value generalist

Onze subjectieve productvisie geeft nog steeds de voorkeur aan MiniMax M3 als de meest aantrekkelijke **Claude-achtige value generalist** in deze set. Dat is niet hetzelfde als beweren dat hij deze tabel won.

De gemeten eerste-actiegegevens maken M3 niet tot het model dat het dichtst bij Sonnet 5 staat. Ze kozen op 69 cases dezelfde toolfamilie en op 49 dezelfde genormaliseerde actie. Kimi, GLM, HY3 en DeepSeek hadden in deze run allemaal een hogere toolfamilie-overeenstemming met Sonnet.

M3's zaak is breder:

- 428B totale parameters maar slechts ongeveer 23B actief per token;
- tekst-, beeld- en video-invoer op de geteste route;
- ongeveer een miljoen tokens context;
- mediane latentie van 2.85 seconde;
- 89 uitgezonden aanroepen, 86 schema-geldig;
- een waargenomen replay-kost van $0.504.

Drie schema-fouten verhinderen een onvoorwaardelijke aanbeveling: een ongeldige `extract_data`-enum, object-waardige `clarify`-opties waar strings vereist waren, en een ongeldige `press_keys`-toets. Die zijn repareerbaar met validatie en opnieuw proberen. Belangrijker is dat M3 een veel breder capaciteitsoppervlak levert dan de tekst-only leiders, terwijl het ongeveer een derde kost van Kimi's waargenomen replay en zijn mediane respons 2.6 keer sneller teruggeeft.

Dus de evidence-based formulering is: **M3 is niet de consensuswinnaar en stond op eerste acties niet het dichtst bij Sonnet, maar het blijft onze beste algehele balans van Claude-achtig agentgedrag, multimodaliteit, latentie, context en gehoste kosten.** Langere trajecten, prozakwaliteit, visueel werk en herstelgedrag vereisen een andere benchmark.

## GPT-5.6 is voorzichtig, niet simpelweg falend

De ruwe rank zet GPT-5.6 Luna en Terra onderaan. Zo voelen ze zich niet in breder gebruik. In ons eigen empirische, dagelijkse werk presteert GPT-5.6 zeer goed—vaak uitstekend—zodra het de status kan inspecteren, toolresultaten kan ontvangen en een traject kan voortzetten. Die observatie is anekdotisch in plaats van een benchmarkscore, maar het is belangrijke context voor het interpreteren van een harness die precies stopt bij het eerste verzoek van het model om meer status.

| GPT-5.6-route | `get_accessibility_tree` eerst | Direct-actie cases | Ideale tool onder directe acties | Exact ideaal onder directe acties |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

De ideale eerste actie van de suite is nooit `get_accessibility_tree`; het verwacht dat het model handelt vanuit de status die al in de prompt aanwezig is. GPT-5.6 vraagt vaak toch om een verse accessibility-snapshot. Andere modellen zijn het daar vaak mee eens: Luna's observatiestap kwam op 43 van zijn 54 tree-aanroepen overeen met de peer-meerderheid. Terra's kwam op 46 van 80 overeen. Gemini kwam op 46 van 59 overeen, en Grok op 45 van 49. Tree-eerst voorzichtigheid is niet uniek voor OpenAI; dit testontwerp beloont systematisch modellen die onmiddellijk handelen.

Zouden de cijfers verbeteren als we die rijen stripten? Mechanisch, ja: Luna's ideale-tool-percentage wordt 69.6% op de 46 cases waar het een directe actie koos, en Terra's wordt 60% op 20. Maar dat is **de cases selecteren nadat je het antwoord van het model hebt gezien**. Het beloont lage dekking en onthult niet wat beide modellen zouden doen na het ontvangen van de tree.

De correcte vervolgstap is een observatie-tolerante twee-beurtenevaluatie:

1. accepteer `get_accessibility_tree` als een voorlopige leesstap;
2. geef een deterministisch of echt tree-resultaat terug;
3. score de volgende actie, totale latentie, totale tokens, en of de extra observatie de beslissing veranderde.

Er is ook een API-mismatch die de moeite van het openbaar maken waard is. [OpenAI's reasoning-gids](https://developers.openai.com/api/docs/guides/reasoning) zegt dat reasoning-modellen betere intelligentie en prestaties bereiken via de Responses API dan via Chat Completions, en raadt aan om reasoning-items doorheen function calls door te geven. We testten OpenRouter's Chat Completions-compatibele `openai/gpt-5.6-luna-pro` en `openai/gpt-5.6-terra-pro` routes, gebruikten geen expliciete reasoning-effort-override, en stopten bij de eerste actie. De lage rank is reëel voor **deze slot**; het is geen bewijs dat GPT-5.6 slecht presteert in een complete agent of in de directe OpenAI-stack. Onze empirische ervaring wijst in de tegenovergestelde richting.

Luna is niettemin interessant. OpenAI positioneert het Luna-tier voor efficiënt hoogvolume werk, en zijn OpenRouter-route kostte slechts $0.228 voor alle 100 aanroepen. Als de twee-beurtentest die voorzichtige observaties omzet in goede acties, zou Luna een van de zuinigste gehoste planners in de set kunnen worden.

## Betrouwbaarheid: perfecte API-levering is geen perfecte tool-levering

Alle dertien vergelijkbare resultatensets voltooiden elk HTTP-verzoek zonder finale API-fout. Dat is ongebruikelijk schoon. Dispatch op toolniveau was minder uniform.

| Model | Geen tool uitgezonden | Schema-ongeldige aanroepen | Belangrijkste defect |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Meestal geciteerde of misvormde accessibility `filter`; één ongeldige toets |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Ongeldige enum-/options-/key-waarden |
| GLM-5.2 | 11 | 3 | Los aanhalingsteken in accessibility-filter |
| Poolside Laguna XS 2.1 | 11 | 1 | Ongeldige `press_keys`-toets |
| Inkling Small | 16 | 0 | — |

“Geen tool” is geen API-fout. Het betekent dat het model in proza antwoordde of stopte zonder een gestructureerde actie te dispatchen. Afhankelijk van de prompt kan dat een verstandige grensbehavior zijn. Een schema-ongeldige actie is anders: de intentie mag voor een mens voor de hand liggend zijn, maar een strikte agent kan hem niet veilig uitvoeren.

Qwen's negen validatiefouten zijn de grootste operationele waarschuwing in de suite. De meeste zijn varianten van een geciteerd `visible` accessibility-filter, wat suggereert dat één compacte adapter-side reparatie een groot deel van de rij kan redden. Zolang die reparatie er niet is, moet de agent valideren, alleen ondubbelzinnige waarden normaliseren, en opnieuw proberen in plaats van misvormde argumenten naar de browser door te geven.

## Kosten: lijstprijs en workload-prijs vertellen verschillende verhalen

Dit waren de OpenRouter-lijstprijzen die op testtijd zichtbaar waren, gevolgd door de daadwerkelijke som van `usage.cost` in de opgeslagen responsen. Prijzen kunnen veranderen, en provider-routing of cache-beleid kan veranderen zelfs wanneer een model-slug dat niet doet.

| Model | Invoer / uitvoer per 1M tokens | Prompt-tokens gerapporteerd gecachet | Werkelijke kost van 100 aanroepen |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 introductieprijs | **0%** | **$7.222** |

De dertien vergelijkbare replays kostten **in totaal $17.065**. Sonnet alleen stond voor 42.3% van die factuur. DeepSeek leverde de hoogste exacte-consensus-score voor 0.7% van Sonnet's waargenomen kosten, maar die verhouding hangt sterk af van DeepSeek's cache-read-aandeel van 96.8% en Sonnet's nul.

De praktische kostlessen zijn smaller:

- DeepSeek is verbazingwekkend goedkoop voor herhaalde-schema tekstplanning op deze route.
- Laguna XS is bijna net zo opvallend: de tweede goedkoopste replay, een mediaan van 1.15 seconde, en een echt concurrerende consensus-rij.
- HY3's lage lijstprijs werkt zelfs zonder een enorm gerapporteerd cache-voordeel.
- Luna is een geloofwaardige budget-route als een twee-beurten observatieflow zijn gedrag valideert.
- Gemini combineert het enige 100/100 geldige-aanroepresultaat met volledige invoer-multimodaliteit tegen een workload-kost in het midden van de tabel.
- M3 bezet een nuttig midden: goedkoop, multimodaal, en sneller dan Kimi.
- Grok is snel en coherent op toolfamilieniveau, maar zijn replay van $2.274 kocht hier geen top-tier exacte-actie consensus.
- Kimi's waargenomen factuur was veel lager dan Sonnet's, maar zijn lijstprijs was hoger onder Sonnet's tijdelijke introductieprijs.
- Lokale Qwen heeft hardware- en elektriciteitskosten, maar geen gefactureerde API-tokenfactuur en geen provider-side datapad.

## GLM-5.2 Vision is een echte ecosysteemwinst

De OpenRouter-route `z-ai/glm-5.2` in deze test is tekst-only. Maar [Baseten's GLM-5.2-Vision-NVFP4-checkpoint](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) is belangrijker dan een speculatieve “vision komt misschien”-voetnoot. Het is een vrijgegeven, bevraagbaar vision-language-artifact dat Kimi-K2.6's MoonViT-3d-toren via een nieuw getrainde PatchMerger-projector van 49.5M parameters op de bevroren GLM-5.2 tekstbackbone vastzet. De kaart zegt dat noch de GLM-backbone van 744B totaal/40B actief, noch de vision-toren, gewijzigd zijn.

Dat is een significante winst voor het ecosysteem van GLM. Het checkpoint heeft een standaard OpenAI multimodaal-voorbeeldbericht, een maximaal context van 1M, MIT-licensing, en klaar SGLang/Baseten uitrolbestanden. Het demonstreert dat een sterke tekst-only reasoning-backbone gezichtsvermogen kan krijgen zonder het hele model opnieuw te trainen.

De uitrol is nog steeds infrastructuurschaal: ruwweg **466GB**, alleen Blackwell, met 8×B200 voor 1M context of 4×B200 voor 256K. Het is niet de OpenRouter-route die we scoren, niet een enkel-RTX-5090-model, en we hebben zijn vision-benchmark niet uitgevoerd. Het krijgt daarom geen numerieke eer in de tabel.

DeepSeek V4 Flash en HY3 verliezen productbreedte tegenover GLM in dit opzicht: hun geteste routes zijn tekst-only en we hebben geen equivalent vrijgegeven vision-checkpoint om naar te wijzen. De GLM-methode suggereert dat een vergelijkbare bevroren-backbone vision-ent technisch mogelijk zou kunnen zijn voor hen. Dat is een afleiding, geen shipped capability. Zolang een checkpoint en evaluatie niet bestaan, bezit GLM dit ecosysteemvoordeel.

## Amerikaanse open weights zijn terug in het gesprek

Laguna XS 2.1 maakt de Amerikaanse open-weight claim veel concreter. [Poolside's modelkaart](https://huggingface.co/poolside/Laguna-XS-2.1) beschrijft een 33B-totale, 3B-actieve MoE met 40 lagen, 256 experts plus één gedeelde expert, 262K context, downloadbare kwantisaties, en lokale operatie op een Mac met 36GB RAM. In onze run met dezelfde payload staat het zevende in exacte consensus, produceert het 88 schema-geldige aanroepen, reageert het met een mediaan van 1.15 seconde, en kost het $0.073.

Dat is een opmerkelijk efficiënte rij. Het is slechts een tekst-naar-tekst coding-specialist, kiest 31 keer de ideale tool, en bereikt slechts vijf exacte ideale acties. Eén `press_keys`-argument is schema-ongeldig. Dus Laguna XS is geen universeel browsermodel of een argument-precision-kampioen. Het is echter het eerste compacte Amerikaanse open-weight model in dit cohort dat tegelijkertijd concurrerend, snel, lokaal plausibel en bijna gratis te hosten is.

Inkling Small staat elfde in exacte consensus, zendt 84 tool-aanroepen uit, en is geen score-kampioen. Zijn betekenis is een ander capaciteitsoppervlak: een 276B-totale/12B-actieve open-weight preview met tekst-, beeld- en audio-invoer, een mediane latentie van 1.05 seconde op de geteste gehoste route, en een replay-kost van $0.243. Thinking Machines zegt dat het de volledige weights zal vrijgeven nadat het testen voltooid is.

Het staat ook niet alleen. Onze eerdere [full-size Inkling-test](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) bevestigde beeld- en audio-invoer en vond een zeer parsebaar, breed model. Poolside's [Laguna S 2.1-test](/blog/poolside-laguna-s-openrouter-planner-benchmark/) toonde een buitengewoon goedkoop 118B-A8B Amerikaans codingmodel, terwijl [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) een groot deel van S's no-tool-probleem oploste op 225B-A23B.

De oudere Laguna S- en M.1-rijen kwamen van de bevroren suite en mogen niet numeriek in deze consensus-tabel ingevoegd worden. Laguna XS is anders: we draaiden het opnieuw op de exacte `7182c21f` payload die hier gebruikt wordt, dus zijn zevende plaats is direct vergelijkbaar. Zes maanden geleden werd het gesprek over goedkope open-weight agents gedomineerd door Qwen, MiniMax, Tencent, DeepSeek, StepFun en Z.ai. Thinking Machines en Poolside geven Amerikaanse ontwikkelaars nu geloofwaardige downloadbare opties op verschillende schalen en met verschillende modaliteitsafwegingen.

De kloof wordt kleiner. Ze is **niet gesloten**. Chinese open-weight modellen bezetten de eerste twee posities en zes van de top negen, terwijl Kimi de sterkste open-weight multimodale frontier-rij levert. Maar Poolside heeft nu een $0.073 Amerikaans model dat tussen MiniMax M3 en Kimi K3 staat op exacte peer-consensus. Dat zou moeilijk voor te stellen zijn geweest op de goedkope-agentmarkt slechts een paar modelgeneraties geleden.

## Chinese frontier-modellen dichten een andere kloof

De tweede kloof is tussen Chinese labs en de toonaangevende gesloten Amerikaanse frontier-API's. Deze test levert drie verschillende soorten bewijs:

1. **Kimi K3 benadert bijna Sonnet's dispatch-betrouwbaarheid** en komt op 86% van de cases overeen met zijn eerste tool, terwijl het open-weight en multimodaal blijft.
2. **GLM-5.2 leidt elk model op exact-ideaal aantal**, staat vijfde in peer-consensus, en heeft nu een geloofwaardig vrijgegeven pad naar vision—ook al is de hier geteste OpenRouter-route tekst-only en vertoont het drie schema-fouten.
3. **DeepSeek V4 Flash en HY3 zetten sterke planner-overeenstemming om in commodity-geprijsde inferentie**, opnieuw met de tekst-only beperking.

Dat is convergentie, niet equivalentie. Sonnet heeft nog steeds de beste telling van ideale toolnamen. Gemini is het enige model met 100 geldige aanroepen en staat vierde; Grok is snel en heeft 79.7% toolfamilie-consensus. GPT-5.6 wordt ondergemeten door dit één-beurt-ontwerp en presteert veel beter in ons empirische meerstapsgebruik. Vision, audio, computer-use-trajecten, coding-herstel, veiligheidsbegrenzingen, meertalige proza en provider-betrouwbaarheid kunnen allemaal een uitrolkeuze omkeren.

Toch is “Chinese modellen zijn goedkoper maar duidelijk een tier achter” niet langer een nuttige standaard. Bij eerste-actieplanning zijn de toonaangevende Chinese open-weight routes peers met distincte modaliteits- en serving-afwegingen. Kimi K3 en GLM-5.2 maken de frontier-kloof zichtbaar kleiner; DeepSeek en HY3 maken de economie moeilijker voor elke gehoste concurrent.

## Wat we voor elke taak zouden uitrollen

| Uitrolbehoefte | Onze keuze uit deze groep | Waarom |
| --- | --- | --- |
| Goedkoopste gehoste tekststatus-planner | **DeepSeek V4 Flash** | Hoogste exacte consensus, mediaan 1.56s, replay $0.050 |
| Voorzichtig tekst-only alternatief | **Tencent HY3** | Tweede consensus-rank, 41 ideale tools, schoon schema, lage lijstprijs |
| Gesloten multimodale dispatch-betrouwbaarheid | **Claude Sonnet 5** | 98 geldige aanroepen en 47 ideale toolkeuzes |
| Snelle gesloten multimodale loop | **Gemini 3.6 Flash** | 100 geldige aanroepen, vierde consensus-rank, mediaan 1.96s, brede invoermodaliteiten |
| Open-weight multimodale frontier | **Kimi K3** | 97 geldige aanroepen, 44 ideale tools, 86% tool-overeenstemming met Sonnet |
| Best gebalanceerde Claude-achtige value generalist | **MiniMax M3** | Beeld/video, 1M context, 23B actief, goede latentie en waargenomen kosten |
| Compact Amerikaans open-weight tekst/coding-planner | **Poolside Laguna XS 2.1** | 33B/3B actief, mediaan 1.15s, replay $0.073, lokale kwantisaties |
| Open-weight vision op infrastructuurschaal | **GLM-5.2 Vision NVFP4** | Echte vrijgegeven vision-ent, maar vereist 4–8 B200 GPU's en werd hier niet gescoord |
| Audio-bekwame preview-route | **Inkling Small** | Tekst, beeld en audio met een 276B-totale/12B-actieve MoE-voetafdruk; weights in afwachting |
| Hoogvolume-route om in twee beurten te hertesten | **GPT-5.6 Luna** | Zeer lage lijstprijs; directe acties waren vaak verstandig nadat voorzichtige observatie was uitgesloten |
| Eén RTX 5090, privaat en offline | **Qwen 3.6 27B gekwantiseerd** | Dense 27B, multimodaal, praktische lokale uitrol op 32GB-klasse |

De laatste rij verdient nadruk. **Qwen 3.6 27B is nog steeds het beste model in deze set om op een consumer RTX 5090-box te draaien.** Dit nieuwe Qwen-resultaat gebruikte OpenRouter, niet onze lokale GPU, dus zijn latentie is geen hardwarevergelijking. De hardware-aanbeveling put ook uit onze eerdere [lokale Qwen 3.6 27B NVFP4 planner-run](/blog/qwen36-27b-nvfp4-planner-benchmark/), waar het model een mediaan van 1.76 seconde bereikte met native gestructureerde tools.

Het model is niet perfect. De gehoste full-suite-rij heeft negen schema-ongeldige aanroepen, en een dense 27B-model heeft een kwantisatie van 4-bit-klasse nodig in plaats van BF16 om bruikbare ruimte op een 32GB GPU over te laten voor KV-cache en concurrentie. Maar geen enkele 284B–2.8T MoE in deze tabel is een realistisch enkel-kaart-alternatief. Qwen geeft wat gehoste frontier-kwaliteit op in ruil voor privacy, offline beschikbaarheid, voorspelbare marginale kosten, multimodaliteit, en een uitrol die een individu werkelijk kan bezitten.

## Conclusie

Deze benchmark produceert niet één universele winnaar. Hij produceert een veel interessantere kaart.

DeepSeek V4 Flash en Tencent HY3 leiden de referentievrije eerste-actieconsensus, maar hun geteste routes zijn tekst-only. Claude Sonnet 5 blijft de ideale-tool-leider tegen de hoogste waargenomen replay-kost. Gemini 3.6 Flash is vierde met een perfect 100-aanroep validiteitsrij en brede multimodaliteit. GLM-5.2 is vijfde, leidt exact-ideale acties, en wint een groot ecosysteemvoordeel door Baseten's vrijgegeven Vision NVFP4-ent. Kimi K3 staat dicht genoeg bij Sonnet op dispatch-gedrag om Chinese frontier-convergentie concreet te maken, al is het trager en niet goedkoop tegen lijstprijs. MiniMax M3 blijft onze best gebalanceerde Claude-achtige multimodale value generalist.

Het voorzichtige tree-eerst gedrag van GPT-5.6 vereist een eerlijke twee-beurtentest voordat iemand een brede capaciteitsconclusie trekt. Dit is niet diplomatieke vulling: GPT-5.6 presteert zeer goed in ons empirische meerstapsgebruik, en OpenAI raadt expliciet de Responses API boven Chat Completions aan voor verbeterde intelligentie en prestaties van reasoning-modellen. Het eerste-actie-resultaat identificeert een mismatch in harness-beleid die het testen waard is, niet een vonnis over de modelfamilie.

De geopolitieke conclusie moet even precies zijn. **De Amerikaanse en Chinese open-weight ecosystemen komen dichter bij elkaar** omdat Laguna XS nu zevende staat als een 33B/3B-actieve, $0.073 tekstplanner en Inkling multimodale breedte levert. Het Chinese ecosysteem leidt nog steeds deze specifieke planner-tabel en heeft de sterkere open-weight multimodale frontier. Tegelijkertijd **dichten Chinese labs de frontier-model-kloof**: Kimi K3 nadert Sonnet's betrouwbaarheid van acties, terwijl GLM, DeepSeek en Tencent sterk plannen dramatisch goedkoper maken. Gemini's uitstekende rij op plek vier en Grok's hoge toolfamilie-consensus tonen aan dat het gesloten Amerikaanse veld niet stilstaat.

Kies voor een gehoste systeem op modaliteit, latentie, cache-gedrag en tool-betrouwbaarheid—niet op nationaliteit of één benchmarkgetal. Voor een consumer workstation is het antwoord simpeler: **Qwen 3.6 27B blijft het meest overtuigende model hier voor een enkele RTX 5090.** Het is niet het grootste of het hoogst scorende route. Het is het model waarvan capaciteit, modaliteit, eigendom en hardwarevereisten samenkomen in een machine die mensen werkelijk onder een bureau kunnen zetten.

## Ruwe resultaten

De vastgelegde resultatmappen zijn:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

De afgeleide referentievrije ranking, token-totalen, latentie-percentielen en kost-sommen zijn opgeslagen in:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Er worden geen verzoeklichamen of API-sleutels in die bestanden opgeslagen.

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
