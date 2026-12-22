---
title: >
  Kleine vision-modellen vergeleken III: LFM3-VLD en MiniCPM-V 4.7 onder de strenge browserrubric van WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Officiële browser-vision benchmark met 100 cases die LFM3-VLD-2B en MiniCPM-V 4.7 1B lokaal evalueren op twee NVIDIA RTX 5060 Ti GPU's. Opmaakconformiteit, visueel begrip op basis van ground truth en lokale latentie bij modellen onder de 2B.
excerpt: >
  Tests van LFM3-VLD-2B en MiniCPM-V 4.7 1B op de vastgelegde browser-vision suite met 100 cases van WebBrain onthullen het verhaal van twee modellen: strikte discipline in opmaak versus rauw visueel waarnemingsvermogen.
titleTag: >
  Kleine vision-modellen vergeleken III: LFM3-VLD en MiniCPM-V 4.7 - WebBrain-blog
ogTitle: >
  Kleine vision-modellen vergeleken III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Hoe presteren de nieuwste compacte vision-modellen op de screenshotbenchmark met 100 cases van WebBrain? LFM3-VLD-2B en MiniCPM-V 4.7 lokaal geëvalueerd op RTX 5060 Ti GPU's.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 getest op de browser-vision suite van WebBrain
twitterDescription: >
  Een browser-vision shootout met 100 cases: opmaakconformiteit, OCR-nauwkeurigheid en lokale latentie op twee NVIDIA RTX 5060 Ti GPU's.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Een klein multimodaal model kan scherp visueel waarnemen en toch falen op een breekbare agentovereenkomst.** In onze nieuwste shootout met 100 browserweergaven namen [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) en [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) het op twee NVIDIA RTX 5060 Ti GPU's op tegen elkaar op. LFM3-VLD-2B bewees disciplinair te zijn, met strikte naleving van de overeenkomst met zes secties, 4 volledige slagen en een gemiddelde rubricscore van 44.7%. MiniCPM-V 4.7 scoorde 0 strikte slagen onder onze exacte genummerde regex, omdat het de voorloopcijfers `1)` tot `6)` liet vallen ten gunste van markdown-labels; maar gescoord op de feitelijke sectie-inhoud schoot MiniCPM omhoog naar **37 strikte slagen en een gemiddelde score van 68.2%** bij een verbluffende latentie van 1.3 seconde.
---

## De uitgebreide tabel voor compacte vision-modellen

Na ons eerdere rapport [Kleine vision-modellen vergeleken II](/blog/tiny-vision-models-compared-ii) hebben we de nieuwste generatie compacte multimodale modellen geëvalueerd, uitgebracht eind 2026. 

Beide nieuwe modellen draaiden volledig offline in 4-bit kwantisatie (Q4_K_M GGUF) met `llama-server` op dedicated NVIDIA GeForce RTX 5060 Ti GPU's. Elk model in deze benchmark kreeg exact dezelfde 100 achtergehouden browserscreenshots te zien (van nette landingspagina's tot dichte analytische dashboards, meertalige checkouts en afgeschermde modals), exact dezelfde productiesysteemprompt en de deterministische scoreerrubric.

| Model | Parameterklasse | Artefactgrootte | Strikte slagen / 100 | Gemiddelde rubric | Inference-latentie | Platform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantische parsing)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(officiële overeenkomst)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(strikte overeenkomst)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Alle 100 cases werden gescoord zonder HTTP-fouten of timeouts. Een strikte slag vereist volledige conformiteit met het observatieschema uit zes secties van WebBrain, zonder kritieke hallucinaties.*

---

## De MiniCPM-anomalie: waarom een 1B-model tegelijk 0% en 68% scoorde

Toen MiniCPM-V 4.7 zijn 100 cases afrondde, zag het initiële scorerrapport er dramatisch uit: 0 strikte slagen, gemiddelde rubricscore 9.4%.

Toch waren de beschrijvingen in de ruwe uitvoerbestanden verbijsterend levendig. Bekijk case `001.png` (een standaard inlogscherm):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM identificeerde elk zichtbaar UI-element, extraherde de knoptekst woord voor woord, herkende de placeholder van het wachtwoordveld en verifieerde correct dat geen modals of foutbanners de weergave blokkeerden.

Waarom kende de benchmark het 0% toe?

De productie-visionprompt van WebBrain vraagt om zes genummerde secties:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Om hallucinaties tussen secties te voorkomen (bijvoorbeeld een foutmelding op de achtergrond van een foto als UI-blokkade tellen), isoleert de productiegrader van WebBrain elke sectie met een strikte regex:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 leverde alle zes secties, met de exacte kopnamen, in de exacte volgorde — maar liet het numerieke voorvoegsel `1)` tot `6)` weg. Daardoor vond de parser nul genummerde secties, evalueerden scoped checks op lege strings en faalden de kritieke checks.

Toen we de sectiekoppen normaliseerden zodat `Page purpose:`, `Visible text:` en `Inputs:` herkend werden, ongeacht of er een voorloopcijfer stond, veranderde MiniCPM's score:
- **Strikte slagen:** 0/100 &rarr; **37/100**
- **Gemiddelde rubric:** 9.4% &rarr; **68.2%**
- **Snelheid:** gemiddeld **1,299 ms** op een RTX 5060 Ti

Met 641 MB aan gekwantiseerde gewichten toont MiniCPM-V 4.7 een visuele scherpte die dicht in de buurt komt van Qwen 3.5 2B (39 slagen) met de helft van de parameters en vijf keer snellere inference. Maar voor autonome agents die vertrouwen op gestructureerde scrapers benadrukt het een belangrijke les: **opmaakconformiteit is net zo kritiek als waarneming.**

---

## LFM3-VLD-2B: disciplinaire structuur van een beslissingsspecialist

De LFM3-architectuur van Liquid AI brengt een hybride lineaire computationele basis naar compacte multimodale taken. We testten [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), een 2B-checkpoint gekoppeld aan zijn multimodale vision-projector (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Anders dan zijn voorganger LFM2.5-VL-3B — die volledig instortte op de genummerde promptstructuur — volgde LFM3-VLD-2B het formaat met zes secties trouw in alle 100 testqueries.

- **Strikte slagen:** 4/100 (in consentbanners, databellen, navigatiemaps en foto-begrip)
- **Gemiddelde rubricscore:** 44.7%
- **Gemiddelde latentie:** 2,199 ms op RTX 5060 Ti
- **Fouten:** 0

Onderzoek naar de antwoorden van LFM3-VLD over de moeilijkheidsniveaus heen toont consistente betrouwbaarheid:

| Moeilijkheidsniveau | Cases | Strikte slagen | Gemiddelde rubric | Gemiddelde latentie |
| --- | ---: | ---: | ---: | ---: |
| **Makkelijk** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Basis** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Intermediair** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Gevorderd** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Uitdagend** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD is primair fijngestemd als een **Vision-Language Decision (VLD)**-model — gericht op compacte toolrouting, selectie van de volgende actie en ground-truthing van acties in de browserloop van WebBrain (waar het een gedeelde #1 behaalde met 36.0% losse routingovereenkomst in onze parallelle toolrouting-benchmark). 

Wanneer het werd omgebouwd tot een end-to-end schermbeschrijver, identificeert het betrouwbaar belangrijke formuliervelden, actieve tabs en primaire blokkades, ook als het kleine achtergrondfragmenten weglaat die onze rubric met 100 cases beloont.

---

## Categorie-uitsplitsing

Onze benchmark met 100 cases bestrijkt twintig echte UI-categorieën:

![Categorie-uitsplitsing voor LFM3-VLD en MiniCPM-V 4.7 over 20 browser-UI-categorieën](/assets/browser-vision-benchmark-strict-passes.png)

| Categorie | LFM3-VLD-2B (Strikt) | MiniCPM-V 4.7 (Semantisch) | Wat de test belast |
| --- | ---: | ---: | --- |
| **Foto-begrip** | **62.2%** | 22.2% | Natuurlijke scènecontext, afbeeldingslabels |
| **Modal-overlay** | **61.8%** | 71.4% | Blokkerende achtergrond en sluitknoppen identificeren |
| **Kalibratie van onzekerheid** | **59.3%** | 50.0% | Weigeren om gedeeltelijk afgeschermde data te hallucineren |
| **Kaart en reizen** | **58.2%** | 42.9% | Pinnen, routebeschrijvingen, zoomknoppen |
| **Databel** | **53.3%** | 68.6% | Kolommen koppelen aan rijkoppen |
| **Grafieken lezen** | 47.5% | **65.0%** | Assen, balkhoogtes en trendlijnen lezen |
| **Zoekresultaten** | 45.8% | **73.3%** | Aantallen resultaten, snippets, zoekopdrachten |
| **E-mail opstellen** | 44.2% | **62.5%** | To/CC-velden, bijlagen, rich-text-toolbar |
| **Toastmeldingen** | 41.8% | **58.3%** | Tijdelijke popups, automatisch verdwijnende banners |
| **Meertalige OCR** | 32.7% | **54.5%** | Niet-Latijnse schriften (Japans, Cyrillisch, Arabisch) |
| **Formuliervalidatie** | 26.0% | **64.0%** | Rode foutranden, inline foutbijschriften |
| **Checkout en betaling** | 28.4% | **61.5%** | Kaartformulieren, schakelaars voor factuuradres, totalen |

In categorieën die draaien om het lezen van fijne UI-tekst (Checkout, Formuliervalidatie, Zoekresultaten en Grafieken) vertoont de vision-encoder van MiniCPM-V 4.7 een hogere teksttrouw, en legt hij correct validatiefouten en valutabedragen vast.

Bij contextredenering en terughoudendheid (Kalibratie van onzekerheid, Modal-detectie en Foto-scènes) is LFM3-VLD voorzichtiger: het weigert onleesbare velden te raden en markeert overlay-statussen accuraat.

---

## Hardware-voetafdruk op NVIDIA RTX 5060 Ti

Beide evaluaties werden uitgevoerd op twee consumenten **NVIDIA GeForce RTX 5060 Ti (16 GB)** grafische kaarten met native `llama-server`-binaries en volledige layer offloading (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Basismodel: 641 MB (Q4_K_M)
  - Multimodale projector: 1.11 GB (F16)
  - Totaal toegewezen VRAM: ~2.4 GB
  - Prompt-evaluatie: ~32 ms/token (multimodale projectie ~700 ms)
  - Generatiesnelheid: ~28 tokens/sec
  - Totale latentie per screenshot: **1.30s**
- **LFM3-VLD-2B:**
  - Basismodel: 1.25 GB (Q4_K_M)
  - Multimodale projector: 379 MB (F16)
  - Totaal toegewezen VRAM: ~2.8 GB
  - Prompt-evaluatie: ~35 ms/token (multimodale projectie ~1.2s)
  - Generatiesnelheid: ~128 tokens/sec
  - Totale latentie per screenshot: **2.20s**

Beide modellen werken ruim binnen het geheugenbudget van consumenten-desktop-GPU's en kunnen probleemloos naast een lokaal taalmodel of een browserautomatiseringsinstantie op de achtergrond bestaan.

---

## Praktische lessen voor agentbouwers

1. **Bescherm tegen opmaakbreekbaarheid in kleine vision-modellen:** Kleine modellen onder 2B parameters laten vaak structurele conventies weg (zoals lijst nummering of specifieke voorvoegsels) wanneer hun aandacht verdeeld is tussen visuele codering en tekstgeneratie. Agentframeworks moeten regex-parsers verkiezen die zowel genummerde als benoemde sectiekoppen herkennen.
2. **Specialistisch versus generalistisch:** LFM3-VLD-2B is geoptimaliseerd als aktierouter — een rol waarin het uitblinkt in het bepalen van klik-/type-doelen. MiniCPM-V 4.7 is een sterke generalistische visuele lezer wiens OCR en visuele grounding ver boven zijn 1B-gewichtsklasse uitstijgen.
3. **Lokale vision is haalbaar op consumentenhardware:** Beide modellen behalen lokale screenshot-waarnemingen onder 2.5 seconde op een RTX 5060 Ti met minder dan 3 GB VRAM, waardoor cloud-vision-API's overbodig worden voor lokale browser-agents.
