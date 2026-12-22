---
title: >
  EXL3 is op dit moment het beste kwantisatieformat voor lokale AI — zeker op Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (het van QTIP afgeleide trellisformat van turboderp) is de beste kwantisatie met lage bits voor lokale AI op Blackwell lite-hardware. Nu draait het ~3x sneller via SparkInfer, de vLLM-fork — inclusief op oneven aantallen GPU's en DGX Spark.
excerpt: >
  EXL3 behoudt meer kwaliteit per bit dan GGUF of EXL2, converteert goedkoop en zijn trellis-GEMMs passen perfect bij Blackwell sm_120/sm_121-hardware. SparkInfer (vLLM-fork) heeft het natively geïntegreerd en we halen ~3x de doorvoer van ExLlamaV3 — met gezonde tensor-/expert-parallelisme zelfs op oneven aantallen kaarten.
cardTitle: >
  EXL3 is op dit moment het beste kwantisatieschema voor lokale AI
titleTag: >
  EXL3: beste kwantisatie voor lokale AI op Blackwell Lite — WebBrain-blog
ogTitle: >
  EXL3 is op dit moment het beste kwantisatieschema voor lokale AI
ogDescription: >
  Van QTIP afgeleide trellis-kwantisatie, native in de SparkInfer-vLLM-fork: ~3x ExLlamaV3-doorvoer, fractionele bpw, TP op oneven kaartenaantallen, DGX Spark-ondersteuning. Plus de EXL3-modelkaarten van turboderp.
twitterTitle: >
  EXL3 is op dit moment het beste kwantisatieschema voor lokale AI
twitterDescription: >
  SparkInfer + EXL3 = ~3x ExLlamaV3-snelheden op Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Werkt met oneven kaartenaantallen. trellis > alles bij lage bpw.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  De afgelopen maanden hebben we lokale modellen op elke denkbare manier gedraaid — GGUF, EXL2, NVFP4, IQ-kwantisaties, noem maar op — en het oordeel wordt duidelijk: EXL3 van turboderp is op dit moment het beste kwantisatieschema voor lokale AI, en het verschil is het grootst op Blackwell lite-hardware (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Wat recent veranderd is, is dat het niet meer in één engine vastzit: SparkInfer, de vLLM-fork, heeft het natively geïntegreerd en rendert EXL3-checkpoints nu met ongeveer 3x de doorvoer die we op ExLlamaV3 kregen.
---

## Waarom EXL3 bij lage bitrates alles verslaat

EXL3 is een gestroomlijnde variant van **QTIP** van Cornell RelaxML. Waar GGUF i-quants en EXL2 per-blok-afrondingstrucs gebruiken, codeert EXL3 hoogdimensionale gewichtsvectoren in *optimale tail-biting trellisstructuren* met procedurele codebooks en een fused Viterbi-kernel. Concreet betekent dat twee dingen:

1. **Meer kwaliteit per bit.** Op 3–4 bpw houden EXL3-modellen coherentie waar oudere formaten uit elkaar beginnen te vallen. In de repo van turboderp is Llama-3.1-70B-EXL3 coherent op **1.6 bpw** — met een 3-bpw-head en een cache van 4096 tokens past de hele 70B onder 16 GB VRAM.
2. **Fractionele bitrates.** `convert.py -b 4.25` — je richt je op een bitrate die je kaarten precies vult. Geen "4-bit is 2 GB te kort, 5-bit past niet" meer.

De conversie-economie is ook een groot deel van het verhaal. De README vergelijkt met **AQLM**: een 70B kwantiseren met AQLM kost ~720 GPU-uur op een A100 (destijds ongeveer $850). EXL3 berekent de Hessians on the fly met de fused Viterbi-kernel en doet de hele conversie in **één stap** — een paar minuten voor kleine modellen, een paar uur voor 70B+, op een enkele RTX 4090. Daarom heeft dit format daadwerkelijk een bibliotheek van voorgekwantiseerde modellen in plaats van een paar showcase-repo's.

Anders dan EXL2 (dat tensors hernoemde om in een Llama-vormige wereld te passen) behoudt EXL3 de originele HF-bestandsstructuur, en dat is precies wat het mogelijk maakte om het in een echte serving-engine te stoppen.

## SparkInfer: EXL3 ontsnapte aan de single-user sandbox van ExLlama

ExLlamaV3 zelf kreeg dit jaar een enorme speedup — de kernels van v1.0.0 verdubbelden de doorvoer ruwweg (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Met DFlash-draftondersteuning haalt het 140+ tok/s op een enkele RTX PRO 6000 op agentische/coding-traces.

Maar ExLlama is een single-process bibliotheek — slechte concurrency, onhandig voor serving. Daarom is de SparkInfer-integratie belangrijk. **SparkInfer is een Blackwell-native fork van vLLM** (van de Local Inference Lab / Bittensor-bubbel) met een eigen CUDA-kenset ("B12X"). Het richt zich precies op de consumer-/edge-Blackwell-familie — `sm_120` (RTX 50-serie) en `sm_121` (DGX Spark), expliciet *niet* datacenter. En zijn EXL3 Trellis-backend ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) laadt native EXL3-checkpoints — inclusief rank-sliced GLM/DeepSeek MoE-payloads — **zonder repacking of requantization**. Je start gewoon met `--quantization exl3`.

Het resultaat, vanaf onze rig (4x RTX PRO 6000, TP4, CUDA 13.2, MTP speculative decoding):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 op 3.0–3.5 bpw</strong> — ~48.9 tok/s single stream op de eerste integraties, <strong>121 tok/s single stream met MTP3</strong> op de huidige SparkInfer-release, 297 tok/s op C4, 436 tok/s aggregate op C8</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>Context van 251K tokens met fp8/NVFP4 KV op vier kaarten, terwijl de KV klein blijft vergeleken met een GGUF-build van hetzelfde model</li>
</ul>
</div>

Dat is ruwweg **3x** de duurzame doorvoer die we van dezelfde EXL3-checkpoints onder ExLlamaV3 kregen. De winst komt van de Blackwell-native kernels zelf — SparkInfer claimt +86% decode ten opzichte van llama.cpp op een RTX 5090 (512 tok/s op 128 context met Qwen3.6-35B-A3B) — plus vLLM-klasse batching bovenop een format dat daarvoor single-stream-only was.

## Blackwell lite is de natuurlijke thuisbasis voor EXL3

"Blackwell lite" is de sm_120/sm_121-familie — de GPU's die op je bureau staan in plaats van in een rack:

- **RTX 5090** (32 GB) — de king van decode op 128 context; SparkInfer mat daar 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — workstations van 40/96 GB; de PRO 6000 is de sweet spot voor modellen van DGX-klasse thuis zonder het DGX-geluid
- **DGX Spark (GB10)** — 128 GB unified memory, sm_121. EXL3 is wat MoE-modellen van DeepSeek-klasse er daadwerkelijk op laat passen: de DeepSeek V4 Flash EXL3-build voedt een volledig residentieele 284B MoE met 262K-token-context op een *enkele* Spark (~38–49 tok/s, ~1,055 tok/s prefill)

Dikke datacenter-GPU's doen hier nauwelijks ter zake — dit zijn precies de machines waarop de kwaliteit-per-bit van het format zich uit in wel of niet passen.

## Oneven kaartenaantallen werken eindelijk

Tensor parallel in standaard vLLM vereist dat het aantal heads van het model gelijk opgaat in het aantal GPU's, en `--tensor-parallel-size 3` wordt op veel modellen niet ondersteund. De flexibele tensor- en expert-parallelsplitsingen van ExLlamaV3 hanteerden oneven opstellingen vanaf dag één (per-laag, per-expert plaatsing met paralellismelimieten per laag), en SparkInfer erft die flexibiliteit met de scheduler van vLLM erbovenop.

Onze 3-GPU-box (5090 + twee PRO 4000'en — ja, echt) draait soepel. Er zijn publieke logs van **GLM-5.2 (753B) geserveerd met TP=3 over drie DGX Sparks** met 15–16 tok/s decode en 215K context — een modelgrootte die op elke betaalbare config met even aantal kaarten simpelweg buiten bereik is. Gemengde kaartgroottes werken ook, want de rank-sliced checkpoints van EXL3 schelen niets om uniforme VRAM; je paralleliseert experts en kanalen, niet geheugenpools.

## De modelkaarten van turboderp zijn een klik waard

Het [Hugging Face-account](https://huggingface.co/turboderp) van turboderp host inmiddels **148 modellen**, met een onderhouden [EXL3-modellencollectie](https://hf.co/collections/turboderp/exl3-models). De kaarten daar zijn ongebruikelijk goed: elke documenteert bpw-varianten, KV-cache-opties en welke runtime ze daadwerkelijk getest heeft. Huidige uitblinkers:

| Model | Waarom interessant |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Het community-werkpaard (~574 downloads). Op 4.15 bpw turboaangejaagd door DFlash speculative decoding — 177+ tok/s op coding-traces, enkele PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts op ~3 bpw. Past op een DGX Spark; de kaart bevat de Spark-profielen. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Het kleine denkmodel zoals het hoort — wat wij draaien op het lokale pad van WebBrain voor goedkope agentische taken. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Zustermodel van het bovenstaande, meer capaciteit per VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | De open MoE van OpenAI, ~3 bpw; 120B in het tweecijferige GB-bereik. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Zelfde gewichtsklasse, andere afwegingen; goed voor rigs met 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant-variant | Potvers (uren oud) — het 30B-creatiemodel in native EXL3. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Coder-gespecialiseerd; uitstekende codeerkwaliteit van ~2.5–3 bpw per GB. |

## Hoe je het echt draait

- **Single user, één GPU:** blijf bij ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — installeren, wijzen naar een modelmap, klaar.
- **Serving / multi-user / multi-GPU:** gebruik de SparkInfer-vLLM-fork. Verwacht een source-build (CUDA 13.x voor Blackwell), dan `--quantization exl3`, zet `--tensor-parallel-size` op je aantal kaarten (oneven kan prima), voeg op workstations `--kv-cache-dtype fp8` toe of NVFP4 op GB10.
- **DGX Spark:** volg een pinned recipe (bijv. de [DeepSeek V4 Flash + SparkInfer-variant](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — het attention-pad van sm_121 en het laden van EXL3 liggen al verkabeld, en de KV-cache-instellingen doen er meer toe dan op x86.

## Conclusie

GGUF is nog steeds de veilige standaard als je CPU/Apple/AMD-portabiliteit nodig hebt, en NVFP4 heeft zijn plek op datacenter-Blackwell. Maar als je de machine bezit, de kaarten NVIDIA zijn en je **kwaliteit per bit per dollar** belangrijk vindt, dan is EXL3 het format en Blackwell lite + SparkInfer de stack van dit moment. ~3x op ExLlamaV3 op dezelfde bestanden, echte serving-concurrency, oneven kaartenaantallen welkom, en een first-party-bibliotheek van al geconverteerde modellen. Dat is de beste lokale-AI-setup die ik vandaag ken.
