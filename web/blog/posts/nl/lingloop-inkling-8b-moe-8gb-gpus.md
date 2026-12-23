---
title: >
  LingLoop: een door Inkling geïnspireerd 8B MoE dat een 27B ternaair model verslaat bij tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  We hebben de kernlagen van Ling-3.0-tiny in een lus doorlopen zoals Thinking Machines de lagen van Inkling 2 Mini in een lus doorloopt, een adapter van 12.63M parameters getraind met het bevroren basismodel, en kregen WebBrain-LingLoop-8B-A1.3B. In onze vergelijkende gekwantiseerde run scoorde het Q4_K_M-build van 5.62 GB 59.38% op ons bemonsterde BFCL-gemiddelde tegenover 57.50% voor het ternaire Bonsai 2.5 27B van 5.99 GB.
excerpt: >
  LingLoop neemt een bevroren hybride 8B MoE-basis en laat de 16 kernlagen twee keer draaien via een kleine getrainde cross-pass-adapter. Het resultaat scoort 61.25% op ons bemonsterde BFCL-gemiddelde voor tool calling — 10.63 punten boven de basis — en in een vergelijkende gekwantiseerde run verslaat het Q4_K_M-build van 5.62 GB het ternaire Bonsai 2.5 27B van 5.99 GB (59.38% vs 57.50%).
titleTag: >
  LingLoop: een door Inkling geïnspireerd 8B MoE dat een 27B ternaair model verslaat bij tool calling - WebBrain-blog
ogTitle: >
  LingLoop: een door Inkling geïnspireerd 8B MoE voor 8 GB GPU's
ogDescription: >
  Geloopte diepte op een bevroren 8B MoE-basis: +10.63 punten boven de basis op bemonsterd BFCL, en een vergelijkende Q4_K_M-run die het ternaire Bonsai 2.5 27B van 5.99 GB voorbijstreeft.
twitterTitle: >
  LingLoop: 8B geloopte MoE, 1.3B actief, past op 8 GB
twitterDescription: >
  Bevroren basis + lusadapter van 12.63M parameters. 61.25% bemonsterd BFCL; verslaat het ternaire Bonsai 2.5 27B in een vergelijkende Q4_K_M-run.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  We namen [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), lieten haar 16 kernlagen twee keer draaien zoals [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) haar middelste lagen in een lus doorloopt, en trainden een **adapter van 12.63M parameters** met de basismodelgewichten bevroren. Het resultaat is [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): ongeveer 8B parameters totaal, 1.3B actief per token, circa 5.3 GB gekwantiseerd, en **59.38% op ons bemonsterde BFCL-gemiddelde voor tool calling in een vergelijkende gekwantiseerde run** — en daarmee vóór het ternaire Bonsai 2.5 27B van 5.99 GB met 57.50%. We hebben de volledige details op [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) geplaatst.
---

## Wat LingLoop is

LingLoop is ons eerste model met geloopte diepte. Het idee komt van Thinking Machines' Inkling 2 Mini, een geloopte transformer waarvan de 12 middelste lagen drie keer per forward pass draaien en die we eerder benchmarkten op onze OpenRouter-planner-harness. Inkling 2 Mini is groot — 26.4B totaal, 5.4B actief, ongeveer 20 GB in gemengde precisie — dus past het niet in de 8-GB-GPU-klasse waar WebBrain op mikt.

LingLoop past hetzelfde structurele idee toe op een klein, al open basismodel: Ling-3.0-tiny, een 24-laags hybride mixture-of-experts-model met 128 experts (8 actief per token). De basismodelgewichten blijven bevroren; we trainen alleen een kleine cross-pass-adapter waardoor de tweede pass van de geloopte lagen staat uit de eerste kan lezen. Ongeveer 12.63M trainbare parameters deden het werk.

Die ontwerpkeuze is het hele punt. Geloopte diepte wordt meestal gepresenteerd als een architectuurwijziging — je traint of implementeert het model opnieuw. Hier is het een add-on: de basischeckpoint blijft ongewijzigd, de adapter is klein, en de tweede pass loopt via geïsoleerde virtuele lagen in plaats van de fysieke, zodat de eerste pass bit-voor-bit de eerste pass van het originele model is.

## Hoe de lus werkt

De 24 lagen van Ling-3.0-tiny zijn georganiseerd als zes blokken van `[3 KDA + 1 MLA]` — drie KDA-aandachtslagen plus één MLA-laag per blok. De indeling van LingLoop is:

- **Prelude, lagen 0..3:** draaien één keer
- **Core, lagen 4..19:** draaien twee keer
- **Coda, lagen 20..23:** draaien één keer

Pass 0 gebruikt de fysieke slots `4..19`. Pass 1 doorloopt dezelfde 16 logische lagen opnieuw, maar via **geïsoleerde virtuele slots `24..39`** — aparte gewichtssets voor de recurrente staat, zodat de tweede pass de eerste niet kan overschrijven.

Tussen de twee passes wordt staat uitgewisseld via de getrainde adapter:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

De toegevoegde 12.63M parameters zijn de depth-attention-lesers en de rank-64 zero-init-poorten in die uitwisseling. Zero-init betekent dat de adapter aan het begin van het trainen dicht bij een identity-pass ligt, waardoor het gedrag van het bevroren basismodel intact blijft terwijl de lus leert iets nuttigs te doen met de tweede doorloop.

Het model is nog steeds een machine met 8B parameters met ongeveer 1.3B actief per token. Een 2x-pass over de kernlagen kost rekenkracht, niet capaciteit — precies de afweging die een 5.3 GB gekwantiseerd build op een 8 GB GPU kan betalen.

We hebben hetzelfde idee eerst op een groter basismodel uitgevoerd: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) loopt lagen 5..14 van Ring-mini-2.0 in een lus met 10.5M toegevoegde parameters. LingLoop is de kleinere variant, toegepast op het hybride KDA/MLA-basismodel:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Basis | Ring-mini-2.0 | Ling-3.0-tiny |
| Totaal / actief | 16.4B / 1.4B | ~8B / 1.3B |
| Fysieke lagen | 20 | 24 |
| Geloopte lagen | `5..14` | `4..19` |
| Passes | 2 | 2 |
| Virtuele slots | `20..29` | `24..39` |
| Toegevoigde parameters | 10.5M | 12.63M |
| GGUF-architectuur | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 punten boven de basis

De benchmark is onze bemonsterde BFCL-tool-calling-evaluatie: 80 single-turn Python AST-cases en 20 multi-turn simulator-cases. Alle zes onderstaande modellen draaiden dezelfde cases. We evalueerden LingLoop vanuit zijn safetensors-checkpoint, Inkling-2-Mini als IQ4_NL GGUF en de andere baselines als Q4_K_M GGUF; het gemiddelde weegt beide suites gelijk.

| Model | BFCL-gemiddelde over twee suites |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Het geloopte model verslaat het Qwen3.6 MoE met 35B actieve parameters en Inkling 2 Mini ruimschoots, en zit binnen 6.25 punten van het 27B-dichte Qwen3.8 met ongeveer een derde van de actieve parameters per token.

De opsplitsing is waar het interessant is. Ten opzichte van de Ling-3.0-tiny-basis:

- Single-turn: **73/80 → 74/80** — de basis zat al bijna aan haar plafond bij eenmalige tool-aanroepen, dus de lus haalt daar bijna niets uit.
- Multi-turn: **2/20 → 6/20** — de lus verdrievoudigde multi-turn-afwerking.

Dat patroon is het argument voor geloopte diepte in agent-omgevingen: eenmalige tool-aanroepen zijn een opgelost probleem voor kleine MoE-modellen, maar multi-turn toolgebruik is waar 8B-klassemodellen afvallen, en een tweede pass over de kernlagen is een goedkope manier om het model een tweede kans te geven de draad van een meerstaps toolconversatie vast te houden.

## Vergelijkende 8 GB-run: LingLoop Q4_K_M vs Bonsai 2.5 27B

Voor tool calling op deze gewichtsgrootte vergeleken we LingLoop met de beste huidige ternair-kwantisatie-optie: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), waarover we berichtten toen de open source-publicatie plaatsvond. Beide GGUF-builds draaiden dezelfde cases met afgestemde prompts, tokenplafonds en scoring. Bestandsgroottes zijn decimalen GB.

| Vergelijkende benchmark | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL single-turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop pakt de single-turn- en IFEval-marges en deelt bij multi-turn. Op ons bemonsterde gemiddelde: **59.38% vs 57.50%** — een 8B-model met 1.3B actieve parameters dat een 27B-ternair model verslaat dat 0.37 GB groter is, op de tool-calling-workload waar een browser-agent van leeft of sterft.

Twee eerlijke kanttekeningen. Multi-turn is nog steeds 25% voor beide modellen, wat absoluut genomen laag is; de lus verdubbelde het voor LingLoop ten opzichte van de basis, maar de hele modelklasse is nog niet goed in langdurige toolconversaties. En beide cijfers komen uit onze bemonsterde subset, niet uit de volledige BFCL-suite.

## Wat LingLoop niet is

Enkele grenzen die we vooraf noemen, want we vermelden ze ook in het modelkaartje:

- **Alleen tekst.** LingLoop is een tekstmodel. Wie een lokaal model wil dat ook pagina's kan bekijken, voor hem is dat een ander bericht.
- **Het heeft een specifieke llama.cpp-build nodig.** De GGUF-architectuur is `bailingmoe3_loop`, die nog niet in standaard llama.cpp zit. Gebruik een build met ondersteuning voor de `bailingmoe_loop`-familie — onze validatie draaide `test-llama-archs -a loop` groen op `bailingmoe2_loop`, `bailingmoe3_loop` en `inkling2_loop`.
- **De gekwantiseerde builds zijn experimenteel.** De BF16- en gekwantiseerde checkpoints reproduceren het single-pass-model nauw — PPL op een 58-token parity-prompt was 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — maar onafhankelijke evaluatie wordt aanbevolen voordat je er paden in productie op bouwt.

De 8 GB-passing is echter het hoofdpunt: het Q4_K_M-build draait op een enkele 8 GB GPU met volledige offload.

## Aan de slag

Downloads (groottes in decimalen GB, van de [modellenpagina](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Bestand | Type | Omvang |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Snelstarten met een `bailingmoe3_loop`-bekwame llama.cpp-build:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Dat completion-pad heeft ons validatieantwoord opgeleverd (`391` voor 17 × 23). Gebruik `--single-turn` in plaats van `--no-conversation` om de Ling-chattemplate van de basis toe te passen; op het chat-pad kan het model een korte chain-of-thought vóór het definitieve antwoord produceren.

## Community-discussie en waar we op letten

De [r/LocalLLaMA-thread](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) is waar de details en de vragen zitten. De twee dingen waar we het meest op letten:

1. **De geloopte architectuur stroomopwaarts brengen.** `bailingmoe3_loop` werkt in onze llama.cpp-build, maar het model is niet eenvoudig te draaien totdat geloopte MoE-architecturen in een standaard- of wijdgebruikte build terechtkomen. Elk extra ecosysteem-build dat het ondersteunt, maakt de release reëel voor meer mensen.
2. **Multi-turn is het echte grensgebied.** 25% multi-turn op een vergelijkende 8 GB-run is het beste cijfer dat we op deze grootte hebben, maar het is absoluut genomen nog steeds slecht. De lus verdrievoudigde het ten opzichte van de basis, wat zegt dat de richting juist is; de omvang van de resterende kloof zegt dat er nog veel werk zit in agent-training voor kleine modellen.

En als het 8 GB-verhaal standhoudt, is het voor de hand liggende vervolg RingLoop op 16B voor de 12–16 GB-klasse — dezelfde lus, groter basismodel, al op Hugging Face.

## Conclusie

LingLoop is een kleine inzet op een groot idee: dat geloopte diepte een goedkope, toevoegbare upgrade is voor kleine open MoE-basismodellen in plaats van een volledige herschrijving van de architectuur. Een bevroren 8B-model plus 12.63M trainbare parameters won 10.63 punten bemonsterd BFCL ten opzichte van zijn basis, versloeg een 35B-actief MoE en een 27B-ternair model in vergelijkende gekwantiseerde runs, en past op een enkele 8 GB GPU.

Het is alleen tekst, het heeft een specifieke llama.cpp-build nodig, en de multi-turn-score is absoluut genomen laag. Maar met 5.3 GB is het momenteel het sterkste tool-calling-model waar we een kleine-GPU WebBrain-installatie op kunnen richten — en het is van ons, dus we kunnen het blijven verbeteren.
