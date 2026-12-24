---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA's open agentic-coding MoE heeft eindelijk GGUF-quants
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA bracht op 18 december 2026 Nemotron-Labs Cascade-3 30B-A3B uit: een 30B Mamba-hybride MoE met 3B actieve parameters, ge-post-trained voor agentic coding met Cascade RL, en nu beschikbaar als GGUF-quants vanaf ~16,7 GiB. SWE-bench Verified 75,7 en Terminal-Bench 2.1 85,3, voorlopig allemaal door de aanbieder gerapporteerd.
excerpt: >
  Cascade-3 is NVIDIA's derde generatie open agentic-codingmodel: een 31,6B Nemotron-H hybride (23 Mamba-, 23 MoE-, 6 attention-lagen) met 3B actieve parameters, getraind op bijna 1M codeer- en terminalomgevingen. Het evenaart Qwen4-35B-A3B op Terminal-Bench 2.1 met 3B actief, scoort 75,7 op SWE-bench Verified, en dankzij 97 kwantisatie-repo's draait het eindelijk lokaal — Q4_K_M van ~24,7 GB past op een 32 GB-kaart of een 2x16 GB-opstelling.
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B architectuurbespreking - WebBrain-blog
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA's open agentic-coding MoE
ogDescription: >
  Architectuur, Cascade RL-training, benchmarks van de aanbieder, GGUF-quantgroottes en lokale hardwaregeschiktheid voor NVIDIA's 30B-A3B Nemotron-H hybride codeermodel.
twitterTitle: >
  Cascade-3 30B-A3B: agentic-coding MoE, GGUF-quants nu beschikbaar
twitterDescription: >
  NVIDIA's 31,6B Mamba-hybride MoE met 3B actieve parameters: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (door aanbieder gerapporteerd). 97 quant-repo's, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA bracht op 18 december 2026 [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) uit, en het is het agentic-codingmodel dat we in onze scan van 21 december al signaleerden maar moesten overslaan: toen had het nog geen GGUF-kwantisaties. Dat veranderde deze week — het model heeft nu 97 kwantisatie-repo's, van Q2_K rond ~16,7 GiB tot Q8_0, en recente builds van llama.cpp bevatten de `nemotron_h` MoE-ondersteuning die nodig is om het te draaien. Voor een codeermodel met 3B actieve parameters onder een open licentie is dat een lokale inferentiekandidaat die op eigen kracht aandacht verdient.

## Wat Cascade-3 daadwerkelijk is

De [model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) beschrijft een open 30B Mixture-of-Experts-model met ruwweg 3B geactiveerde parameters, ge-post-trained vanuit [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — dezelfde basis als Nemotron-Cascade 2. Het post-training-recept bestaat uit Cascade RL plus multi-domain on-policy distillation (MOPD), toegepast op bijna 1M omgevingen en taken verdeeld over software engineering, terminalgebruik, front-end coding, cybersecurity en 3D-creatie. De licentie is de [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permissief, maar geen Apache/MIT; beschouw het als "open weights met voorwaarden van NVIDIA", dezelfde familie als het Nemotron 3.5 Decision-model dat we eerder bespraken.

## Architectuur: een Mamba-hybride MoE

De architectuurstring is `NemotronHForCausalLM` (`nemotron_h`), en de cijfers op de card zijn ongewoon specifiek:

| Eigenschap | Waarde |
| --- | --- |
| Totaal aantal parameters | 31.577.937.344 (~31,6B) |
| Geactiveerde parameters | ~3B (de A3B-aanduiding) |
| Lagen | 52: 23 Mamba, 23 MoE, 6 attention |
| Hidden size | 2.688 |
| Gerouteerde experts | 128, 6 geselecteerd per token; 1 gedeelde expert |
| Attention-heads / KV-heads | 32 / 2 (GQA) |
| Vocabulaire | 131.072 |
| Contextlimiet in config | 1.048.576 tokens |

Twee structurele details zijn belangrijk voor lokaal gebruik. Ten eerste is de lagenmix — 23 Mamba-2-lagen, 23 MoE-lagen en slechts 6 attention-lagen — het Nemotron-H hybride patroon: lange contexten blijven goedkoop omdat de meeste lagen geen KV-cache bijhouden, en de 6 attention-lagen gebruiken slechts 2 KV-heads. Ten tweede blijft de rekenkracht per token met 128 gerouteerde experts en 6 actieve per token plus één gedeelde expert in het A3B-gebied, ook al zijn de gewichten 31,6B — u betaalt geheugen, geen FLOPs.

De chat-template is ChatML met standaard een thinking-modus (`enable_thinking=True`) en een instruct-modus die de beurt van de assistent opent met een leeg redeneerblok; voor multi-turn gesprekken bewaart het eerdere redeneringen tenzij u `truncate_history_thinking=True` meegeeft. Tool calls gebruiken het Qwen3-Coder XML-formaat, dus vLLM's `--tool-call-parser qwen3_coder` en de meegeleverde `nano_v3` reasoning-parser verwerken beide.

## Benchmarks: sterk, maar volledig door de aanbieder gerapporteerd

De hoofdtabel van de card, gedraaid in de mini-swe-agent-harness (temperatuur 1,0, top_p 0,95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75,7 | — | 76,0 | 79,2 |
| SWE Multilingual | 73,1 | — | 66,9 | 73,7 |
| SWE Pro V1 | 59,4 | 61,7 | 51,2 | — |
| SWE Pro V2 | 95,3 | — | — | — |
| DeepSWE v1.1 | 55,4 | 61,8 | — | 48,2 |
| Terminal-Bench 2.1 | 85,3 | 85,7 | 51,7 | 71,6 |
| Terminal-Bench 4.0 | 19,1 | 19,9 | — | 5,6 |
| NL2Repo | 55,6 | 51,7 | — | — |
| CyberGym | 74,5 | 38,5 | — | — |
| BrowseComp | 70,5 | 66,0 | — | — |
| Tau3 | 72,9 | 67,2 | — | — |
| AIME26 | 93,8 | 92,7 | 94,7 | — |
| GPQA-Diamond | 84,8 | 86,0 | 83,5 | — |
| HLE (zonder tool) | 15,4 | 21,4 | 22,0 | — |

De eerlijke lezing: Cascade-3 evenaart of verslaat Qwen4-35B-A3B op de meeste agentic-rijen (Terminal-Bench 2.1 met 85,3 vs 85,7 is gelijkspel, NL2Repo en CyberGym zijn duidelijke overwinningen, DeepSWE en HLE zijn verliezen) terwijl het slechts 3B parameters activeert. BrowseComp 70,5 en Tau3 72,9 zijn de rijen waar een bouwer van browseragenten het meest op moet letten — dat zijn algemene web-/tool-use-benchmarks, niet alleen code.

**Er zijn nog geen onafhankelijke metingen.** Elke score hierboven komt uit NVIDIA's eigen harnesses, en [de analyse van Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) bevestigt dat Artificial Analysis ook nog geen score heeft vermeld. Het technische rapport laat nog op zich wachten, dus behandel de tabel als claims van de aanbieder totdat iemand hem opnieuw draait — precies het soort test dat we in WebBrains eigen harness zouden doen voordat we het als planner vertrouwen.

## Kwantisatie: 97 repo's, en de groottes passen op 32 GB

De afwijsreden van onze vorige scan — geen GGUF — is van de baan. De [model tree](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) vermeldt 97 kwantisaties; de twee meest gebruikte zijn die van [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) en [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Representatieve groottes (bartowski, decimale GB):

| Quant | Grootte |
| --- | ---: |
| IQ2_XXS | 18,1 GB |
| Q3_K_S | 18,2 GB |
| Q4_0 | 18,3 GB |
| Q4_K_M | 24,7 GB |
| Q5_K_M | 26,2 GB |
| Q6_K | 33,6 GB |
| Q8_0 | 33,6 GB |

Let op de ondergrens: zelfs IQ2_XXS is ~18 GB omdat het totaal van 31,6B parameters reëel is — dit is een geheugenzwaar, rekenlicht model. Op onze referentiehardware betekent dat:

- **RTX 5060 Ti / 4060 Ti 16 GB (enkele kaart):** niets past volledig op de kaart; Q2_K/Q3_K_S van ~16,7–18,2 GiB vereist CPU-offload van de experttensors. Met 3B actieve parameters is MoE-inferentie met offload daadwerkelijk werkbaar — experts vormen het leeuwendeel van de gewichten en het hot path is klein.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) past met ruimte over voor context. Dit is de natuurlijke thuishaven op één kaart.
- **2x 16 GB-stack (32 GB totaal):** Q4_K_M splitst netjes over beide kaarten.

**OpenRouter:** niet vermeld — gecontroleerd via de [models API](https://openrouter.ai/api/v1/models) op 23 december 2026; er bestaat geen Cascade-3-vermelding, dus lokaal of self-hosted vLLM is de enige manier om het te draaien.

Voor llama.cpp hebt u een build nodig die `nemotron_h` MoE kent — de quant-repo's zijn getest tegen builds van medio december 2026 (de repo van Jpluethe noemt bijvoorbeeld llama.cpp `59b7165`; oudere meegeleverde builds in apps als LM Studio of Ollama missen dit mogelijk). vLLM-ondersteuning is officieel vanaf `vllm>=0.25.1` met de `nano_v3` reasoning-parserplugin.

## WebBrain-context

Cascade-3 richt zich nadrukkelijk op de niche van coding- en terminal-agenten, maar de BrowseComp/Tau3-rijen maken het ook een plausibele **algemene plannerkandidaat**: agentic tool-use-training, thinking/instruct-modi en een 3B-actief decodeerpad dat de latentie op consumentenhardware binnen de perken houdt. Het Mamba-hybride ontwerp is de interessante gok — als NVIDIA's claim dat deze lagen schalen naar 1M context in de praktijk standhoudt, zou een lokale planner lange browsegeschiedenissen kunnen dragen zonder de KV-cachemuur die dense 30B-modellen stopt.

De kanttekeningen zijn dezelfde als bij elke recente open release van NVIDIA: OpenMDW-1.1 is geen standaard permissieve licentie, elke benchmark is door de aanbieder gerapporteerd, en de onafhankelijke verificatiecommunity heeft de achterstand nog niet ingelopen. Let op het technische rapport en SWE-bench-herhalingen door derden; als een onafhankelijke harness iets in de buurt van 75,7 op SWE-bench Verified reproduceert bij 3B actief, wordt dit het standaard lokale agentic-codingmodel. Tot die tijd is het "sterke claims van de aanbieder, eindelijk lokaal te draaien" — de moeite waard voor een quant-download op de 32 GB-kaart, niet voor een plannermigratie.

**Links:** [Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA research-blog](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom-analyse](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)