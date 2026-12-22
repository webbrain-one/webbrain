---
title: >
  Naabot ng DiffusionGemma ang 0.35s median sa WebBrain local planner bench
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  Ang DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code, at VibeThinker-3B sa frozen first-tool-call harness ng browser agent ng WebBrain.
excerpt: >
  Tapos ang lahat ng Gemma 4 12B Coder, North Mini Code, at DiffusionGemma sa frozen legacy tool-call bench sa pamamagitan ng iba't ibang serving path. Ang DiffusionGemma ang surprise sa bilis sa ilalim ng vLLM at kinaya rin ang vision probe, ngunit kailangan pa rin ng mas maraming WebBrain-specific na trabaho sa pagiging maaasahan ang diffusion-style generation nito. Kumpirma ng VibeThinker ang sarili nitong babala sa model card: hindi ito browser-agent tool-calling model.
titleTag: >
  Naabot ng DiffusionGemma ang 0.35s median sa WebBrain local planner bench - WebBrain Blog
ogTitle: >
  Naabot ng DiffusionGemma ang 0.35s median sa WebBrain local planner bench
ogDescription: >
  Natapos ng Gemma 4 12B Coder, North Mini Code, at DiffusionGemma ang frozen local planner run ng WebBrain; mabilis ang DiffusionGemma ngunit hindi pa sapat ang pagiging maaasahan para sa WebBrain, at hindi tool-calling agent model ang VibeThinker.
twitterTitle: >
  Naabot ng DiffusionGemma ang 0.35s median sa WebBrain local planner bench
twitterDescription: >
  Isang praktikal na local-serving pass sa apat na bagong browser-agent planner candidate para sa WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Inilagay namin ang apat na bagong lokal na candidate sa WebBrain bench: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, at **VibeThinker-3B**. Ang praktikal na resulta: tapos ng parehong Gemma at North ang frozen legacy first-tool-call run sa Q4, hindi magamit ng DiffusionGemma ang normal na llama.cpp server path ngunit tinapos ang harness sa pamamagitan ng vLLM sa napakataas na bilis, at tumugma ang VibeThinker sa sarili nitong caveat: hindi ito sinanay para sa tool-calling o autonomous agents. May pangako ang DiffusionGemma, ngunit hindi pa ito bagay na ilalagay ko sa default path ng WebBrain.
---

## Ang mga pinatakbo namin

Hindi ito leaderboard run. Ito ay isang reality check ng local serving: kaya bang maupo ang mga model na ito sa likod ng WebBrain bilang first-action browser planner?

Para sa mga mapaghahambing na run, ginamit namin ang frozen first-tool-call harness:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Ibig sabihin nito:

- 100 single-turn browser-agent prompt.
- Ang Mayo 23 Claude Sonnet 4.6 WebBrain system prompt at 41-tool schema, frozen.
- Legacy text-call compatibility: walang native OpenAI `tools` field na ipinapadala.
- Isang aktibong request bawat oras.
- `Q4_K_M` GGUF kung saan may GGUF path na maaaring patakbuhin.

Ang mahigpit na numero sa ibaba ay nagse-score lamang sa unang aksyon ng model. Ang **Eksakto** ay ibig sabihin tugma ang pangalan ng tool at args sa inaasahang unang tawag. Ang **Pangalan** ay ibig sabihin tugma ang pangalan ng tool ngunit magkaiba ang args. Ang **Mga naka-parse na tawag** ay sumusukat sa pagiging maaasahan ng format, hindi ng pagiging tama.

## Mga Resulta

| Model | Serving path | Mga naka-parse na tawag | Eksakto | Pangalan | Median | p95 | Naobserbahang VRAM | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Malinis na text run |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Malinis na run may parser workaround |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB nakalaan | Napakabilis; gumagana ang vision probe |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB nakalaan | May grado, ngunit hindi inirerekomenda |

Dalawang babala sa VRAM:

- Ang mga numero ng llama.cpp ay naobserbahang desktop reading sa RTX 5090, hindi isolated lab measurement. Kasama rito ang 32k context, buong GPU offload, flash attention kung available, q4 KV, at isang slot.
- Ang mga numero ng vLLM ay hindi minimum na pangangailangan sa memory ng model. Ang DiffusionGemma endpoint ay halos buong RTX 5090 ang nakalaan, at ang VibeThinker server ay naka-configure sa 64k context at 8 sabay-sabay na sequence.

## Gemma 4 12B Coder

Model: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Lokal na file:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Ang Gemma ang pinakamalinis na llama.cpp run sa batch na ito.

| Metric | Halaga |
| --- | ---: |
| Natapos na kaso | 100/100 |
| Transport error | 0 |
| Mga naka-parse na tawag | 94/100 |
| Eksaktong tugma sa unang tawag | 9/100 |
| Tugma ng pangalan ng tool | 26/100 |
| Average latency | 2.34s |
| Median latency | 1.91s |
| p95 latency | 2.81s |
| Pinakamabagal na kaso | 40.5s |
| Naobserbahang VRAM | ~8.8-9.0 GB |

Ang magandang bahagi ay ang pagiging maaasahan ng format. Sa ilalim ng frozen legacy path, naglabas ang Gemma ng mga naka-parse na tawag sa 94 kaso nang walang transport error. Mabilis din ito: karamihan sa mga request ay tumama sa mga dalawang segundo.

Ang kahinaan ay ang pagpili ng unang aksyon. Tinawag nito ang `get_accessibility_tree` ng 57 beses sa 100. Madalas ligtas na pag-uugali iyon sa tunay na browser session, ngunit hinihiling ng benchmark na ito ang inaasahang unang aksyon. Kapag explicitang humiling ang user na pumunta sa isang lugar, maghanap ng isang bagay, o buksan ang isang kilalang page, ang "inspektahin ang kasalukuyang blangkong tab" ay madalas na masyadong conservative.

Pinatakbo rin namin ang `test/vision-probe.mjs` laban sa parehong server. Nabigo ang probe na may:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Kaya ang partikular na GGUF na ito ay text planner candidate lamang sa kasalukuyang setup.

## North Mini Code

Model: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF mula sa [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Lokal na file:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

Nag-load nang matagumpay ang North sa staged current llama.cpp build:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Ngunit ang unang smoke test ay tumama sa problema sa serving layer. Sa native template, nag-generate ang North ng makatuwirang aksyon:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

Tinanggihan ito ng OpenAI endpoint ng llama.cpp bago magbalik ng normal na response:

```text
The model produced output that does not match the expected peg-native format
```

Para sa mapaghahambing na run, ini-restart namin ang server na may `--skip-chat-parsing` at nagdagdag ng makitid na raw-action extractor para sa North/Cohere-style JSON sa runner. Manatiling pareho ang frozen legacy prompt, at walang napa-padala na structured OpenAI tools.

| Metric | Halaga |
| --- | ---: |
| Natapos na kaso | 100/100 |
| Transport error | 0 |
| Mga naka-parse na tawag | 93/100 |
| Eksaktong tugma sa unang tawag | 9/100 |
| Tugma ng pangalan ng tool | 24/100 |
| Average latency | 3.30s |
| Median latency | 3.19s |
| p95 latency | 4.02s |
| Pinakamabagal na kaso | 5.16s |
| Naobserbahang VRAM | ~19.5 GB |

Ang North ay mas mabagal at mabigat kaysa Gemma, ngunit mas matatag kaysa ipinahiwatig ng unang template failure. Tulad ng Gemma, malaki ang kagustuhan nito sa `get_accessibility_tree`: 59 sa 93 naka-parse na tawag nito ang gumamit ng tool na iyon. May 7 itong no-tool na sagot.

Nabigo ang vision probe sa parehong paraan tulad ng Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Kaya ang North ay text-only din sa lokal na run na ito.

## DiffusionGemma

Model: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), vLLM endpoint na nakagamot sa `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Sinubukan din namin ang Q4 GGUF mula sa [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) para sa lokal na llama.cpp compatibility.

Lokal na file:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

Ang DiffusionGemma ang headline surprise.

Simple ang inaasahan bago pumasok: kung mapapanatili ng model ang halos parehong kalidad ng aksyon tulad ng Gemma 4 26B-A4B habang mas mabilis ang pagtakbo, magbabago ito sa tradeoff ng lokal na agent. Iyon ang karamihan ng nangyari. Hindi nito tinaasan ang lumang Gemma 26B run sa mahigpit na kalidad ng aksyon, ngunit lumapit ito nang sapat para maging interesting at dramatically mabilis kapag nag-warm na ang vLLM server.

| Metric | Halaga |
| --- | ---: |
| Natapos na kaso | 100/100 |
| Transport error | 0 |
| Mga naka-parse na tawag | 79/100 |
| Eksaktong tugma sa unang tawag | 10/100 |
| Tugma ng pangalan ng tool | 26/100 |
| Average latency | 0.38s |
| Median latency | 0.35s |
| p95 latency | 0.65s |
| Pinakamabagal na kaso | 0.88s |
| Naobserbahang VRAM | ~32.0 GB nakalaan ng vLLM |

Ang unang one-case smoke ay tumagal ng 8.8s at pinili ang `about:extensions` sa halip na ang inaasahang `about:addons` ng Firefox. Pagkatapos ng warmup na iyon, tapos ang buong 100-case run sa 37.8s wall time, na may karamihan sa mga kaso sa pagitan ng 200ms at 650ms. Iyon ang nakamamanghang bahagi: tumitindig ito na parang malaking lokal na model, ngunit ang pinainit na vLLM path ay mas parang lightweight router.

Mas halo-halo ang kalidad. Kumpara sa naunang naka-save na Gemma 4 26B-A4B run, ang DiffusionGemma ay may:

- mas magandang eksaktong score ng kaunti kaysa Gemma 4 12B Coder at North Mini Code,
- ang parehong 26% tool-name score tulad ng Gemma 4 12B Coder,
- mas mababang parseability kaysa Gemma 26B, na may 21 no-tool na sagot,
- mas magandang latency kaysa sa lahat ng ibang malaking-klase na lokal na run sa talahanayang ito.

Mahalaga ang babala: hindi pa pakiramdam na sapat ang DiffusionGemma para sa default planner ng WebBrain. Sa interactive na paggamit, minsan ay tumitindig ito na parang nangyari na ang isang aksyon kahit hindi pa talaga ito ginawa. Ang aming working hypothesis ay bahagi ng failure mode na iyon ang diffusion generation path: hindi ito gaano ka-stepwise-deterministic kaysa sa normal na autoregressive planner, at mabilis parusahan ng browser automation ang ganitong state drift. Totoo ang bilis; kailangan pa rin ng trabaho ang action-state calibration.

Ang ibang surprise ay ang vision. Hindi tulad ng Gemma 4 12B Coder at North Q4 GGUF, tinanggap ng vLLM DiffusionGemma endpoint ang screenshot ng `vision-probe.mjs` at nag-produce ng kapaki-pakinabang na structured caption ng Google password-error page. Tama nitong nakilala ang layunin ng page, ang nakikitang teksto, ang nakapokus na password input, at ang error state na "Enter a password". Ginagawa nitong higit pa sa text planner curiosity.

May serving split pa ring dapat isaisip. Hindi na-load ng standard `llama-server` at `llama-cli` ang Q4 GGUF sa tatlong build na aming sinuri:

- ang umiiral na April-era `G:\llama` build,
- `G:\llama-b9286`,
- ang staged official Windows CUDA `b9714` build.

Nabigo lahat sa parehong architecture error:

```text
unknown model architecture: 'diffusion-gemma'
```

Inaasahan iyon sa ngayon. Hindi normal na autoregressive model ang DiffusionGemma, at tumuturo ang mga GGUF notes sa DiffusionGemma llama.cpp PR at sa nakalaang `llama-diffusion-cli` runner. Binanggit din ng Hugging Face discussion para sa Unsloth GGUF na ang path na ito ay CLI-only muna, na walang `llama-server` support pa.

Kaya binuo namin ang PR branch nang lokal:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Smoke command:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Gumana iyon. Nag-produce ito ng koherenteng sagot na isang pangungusap at umabot sa mga 21.3 GB kabuuang 5090 memory sa smoke run. Umiulat ang CLI ng mga 1.3s kabuuang generation time para sa 256-token canvas, gamit ang entropy-bound early stopping.

Ngunit ang WebBrain score sa itaas ay galing sa vLLM, hindi sa GGUF CLI path. Para sa mga lokal na llama.cpp user, hindi pa ito drop-in. Para sa mga vLLM user na may sapat na VRAM, bigit itong isa sa pinaka-interesting na candidate sa batch.

## VibeThinker

Model: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Sinubukan namin ang VibeThinker sa dalawang paraan.

Una, kumuha kami ng `Q4_K_M` GGUF at pinatakbo sa pamamagitan ng llama.cpp. Tinanggihan ang mga numerong iyon. Ipinakita ng Q4 run ang paulit-ulit na sagot, walang katapusang response, mataas na latency, at mahinang tool-call behavior. Para sa 3B model, baka masyadong maraming nawala ang quantization na ito para sa use case na ito.

Pagkatapos, pinatakbo muli namin ang BF16 model sa pamamagitan ng vLLM sa port 8000. Nagbigay iyon ng mas malinis na data point:

| Metric | Halaga |
| --- | ---: |
| Natapos na kaso | 100/100 |
| Transport error | 0 |
| Mga naka-parse na tawag | 84/100 |
| Eksaktong tugma sa unang tawag | 2/100 |
| Tugma ng pangalan ng tool | 19/100 |
| Average latency | 6.20s |
| Median latency | 4.97s |
| p95 latency | 15.13s |
| Pinakamabagal na kaso | 24.4s |
| Naobserbahang VRAM | ~26.8 GB nakalaan ng vLLM |

Sinusuportahan pa rin ng mas malinis na run na ito ang babala sa upstream. Sinasabi ng VibeThinker model card na hindi ito sinanay sa tool-calling o agent-based programming data at hindi ito inirerekomenda para sa function calling, API orchestration, o autonomous coding agents. Sa halip, inirerekomenda nito ang competitive-programming-style na gawain.

Ipinakita ito rito. Naglabas ng mga tawag ang VibeThinker sa karamihan ng oras, ngunit mahina ang first-action routing, karaniwan ang mga no-tool na sagot, at madalas na pumili ang model ng generic na reading/inspection behavior kung saan inaasahan ng harness ang konkretong browser action.

Kaya ang makatarungang interpretasyon ay makitid: maaaring interesting pa rin ang VibeThinker para sa reasoning o competitive-programming prompt, ngunit hindi dapat gamitin ang mga resultang ito ng WebBrain planner bilang patunay para o laban sa intensyon nitong use case.

## Mga ituloy ko pang susubukan

Ang mga praktikal na lokal na candidate mula sa batch na ito ay ang DiffusionGemma sa vLLM, Gemma 4 12B Coder, at North Mini Code.

Mas magaan at mas mabilis ang Gemma sa llama.cpp lane. Mas mabigat, kaunting mas mabagal ang North, at nangailangan ng parser workaround, ngunit pagpinayagan na ang raw actions ay malinis ang pagtatapos nito ng buong run. Pareho ang eksaktong tugma na score ng pareho, at sobrang paggamit ng pareho sa `get_accessibility_tree`.

Iminumungkahi nito na ang susunod na kapaki-pakinabang na experiment ay prompt-side, hindi model-side:

- palakasin ang mga direktang utos sa navigation,
- pigilan ang inspeksyon kapag halatang irrelevant ang kasalukuyang tab,
- panatilihin ang frozen legacy parser path para sa apples-to-apples na paghahambing,
- patakbuhin muli ang Gemma at North pagkatapos ng prompt change.

Ang DiffusionGemma ang speed track. Ito ang pinaka-ekstraordinaryong model sa batch, at ipinakita ng vLLM run kung bakit excited ang mga tao dito: malaking-model na pag-uugali na may sub-second na warmed routing latency. Ang natitirang tanong ay kung kayang bawasan ng mga prompt change ang no-tool rate nito nang hindi nawawala ang bilis na iyon.

Dapat manatiling labas sa browser-agent planner table ang VibeThinker maliban kung may lilitaw na tool-trained na variant.

## Paghahambing sa mga naunang planner run

Para sa konteksto, narito ang parehong mahigpit na first-tool comparison sa mga naka-save na run na aming nasubukan na. Hindi pareho ang scoring lens nito ng Mayo benchmark post, na nagkumpara ng mga model sa consensus at Sonnet. Inuulit ng talahanayang ito ang bawat naka-save na resulta laban sa kasalukuyang ideal na unang tawag sa `expected/NNN.json`: ang eksakto ay pangalan plus args, ang pangalan ay tool name lamang.

| Model | Mga naka-parse na tawag | Eksakto | Pangalan | Median latency |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Ang mas kapaki-pakinabang na paghahambing ay ayon sa klase.

### Katamtamang dense: Gemma 4 12B Coder vs Qwen 3.5 9B

Pinakamalapit sa diwa sa Qwen 3.5 9B ang Gemma 4 12B Coder: mga katamtamanong dense-ish lokal na planner na dapat kasya nang komportable sa ibaba ng malaking-model tier.

| Model | Mga naka-parse na tawag | Eksakto | Pangalan | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Nanalo ang Gemma sa parseability, ngunit ang Qwen 3.5 9B ay pa rin ang mas magandang first-action router sa naka-save na mahigpit na replay na ito. Ang kahinaan ng Gemma ay hindi format. Ito ay pagpili ng aksyon: masyadong maraming ligtas ngunit generic na `get_accessibility_tree` na tawag kung saan mas madalas na direktang pumipili ang Qwen ng inaasahang tool.

### Kategoryang mini: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

Ang paghahambing ng maliliit na model ay kung saan dapat patunayan ng VibeThinker na maipapasa nito ang reasoning sa browser-agent tool use. Kumpara sa mga naunang mini-class run, hindi niya kayang gawin ito.

| Model | Mga naka-parse na tawag | Eksakto | Pangalan | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Pinapalinaw nito ang konklusyon sa VibeThinker. Kahit sa BF16/vLLM sa halip na masamang Q4 GGUF run, nalalampasan ito ng parehong Gemma 4 E4B at Qwen 3.5 4B ng malawak na margin sa eksakto at name-only na pagtutugma. Tugma ito sa babala ng model card: maaaring competitive-programming/reasoning model ang VibeThinker, ngunit hindi ito browser-agent planner model.

### Malaking kategoryang MoE: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

Kabilang ang North sa malaking lokal na tier, kung saan ang tanong ay kung mas magandang routing ang ibibigay ng mas mabigat na model kaysa sa mga lumang malaking MoE candidate.

| Model | Mga naka-parse na tawag | Eksakto | Pangalan | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

May pangako ang North sa operasyon dahil na-load, kasya, at nag-produce ng naka-parse na aksyon pagkatapos ng `--skip-chat-parsing` workaround. Ngunit hindi nito tinaasan ang mga lumang malaking lokal na model sa kalidad ng unang aksyon. Ang Qwen 3.6 35B-A3B ay nananatiling reference sa pagpili ng aksyon ng malaking tier. Mas mahigpit pa ring kalidad ng routing ang Gemma 4 26B-A4B kaysa DiffusionGemma sa naka-save na replay na ito, ngunit ang DiffusionGemma ang speed outlier: 0.35s median laban sa 1.4s ng Gemma 26B at 10.3s ng Qwen 35B.

Hindi dapat basahin bilang huling salita sa model ang latency ng Qwen na iyon. Sa mga sampung segundo ay mas mabagal ito kaysa sa mga isang-segundong run ng Gemma 4 26B at sa sub-second na pinainit na vLLM path ng DiffusionGemma, ngunit naniniwala pa rin ako na may pagkakataong paunlarin ang Qwen 3.6 35B-A3B sa mas magandang vLLM configuration. Sapat na malakas ang quality signal para karapat-dapat ang serving stack ng mas maraming tuning bago ituring na permanente ang agwat ng latency.

Hindi tinaasan ng mga bagong model ang mga naunang lider sa mahigpit na kawastuhan ng unang aksyon. Ang mas malakas na signal nila ay operasyonal: talagang mabilis ang DiffusionGemma sa pamamagitan ng vLLM at may kakayahan sa vision, magaan at naka-parse ang Gemma 4 12B Coder, at mabigat ngunit naka-parse din ang North Mini Code kapag pinayagan ang native action format nito. Kailangan ng tatlo ng prompt work bago sila makapaghamon sa mga lumang Qwen, MiniMax, Sonnet, o Nemotron run sa pagpili ng aksyon.
