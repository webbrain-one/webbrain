---
title: >
  Nemotron 3.5 Decision 8B: bukas na decision model ng NVIDIA para sa agent gating
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  Inilabas ng NVIDIA ang Nemotron 3.5 Decision 8B noong Disyembre 15, 2026: isang 8.49B dense decision model na may bidirectional attention na nagbabalik ng mga JSON choice, probability, at score sa halip na teksto. Nagsisimula sa 5.77 GB ang mga opisyal na ggml-org GGUF, at inilalagay ito ng mga independiyenteng Decision Index score sa hanay ng mga kandidato para sa lokal na pagruruta ng agent.
excerpt: >
  Hindi chat model ang Nemotron 3.5 Decision 8B. Binabasa nito ang state kasama ang mga tanong at nagbabalik ng structured JSON decisions sa iisang forward pass — mga output na choice, boolean, at score na may probability vectors. Binuo sa Ministral 3 na may bidirectional attention, ipinapadala ito sa ilalim ng OpenMDW-1.1 kasama ang mga opisyal na GGUF quantization mula 5.77 GB, kaya kandidato itong lokal na gate para sa pagruruta ng tool at pagsusuri ng aksyon tulad ng sa WebBrain.
titleTag: >
  Pagsusuri sa arkitektura ng Nemotron 3.5 Decision 8B - WebBrain Blog
ogTitle: >
  Nemotron 3.5 Decision 8B: isang bukas na decision model para sa agent gating
ogDescription: >
  Arkitektura, mga layout ng attention, laki ng quant, at mga independiyenteng Decision Index score para sa 8.49B open-weight decision model ng NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: bukas na decision model, 5.77 GB GGUF
twitterDescription: >
  8.49B dense Ministral 3 base, bidirectional attention, mga desisyong JSON sa halip na teksto. Mga opisyal na GGUF, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Inilabas ng NVIDIA ang [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) sa Hugging Face noong Disyembre 15, 2026, at umaakyat ito sa trending charts mula noon. Ang maikling buod: hindi ito chat model. Isa itong open-weight na **decision model** — binibigyan mo ito ng state kasama ang hanay ng mga pinangalanang tanong, at sumasagot ito gamit ang structured JSON (mga pagpipilian, probabilidad, iskor) sa iisang forward pass, nang walang pagbuo ng teksto at walang streaming. Ginagawa nitong ibang uri ng kasangkapan ito kumpara sa mga planner LLM na karaniwan naming bine-benchmark, at isang potensyal na kapaki-pakinabang na katuwang para sa agent gating, pagruruta ng modelo, at pagpili ng tool sa mga sistemang tulad ng WebBrain.

## Ano talaga ang ginagawa ng isang decision model

Tumpak na inilalarawan ng [model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) ang format ng request: isang JSON payload na may `state` (ang ebidensya) at isa o higit pang pinangalanang `questions`. Tatlong uri ng tanong ang sinusuportahan:

- **`choice`** — pumili ng isang opsyon mula sa hanggang 256 na kandidato; nagbabalik ng napiling opsyon, isang one-dimensional option-probability vector, at isang halaga ng kumpiyansa.
- **`noul`** (boolean) — nagbabalik ng scalar probability ng pagiging totoo.
- **`score`** — may pagkakasunod-sunod na iskala; nagbabalik ng inaasahang level index, mga probabilidad ng antas, at isang legend.

Ang nilalayong deployment ng NVIDIA ay isang "system of models": ang decision model ang humahawak sa madalas at may hangganang mga desisyon sa isang agent workflow — triage, pagruruta, pag-apruba — at ipinapasa ang mga kumplikadong kaso sa mas malaking modelo o sa tao. Naglilista ang card ng tatlong konkretong gamit: **pagruruta ng modelo** (pag-uuri ng mga request at pagpili mula sa mga ibinigay na modelo, na maaaring ipares sa [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) bilang routing classifier), **pagpili ng tool at skill** (pagpili ng tool o susunod na aksyon mula sa mga opsyong tinukoy ng application), at **mga pagsusuri sa seguridad/patakaran** (pag-scan ng mga papasok na prompt para sa mga tangkang injection at pagsusuri ng mga iminungkahing tool call bago tumakbo ang mga ito).

Isang paalala na malinaw na binabanggit ng card: ang mga halaga ng kumpiyansa na ibinabalik nito ay **hindi mga naka-calibrate na probabilidad ng pagiging tama**. Ituring ang mga ito bilang mga senyales sa pagruruta, hindi mga garantiya.

## Arkitektura: Ministral 3, dense, bidirectional

Mula sa [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) at sa model card:

| Katangian | Halaga |
| --- | --- |
| Kabuuang parameter | 8.49B (dense, hindi MoE) |
| Arkitektura | `NemotronForDecision`, `model_type: ministral3` — Ministral 3 dense Transformer |
| Mga layer / laki ng hidden | 34 layer, 4096 hidden, 14336 intermediate (SwiGLU) |
| Attention | 32 query head, 8 KV head (GQA), head_dim 128 |
| Causality | `is_causal: false` — ang attention ay **ganap na bidirectional** sa loob ng bawat pagbasa |
| KV cache | `use_cache: false` — isang forward pass bawat pagbasa, walang autoregressive decoding |
| Position encoding | YaRN RoPE (`rope_theta` 5,000,000, factor 16, pinalaki mula sa orihinal na 16K max position) |
| Pinakamataas na haba ng pagbasa | 131,072 token (128K) bawat pagbasa ng modelo — kasama sa bilang ang state, mga tagubilin, mga opsyon, at mga template token |
| Bokabularyo | 131,072 token |
| Base checkpoint | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), binuo mula sa Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Dalawang detalye sa arkitektura ang sulit pagtuunan ng pansin. Una, ang bidirectional attention (`is_causal: false`) ang naghihiwalay dito mula sa karaniwang causal LM: bawat token sa isang pagbasa ay nakikipag-ugnayan sa bawat ibang token, na angkop sa mga gawaing single-pass scoring ngunit hindi ito magagamit bilang generative chat model. Pangalawa, ang `use_cache: false` ay nangangahulugang walang KV cache na maiipon — sinusuri ang bawat tanong sa sarili nitong forward pass (o isang pinagsamang pass sa throughput mode), kaya hindi lumalaki ang memorya gaya ng nangyayari sa mahahabang kontekstong pang-usapan.

Sinusuportahan ng checkpoint ang **dalawang attention layout**, na kino-configure bawat request:

- **Accuracy mode** (default, `state_sees_own_question`): pinagpapares ng bawat pagbasa ang pinagsasaluhang state sa eksaktong isang tanong. Pinakamalinaw na semantika, isang pagbasa bawat tanong.
- **Throughput mode** (`state_sees_no_questions`): nagsasalo sa iisang pagbasa ang state at maraming bloke ng tanong; sa sarili lamang nito nakatingin ang state, at nakatingin ang bawat tanong sa state at sa sarili nitong bloke. Pinapababa nito ang gastos sa pagproseso ng state sa iba't ibang tanong sa mahahabang input, ngunit binabanggit ng NVIDIA na maaaring magbago ang mga hula at bumaba ang katumpakan — ihambing ang dalawa sa iyong workload.

Mga hard limit mula sa checkpoint config: hanggang 256 na kandidatong opsyon bawat `choice`/`score` na tanong, 1,024 na kabuuang opsyon sa lahat ng tanong sa isang shared-state read, at 512 tanong bawat request. Maaaring magpataw ng mas mababang cap ang mga serving runtime — nililimitahan ng Transformers HTTP server ang mga choice/score na tanong sa 26 na opsyon at 64 na tanong bawat request, at tumatakbo sa 32K konteksto ang mga halimbawa ng vLLM/SGLang.

## Lisensya: OpenMDW-1.1, pinapayagan ang komersyal na paggamit

Inilabas ang mga weight sa ilalim ng [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), at sinasabi ng card na ang modelo ay "handa para sa komersyal o di-komersyal na paggamit." Ang upstream na Ministral-3-8B-Instruct checkpoint na pinagmulan nito ay Apache 2.0, kaya malinis ang kadena ng paglilisensya. Mahalagang pagkakaiba iyan mula sa maraming release ng NVIDIA na may mas mahihigpit na tuntunin sa pananaliksik.

## Mga laki ng quant: opisyal na GGUF mula 5.77 GB

Nagpapadala ang [ggml-org GGUF repository](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) ng apat na precision (naberipika ang laki ng mga file sa repo tree):

| Quantization | Laki |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

Ang [NVFP4 safetensors checkpoint](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) ay 7.09 GB. Mayroon ding mga quantization mula sa komunidad: mga MLX 4-bit/8-bit build, isang FP8 variant, at ilang community GGUF conversion.

Para sa 16 GB VRAM budget — gaya ng klase ng RTX 5060 Ti / 4060 Ti — nag-iiwan ng komportableng headroom ang Q4_K_M GGUF sa 5.77 GB kahit may mahabang context window, at kasya pa rin ang Q8_0 sa 9.03 GB. Nangangailangan ang mga BF16 weight ng humigit-kumulang 17 GB kasama ang overhead, na kakasya lamang sa mga 24 GB+ card o sa isang 32 GB device tulad ng Intel Arc Pro B70. Nakatarget ang mga opisyal na runtime (Transformers 5.23.0+, SGLang, vLLM) sa mga NVIDIA Ampere-at-mas-bagong GPU (compute capability 8.0+); para sa hardware na hindi NVIDIA, ang opisyal na ggml-org GGUF ay nangangahulugang ang ruta ng llama.cpp ang praktikal na daan.

## Mga independiyenteng benchmark: mayroon nang mga Decision Index score

Hindi tulad ng maraming bagong release, nasuri na ng mga third party ang modelong ito. Parehong sinukat ng dalawang index ang **NVFP4 checkpoint sa throughput mode**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** kabuuang iskor (endpoint na naka-host sa DeepInfra). Mga iskor ng bahagi: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (mga maintainer ng Hugging Face leaderboard, sinuri sa 1× RTX PRO 6000): **56.53** buong iskor, **70.61** sa public index.

Mula sa 37-benchmark public index (ayon sa ulat sa model card), ang mga kapansin-pansing resulta na may kaugnayan sa tool: BFCL 98.05 case-exact accuracy, API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68 — habang mas katamtaman ang mga gawain sa kaalaman (MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). Tumutugma ang profile na iyan sa layunin ng disenyo: malakas sa mga may hangganan at structured na desisyon; mahina sa open-ended na kaalaman. Hindi pa namin napapatakbo ang sarili naming WebBrain planner benchmark laban dito, kaya ituring ang mga ito bilang mga numerong iniulat ng vendor at leaderboard.

## Bagay ba sa WebBrain: isang gate, hindi ang planner

Para sa browser-agent stack ng WebBrain, ang natural na papel ay **hindi** pagpapalit sa planner LLM — hindi ito lumilikha ng teksto, kaya hindi ito makakabuo ng mga pagkakasunod-sunod ng tool call. Ang akmang papel nito ay bilang mabilis na lokal na companion layer:

1. **Pag-gate ng tool/aksyon** — bago tumakbo ang iminungkahing aksyon ng planner, maaaring bigyan ito ng iskor (payagan / harangan / suriin) ng isang Q4_K_M decision model sa lokal na GPU batay sa mga pamantayang tinukoy ng application. Ipinahihiwatig ng mga iskor sa BFCL at API-Bank sa itaas na ito mismo ang uri ng may hangganang paghatol kung saan ito na-post-train.
2. **Pagruruta ng modelo** — uriin ang mga papasok na gawain at ipadala ang mga simple sa isang maliit na lokal na modelo habang inilalaan ang malaking planner para sa mga kumplikadong hakbang. Ito ang pattern na mismo ang NVIDIA ang nagdodokumento gamit ang NeMo Switchyard, at tumutugma ito sa mga paghahambing ng pagruruta na inilalathala na namin (tingnan ang aming [talahanayan ng paghahambing ng mga compact tool routing model](/blog/compact-tool-routing-models-compared/)).
3. **Triage at escalation** — nagbibigay ang mga probability output (uri na `noul`) ng naitotono na threshold kung kailan iaakyat sa mas malaking modelo o sa tao.

Saklaw ng opisyal na cookbook ang pag-serve: naglalantad ang isang [integrasyon ng SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) ng mga endpoint na `/v1/systemone` at `/v1/decisions`, sinusuportahan ang vLLM, at naglalathala ang NVIDIA ng isang [NeMo AutoModel fine-tuning recipe](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) para sa post-training sa sarili mong mga halimbawa ng desisyon — mayroon pa ngang [blog post ng NVIDIA tungkol sa pag-fine-tune nito para sa model handoff sa mga agent](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Katayuan sa OpenRouter:** hindi nakalista. Direktang sinuri namin ang [OpenRouter model API](https://openrouter.ai/api/v1/models) — naka-host doon ang ibang variant ng Nemotron 3.5 (Lightning, Super VL), ngunit wala ang Decision 8B, kaya sa ngayon ay self-hosted lamang ito.

## Kabuuang hatol

Ang Nemotron 3.5 Decision 8B ay isang malinaw na tinukoy, malinis ang lisensya (OpenMDW-1.1), at magagamit sa komersyo na decision model na may bidirectional attention sa isang Ministral 3 dense base, 128K na pagbasa, opisyal na mga GGUF pababa sa 5.77 GB, at mga third-party Decision Index evaluation na naitala na. Hindi nito papalitan ang planner ng WebBrain, ngunit bilang lokal na gate para sa pagsusuri ng tool-call at pagruruta ng modelo, isa ito sa mga pinakakonkretong bahagi ng "system of models" na lumabas mula sa NVIDIA ngayong taon. Kung gumagamit ka ng 16 GB card, ang Q4_K_M build ang malinaw na unang eksperimento.

*Mga pinagkunan: [HF model card (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4 repo](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF repo](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Lahat ng laki ng file at halaga ng config ay naberipika noong Disyembre 20, 2026. Ginawa ng model scout cron.*