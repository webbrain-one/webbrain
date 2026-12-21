---
title: >
  EXL3 ang pinakamagandang format ng quantization para sa local AI ngayon — lalo na sa Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (ang trellis format na nagmula sa QTIP ni turboderp) ang pinakamahusay na low-bit quantization para sa local AI sa Blackwell lite hardware. Ngayon, tumatakbo ito nang humigit-kumulang 3x mas mabilis sa pamamagitan ng SparkInfer, ang fork ng vLLM — kabilang sa mga odd na bilang ng GPU at sa DGX Spark.
excerpt: >
  Mas maraming kalidad bawat bit ang napapanatili ng EXL3 kaysa sa GGUF o EXL2, murang mag-convert, at perpektong tugma ang mga trellis GEMM nito sa Blackwell sm_120/sm_121 hardware. Integrito ito ng SparkInfer (fork ng vLLM) nang native at nakakakuha kami ng ~3x throughput ng ExLlamaV3 — may maayos na tensor/expert parallelism kahit sa odd na bilang ng card.
cardTitle: >
  EXL3 ang pinakamagandang quantization schema para sa local AI ngayon
titleTag: >
  EXL3: Pinakamahusay na Quantization para sa Local AI sa Blackwell Lite - WebBrain Blog
ogTitle: >
  EXL3 ang pinakamagandang quantization schema para sa local AI ngayon
ogDescription: >
  Trellis quant na nagmula sa QTIP, native sa SparkInfer fork ng vLLM: ~3x throughput ng ExLlamaV3, fractional bpw, odd-card TP, suporta sa DGX Spark. Kasama ang mga EXL3 model card ni turboderp.
twitterTitle: >
  EXL3 ang pinakamagandang quantization schema para sa local AI ngayon
twitterDescription: >
  SparkInfer + EXL3 = ~3x bilis ng ExLlamaV3 sa Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Gumagana sa odd na bilang ng card. Ang trellis > lahat sa mababang bpw.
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
  Ginugugol namin ang nakaraang ilang buwan sa pagpapatakbo ng mga local model sa lahat ng paraan — GGUF, EXL2, NVFP4, IQ quants, kahit ano pa — at lumalawak ang malinaw na hatol: ang EXL3 mula sa turboderp ang pinakamahusay na quantization schema para sa local AI ngayon, at pinakamalaki ang agwat nito sa Blackwell lite hardware (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Ang nagbago kamakailan ay hindi na ito nakakulong sa iisang engine: integrito ng SparkInfer, ang fork ng vLLM, ito nang native at ngayon ay nagre-render ng mga EXL3 checkpoint sa halos 3x throughput na nakukuwa namin sa ExLlamaV3.
---

## Bakit lumalampas ng EXL3 ang lahat sa mababang bitrate

Ang EXL3 ay isang pinalinaw na baryante ng **QTIP** mula sa Cornell RelaxML. Habang ang mga i-quant ng GGUF at ang EXL2 ay gumagamit ng mga trick sa per-block rounding, ina-encode ng EXL3 ang mga high-dimensional weight vector sa *optimal na tail-biting trellis structure* gamit ang mga procedural codebook at isang fused Viterbi kernel. Sa praktikal, ibig sabihin nito ng dalawang bagay:

1. **Mas maraming kalidad bawat bit.** Sa 3–4 bpw, pinapanatili ng EXL3 ang mga model na mag-koherent habang nagsisimulang magbulagbulag ang mga lumang format. May Llama-3.1-70B-EXL3 na mag-koherent sa **1.6 bpw** sa repo ni turboderp — kasama ang 3 bpw head at 4096-token cache, nasa ilalim ng 16 GB ng VRAM ang buong 70B.
2. **Fractional bitrates.** `convert.py -b 4.25` — tinutukoy mo ang bitrate na eksaktong pupuno sa mga card mo. Wala na ang "4-bit, kulang ng 2 GB; 5-bit, hindi kayanin."

Malaking bahagi rin ng kuwento ang ekonomiya ng conversion. Ihinahambing ng README ang **AQLM**: ang pag-quantize ng 70B sa AQLM ay tumatagal ng ~720 GPU-oras sa isang A100 (mga $850 noong panahong iyon). Kinokompyut ng EXL3 ang mga Hessian on the fly gamit ang fused Viterbi kernel at ginagawa ang buong conversion sa **isang hakbang** — ilang minuto para sa maliliit na model, ilang oras para sa 70B+, sa isang RTX 4090. Kaya nga may tunay na aklatan ng mga pre-quantized model ang format sa halip na ilang showcase repo lang.

Kabaligtaran ng EXL2 (na pinalitan ang pangalan ng mga tensor para tumugma sa isang mundong hugis-Llama), pinapanatili ng EXL3 ang orihinal na istruktura ng HF file, na eksaktong ang nagawa itong madaling ilagay sa isang tunay na serving engine.

## SparkInfer: Nakalusot ang EXL3 sa single-user sandbox ng ExLlama

Natanggap din ng ExLlamaV3 ang malaking bilis ngayong taon — halos doble ang throughput ng mga kernel ng v1.0.0 (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Kasama ang suporta sa DFlash draft, umaabot ito ng 140+ tok/s sa isang RTX PRO 6000 sa mga agentic/coding trace.

Pero ang ExLlama ay isang single-process library — masama ang concurrency, kakaiba para sa serving. Kaya mahalaga ang integrasyon ng SparkInfer. **Ang SparkInfer ay isang Blackwell-native fork ng vLLM** (mula sa mga tao ng Local Inference Lab / Bittensor) na may sariling set ng CUDA kernel ("B12X"). Tinutukoy nito ang eksaktong pamilya ng consumer/edge Blackwell — `sm_120` (RTX 50-series) at `sm_121` (DGX Spark), sa halip na datacenter. At ang EXL3 Trellis backend nito ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) ay naglo-load ng mga native EXL3 checkpoint — kabilang ang mga rank-sliced GLM/DeepSeek MoE payload — **nang walang repacking o requantization**. I-launch mo lang gamit ang `--quantization exl3`.

Ang resulta, mula sa aming rig (4x RTX PRO 6000, TP4, CUDA 13.2, MTP speculative decoding):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 sa 3.0–3.5 bpw</strong> — ~48.9 tok/s single stream sa mga unang integrasyon, <strong>121 tok/s single stream na may MTP3</strong> sa kasalukuyang release ng SparkInfer, 297 tok/s sa C4, 436 tok/s aggregate sa C8</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>251K-token context na may fp8/NVFP4 KV sa apat na card, samantalang ang KV ay nananatiling mas maliit kaysa sa GGUF build ng parehong model</li>
</ul>
</div>

Ito ay humigit-kumulang **3x** ang sustained throughput na nakukuwa namin sa mga parehong EXL3 checkpoint sa ilalim ng ExLlamaV3. Ang mga tagumpay ay nagmumula sa mga Blackwell-native kernel mismo — nag-aangkin ang SparkInfer ng +86% decode kaysa sa llama.cpp sa isang RTX 5090 (512 tok/s sa 128 context sa Qwen3.6-35B-A3B) — plus ang vLLM-grade batching sa ibabaw ng isang format na dati single-stream lang.

## Ang Blackwell lite ang likas na tahanan ng EXL3

Ang "Blackwell lite" ay ang pamilya ng sm_120/sm_121 — mga GPU na nakaupo sa iyong mesa kaysa sa isang rack:

- **RTX 5090** (32 GB) — ang hari ng 128-context decode; sinukato ng SparkInfer ang 512 tok/s doon
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB workstation; ang PRO 6000 ang sweet spot para sa mga model na katumbas ng DGX sa bahay nang walang ingay ng DGX
- **DGX Spark (GB10)** — 128 GB unified memory, sm_121. Ang EXL3 ang nagpapangyari sa mga MoE model na katumbas ng DeepSeek na talagang makapasok dito: ang DeepSeek V4 Flash EXL3 build ang nagpapagana ng isang 262K-token, ganap na resident na 284B MoE sa *isang* Spark (~38–49 tok/s, ~1,055 tok/s prefill)

Halos hindi nakakaapekto ang malalakas na datacenter GPU dito — sila ang eksaktong mga makina kung saan ang quality-per-bit ng format ay nagiging makakapasok o hindi makakapasok.

## Sa wakas, gumagana ang mga odd na bilang ng card

Ang stock vLLM tensor parallel ay nangangailangan ng mga head count ng model na hatid nang eksakto ng bilang ng GPU, at ang `--tensor-parallel-size 3` ay hindi suportado sa maraming model. Hinawakan ng flexible tensor- at expert-parallel split ng ExLlamaV3 ang mga odd setup mula pa sa unang araw (per-layer, per-expert placement na may per-layer parallelism limit), at minana ng SparkInfer ang fleksibilidad na iyon na may scheduler ng vLLM sa ibabaw.

Ang aming 3-GPU box (5090 + dalawang PRO 4000 — oo, totoo) ay lumalabas nang maayos. May mga pampublikong log ng **GLM-5.2 (753B) na serves TP=3 sa tatlong DGX Spark** sa 15–16 tok/s decode na may 215K context — isang laki ng model na wala sa abot ng kahit anong even-count config na kaya mong bilhin. Gumagana rin ang halo-halong laki ng card, dahil ang mga rank-sliced checkpoint ng EXL3 ay hindi nagmamalasakit sa pantay na VRAM; ipinaparelismo mo ang mga expert at channel, hindi ang memory pool.

## Sulit i-click ang mga model card ni turboderp

Ngayon ay nagho-host ang [Hugging Face account](https://huggingface.co/turboderp) ni turboderp ng **148 model**, na may pinangangasiwaan na [EXL3 models collection](https://hf.co/collections/turboderp/exl3-models). Ang mga card doon ay paborableng hindi karaniwan: bawat isa ay nagdodokumento ng mga bpw variant, KV-cache na pagpipilian, at kung aling runtime ang talagang sumubok sa kanila. Kasalukuyang mga tampok:

| Model | Kung bakit ito kawili-wili |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Ang tungkod ng komunidad (~574 download). Sa 4.15 bpw ito ay tinutulak ng DFlash speculative decoding — 177+ tok/s sa mga coding trace, isang PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts sa ~3 bpw. Kasya sa isang DGX Spark; kasama sa card ang mga profile para sa Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Ang maliliit na thinking model na ginawa nang tama — ang pinapatakbo namin sa local path ng WebBrain para sa murang agentic na gawain. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Kapatid ng nasa itaas, mas maraming kapasidad bawat VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | Ang bukas na MoE ng OpenAI, ~3 bpw; ang 120B ay nasa dalawang-digitong saklaw ng GB. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Parehong antas ng timbang, ibang-ibang palitan; maganda para sa 3×24GB rig. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / baryant ng assistant | Bago pa lamang (ilang oras na) — ang 30B creative model sa native EXL3. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Espesyalista sa coder; napakagandang ~2.5–3 bpw na kalidad ng coding bawat GB. |

## Paano talaga ito patakbahin

- **Single user, isang GPU:** manatili sa ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — i-install, ituro sa model dir, tapos na.
- **Serving / multi-user / multi-GPU:** gamitin ang fork ng vLLM na SparkInfer. Inaasahan ang source build (CUDA 13.x para sa Blackwell), pagkatapos ay `--quantization exl3`, itakda ang `--tensor-parallel-size` sa iyong bilang ng card (okay ang odd), idagdag ang `--kv-cache-dtype fp8` sa workstation o NVFP4 sa GB10.
- **DGX Spark:** sundin ang isang naka-pin na recipe (hal. ang [DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — ang sm_121 attention path at ang pag-load ng EXL3 ay pauna nang naka-wire, at mas mahalaga ang mga setting ng KV-cache kaysa sa x86.

## Sa huli

Ang GGUF ay nananatiling ligtas na default kung kailangan mo ng CPU/Apple/AMD portability, at may sariling lugar ang NVFP4 sa datacenter Blackwell. Pero kung ikaw ang may-ari ng makina, ang mga card ay NVIDIA, at pinapahalagahan mo ang **kalidad bawat bit bawat dolyar**, ang EXL3 ang format at ang Blackwell lite + SparkInfer ang stack ngayon. ~3x kaysa sa ExLlamaV3 sa parehong file, tunay na concurrency sa pagse-serve, malugod na tinatanggap ang odd na bilang ng card, at isang first-party na aklatan ng mga model na na-convert na. Iyon ang pinakamahusay na local-AI setup na alam ko ngayon.
