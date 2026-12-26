---
title: >
  Loyal 6GB: een 27B ternair model in 6,16 GB voor lokale planners
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI bracht op 16 december 2026 Loyal 6GB uit: een ternair 26,90B-model gebouwd op Qwen3.8-27B dat past in één GGUF van 6,16 GB. Volledige 262K-context, thinking en tool calls — met benchmarks van de aanbieder zelf die zowel het 16-bit basismodel als Ternary Bonsai 2.5 verslaan.
excerpt: >
  Loyal 6GB pakt een 27B-model op basis van Qwen3.8 in één bestand van 6,16 GB met ternaire gewichten, met behoud van het volledige contextvenster van 262K plus thinking en tool calls. Cijfers van de aanbieder gaan aan kop ten opzichte van Ternary Bonsai 2.5 bij het opvolgen van instructies en tool calling. De adder onder het gras: er is een gepatched llama.cpp-build nodig, en er bestaan nog geen onafhankelijke benchmarks.
titleTag: >
  Loyal 6GB: een 27B ternair model in 6,16 GB - WebBrain-blog
ogTitle: >
  Loyal 6GB: een 27B ternair model in 6,16 GB voor lokale planners
ogDescription: >
  Het eerste checkpoint van Loyal AI ternariseert Qwen3.8-27B naar een GGUF van 6,16 GB met behoud van 262K-context, thinking en tool calls. Benchmarks van de aanbieder verslaan Bonsai 2.5; onafhankelijke verificatie volgt nog.
twitterTitle: >
  Loyal 6GB: 27B ternair model in 6,16 GB
twitterDescription: >
  Loyal AI ternariseerde Qwen3.8-27B naar een GGUF van 6,16 GB — 262K-context, thinking, tool calls. Eigen cijfers verslaan Bonsai 2.5; nog geen onafhankelijke benchmarks.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI heeft op 16 december 2026 [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) uitgebracht op Hugging Face, en sindsdien klimt het in de trending-lijsten — ruwweg 265.000 downloads en 650 likes in vijf dagen. De korte samenvatting: een model met 26,90B parameters gebouwd op Qwen3.8-27B, waarbij vrijwel elk gewicht is opgeslagen als `-1`, `0` of `+1`, samengepakt in één GGUF van 6,16 GB — 8,7 keer kleiner dan hetzelfde model op 16 bits (53,8 GB). Het behoudt het volledige contextvenster van 262K, denkt na voordat het antwoordt, en kan tools aanroepen. De door de aanbieder gerapporteerde benchmarks verslaan zowel het 16-bit basismodel als Prism ML's Ternary Bonsai 2.5 27B op instructie-opvolging en tool calling. Voor iedereen die een lokale planner op een 16 GB-GPU draait, is dit de nieuwste uitdager in de ternaire 27B-niche die we volgen.

## Wat Loyal 6GB is

Loyal 6GB is het eerste checkpoint van [Loyal AI](https://loyal.ai/) (modeloverzicht op loyal.ai/6gb), en de model card zegt expliciet dat het werk in uitvoering is: "This is the first checkpoint of Loyal 6GB. We are still training it." De positionering is lokale AI als persoonlijke assistent — instructies opvolgen, de juiste tools aanroepen, een taak afmaken — met het privacy-argument helder verwoord: wat u vraagt, blijft op uw machine.

Drie eigenschappen zijn belangrijk voor agentwerk, en ze zitten allemaal in dit ene checkpoint:

- **Volledige context van 262.144 tokens** — de ternaire compressie verkort het contextvenster niet.
- **Thinking standaard aan** — redeneeruitvoer kan per verzoek worden uitgeschakeld met `chat_template_kwargs: {"enable_thinking": false}`.
- **Tool calls** — OpenAI-compatibele function calling via llama-server, met een aanbevolen presence penalty van 1,5 voor gesprekken met veel toolgebruik.

## Architectuur: ternaire Qwen3.8-27B

De [model card](https://huggingface.co/LoyalAI/loyal-6gb) beschrijft het model als een dense Transformer uit de 27B-klasse gebouwd op [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), met "hybride lineaire en volledige attention." Het ternaire schema beperkt decodergewichten tot `{-1, 0, +1}`; de bestandstabel op de model card geeft de exacte indeling:

| Component | Formaat | Grootte |
| --- | --- | --- |
| Decodergewichten | ternair (TQ1_0) | 5,13 GB |
| Output head | Q3_K | 0,55 GB |
| Token-embeddings | Q2_K | 0,42 GB |
| **Totaal bestand** | `loyal-6gb.gguf` | **6,16 GB** (6.163.839.520 bytes) |

Het volledige model — gewichten, tokenizer en chat-template — is één GGUF-bestand met SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (gepubliceerd in `SHA256SUMS`). Omdat de gewichten zelf 6,16 GB innemen, houdt een 16 GB-kaart ongeveer 9 GB ruimte over voor KV-cache — genoeg om lange contexten te draaien zonder het model te hoeven splitsen. De card vermeldt dat u het ook uitsluitend op CPU kunt draaien met `--gpu-layers 0`.

## Runtime: een gepatched llama.cpp is vereist

Dit is het belangrijkste voorbehoud voor adoptie. De ternaire gewichten zijn opgeslagen in een **geroteerde basis**, waardoor het bestand niet werkt op een standaard llama.cpp. U moet llama.cpp bouwen op de vastgepinde commit `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` en `runtime/llama-cpp-explicit-post.patch` uit de modelrepo toepassen, en daarna serveren met:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Dat levert een OpenAI-compatibele API op `http://127.0.0.1:8080/v1`. Het sampling-recept komt rechtstreeks uit de card; de presence penalty ontmoedigt het model om namen of code te veranderen die het exact moet herhalen, en kan richting 0 worden verlaagd als dat gebeurt.

## Benchmarks: door de aanbieder gerapporteerd, en sterk

Alle onderstaande cijfers zijn van Loyal AI zelf, afkomstig uit de model card, naast de twee referentiepunten: Qwen3.8-27B op volledige 16-bit en Prism ML's Ternary Bonsai 2.5 27B (de andere ternaire 27B op dezelfde basis):

| Vaardigheid | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Instructies opvolgen | IFEval | 91,3 | 90,8 | **91,8** |
| Instructies opvolgen (nieuwe regels) | IFBench | 71,0 | 71,0 | **75,9** |
| Gebruikersproblemen oplossen | τ²-bench | 80,6 | 82,0 | **82,4** |
| Tool calling | BFCL v3 | 71,2 | 72,6 | **76,2** |
| Tools en geheugen | BFCL v4 | 70,8 | 67,2 | **75,0** |
| Taken voltooien | τ³-bench | 72,8 | 73,9 | **84,2** |

Loyal 6GB staat bovenaan in alle zes de rijen van deze zelf gerapporteerde cijfers, waaronder een sprong van 10,3 punten boven Bonsai 2.5 op taakvoltooiing bij τ³-bench. De uitsplitsing voor BFCL v4: non-live AST 84,4, live 78,2, irrelevance detection 77,9, geheugen 69,3 en multi-turn 53,0 — de multi-turn-score is de zwakste cel en een goed punt om te testen voordat u erop vertrouwt voor lange agentsessies.

## Onafhankelijke benchmarks: nog geen

Het model is vijf dagen oud, dus er zijn **nog geen benchmarks van derden** — elke score hierboven is gerapporteerd door de aanbieder. Zodra de gepatchede runtime end-to-end is geverifieerd, draaien we het door ons bevroren browser-planner-testframework en werken we dit bericht bij met vergelijkbare resultaten naast Bonsai 2.5 27B (dat we al hebben gemeten in onze 16 GB GPU-vergelijking) en onze LingLoop-builds.

## OpenRouter: niet vermeld

Gecontroleerd via de OpenRouter-model-API op 21 december 2026: Loyal 6GB **staat niet op OpenRouter**. Dit is een local-first release — de download is het product, en het bestand van 6,16 GB is bedoeld om op uw eigen machine naast uw andere apps te staan.

## WebBrain-context: de ternaire 27B-niche krijgt een derde naam

Onze berichtgeving volgt deze niche op de voet: Prism ML's Ternary Bonsai 2/2.5 27B (~6 GB, dezelfde Qwen3.8-27B-basis) werd onze eerste planner-aanbeveling voor 16 GB GPU's in de [vergelijking van LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), en [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) maakte het ternarisatierecept open-source. Loyal 6GB is de derde serieuze nieuwkomer op hetzelfde basismodel, met twee verschillen die er voor WebBrain toe doen:

1. **Het claimt betere tool-calling-cijfers dan Bonsai 2.5** (BFCL v3/v4, τ-bench) — als onafhankelijke runs zelfs maar de helft van die marge bevestigen, presteert het op papier beter dan de huidige belangrijkste plannerkandidaat.
2. **De runtime zorgt voor wrijving.** Bonsai draait op de runtime van Prism ML; Loyal vereist een vastgepinde llama.cpp-commit plus een patch. WebBrains offline modelmarktplaats zou eerst die aangepaste build moeten meeleveren voordat dit model een drop-in kandidaat is — tot die tijd is het een model om te volgen en te benchmarken, geen aanbeveling.

Aan de positieve kant: 6,16 GB aan gewichten laat comfortabele ruimte over voor KV-cache op zowel de RTX 5060 Ti 16 GB als de RTX 4060 Ti 16 GB, thinking en tool calls zijn ingebouwd in plaats van achteraf gefinetuned, en Apache 2.0 houdt de licentieketen schoon (het basismodel Qwen3.8-27B is ook Apache 2.0).

Het lab zit niet stil: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), een fine-tune van Qwen4-35B-A3B onder Apache 2.0, verscheen één dag na Loyal 6GB en is nu al trending. De moeite waard om in de gaten te houden — maar Loyal 6GB is degene die het gesprek over planners op 16 GB GPU's verandert.

## Kanttekeningen

- **Eerste checkpoint, nog in training** — de card zegt dat expliciet; verwacht dat de cijfers nog verschuiven.
- **Alleen benchmarks van de aanbieder** — nog niets onafhankelijks; behandel de tabel als een claim van de maker totdat we het zelf meten.
- **Gepatched llama.cpp vereist** — nog geen ondersteuning in standaard-runtimes; dit blokkeert direct gebruik in de meeste lokale stacks.
- **Multi-turn tool calling (53,0 op BFCL v4)** is het zwakste punt in de eigen cijfers van de card.