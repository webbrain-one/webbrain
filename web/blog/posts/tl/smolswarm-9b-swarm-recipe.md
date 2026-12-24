---
title: >
  SmolSwarm-9B: bukas na recipe ng Hugging Face sa pagsasanay ng modelo upang maging kakampi sa swarm
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Inilabas ng Hugging Face ang SmolSwarm-9B noong Disyembre 15, 2026: isang 9B Qwen3.5 fine-tune na sinanay sa sarili nitong matagumpay na mga multi-agent collaboration, na may ganap na bukas na recipe, mga Apache 2.0 weight, at mga GGUF quant mula 5.68 GB. Natalo ng apat na agent ang labing-anim sa parehong badyet sa matematika gamit ang 4.7x na mas kaunting token.
excerpt: >
  Hindi mas malaking planner ang SmolSwarm-9B — isa itong 9B teammate model na na-fine-tune sa 4,119 ng sarili nitong mga transcript ng pakikipagtulungan. Sa AoPS-400, nakaabot ng 76.0% ang apat sa kanila kung saan 67.7% ang inabot ng apat na base agent, at nananatili ang lamang para sa mga pangkat na 8 at 16. Dahil sa Apache 2.0, bukas na dataset, bukas na training code, at Q4_K_M GGUF sa 5.68 GB, mura itong subukan bilang parallel-verification unit.
titleTag: >
  Pagsusuri sa arkitektura ng SmolSwarm-9B - WebBrain Blog
ogTitle: >
  SmolSwarm-9B: isang bukas na recipe para sa mga swarm teammate model
ogDescription: >
  Arkitektura, self-distillation recipe, mga benchmark ng pakikipagtulungan, at mga laki ng GGUF quant para sa 9B multi-agent teammate model ng Hugging Face.
twitterTitle: >
  SmolSwarm-9B: 9B teammate model, 5.68 GB GGUF
twitterDescription: >
  Qwen3.5-9B na na-fine-tune sa sarili nitong mga swarm transcript. Walang orchestrator, pinagsasaluhang message board, 76.0% Team@4 sa AoPS-400. Apache 2.0.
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

Inilabas ng Hugging Face ang [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) noong kalagitnaan ng Disyembre 2026, at isa ito sa iilang kamakailang open-weight release na kawili-wili dahil sa estruktura kaysa sa purong laki. Hindi ito mas malaking planner. Isa itong 9B model na na-fine-tune upang gampanan nang mahusay ang iisang tiyak na trabaho: ang maging kakampi sa loob ng isang swarm ng mga kopya ng sarili nito. Apache 2.0 ang mga weight, ganap na bukas ang training data at recipe, at nagsisimula sa 5.68 GB ang opisyal na [GGUF repo](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) — sapat na maliit upang magpatakbo ng apat na agent sa iisang 16 GB card.

## Ano talaga ang SmolSwarm-9B

Ang maikling bersyon mula sa [model card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): tumatanggap ang ilang agent ng parehong problema at sabay-sabay na nagtatrabaho rito sa isang pinagsasaluhang message board. Nagpo-post sila ng mga plano at bahagyang resulta, sinusuri ang gawa ng isa't isa gamit ang code, at pinananatili ang sarili nilang sagot maliban kung may magturo ng konkretong pagkakamali. Walang orchestrator — inaayos ng mga agent ang sarili nila sa board sa pamamagitan ng tatlong tool (`message_board.post`, `message_board.read`, `message_board.wait`) sa loob ng isang sandbox na may shell at Python interpreter.

Ang pagsasanay ang pinakakawili-wiling bahagi. Isa itong **self-distillation nang walang mas malakas na guro**:

- Tumakbo ang base na Qwen3.5-9B sa mga pangkat na tig-aapat sa 4,703 na problema sa competition math.
- Pinili lamang ng pangkat ang mga transcript kung saan nakuha ng pangkat ang tamang sagot **at** totoong nagtulungan ang mga agent (nag-post ng mga plano, nag-cross-check, nagrebisa pagkatapos basahin ang board).
- Ang resulta ay ang [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4,119 na sinalang transcript sa 1,953 problema, 102.4M token, kung saan 52.6M ang assistant-loss token.
- Full-parameter SFT sa Qwen3.5-9B para sa 3 epoch (387 step, peak LR 1e-5), kung saan kinukwenta lamang ang loss sa sariling mga turn ng agent upang hindi kailanman magsanay ang modelo sa mga post ng kakampi. Pampubliko ang training config sa [smol-swarm repo](https://github.com/huggingface/smol-swarm).

Walang demonstrasyon ng tao, walang mas malaking teacher model, walang RL. Pagsala lamang ng sarili mong matagumpay na mga pagtakbo ng pangkat at pag-fine-tune sa mga ito.

## Arkitektura

Pinananatili ng SmolSwarm-9B nang hindi binabago ang arkitektura ng [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B):

| Katangian | Halaga |
| --- | --- |
| Mga parameter | ~9B (dense) |
| Base | Qwen/Qwen3.5-9B |
| Attention | Hybrid: Gated DeltaNet linear attention na salitan sa gated full attention sa rasyong 3:1 |
| Vision | Pinanatili ang orihinal na Qwen3.5 vision encoder |
| Konteksto | Tumatanggap ng 262,144 token; mga halimbawa ng pagsasanay hanggang 131,072 |
| Pag-iisip | Sinanay at sinuri nang naka-`enable_thinking=False` |
| Mga default sa sampling | temperature 1.0, top-p 1.0, top-k 40 (mula sa `generation_config.json`) |
| Lisensya | Apache 2.0 |

Dalawang detalye sa deployment ang mahalagang tandaan. Una, may kasamang **prefix-preserving chat template** ang checkpoint: ang mga naunang turn ay nire-render nang eksakto tulad ng dati, kaya muling nagagamit ng isang mahabang multi-turn agent trajectory ang KV cache mula sa isang turn patungo sa susunod — direktang mahalaga para sa mga swarm loop kung saan lumalaki ang board bawat turn. Pangalawa, sinanay ang modelo sa pagtawag ng tool gamit ang Qwen3 harness, at sine-serve ito ng Hugging Face sa vLLM gamit ang `--tool-call-parser qwen3_coder` at `--max-model-len 262144`.

## Ang mga numero ng pakikipagtulungan

Mula sa mga pagsusuri sa card (lahat ay harness-internal, parehong protocol para sa base at fine-tune):

| Setup | AoPS-400 Team@4 | Mga tala |
| --- | --- | --- |
| 4 na base Qwen3.5-9B agent | 67.7% | Reference team |
| 4 na SmolSwarm-9B agent | **76.0%** | Sinanay na setting |
| 1 agent, parehong kabuuang token budget | 65.0% | Serial baseline |
| 4 na SmolSwarm agent vs 16 na base agent | tabla | Gamit ang **4.7x na mas kaunting output token** |

Ang pahayag tungkol sa generalization ang dapat bantayan: sa mga pangkat lamang ng apat sila nagsanay, ngunit nananatili ang pagbuti para sa mga pangkat ng 8 at 16 sa AoPS, at nagpapatuloy ito sa SmallMath-600 — isang benchmark na hindi nila ginamit sa pagsasanay (85.2% vs 80.5% para sa base team). Halos 2.5x na mas mabilis ang critical-path latency kaysa sa serial single-agent budget.

Kakaibang tapat din ang card tungkol sa kung ano ang hindi kayang gawin nito:

- **Matematika lamang.** Lahat ng training data ay competition math. Idinisenyo ang recipe upang mailipat sa software engineering, ngunit hindi pa ito nasasanay o nasusuri roon.
- **Hindi mas mahusay na solo reasoner.** Sa badyet na kasinglaki ng pangkat, hindi mas magaling ang isang SmolSwarm agent kaysa sa isang base agent (65.0% vs 65.5% sa AoPS-400). Nagmumula ang pakinabang sa pakikipagtulungan, hindi sa mas malakas na modelo.
- **Nakasalalay sa harness.** Natuto itong makipagtulungan sa loob ng isang tiyak na setup (shared board, sandbox, mga tagubilin sa `team.md`, wake-up checklist). Maaaring iba ang maging kilos ng ibang prompt o format ng tool.
- **Hindi perpekto ang pakikipagtulungan.** Bihirang tumukoy ng partikular na kakampi ang mga agent, at hindi sinukat ng mga may-akda kung gaano kadalas silang sumasang-ayon nang hindi nagche-check.

**Wala pang mga independiyenteng third-party benchmark** — bawat numero sa itaas ay mula sa sariling evaluation harness at model card ng Hugging Face. Taglay ng [HF blog post](https://huggingface.co/blog/smolswarm) at ng [smol-swarm repo](https://github.com/huggingface/smol-swarm) ang parehong mga numero.

## Mga quantization at lokal na pagkasya

Inililista ng opisyal na GGUF repo ang bawat quant kasama ang laki nito sa disk:

| File | Laki |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (vision) | 0.92 GB |

Pinapatakbo ng sariling llama.cpp launch line ng card ang `Q8_0` gamit ang `-ngl 999 -fa on`, quantized KV cache (`-ctk q8_0 -ctv q8_0`), `-c 262144`, at `-np 4` — apat na parallel slot para sa apat na swarm agent. Sa isang 16 GB card, nag-iiwan ng puwang para sa apat na konteksto ang Q4_K_M o Q5_K_M; kasya ang isa o dalawa sa Q8_0. Isa itong modelo kung saan abot-kaya nang lokal ang swarm pattern: ang buong punto ay pagpapatakbo ng ilang agent, at ginagawa itong pang-iisang GPU ng 5.68 GB bawat agent.

**Hindi nakalista sa OpenRouter** ang modelo (naberipika laban sa OpenRouter models API noong Disyembre 22, 2026), kaya lokal o self-hosted vLLM lamang ang tanging mga landas sa pag-serve.

## Bakit ito mahalaga para sa WebBrain

Karamihan sa gawaing pang-planner ng WebBrain ay tungkol sa isang malakas na modelong gumagawa ng isang mahusay na susunod na aksyon. Itinuturo ng SmolSwarm ang kabilang bahagi: **murang parallel verification**. Ang apat na 9B agent na sabay-sabay na sumusuri ng plano sa isang shared board ay may ibang failure profile kumpara sa isang 35B planner — mas maraming redundant compute, mas kaunting single-point-of-failure na pangangatwiran, at bumababang bayad sa token kapag nagkatugma ang pangkat (ang 4.7x na numero).

Tatlong konkretong aral:

1. **Mas madaling ilipat ang recipe kaysa ang mga weight.** Hindi kandidato para sa WebBrain planner ang isang 9B teammate na pang-matematika lamang, ngunit ang "salain ang sarili mong matagumpay na multi-agent transcript at mag-SFT sa mga ito" ay isang training loop na maaari naming patakbuhin sa sarili naming mga agent trace — pampubliko lahat ang dataset schema, mga panuntunan sa pagsala, at config.
2. **Hindi gaanong nabibigyang-halaga bilang imprastraktura ang mga prefix-preserving template.** Kung magpapatakbo man ang WebBrain ng mga board-style multi-turn swarm, ang muling paggamit ng KV-cache sa pagitan ng mga turn ang pagkakaiba ng abot-kaya at hindi.
3. **Ang seksyon ng katapatan ang pamantayan.** "Hindi mas mahusay na solo reasoner," "nakasalalay sa harness," "independiyenteng beripikahin ang mahahalagang resulta" — eksaktong sinasabi ng card na ito kung ano ang kahulugan ng mga numero, na higit pa sa ginagawa ng karamihan sa mga release.

Katayuan: sulit bantayan, hindi pa sulit gamitin ngayon. Kung palalawakin ng Hugging Face o ng iba pa ang recipe lampas sa matematika — sinasabi ng repo na software engineering ang nakaplanong susunod na larangan — ang isang 9B teammate model sa ganitong presyo ay magiging seryosong bahagi para sa mga parallel agent system. Hanggang sa panahong iyon, isa itong recipe na dapat pag-aralan at modelong itatabi muna.

## Mga pinagkunan

- Model card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF repo: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Training data: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Code + recipe: https://github.com/huggingface/smol-swarm
- HF blog post: https://huggingface.co/blog/smolswarm
- Swarm framework: https://github.com/huggingface/legion