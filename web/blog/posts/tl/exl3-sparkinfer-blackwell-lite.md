---
title: >
  EXL3 ang pinakamagandang format ng quantization para sa lokal na AI sa kasalukuyan — lalo na sa Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  Ang EXL3 (trellis format na galing sa QTIP ng turboderp) ang pinakamabuting low-bit quantization para sa lokal na AI sa Blackwell lite hardware. Ngayon ay tumatakbo ito nang ~3x mas mabilis sa pamamagitan ng SparkInfer, ang vLLM fork — kabilang sa mga kakaibang bilang ng GPU at sa DGX Spark.
excerpt: >
  Ang EXL3 ay nagpapanatili ng mas maraming kalidad bawat kaysa sa GGUF o EXL2, nagko-convert nang mura, at ang mga trellis GEMM nito ay perpektong katugma sa Blackwell sm_120/sm_121 hardware. Integrido ng SparkInfer (vLLM fork) ito nang native at nakakakuha kami ng ~3x throughput ng ExLlamaV3 — may maayos na tensor/expert parallelism kahit sa kakaibang bilang ng card.
cardTitle: >
  EXL3 ang pinakamagandang quantization schema para sa lokal na AI sa kasalukuyan
titleTag: >
  EXL3: Pinakamagandang Quantization para sa Lokal na AI sa Blackwell Lite - WebBrain Blog
ogTitle: >
  EXL3 ang pinakamagandang quantization schema para sa lokal na AI sa kasalukuyan
ogDescription: >
  Trellis quant na galing sa QTIP, native sa SparkInfer vLLM fork: ~3x throughput ng ExLlamaV3, fractional bpw, TP ng kakaibang card, suporta sa DGX Spark. Kasama ang mga model card ng EXL3 ni turboderp.
twitterTitle: >
  EXL3 ang pinakamagandang quantization schema para sa lokal na AI sa kasalukuyan
twitterDescription: >
  SparkInfer + EXL3 = ~3x bilis ng ExLlamaV3 sa Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Gumagana sa kakaibang bilang ng card. Ang trellis ay higit sa lahat sa mababang bpw.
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
  Ginugol namin ang nakalipas na ilang buwan sa pagpapatakbo ng mga lokal na model sa lahat ng paraan — GGUF, EXL2, NVFP4, IQ quants, anuman — at lumalabas na malinaw ang hatol: ang EXL3 mula sa turboderp ang pinakamagandang quantization schema para sa lokal na AI sa kasalukuyan, at pinakamalaki ang agwat sa Blackwell lite hardware (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Ang nagbago kamakailan ay hindi na ito nakakandado sa isang engine: integrido ng SparkInfer, ang vLLM fork, ito nang native at ngayon ay i-render nito ang mga EXL3 checkpoint sa humigit-kumulang 3x throughput na nakuha namin sa ExLlamaV3.
---

## Bakit tatalob ng EXL3 ang lahat sa mababang bitrate

Ang EXL3 ay isang pinadaling baryante ng **QTIP** mula sa Cornell RelaxML. Habang ang mga GGUF i-quant at EXL2 ay gumagamit ng mga trick sa per-block rounding, i-e-encode ng EXL3 ang mga high-dimensional weight vector sa *mga optimal na tail-biting trellis structure* gamit ang mga procedural codebook at isang fused Viterbi kernel. Sa praktikal na kahulugan, ibig sabihin nito ay dalawang bagay:

1. **Mas maraming kalidad bawat bit.** Sa 3–4 bpw, pinapanatili ng EXL3 ang mga model na mag-kaayusan kung saan nagsisimulang magbulagbulag ang mga lumang format. May Llama-3.1-70B-EXL3 na mag-kaayusan sa **1.6 bpw** sa repo ni turboderp — may 3 bpw head at 4096-token cache, iyon ang buong 70B sa ilalim ng 16 GB ng VRAM.
2. **Mga fractional bitrate.** `convert.py -b 4.25` — tinutukoy mo ang bitrate na eksaktong pupuno sa mga card mo. Walang na "4-bit kulang ng 2 GB, 5-bit hindi kasya."

Malaki rin ang bahagi ng kwento ng ekonomiya ng conversion. Ikinukumpara ng README ang sa **AQLM**: ang pag-quantize ng 70B sa AQLM ay tumatagal ng ~720 GPU-oras sa isang A100 (mga $850 noong panahong iyon). Kinokompyut ng EXL3 ang mga Hessian on the fly gamit ang fused Viterbi kernel at ginagawa ang buong conversion sa **isang hakbang** — ilang minuto para sa maliliit na model, ilang oras para sa 70B+, sa isang RTX 4090. Kaya nga may aklatan ng mga paunang na-quantize na model ang format sa halip na ilang showcase repo.

Kabaligtaran ng EXL2 (na pinalitan ang pangalan ng mga tensor para kasya sa mundong hugis-Llama), pinapanatili ng EXL3 ang orihinal na istruktura ng HF file — eksakto iyon ang nagawa itong mailagay sa isang tunay na serving engine.

## SparkInfer: nakawakas ang EXL3 sa single-user sandbox ng ExLlama

Ang ExLlamaV3 mismo ay nakakuha ng malaking speedup ngayong taon — halos doblehin ng mga kernel ng v1.0.0 ang throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). May suporta sa DFlash draft, umabot ito ng 140+ tok/s sa isang RTX PRO 6000 sa mga agentic/coding trace.

Ngunit ang ExLlama ay isang single-process library — masama ang concurrency, mahirap para sa serving. Kaya mahalaga ang integrasyon ng SparkInfer. **Ang SparkInfer ay isang Blackwell-native fork ng vLLM** (mula sa mga tao ng Local Inference Lab / Bittensor) na may sariling set ng CUDA kernel ("B12X"). Tinutukoy nito ang eksaktong consumer/edge Blackwell family — `sm_120` (RTX 50 series) at `sm_121` (DGX Spark), malinaw na *hindi* datacenter. At ang EXL3 Trellis backend nito ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) ay naglo-load ng mga native EXL3 checkpoint — kasama ang mga rank-sliced GLM/DeepSeek MoE payload — nang **walang repacking o requantization**. I-launch mo lang gamit ang `--quantization exl3`.

Ang resulta, mula sa rig namin (4x RTX PRO 6000, TP4, CUDA 13.2, MTP speculative decoding):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 sa 3.0–3.5 bpw</strong> — ~48.9 tok/s single stream sa mga unang integrasyon, <strong>121 tok/s single stream may MTP3</strong> sa kasalukuyang release ng SparkInfer, 297 tok/s sa C4, 436 tok/s aggregate sa C8</li>
        <li>8K prefill: ~3,200–3,700 tok/s</li>
        <li>251K-token context na may fp8/NVFP4 KV sa apat na card, nananatiling mas maliit ang KV kaysa sa GGUF build ng parehong model</li>
</ul>
</div>

Iyon ay humigit-kumulang **3x** sa sustained throughput na nakuha namin mula sa mga parehong EXL3 checkpoint sa ilalim ng ExLlamaV3. Galing ang mga panalo sa mga Blackwell-native kernel mismo — iginiit ng SparkInfer ang +86% decode kaysa sa llama.cpp sa isang RTX 5090 (512 tok/s sa 128 context sa Qwen3.6-35B-A3B) — kasama ang vLLM-grade batching sa itaas ng format na dati ay single-stream lang.

## Ang Blackwell lite ang natural na tahanan ng EXL3

Ang "Blackwell lite" ay ang sm_120/sm_121 family — mga GPU na nasa iyong desk sa halip na sa rack:

- **RTX 5090** (32 GB) — ang hari ng 128-context decode; sinukatan ng SparkInfer ang 512 tok/s doon
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96 GB workstation; ang PRO 6000 ang sweet spot para sa mga DGX-class model sa bahay nang walang ingay ng DGX
- **DGX Spark (GB10)** — 128 GB unified memory, sm_121. Ang EXL3 ang nagagawa ng mga DeepSeek-grade MoE model na talagang kasya sa isang: ang DeepSeek V4 Flash EXL3 build ay nagpapatakbo ng 262K-token, ganap na resident na 284B MoE sa *isang* Spark (~38–49 tok/s, ~1,055 tok/s prefill)

Halos hindi mahalaga ang malalakas na datacenter GPU dito — eksakto ang mga makina na ito ang nagpapakita ng quality-per-bit ng format bilang kasya o hindi kasya.

## Sa wakas ay gumagana ang mga kakaibang bilang ng card

Hinangad ng stock vLLM tensor parallel na mahati nang pantay ang bilang ng head ng model sa bilang ng GPU, at hindi suportado ang `--tensor-parallel-size 3` sa maraming model. Hinawakan ng mga flexible tensor- at expert-parallel split ng ExLlamaV3 ang mga kakaibang setup mula sa unang araw (per-layer, per-expert placement na may per-layer parallelism limit), at kinokopya ng SparkInfer ang flexibility na iyon na may scheduler ng vLLM sa itaas.

Mabilis ang aming 3-GPU box (5090 + dalawang PRO 4000 — oo, talaga). May mga pampublikong log ng **GLM-5.2 (753B) na i-serve nang TP=3 sa tatlong DGX Spark** sa 15–16 tok/s decode na may 215K context — isang laki ng model na wala sa abot ng kahit anong even-count config na kaya mong bilhin. Gumagana rin ang halo-halong laki ng card, dahil hindi pinapansin ng mga rank-sliced checkpoint ng EXL3 ang uniform na VRAM; i-parallelize mo ang mga expert at channel, hindi ang memory pool.

## Bayad na pindutin ang mga model card ni turboderp

Ngayon ay nagho-host ang [Hugging Face account](https://huggingface.co/turboderp) ni turboderp ng **148 model**, na may pinangangasiwaang [EXL3 models collection](https://hf.co/collections/turboderp/exl3-models). Napakaganda ng mga card doon: dokumentado ng bawat isa ang mga bpw variant, KV-cache na pagpipilian, at kung aling engine ang talagang sumubok sa kanila. Ang mga kasalukuyang natatanging:

| Model | Kung bakit ito kawili-wili |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Ang kabaybayuhan ng komunidad (~574 download). Sa 4.15 bpw ito ay pinapabilis ng DFlash speculative decoding — 177+ tok/s sa mga coding trace, isang PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 expert sa ~3 bpw. Kasya sa DGX Spark; kasama sa card ang mga Spark profile. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Ang maliliit na thinking model na ginawa nang tama — ang pinapatakbo namin sa lokal na path ng WebBrain para sa murang agentic task. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Kapatid ng nasa itaas, mas maraming kapasidad bawat VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | Ang open MoE ng OpenAI, ~3 bpw; 120B sa double-digit GB range. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Parehong timbang, iba ang trade-off; maganda para sa 3×24GB rig. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant variant | Bago pa lang (oras-oras na lang) — ang 30B creative model sa native EXL3. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Espesyalista sa coder; napakagandang ~2.5–3 bpw coding quality bawat GB. |

## Paano talaga ito patakbuhin

- **Isang user, isang GPU:** manatili sa ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — i-install, ituro sa model dir, tapos na.
- **Serving / maraming user / maraming GPU:** gamitin ang SparkInfer vLLM fork. Asahan ang source build (CUDA 13.x para sa Blackwell), pagkatapos `--quantization exl3`, itakda ang `--tensor-parallel-size` sa bilang ng card mo (okay ang kakaibang bilang), idagdag ang `--kv-cache-dtype fp8` sa workstation o NVFP4 sa GB10.
- **DGX Spark:** sundin ang isang naka-pin na recipe (hal. ang [DeepSeek V4 Flash + SparkInfer na recipe](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — ang sm_121 attention path at EXL3 loading ay paunang-nakakable, at mas mahalaga ang mga setting ng KV-cache kaysa sa x86.

## Sa kabuuan

Ang GGUF ay pa rin ang ligtas na default kung kailangan mo ang CPU/Apple/AMD portability, at may lugar ang NVFP4 sa datacenter Blackwell. Ngunit kung ikaw ang may-ari ng makina, NVIDIA ang mga card, at pinapansin mo ang **kalidad bawat bit bawat dolyar**, ang EXL3 ang format at ang Blackwell lite + SparkInfer ang stack sa kasalukuyan. ~3x kaysa sa ExLlamaV3 sa parehong file, tunay na serving concurrency, welcome ang mga kakaibang bilang ng card, at isang first-party na aklatan ng mga na-convert nang model. Iyon ang pinakamagandang lokal na AI setup na alam ko ngayon.
