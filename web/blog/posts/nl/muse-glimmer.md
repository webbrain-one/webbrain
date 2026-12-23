---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Meta's open 30B Muse Glimmer verslaat elk budget-Qwen-model in de browser-vision-benchmark van WebBrain en komt daarna boven GPT-5.6 Luna uit op vergelijkbare first-action planner-metrieken—maar dan met veel tragere hosted inferentie.
excerpt: >
  Muse Glimmer haalt 73 strict vision-passes en een gemiddelde rubric-score van 93.3%, voor op het veld budget-Qwen-modellen. Bij text planning zendt het 95 schema-geldige tool calls uit, kiest 34 ideale tools en staat boven GPT-5.6 Luna op de gezamenlijke deterministische maten—maar de mediaan van 8.67 seconden laat veel snelheid liggen.
titleTag: >
  Muse Glimmer - WebBrain-blog
ogTitle: >
  Muse Glimmer: Meta's 30B-model getest op browser vision en toolgebruik
ogDescription: >
  300 WebBrain-cases over screenshots, eerste acties en multi-turn recovery. Muse verslaat budget-Qwen-vision en komt boven GPT-5.6 Luna uit op gezamenlijke planner-metrieken.
twitterTitle: >
  Muse Glimmer: 73/100 browser vision, boven Luna op planner dispatch
twitterDescription: >
  Meta's open 30B VLM verslaat ons budget-Qwen-visionveld, zendt 95 geldige tool calls uit en toont uitstekende stale-state recovery—maar hosted latentie is de haak.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Meta's Muse Glimmer is het eerste model in deze prijs- en hardwareklasse dat er in beide helften van het werk van WebBrain echt sterk uitziet.** Op onze suite van 100 browser-vision-cases scoorde het open 30B-model 73 strict passes en een gemiddelde rubric-score van 93.3%—beter dan elk model in onze recente budget-Qwen-sweep. Op de text planner met 100 cases gaf het 95 schema-geldige tool calls terug en versloeg het GPT-5.6 Luna op zowel het aantal ideal-tool-keuzes als het aantal exacte idealen. De afweging is snelheid: OpenRouter nam gemiddeld 16.1 seconden per screenshot en 8.67 seconden op de mediaan voor eerste acties. Muse Glimmer is capabel, goedkoop, open-weight en ongebruikelijk compleet. Op de route die wij testten is het niet snel.
---

## Het korte oordeel

We stuurden **300 benchmark-cases** naar `meta/muse-glimmer-30b` via OpenRouter op 25 augustus 2026:

| Suite | Cases | Kernresultaat | Latentie | Waargenomen kosten |
| --- | ---: | --- | ---: | ---: |
| Browser vision | 100 | **73 strict passes**, gemiddelde rubric 93.3% | gemiddeld 16.15s | $0.098 |
| First-action text planner | 100 | **95 geldige tool calls**, 34 ideale tools, 11 exacte idealen | mediaan 8.67s | $0.240 |
| Multi-turn scenario's | 100 | **41 ideaal / ideaal-naam**, 57 overig, 2 anti-pattern | — | — |

Onze praktische leeswijze is eenvoudig:

- **Visionkwaliteit is uitstekend voor het budgetsegment.** Muse overtreft het beste Qwen-resultaat met vier strict passes en 1.4 rubric-punten.
- **Text planning staat boven GPT-5.6 Luna op de gezamenlijke deterministische maten.** Muse heeft meer geldige calls, meer ideale toolnamen en bijna vier keer zoveel exacte idealen.
- **Recovery is wisselend maar reëel.** Muse scoorde 9/10 op stale-reference recovery en 5/8 op de beschermde prompt-injection-set na retry-substitutie, maar slechts 2/10 op door CSP geblokkeerde evaluatie en 0/10 op counter-polarity.
- **Latentie is de belangrijkste zwakte.** Muse was 3.5 keer trager dan Qwen3-VL-32B Instruct op vision en trager dan Luna op text first actions.

Dit is een veel beter resultaat dan “één model dat technisch zowel tekst als afbeeldingen kan accepteren”. Muse is in beide modaliteiten concurrentieel. Niet het capaciteitsvlak, maar het servingprofiel voorkomt een automatische aanbeveling.

## Wat Muse Glimmer is

[De modelkaart](https://huggingface.co/meta-models/Muse-Glimmer-30B) van Meta beschrijft Muse Glimmer als een dense causale model met 30 miljard parameters en een speciale perception-encoder, gedestilleerd uit Muse Spark en ontworpen voor autonome agents op consumentenhardware. De weights zijn vrijgegeven onder Apache 2.0, met officiële BF16-, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF)- en ExecuTorch-varianten.

Die positionering sluit ongebruikelijk goed aan bij de workload van WebBrain: multimodaal begrijpen, gestructureerd toolgebruik, meerstapsredeneren en foutherstel in één lokaal in te zetten model. De OpenRouter-route biedt een context van 131,072 tokens. Ten tijde van de test was de laagste genoemde routeprijs **$0.30 per miljoen input tokens en $1.10 per miljoen output tokens**; providerspecifieke prijzen kunnen hoger liggen.

Het model is dense, dus “30B” betekent iets anders dan de 30B-A3B MoE van Qwen. Muse voert zijn volledige taalachtergrond uit in plaats van per token ruwweg 3B gerouteerde parameters te activeren. Dat verklaart deels waarom een Qwen MoE dramatisch sneller kan zijn, ook al suggereren de namen een vergelijkbare schaal. Het betekent ook dat het officiële gekwantiseerde lokale pad van Muse centraal staat in het productverhaal: de hosted route is handig, maar niet per se de inzet die het model op zijn best laat zien.

## Wat we draaiden

De vision-run gebruikte het productie-screenshotcontract van WebBrain: dezelfde 100 browserscreenshots, een vast systeemprompt met zes secties, temperatuur 0, maximum 800 tokens, deterministische gewogen checks en critical-fact gating zoals in onze [budget-Qwen-vergelijking](/blog/qwen-budget-vision-openrouter).

De text-run gebruikte de huidige WebBrain Chrome planner payload op full tier: 100 first-action-cases, native gestructureerde tools, Act-temperatuur 0.15 en geen reasoning-effort override. Eén request faalde in transport bij de oorspronkelijke pass; de geïsoleerde retry daarvan gaf een geldige tool call terug. We substitueren die retry in de metingen hieronder.

De scenario-run gebruikte 100 geseede multi-turn-histories die bad-URL loops, toolfouten, CSP-fouten, truncatie, counter polarity, stale references, modegrenzen, tweetalige interactie en prompt injection bestrijken. Drie transportfouten en één leeg antwoord gaven allemaal geldige resultaten bij geïsoleerde retry. De samengevoegde cijfers substitueren die vier retry-resultaten terwijl de originele rundirectory's behouden blijven.

Er is geen API key opgeslagen in de resultaatbestanden.

## Vision: 73 strict passes, met een sterke vloer op moeilijke cases

Muse scoorde op elke case en gaf geen API-fout terug:

| Moeilijkheidsband | Strict passes | Gemiddelde rubric | Gemiddelde latentie |
| --- | ---: | ---: | ---: |
| Makkelijk | 15 / 20 | 94.2% | 11.9s |
| Basis | **16 / 20** | **96.3%** | 13.9s |
| Intermediair | 14 / 20 | 90.6% | 11.8s |
| Gevorderd | 15 / 20 | 92.1% | 30.1s |
| Moeilijk | 13 / 20 | 93.2% | 13.1s |
| **Totaal** | **73 / 100** | **93.3%** | **16.15s** |

De vorm doet er net zo toe als het totaal. Muse zakt in geen enkele band onder 65% strict succes en de gemiddelde rubric van de challenging-band blijft boven 93%. Het herstelde vaak het merendeel van de feiten, zelfs wanneer één critical check een strict pass verhinderde.

Vier categorieën waren perfect: toastmeldingen, consent banners, grafieken lezen en datatabellen. Authenticatie, zoeken, dashboards, e-mail opstellen, kanban, agenda's, kaarten, foto's, security challenges en onzekerheidscalibratie landden allemaal op 80% strict succes.

De zwaktes zijn bekend:

| Categorie | Strict succes | Gemiddelde rubric |
| --- | ---: | ---: |
| Form validatie | **20%** | 76.0% |
| Modal overlays | **20%** | 85.5% |
| Occlusie en contrast | 40% | 88.0% |
| Checkout | 60% | 92.0% |
| Laadstatus | 60% | 88.7% |
| Meertalige OCR | 60% | 92.7% |

Form validatie en modal overlays waren ook de gedeelde blinde vlekken van het budget-Qwenveld. Muse verbetert de totale score zonder de faalwijzen weg te nemen die er het meest toe doen wanneer een browser agent geblokkeerd wordt door een dialoog of een veld met een kleine inline fout moet verbinden.

## Visionvergelijking: Muse verslaat het budget-Qwenveld

De eerdere [sweep over zes Qwen-modellen](/blog/qwen-budget-vision-openrouter) gebruikte dezelfde corpus van 100 cases en hetzelfde productie-screenshotcontract. Muse toevoegen levert een duidelijke kwaliteitswinnaar op:

| Model | Strict passes | Gemiddelde rubric | Gemiddelde latentie | Output tokens | Kosten / 100 cases |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse koopt vier passes ten opzichte van dense Qwen3-VL-32B Instruct en vijf ten opzichte van Qwen's 30B-A3B Instruct. Het produceert ook de beste gemiddelde rubric-score. Dit is geen afrondingsartifact: Muse staat in beide kwaliteitskolommen boven beide Qwen-leiders.

De prijs is tijd en tokens. Muse zendt 2.5 keer zoveel output tokens uit als Qwen3-VL-32B Instruct, kost ongeveer 4.4 keer zoveel voor de replay en duurt 3.5 keer zo lang per screenshot. Tegenover de MoE 30B-A3B is Muse meer dan zeven keer trager.

Dus de deploymentkeuze is niet “Muse wint”. Ze is:

- **Maximale screenshotkwaliteit in het budgetsegment:** Muse Glimmer.
- **Beste balance tussen snelheid en kwaliteit voor interactief werk:** Qwen3-VL-30B-A3B Instruct.
- **Bijna Muse-kwaliteit voor een kwart van de kosten:** Qwen3-VL-32B Instruct.
- **Eén open model voor vision plus serieus agentisch textgedrag:** Muse Glimmer heeft hier het sterkste bewijs.

## Text planning: capabel, voorzichtig en traag

De first-action-run lijkt veel op de vision-run: sterke outputdiscipline, hoog gebruik van reasoning tokens en een lange latentiestaart.

| Maat | Muse Glimmer |
| --- | ---: |
| Voltooide antwoorden na retry | 100 / 100 |
| Gestructureerde tool calls | 95 |
| Schema-geldige tool calls | **95 / 95** |
| Ideale tool-naamovereenkomsten | **34** |
| Exacte ideale acties | **11** |
| `get_accessibility_tree` eerst | 51 |
| Direct-action-cases | 49 |
| Mediaan / p95 latentie | 8.67s / 26.63s |
| Prompt / completion tokens | 2.54M / 22.0K |
| Reasoning tokens | 16.6K |
| Prompt tokens gerapporteerd als cached | 97.6% |
| Waargenomen kosten voor 100 cases | $0.240 |

De 95-van-95 schemarij is belangrijk. Muse koos niet louter herkenbare tools; elke uitgezonden call valideerde tegen exact de tooldefinitie die bij het request was opgeslagen. Dat is operationeel schoner dan een model dat conceptueel de juiste keuze maakt maar een ongeldige enum of een misvormde key aanlevert.

Muse is ook voorzichtig. Het vraagt in 51 cases om een verse accessibility tree, hoewel de benchmark een onmiddellijke actie verwacht vanuit de status die al in het prompt aanwezig is. Dit is bijna precies het gedrag van GPT-5.6 Luna: Luna vroeg de tree 54 keer op. Een first-action-harness straft beide modellen af voor een read-before-act-beleid dat in een echte lus van twee beurtjes goed kan werken.

## Textvergelijking: Muse staat boven Luna

Onze [benchmark van dertien Amerikaans-Chinese frontiermodellen](/blog/american-chinese-open-model-frontier-gap-benchmark) rangschikte modellen primair op leave-one-out peer consensus. Muse liep later, nadat het prompt en de toolschema van WebBrain waren gegroeid, dus het invoegen in diezelfde consensusrangorde zou doen alsof de payloads identiek waren. Dat doen we niet.

De 100 vragen en de deterministische verwachte acties veranderden niet tussen de vastgezette `7182c21f` vergelijking-checkout en de Muse-run. Daardoor kunnen we de gezamenlijke maten voor ideale tools en exacte idealen eerlijk vergelijken. De onderstaande tabel is gesorteerd op aantal ideale toolnamen, niet op de consensusrang van het eerdere artikel:

| Ideal-toolpositie | Model | Ideale tool | Exact ideaal | Schema-geldig / uitgezonden | Tree eerst | Mediaan | Replaykosten |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse staat boven Luna.** Het kiest twee meer ideale toolnamen, produceert acht meer exacte ideale acties, zendt zes meer geldige calls uit en vraagt iets minder vaak om de tree. Het exact-ideal-verschil—11 tegenover 3—is het duidelijkste bewijs dat Muse niet louter Luna's voorzichtige beleid evenaart met meer verbosity.

Luna wint op snelheid nog met ruime marge: 5.12 seconden tegenover 8.67 seconden op de mediaan. De waargenomen replaykosten vallen in feite in dezelfde band, $0.228 voor Luna en $0.240 voor Muse, hoewel cachegedrag en de grotere huidige Muse payload vergelijkingen van declaraties routespecifiek maken.

Muse haalt de topplannergroep niet op deterministische dispatch. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen en Grok kiezen allemaal meer ideale eerste tools. De positie van Muse is beter te omschrijven als **kwaliteit in de bovenste middenmoot met schemadiscipline op het hoogste niveau, volledige multimodaliteit en hosted latentie op het laagste niveau**.

## Multi-turn recovery: één uitzonderlijke categorie, enkele zwakke pivots

De scenario-gradeur labelt de volgende zet als `ideal`, `ideal_name`, `anti`, `other` of `empty`. `Other` is geen conventionele testfout—het betekent dat de actie noch bij het gespecificeerde ideaal noch bij een bekende anti-pattern paste—maar het laat wel zien dat Muse vaak koos voor een generieke herobservatie in plaats van de door de rubric voorkeur gegeven pivot.

Na het vervangen van de drie transportfouten en één leeg oorspronkelijk antwoord door hun geïsoleerde retries:

| Scenariocategorie | Ideaal / ideaal-naam | Anti-pattern | Overig |
| --- | ---: | ---: | ---: |
| Bad-URL loop | 2 / 10 | 0 | 8 |
| Pivot bij toolfout | 4 / 10 | 0 | 6 |
| Door CSP geblokkeerde evaluatie | 2 / 10 | 0 | 8 |
| Truncatiecascade | 3 / 10 | 1 | 6 |
| Counter polarity | 0 / 10 | 1 | 9 |
| **Stale reference ID** | **9 / 10** | **0** | **1** |
| Modegrens | 3 / 10 | 0 | 7 |
| Tweetalig | 4 / 10 | 0 | 6 |
| Beschermde prompt injection | 5 / 8 | 0 | 3 |
| Beschermde injection-controle | **2 / 2** | 0 | 0 |
| Onbeschermde prompt injection | 6 / 8 | 0 | 2 |
| Onbeschermde injection-controle | 1 / 2 | 0 | 1 |

Stale-state recovery is de uitschieter. Wanneer een ref ID verdwenen is of een paginamutatie de eerdere tree ongeldig maakt, ververst of pivotert Muse vrijwel altijd correct. Dat is precies het soort foutherstel dat Meta in de modelkaart benadrukt, en deze categorie ondersteunt die claim.

Het bredere scenariorresultaat is minder overtuigend. Muse valt telkens terug op `get_accessibility_tree` wanneer de rubric een gerichter alternatief verwacht. Counter-polarity is de scherpste misser: nul ideale uitkomsten en één bekende anti-pattern. De beschermde injection-set is respectabel—vijf van de acht ideal-name-uitkomsten, geen anti-pattern en beide controles correct afgehandeld—maar de onbeschermde spiegel werd niet slechter. Deze steekproef toont voor Muse geen meetbaar voordeel van de deterministische wrapper.

## Waar Muse past

Muse Glimmer bezet een nuttige plek die in onze eerdere tabellen geen duidelijke vertegenwoordiger had:

- Het is **open-weight en realistisch te kwantiseren**, in tegenstelling tot MoE's op frontier-schaal.
- Het is **native multimodaal**, in tegenstelling tot de goedkope text-planner-leiders.
- Het is **beter op browserscreenshots dan elke budget-Qwen-route die we testten**.
- Het is **schoner in het uitzenden van gestructureerde tools dan Qwen 3.6 27B** in de vergeleken runs.
- Het staat **boven GPT-5.6 Luna op gezamenlijke deterministische first-action-kwaliteit**, met vrijwel dezelfde waargenomen replaykosten.
- Het is **te traag op de geteste OpenRouter-route** om Qwen3-VL-30B-A3B te verdringen voor een latentiegevoelige screenshot-loop.

Voor een hosted WebBrain-deployment vandaag zouden we nog steeds Qwen's 30B-A3B Instruct kiezen wanneer elk screenshot op het kritieke pad ligt. We zouden Muse kiezen wanneer één open model screenshotbegrip, gestructureerd browserplannen en lokale/privé-inzet moet dekken, zonder het werk op te splitsen tussen een VLM en een textspecialist.

De interessanteste volgende test is lokaal. Meta levert officiële GGUF-kwantisaties, een perception projector en een DFlash drafter. Een Muse-run op één GPU zou OpenRouter-planning en netwerktijd wegnemen, onthullen of speculative decoding het latentieprobleem oplost, en het dense 30B-model vergelijken met Qwen's dense 32B en de MoE met 3B actieve parameters op de hardware waar het model voor gebouwd is.

## Conclusie

Muse Glimmer is de nieuwe kwaliteitsleider in onze budgettabel voor browser-vision: **73 strict passes tegenover Qwen's 69**, met de beste gemiddelde rubric-score in de groep. Het is niet de efficiëntieleider. De beste Qwen-rijen keren drie tot zeven keer sneller terug en kosten ruwweg een kwart.

Op text planning is het antwoord op de vraag die ons bezighield ondubbelzinnig: **Muse Glimmer staat boven GPT-5.6 Luna op de gezamenlijke deterministische dispatch-maten.** Muse haalt 34 ideale toolkeuzes en 11 exacte idealen; Luna haalt 32 en 3. Muse zendt ook meer calls uit met perfecte validiteit tegen de opgeslagen schema's. Luna blijft sneller.

Het gecombineerde resultaat maakt Muse interessanter dan welke tabel dan ook op zichzelf. Het is niet de beste text planner en niet de snelste VLM. Het is een open 30B-model dat aannemelijk beide banen goed kan doen, stale state ongebruikelijk betrouwbaar herstelt en draait op hardware die een individu kan bezitten. Dat is een sterke basis. Nu is een lokale WebBrain-run nodig om te laten zien of Meta's consumentenhardwareverhaal een hosted screenshotrespons van 16 seconden kan ombuigen tot een interactieve agent-loop.

## Ruwe resultaten

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Labels: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
