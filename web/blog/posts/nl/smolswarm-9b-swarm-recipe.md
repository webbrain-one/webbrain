---
title: >
  SmolSwarm-9B: Hugging Face's open recept voor het trainen van een model als swarm-teamgenoot
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face bracht op 15 december 2026 SmolSwarm-9B uit: een 9B Qwen3.5 fine-tune getraind op zijn eigen geslaagde multi-agent-samenwerkingen, met een volledig open recept, Apache 2.0-gewichten en GGUF-quants vanaf 5,68 GB. Vier agenten verslaan er zestien bij hetzelfde wiskundebudget met 4,7x minder tokens.
excerpt: >
  SmolSwarm-9B is geen grotere planner — het is een 9B teamgenoot-model dat is gefinetuned op 4.119 van zijn eigen samenwerkingstranscripten. Op AoPS-400 halen er vier 76,0% waar vier basisagenten 67,7% halen, en de winst houdt stand voor teams van 8 en 16. Apache 2.0, open dataset, open trainingscode en Q4_K_M GGUF van 5,68 GB maken het goedkoop om te testen als eenheid voor parallelle verificatie.
titleTag: >
  SmolSwarm-9B architectuurbespreking - WebBrain-blog
ogTitle: >
  SmolSwarm-9B: een open recept voor swarm-teamgenootmodellen
ogDescription: >
  Architectuur, zelfdistillatierecept, samenwerkingsbenchmarks en GGUF-quantgroottes voor Hugging Face's 9B multi-agent-teamgenootmodel.
twitterTitle: >
  SmolSwarm-9B: 9B teamgenootmodel, 5,68 GB GGUF
twitterDescription: >
  Qwen3.5-9B gefinetuned op zijn eigen swarm-transcripten. Geen orchestrator, gedeeld berichtenbord, 76,0% Team@4 op AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face bracht half december 2026 [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) uit, en het is een van de weinige recente open-weight releases die interessant is om een structurele reden in plaats van pure schaal. Het is geen grotere planner. Het is een 9B-model dat is gefinetuned voor één specifieke taak: een goede teamgenoot zijn binnen een zwerm van kopieën van zichzelf. De gewichten vallen onder Apache 2.0, de trainingsdata en het recept zijn volledig open, en de officiële [GGUF-repo](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) begint bij 5,68 GB — klein genoeg om vier agenten op één 16 GB-kaart te draaien.

## Wat SmolSwarm-9B daadwerkelijk is

De korte versie uit de [model card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): meerdere agenten krijgen hetzelfde probleem en werken er parallel aan op een gedeeld berichtenbord. Ze plaatsen plannen en deelresultaten, controleren elkaars werk met code en houden vast aan hun eigen antwoord tenzij iemand een concrete fout aanwijst. Er is geen orchestrator — de agenten organiseren zichzelf op het bord via drie tools (`message_board.post`, `message_board.read`, `message_board.wait`) binnen een sandbox met een shell en een Python-interpreter.

De training is het interessante deel. Dit is **zelfdistillatie zonder sterkere leraar**:

- Basis Qwen3.5-9B draaide in teams van vier op 4.703 competitiewiskundevraagstukken.
- Het team bewaarde alleen de transcripten waarin het team het juiste antwoord bereikte **en** de agenten daadwerkelijk samenwerkten (plannen plaatsten, elkaars werk controleerden, herzagen na het lezen van het bord).
- Het resultaat is [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4.119 gefilterde transcripten over 1.953 vraagstukken, 102,4M tokens, waarvan 52,6M assistant-loss tokens.
- Full-parameter SFT op Qwen3.5-9B gedurende 3 epochs (387 stappen, piek-LR 1e-5), waarbij de loss alleen op de eigen beurten van de agent wordt berekend zodat het model nooit op berichten van teamgenoten traint. De trainingsconfiguratie is openbaar in de [smol-swarm repo](https://github.com/huggingface/smol-swarm).

Geen menselijke demonstraties, geen groter leraarmodel, geen RL. Alleen uw eigen succesvolle teamruns filteren en daarop finetunen.

## Architectuur

SmolSwarm-9B behoudt de [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)-architectuur ongewijzigd:

| Eigenschap | Waarde |
| --- | --- |
| Parameters | ~9B (dense) |
| Basis | Qwen/Qwen3.5-9B |
| Attention | Hybride: Gated DeltaNet lineaire attention afgewisseld met gated full attention in een verhouding van 3:1 |
| Visie | Originele Qwen3.5-visie-encoder behouden |
| Context | Accepteert 262.144 tokens; trainingsvoorbeelden tot 131.072 |
| Thinking | Getraind en geëvalueerd met `enable_thinking=False` |
| Standaard sampling | temperature 1.0, top-p 1.0, top-k 40 (uit `generation_config.json`) |
| Licentie | Apache 2.0 |

Twee uitrol-details verdienen aandacht. Ten eerste levert het checkpoint een **prefix-behoudende chat-template**: eerdere beurten worden exact gerenderd zoals ze eerder waren, zodat een lang multi-turn agenttraject de KV-cache van de ene beurt naar de volgende hergebruikt — direct relevant voor swarm-lussen waarin het bord elke beurt groeit. Ten tweede is het model getraind met tool calling via de Qwen3-harness, en serveert Hugging Face het met vLLM via `--tool-call-parser qwen3_coder` en `--max-model-len 262144`.

## De samenwerkingscijfers

Uit de evaluaties op de card (allemaal intern in de harness, zelfde protocol voor basis en fine-tune):

| Opstelling | AoPS-400 Team@4 | Opmerkingen |
| --- | --- | --- |
| 4 basis Qwen3.5-9B-agenten | 67,7% | Referentieteam |
| 4 SmolSwarm-9B-agenten | **76,0%** | Getrainde opstelling |
| 1 agent, zelfde totale tokenbudget | 65,0% | Seriële basislijn |
| 4 SmolSwarm-agenten vs 16 basisagenten | gelijk | Met **4,7x minder uitvoertokens** |

De generalisatieclaim is degene om in de gaten te houden: ze trainden alleen met teams van vier, maar de verbetering houdt stand voor teams van 8 en 16 op AoPS, en zet door op SmallMath-600 — een benchmark waarop ze niet trainden (85,2% vs 80,5% voor het basisteam). De latentie op het kritieke pad is ongeveer 2,5x sneller dan bij het seriële budget met één agent.

De card is ook ongewoon eerlijk over wat dit niet is:

- **Alleen wiskunde.** Alle trainingsdata bestaat uit competitiewiskunde. Het recept is ontworpen om over te dragen naar software engineering, maar is daar nog niet op getraind of geëvalueerd.
- **Geen betere soloredeneerder.** Met een budget ter grootte van een team is één SmolSwarm-agent niet beter dan één basisagent (65,0% vs 65,5% op AoPS-400). De winst komt uit samenwerking, niet uit een sterker model.
- **Gebonden aan de harness.** Het leerde samenwerken binnen een specifieke opzet (gedeeld bord, sandbox, `team.md`-instructies, wake-up checklist). Andere prompts of toolformaten kunnen zich anders gedragen.
- **Samenwerking is onvolmaakt.** Agenten spreken zelden specifieke teamgenoten aan, en de auteurs hebben niet gemeten hoe vaak ze het met elkaar eens zijn zonder te controleren.

Er zijn **nog geen onafhankelijke benchmarks van derden** — elk cijfer hierboven komt uit Hugging Face's eigen evaluatie-harness en model card. De [HF-blogpost](https://huggingface.co/blog/smolswarm) en de [smol-swarm repo](https://github.com/huggingface/smol-swarm) melden dezelfde cijfers.

## Kwantisaties en lokale geschiktheid

De officiële GGUF-repo vermeldt elke quant met de bestandsgrootte op schijf:

| Bestand | Grootte |
| --- | --- |
| Q4_K_M | 5,68 GB |
| Q5_K_M | 6,58 GB |
| Q6_K | 7,46 GB |
| Q8_0 | 9,53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5,97 – 12,97 GB |
| BF16 | 17,92 GB |
| mmproj-BF16 (vision) | 0,92 GB |

De eigen llama.cpp-startregel van de card draait `Q8_0` met `-ngl 999 -fa on`, gekwantiseerde KV-cache (`-ctk q8_0 -ctv q8_0`), `-c 262144` en `-np 4` — vier parallelle slots voor vier swarm-agenten. Op een 16 GB-kaart laten Q4_K_M of Q5_K_M ruimte voor vier contexten; Q8_0 past voor één of twee. Dit is een model waarbij het swarm-patroon lokaal betaalbaar is: het hele punt is het draaien van meerdere agenten, en 5,68 GB per agent maakt dat een oefening op één GPU.

Het model **staat niet op OpenRouter** (geverifieerd via de OpenRouter models API op 22 december 2026), dus lokaal of self-hosted vLLM zijn de enige manieren om het te serveren.

## Waarom het belangrijk is voor WebBrain

WebBrains plannerwerk draait grotendeels om één sterk model dat één goede volgende actie kiest. SmolSwarm wijst naar de andere as: **goedkope parallelle verificatie**. Vier 9B-agenten die een plan onderling controleren op een gedeeld bord hebben een ander faalprofiel dan één 35B-planner — meer redundante rekenkracht, minder single-point-of-failure-redenering, en een tokenrekening die daalt zodra het team convergeert (het 4,7x-cijfer).

Drie concrete lessen:

1. **Het recept reist beter mee dan de gewichten.** Een 9B-teamgenoot alleen voor wiskunde is geen WebBrain-plannerkandidaat, maar "filter uw eigen geslaagde multi-agent-transcripten en SFT daarop" is een trainingslus die we op onze eigen agent-traces kunnen draaien — het datasetschema, de filterregels en de configuratie zijn allemaal openbaar.
2. **Prefix-behoudende templates zijn onderschatte infrastructuur.** Als WebBrain ooit multi-turn swarms met een berichtenbord draait, is hergebruik van de KV-cache over beurten heen het verschil tussen betaalbaar en onbetaalbaar.
3. **De eerlijkheidssectie zet de standaard.** "Geen betere soloredeneerder", "gebonden aan de harness", "verifieer belangrijke resultaten onafhankelijk" — deze card vertelt precies wat de cijfers betekenen, wat meer is dan de meeste releases doen.

Status: de moeite waard om te volgen, vandaag nog niet de moeite waard om te adopteren. Als Hugging Face of iemand anders het recept uitbreidt buiten wiskunde — de repo geeft aan dat software engineering het beoogde volgende domein is — wordt een 9B-teamgenootmodel voor deze prijs een serieuze bouwsteen voor parallelle agentsystemen. Tot die tijd is het een recept om te bestuderen en een model om op de plank te houden.

## Bronnen

- Model card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF-repo: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Trainingsdata: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Code + recept: https://github.com/huggingface/smol-swarm
- HF-blogpost: https://huggingface.co/blog/smolswarm
- Swarm-framework: https://github.com/huggingface/legion