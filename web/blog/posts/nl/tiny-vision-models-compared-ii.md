---
title: >
  Kleine vision-modellen vergeleken II: WebBrain, Gemma 4 en grotere Qwen 3.5-modellen sluiten aan bij de race
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M sluit aan bij onze browservision-benchmark van 100 gevallen, naast Qwen 3.5 2B en 4B en Gemma 4 E4B, waarbij de eerdere Qwen- en LFM-baselines behouden blijven voor context.
excerpt: >
  Een browserspecifieke 450M fine-tune bereikt dezelfde strict-pass-band als Qwen 3.5 2B en Gemma 4 E4B en blijft klein genoeg voor WebGPU. Het wordt het standaard lokale vision-model van WebBrain.
titleTag: >
  Kleine vision-modellen vergeleken II: WebBrain vs Qwen 3.5 en Gemma 4 - WebBrain-blog
ogTitle: >
  Kleine vision-modellen vergeleken II: WebBrain sluit zich aan bij Qwen en Gemma
ogDescription: >
  WebBrain VL 2 450M behaalt 44 strict passes in een browserbenchmark van 100 gevallen, dicht bij Qwen 3.5 2B en Gemma 4 E4B met veel minder parameters.
twitterTitle: >
  WebBrain VL 2 450M sluit aan bij de strijd der kleine vision-modellen
twitterDescription: >
  44/100 strict passes in de browservisionsuite van WebBrain: vergelijkbaar met Qwen 3.5 2B en Gemma 4 E4B met ruwweg een kwart tot een negende aan parameters.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Een 450M-model getraind voor één smalle taak kan op die taak concurreren met veel grotere general-purpose vision-modellen.** WebBrain VL 2 450M doorstond 44 van onze 100 browservision-gevallen in zijn uitgerolde ONNX/WebGPU-configuratie. Qwen 3.5 2B doorstond er 39 en Gemma 4 E4B doorstond er 41. Hun gemiddelde rubriekscores blijven hoger, dus dit is geen bewering dat 450M beide modellen breed verslaat. Het is bewijs dat taakspecifieke fine-tuning een echt klein model in dezelfde bruikbare browserobservatieband kan brengen.
---

## De uitgebreide tabel

Onze [eerste kleine-vision-vergelijking](/blog/tiny-vision-models-qwen38-reference/) legde de baseline: de kant-en-klare LFM2.5-VL-modellen waren compact maar zwak onder het exacte screenshotcontract van WebBrain, terwijl Qwen 3.5 0.8B onverwacht bekwaam was voor zijn omvang.

Deze opvolger voegt vier rijen toe: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** en **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Elk model zag dezelfde 100 screenshots, dezelfde zes-secties-productieprompt en dezelfde deterministische rubriek.

![Strict-passresultaten voor webbrain-vl-2, drie Qwen 3.5-groottes, gemma4-e4b en lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Eén benchmark, één productieprompt en 100 achtergehouden browserscreenshots. Een strict pass vereist het volledige observatiecontract van zes secties.*

| Model | Parameterklasse | Strict passes | Gemiddelde rubriek | Fouten | Duiding |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Sterkste model in deze tabel van kleine modellen |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, uitge rolde ONNX | **453M** | **44/100** | 76.2% | 0 | Beste strict-pass-efficiëntie; WebGPU-klaar |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Betere partiële dekking, drie volledige passes minder |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Vergelijkbare algehele browserobservatieband |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Sterke kant-en-klare sub-1B-baseline |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Partitieel bewijs vaker dan volledige antwoorden |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Het kant-en-klare startpunt |

De complete [benchmarkbron, screenshots, verwachte feiten, scorecode en vastgelegde resultaatbestanden staan op GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

We laten LFM2.5-VL-3B bewust buiten deze vergelijking. De run volgde het genummerde observatiecontract van zes secties niet betrouwbaar, dus opneming in een leaderboard van compacte modellen zou vooral opmaakfalen meten in plaats van bruikbaar visueel begrip. Dat resultaat bespreken we apart in het fine-tuningverhaal.

## Strict pass en gemiddelde rubriek meten verschillende dingen

Een strict pass is een volledig antwoord onder het productiecontract van WebBrain. Het model moet zes genummerde secties teruggeven die paginadoel, exact zichtbare tekst, invoervelden, statussignalen, blokkades en onbekende punten dekken. Het moet de gewogen feiten voor dat geval terugvinden zonder kritieke contradictie of zelfverzekerde gok.

De gemiddelde rubriekscore geeft partieel krediet. Een model kan een paginatitel, twee controls en een foutmelding correct lezen en toch het geval falen omdat het de modal miste die de hele viewport blokkeerde. Dat antwoord telt mee voor de gemiddelde score maar niet voor de strict-pass-telling.

Daarom vragen de drie middelste rijen om zorgvuldige formulering:

- WebBrain V2 heeft **meer volledige passes** dan Gemma E4B en Qwen 2B.
- Gemma en Qwen hebben **hogere gemiddelde rubriekscores**, wat betekent dat ze over alle 100 gevallen meer van de verwachte evidentie terugvinden.
- De eerlijke conclusie is dat alle drie een vergelijkbare taakprestatieband bezetten—not dat het 450M-model universeel beter is.

## Wat fine-tuning opleverde

WebBrain V2 gebruikt dezelfde LFM2.5-VL-450M-foundation met 452,847,616 parameters als de basisrij met één pass. Slechts 4,128,768 LoRA-parameters—ongeveer 0.91% van het model—waren trainbaar. De samengevoegde checkpoint wordt na training geen model met miljarden parameters; het blijft een 453M-model waarvan het gedrag is omgebogen richting browserscreenshots en het responscontract van WebBrain.

Het uitgerolde pakket gebruikt FP16 embeddings en vision-encoder-gewichten met een symmetric-Q4 samengevoegde decoder. Het volledige browserpakket is ongeveer **0.81 GB**. Ter vergelijking: de lokale artefacten die in de nieuwe vergelijking werden gebruikt, waren ongeveer 1.75 GB voor Qwen 2B MLX 4-bit, 3.06 GB voor Qwen 4B MLX 4-bit en 6.86 GB voor Gemma E4B MLX 4-bit. Die byte-aantallen zijn niet perfect uitwisselbaar—WebBrain gebruikt ONNX terwijl de andere rijen MLX gebruiken—maar ze beschrijven het praktische download- en opslagverschil.

Op nominale parameterstand heeft WebBrain V2 ruwweg **een kwart zo veel parameters als Qwen 2B** en **een negende zo veel als Gemma E4B**. Dat is het efficiëntieresultaat dat vieren waard is.

![Verspreidingsplot van prestatie tegen parameters voor webbrain-vl-2, Qwen 3.5, gemma4-e4b en lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Met parameters op X en strict passes op Y is WebBrain V2 de duidelijke efficiëntie-uitbijter linksboven. Het E4B-label van Gemma duidt zijn effectieve 4B-klasse aan.*

## Qwen 4B blijft deze tabel aanvoeren

Qwen 3.5 4B is de sterkste rij onder de hier verzamelde modellen: 55 strict passes en een gemiddelde rubriekscore van 83.4%. Zijn voordeel houdt stand in moeilijkere gevallen, en het is betrouwbaarder bij meertalige OCR dan de kleinere rijen.

Als je deploy het comfortabel kan hosten, is Qwen 4B in deze groep de keuze van hogere kwaliteit voor algemeen gebruik. Het WebBrain-resultaat richt zich op een andere constraint: hoeveel browserspecifieke vision past in een extensievriendelijke lokale sidecar die via WebGPU draait.

## Waarom WebBrain V2 de standaard wordt

WebBrain leest de browser normaal eerst via gestructureerde bronnen: paginatekst, DOM-status, toegankelijkheidsinformatie, URL's en toolresultaten. Vision wordt aangeroepen als pixels informatie bevatten die die bronnen misten—grafieken, canvas-inhoud, geselecteerde staten, overlays, labels met laag contrast, of een screenshot na een betekenisvolle statuswijziging.

Die architectuur beloont een compacte specialist. Het model hoeft de planner niet te vervangen of elk multimodaal probleem op te lossen. Het moet een browserviewport vaak genoeg omzetten in betrouwbare evidentie om de hoofdagent te deblokkeren, terwijl screenshots lokaal blijven en de download redelijk blijft.

Voor die rol is V2 een wezenlijke upgrade op de ruwe 450M-fallback:

- 44 strict passes in plaats van één in de vergelijkbare uitgerolde/kant-en-klare tabel;
- geen API- of per-image tokencost na download;
- een echte Transformers.js/WebGPU smoke pass, niet alleen server-side ONNX-inferentie;
- een open-weight checkpoint, publieke dataset, evaluatie-artefacten en release-manifesten.

We maken daarom **WebBrain VL 2 450M tot het standaard lokale vision-model in WebBrain**, en vervangen daarmee het kant-en-klare gedrag van LFM2.5-VL-450M voor deze fallback-plek. Zoals altijd moet de agent impactvolle visuele claims met een tweede bron bevestigen vóór klikken, indienen, betalen of het veranderen van accountstatus.

## De kracht van fine-tuning

WebBrain VL 2 450M is een open-weight klein vision-model gericht op browsertaken en uitvoerbaar op WebGPU. In deze test presteerde het vergelijkbaar met Qwen 3.5 2B en Gemma 4 E4B met veel minder parameters—ruwweg een kwart tot een negende zo veel.

Dat schrilt elk vision-probleem niet tot 450M parameters. Het laat zien dat een smal productiecontract, een achtergehouden benchmark, gerichte data en disciplinevolle fine-tuning een klein model veel verder kunnen brengen dan zijn ruwe checkpoint doet vermoeden.

De kracht van fine-tuning, eigenlijk.

Tags: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
