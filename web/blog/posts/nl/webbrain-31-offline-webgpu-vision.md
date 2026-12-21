---
title: >
  WebBrain 31 brengt offline WebGPU-vision naar alleen-tekstmodellen
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 voegt optionele offline vision toe, aangedreven door WebGPU en het sub-1GB LFM2.5-VL-450M van Liquid AI, waardoor krachtige alleen-tekstmodellen een lokale visuele laag krijgen.
excerpt: >
  WebBrain 31.0.0 kan een lichtgewicht vision-model lokaal via WebGPU uitvoeren en de visuele waarnemingen doorgeven aan de oorspronkelijke alleen-tekstplanner. Dat maakt goedkope modellen zoals DeepSeek V4 Flash en Laguna S 2.1 capabeler, zonder ze in grotere multimodale checkpoints te veranderen.
titleTag: >
  WebBrain 31 offline WebGPU-vision voor alleen-tekstmodellen - WebBrain-blog
ogTitle: >
  WebBrain 31 brengt offline WebGPU-vision naar alleen-tekstmodellen
ogDescription: >
  Het sub-1GB LFM2.5-VL-450M van Liquid AI geeft WebBrain een optionele lokale visuele laag, terwijl het oorspronkelijke tekstmodel van de gebruiker de planner blijft.
twitterTitle: >
  WebBrain 31: offline WebGPU-vision voor alleen-tekstmodellen
twitterDescription: >
  Een lichtgewicht lokale visuele laag betekent dat goedkope alleen-tekstplanners de visuele browserstatus kunnen begrijpen zonder over te schakelen naar een groter multimodaal checkpoint.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 voegt optionele offline vision toe, aangedreven door WebGPU.** Het gebruikt het [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) van Liquid AI, een vision-taalmodel met 450M parameters waarvan de weights onder één gigabyte zijn. Het is klein genoeg om als lokale visuele laag in de browser te draaien, maar capabel genoeg voor het screenshotbegrip en de visuele grounding die een browser-agent nodig heeft.
---

## Vision van WebBrain, planning van uw model

Het belangrijke deel van dit ontwerp is dat het lokale vision-model uw hoofdmodel niet vervangt.

WebBrain gebruikt LFM2.5-VL-450M om de visuele browserstatus te inspecteren—screenshots, zichtbare bedieningselementen, layoutrelaties, geselecteerde elementen, dialogs, grafieken, canvassen en andere details die mogelijk niet in de paginetekst of de accessibility tree voorkomen. Vervolgens zet het die waarnemingen om in tekst die het hoofdmodel kan verwerken.

Dat creëert een scherpe taakscheiding:

1. **LFM2.5-VL-450M ziet de pagina lokaal.** De vision-stap draait via WebGPU op het apparaat van de gebruiker.
2. **WebBrain zet de bruikbare visuele status om in context.** De planner krijgt de informatie die hij nodig heeft zonder native image-invoer te vereisen.
3. **Het oorspronkelijke model van de gebruiker bepaalt wat er te doen is.** Zijn checkpoint, serving-setup en alleen-tekstinterface kunnen onveranderd blijven.

Met andere woorden: WebBrain levert de ogen, terwijl het model dat u koos het brein blijft.

## Hoe het eruitziet in WebBrain 31

In huidige versies staat de instelling onder **Settings → Models → Vision**. Het tabblad heette in WebBrain 31.0.0 Multimodal. Schakel **LFM2.5-VL local fallback** in om het ONNX-model op uw GPU te laten draaien. De actieve provider blijft planning en tool calls afhandelen; de in-browser fallback leest screenshots lokaal.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="WebBrain 31.0.0 Multimodal Vision-instellingen met de LFM2.5-VL local fallback ingeschakeld" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 met LFM2.5-VL local fallback ingeschakeld. Screenshots blijven op het apparaat, terwijl de oorspronkelijke actieve provider verantwoordelijk blijft voor planning en tool calls.</figcaption>
</figure>

## Waarom zo'n klein vision-model volstaat

LFM2.5-VL-450M gebruikt een 350M taalruggengraat met een 86M-parameter SigLIP2 vision-encoder. Het model card van Liquid AI meldt sterkere vision-prestaties in de echte wereld dan de eerdere LFM2-VL-450M-generatie, samen met verbeterde instructieopvolging, meertalig visueel begrip, objectdetectie en boundingbox-voorspelling.

Het is niet bedoeld om een frontier-planner te vervangen, en juist daarom past het in deze architectuur. WebBrain verwacht dat het lokale model bruikbaar visueel bewijs extraheert: welke tekst zichtbaar is, welk bedieningselement geselecteerd lijkt, waar een dialog de pagina blokkeert, of een foutstatus is verschenen, of wat een grafiek en canvas tonen. Het grotere tekstmodel kan de planning over langere horizons, toolselectie en redeneren aan.

Het ONNX-pakket dat WebBrain gebruikt, downloadt bij eerste gebruik ongeveer 770 MB van Hugging Face en cachet het daarna lokaal. De download draait op de achtergrond, dus u kunt van tab wisselen of Settings sluiten terwijl hij doorgaat—houd alleen Chrome open. Eenmaal gecachet biedt het vision zonder screenshots naar een remote vision API te sturen. Als de hoofdplanner ook lokaal is, kan de volledige WebBrain-workflow op het apparaat blijven.

## Dit maakt sterke alleen-tekstmodellen veel bruikbaarder

Onze recente benchmarks blijven op dezelfde kans wijzen: sommige van de beste prijs-prestatieresultaten komen van modellen waarvan de belangrijkste beperking niet de planningskwaliteit is, maar het ontbreken van image-invoer.

In onze [recentste planner-benchmark van dertien modellen](/blog/american-chinese-open-model-frontier-gap-benchmark) **behaalde DeepSeek V4 Flash de eerste plaats op basis van exacte-actieconsensus van peers**. De volledige replay van 100 cases kostte ongeveer vijf cent. Het was snel, goedkoop en zeer concurrend—maar alleen-tekst.

**[Poolside Laguna S 2.1 liet een vergelijkbare afweging zien in zijn klasse.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Het bereikte 71% Sonnet-uitlijning in onze run met gevraagde hoge reasoning, gaf terug met een mediaan van 1.52 seconden, en de replay van 100 cases kostte minder dan drie cent. MiniMax M3 scoorde vier punten hoger in die bevroren test, maar de opgeslagen replay kostte $1.06. Laguna's OpenRouter-route was ook alleen-tekst.

Dit zijn verschillende benchmarkviews, dus de percentages moeten niet tot één ranglijst worden gecombineerd. Het consistente productsignaal is wat ertoe doet: DeepSeek V4 Flash en Laguna S 2.1 presteerden beide goed voor hun respectievelijke klasse en prijs, terwijl ze drastisch minder kostten dan sterke peers. Voor beide was vision de in het oog springende ontbrekende capaciteit.

Dat gebrek aan vision deed ertoe. Een browser-agent kan vaak handelen vanuit URL's, paginetekst, het DOM en accessibility-gegevens, maar sommige beslissende informatie bestaat alleen visueel: een canvas-gerenderde interface, een kapotte accessibility tree, een geselecteerd tabblad, een uitgeschakelde knop, een dragdoel, een grafiek, of de eindstatus na een actie.

WebBrain 31 verandert de vergelijking bij modelkeuze. In plaats van over te stappen van een sterk, goedkoop tekstmodel naar een grotere of duurdere multimodale variant, kunnen gebruikers het oorspronkelijke DeepSeek V4 Flash, Laguna S 2.1 of een ander alleen-tekstmodel behouden en WebBrain de ontbrekende visuele context lokaal laten leveren.

## Goedkoper, privacyvriendelijker en flexibeler

Het scheiden van vision en planning heeft drie praktische voordelen:

- **Lagere kosten.** Visueel begrip vereist geen betaalde image call per screenshot, en gebruikers kunnen een goedkope alleen-tekstroute voor de hoofd-agentloop behouden.
- **Meer privacy.** Wanneer offline vision is ingeschakeld, worden screenshots op het apparaat verwerkt in plaats van naar een vision-provider te worden geüpload. Als de planner remote is, volgt diens normale tekstcontext nog steeds het datapad van die provider; de image zelf hoeft dat niet.
- **Meer keuze.** Gebruikers hoeven niet te wachten op een speciale vision fine-tune of weg te schakelen van een model dat al goed presteert voor hun taken. Het oorspronkelijke, onbewerkte tekstcheckpoint kan op zijn plaats blijven.

Dit is ook een duurzamere manier om WebBrain te verbeteren. Een lichtgewicht visuele laag kan veel verschillende planners dienen, dus elke sterke alleen-tekstrelease wordt een vollediger browser-agent-optie zonder dat voor elk model een nieuwe multimodale enteling nodig is.

## Nu beschikbaar in WebBrain 31.0.0

Offline WebGPU-vision is optioneel in WebBrain 31.0.0. Gebruikers met compatibele browser- en apparaatondersteuning kunnen het lokale model inschakelen onder **Settings → Models → Vision**, terwijl bestaande lokale en gehoste vision-configuraties beschikbaar blijven voor wie ze prefereren of een ander capaciteitsprofiel nodig hebben.

We blijven compatibiliteitsnotities en echte WebBrain vision-resultaten delen naarmate meer mensen de lokale fallback gebruiken.

Vooral dank aan **Liquid AI** voor het open source en vrij beschikbaar maken van LFM2.5-VL-450M. Een capabel vision-model onder één gigabyte is wat deze gesplitste architectuur praktisch maakt, en de release onder de LFM Open License geeft projecten zoals WebBrain een fundament om op te bouwen.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
