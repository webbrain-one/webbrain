---
title: >
  WebBrain Compass is live, en dit zijn de lokale modellen die we als volgende gaan benchmarken
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass is nu live in de nieuwste main-branch, zodat je WebBrain kunt proberen zonder een lokaal LLM te draaien of je eigen API-sleutel mee te brengen. Het hosted-pad heeft een aanvraaglimiet, maar het is genoeg om te voelen hoe de browseragent aanvoelt. Als volgende: benchmarks voor VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B en Cohere North-Mini-Code 30B over praktische lokale VRAM-banden.
excerpt: >
  WebBrain Compass is live in de nieuwste main-branch, wat betekent dat je WebBrain kunt proberen zonder lokaal LLM of API-toegang. Het is beperkt in aantal aanvragen, maar nuttig voor een eerste blik. We stellen ook de volgende set lokale-modelbenchmarks samen per hardwareband: 4-12GB, 12-24GB en 24-64GB VRAM.
titleTag: >
  WebBrain Compass is live, plus de volgende lijst met lokale modelbenchmarks - WebBrain-blog
ogTitle: >
  WebBrain Compass is live, plus de volgende lijst met lokale modelbenchmarks
ogDescription: >
  Probeer WebBrain vanuit de nieuwste main-branch zonder lokaal LLM of API-sleutel, en volg daarna onze volgende benchmarks voor praktische lokale modellen per VRAM-niveau.
twitterTitle: >
  WebBrain Compass is live
twitterDescription: >
  Geen lokaal LLM of API-sleutel nodig voor een beperkte eerste blik. Hierna: benchmarks van lokale modellen per VRAM-niveau.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Twee updates. Eerste: **WebBrain Compass is nu live** in de nieuwste `main`-branch, zodat je WebBrain kunt gaan gebruiken zonder lokaal LLM en zonder je eigen API-toegang mee te brengen. Het is beperkt tot een klein aantal hosted aanvragen, maar dat is genoeg om de productloop te zien, de browser-agentflow te testen en te beslissen of je je eigen lokale of API-backed model wilt aansluiten. Tweede: onze volgende benchmarkronde richt zich op de beste lokale modellen voor de hardware die mensen echt hebben, gegroepeerd per VRAM.
---

## WebBrain Compass is live

Tot nu toe betekende WebBrain serieus proberen dat je een van de twee dingen klaar had: een lokale modelserver, of een API-sleutel voor een hosted modelprovider. Dat blijft de beste opstelling voor duurzaam gebruik, maar het is te veel wrijving voor een eerste blik.

Het nieuwe cloudpad haalt die eerste-run blocker weg. Download en installeer de nieuwste `main`-branch uit de [WebBrain GitHub repo](https://github.com/webbrain-one/webbrain) en draai WebBrain zoals gewoonlijk. Je kunt de ingebouwde WebBrain Compass-route gebruiken voor een beperkt aantal aanvragen zonder een lokaal LLM of externe API-provider te configureren.

Dit is niet bedoeld als een onbeperkt hosted niveau. Het punt is simpeler: je zou WebBrain moeten kunnen installeren, de browseragent moeten proberen en moeten zien of de workflow zinvol is voordat je tijd steekt in modelsetup.

<div class="callout">
<strong>Aanbevolen pad:</strong> installeer vanuit de nieuwste <code>main</code>-branch, probeer eerst de beperkte WebBrain Compass-aanvragen, en schakel over naar een lokaal of API-backed model als je klaar bent voor zwaarder gebruik.
</div>

## Wat we als volgende benchmarken

De volgende benchmarkset gaat over praktische lokale inzet. "Beste model" is niet één categorie. Een model dat uitstekend is op een 48GB-kaart kan irrelevant zijn voor iemand met een laptop-GPU, en een piepklein model dat snel genoeg is om prettig te zijn kan te zwak zijn voor moeilijkere browser-agent planning.

Dus groeperen we de volgende kandidaten op benaderende VRAM-band.

## 4GB tot 12GB VRAM

| Model | Waarom het op de lijst staat |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Dit is de klein-modelkandidaat die naar verwachting boven zijn gewicht uitkomt. De claim vanuit de community is simpel: het verslaat modellen in de buurt van zijn grootteklasse en daagt veel grotere modellen uit, waarbij de vorige versie al sterke prestaties op wiskunde-benchmarks liet zien. Voor WebBrain is de vraag of die redenering zich vertaalt naar toolselectie en browserbesturing. |

Het nuttige aan een 3B-model is niet alleen dat het past. Het kan snel genoeg zijn om de browser-agent-loop interactief te laten voelen op hardware die 12B+ modellen irritant zou maken. Als VibeThinker-3B standhoudt bij tool calling, wordt het een serieuze standaardkandidaat voor lokaal gebruik op instapniveau.

## 12GB tot 24GB VRAM

| Model | Waarom het op de lijst staat |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Gebouwd op een al sterke basis, afgestemd op coding, met minder weigeringen, en gepubliceerd met een contextwindow-doel van 262k. De Fable-sporen maken het bijzonder interessant voor agent-achtig werk waarbij het model lange taakstatus en bewerkingsintentie in het geheugen moet houden. |

Dit is waarschijnlijk het belangrijkste niveau voor WebBrain-gebruikers met één consumentengpu. Een goede 12B-coder kan groot genoeg zijn om over rommelige pagina's te redeneren en klein genoeg om lokaal te draaien zonder elke actie in een wachtijd te veranderen.

## 24GB tot 64GB VRAM

| Model | Waarom het op de lijst staat |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B was al een van de meest functionele open lokale modelfamilies voor onze use case. De diffusion-variant is interessant omdat mensen extreem hoge doorvoer rapporteren op consumentenhardware. Als die snelheid standhoudt terwijl de toolkwaliteit behouden blijft, zou dat de lokale agent-afweging kunnen veranderen. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Een nieuw 30B-codingmodel van een lab dat code en retrieval consequent serieus neemt. Dit is de kandidaat om "het lokale codingplafond op te duwen": niet voor de kleinste opstelling, maar zeer de moeite waard om te testen voor gebruikers die sterkere lokale planning en code-bewerkingsgedrag willen. |

Dit niveau is waar lokaal op kwaliteit begint te concurreren met kleine hosted-modelroutes, terwijl het privacy- en latentieprofiel van je eigen hardware behouden blijft. De benchmarkvraag is niet alleen "welk model scoort het hoogst?" Het is ook "welk model geeft de beste actiekwaliteit per seconde?"

## Wat we niet als eerste testen

De bredere aanbevelingslijst van 0xSero noemde ook GLM-5.2-REAP voor zeer grote multi-GPU-opstellingen. We laten dat bewust buiten deze eerste WebBrain lokale benchmarkronde.

Dat is geen oordeel over het model. Het is een scope-beslissing. Zodra een opstelling iets nodig heeft als meerdere workstation-gpu's of geclusterde kleine systemen, beantwoordt het niet langer de vraag die de meeste WebBrain-gebruikers stellen: wat moet ik lokaal draaien op de hardware die ik al heb?

## Hoe we ze gaan scoren

De eerste ronde gebruikt dezelfde basisstandaard als onze recente browser-agent-posts: bevroren prompts en tool-schema's, toolselectie voor de eerste actie, parseerbaarheid, latentie en faalmodi. We geven om modelgedrag dat contact met de echte browserloop overleeft, niet alleen leaderboard-claims.

Voor elk model zijn de hoofdvragen:

- Roepen tools betrouwbaar aan, of valt het terug op chat-assistent proza?
- Kiest het de juiste eerste browseractie?
- Zendt het elke keer parseerbare argumenten?
- Blijft het snel genoeg dat de agent nog bruikbaar voelt?
- Weigert het normaal browserwerk vaker dan het zou moeten?

Het cloudpad geeft iedereen vandaag een manier met weinig wrijving om WebBrain te proberen. De lokale benchmarkronde moet de volgende beslissing duidelijker maken: als je klaar bent om voorbij de beperkte hosted aanvragen te gaan, welk model moet je dan op je eigen hardware draaien?
