---
title: >
  LingLoop: isang 8B MoE na hango sa Inkling na tumatalob sa 27B ternary model sa tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Binilago namin ang core layers ng Ling-3.0-tiny sa paraan ng pag-loop ng Thinking Machines sa Inkling 2 Mini, naitrain ang isang 12.63M-parameter adapter na frozen ang base, at nakakuha ng WebBrain-LingLoop-8B-A1.3B. Sa aming matched quantized run, ang 5.62 GB Q4_K_M build ay nakapuntos ng 59.38% sa aming sampled BFCL average kumpara sa 57.50% ng 5.99 GB ternary Bonsai 2.5 27B.
excerpt: >
  Kinukuha ng LingLoop ang isang frozen 8B hybrid MoE base at pinapatakbo ang 16 core layers nito ng dalawang beses sa pamamagitan ng isang maliliit na trained cross-pass adapter. Ang resulta ay nakapuntos ng 61.25% sa aming sampled BFCL tool-calling average — 10.63 puntos higit sa base — at sa isang matched quantized run, tinalo ng kanyang 5.62 GB Q4_K_M build ang 5.99 GB ternary Bonsai 2.5 27B (59.38% vs 57.50%).
titleTag: >
  LingLoop: isang 8B MoE na hango sa Inkling na tumatalob sa 27B ternary model sa tool calling - WebBrain Blog
ogTitle: >
  LingLoop: isang Inkling-inspired 8B MoE para sa 8 GB GPUs
ogDescription: >
  Looped depth sa isang frozen 8B MoE base: +10.63 puntos higit sa base sa sampled BFCL, at isang matched Q4_K_M run na lumampas sa 5.99 GB ternary Bonsai 2.5 27B.
twitterTitle: >
  LingLoop: 8B looped MoE, 1.3B active, kasya sa 8 GB
twitterDescription: >
  Frozen base + 12.63M-param loop adapter. 61.25% sampled BFCL; tinalo ang ternary Bonsai 2.5 27B sa isang matched Q4_K_M run.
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
  Kinuha namin ang [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), pinatakbong doble ang 16 core layers nito sa paraan ng pag-loop ng [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) sa middle layers nito, at naitrain ang isang **12.63M-parameter adapter** na frozen ang base weights. Ang resulta ay [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): humigit-kumulang 8B parameters sa kabuuan, 1.3B active bawat token, mga 5.3 GB quantized, at **59.38% sa aming sampled BFCL tool-calling average sa isang matched quantized run** — higit sa 57.50% ng 5.99 GB ternary Bonsai 2.5 27B. Ibinaba namin ang buong detalye sa [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## Ano ang LingLoop

Ang LingLoop ay ang aming unang looped-depth model. Nagmula ang ideya sa Inkling 2 Mini ng Thinking Machines, isang looped transformer na pinapatakbo ang 12 middle layers nito ng tatlong beses bawat forward pass, na aming na-benchmark dati sa aming OpenRouter planner harness. Malaki ang Inkling 2 Mini — 26.4B total, 5.4B active, mga 20 GB sa mixed precision — kaya hindi ito kasya sa 8 GB GPU class na target ng WebBrain.

Inilapat ng LingLoop ang parehong istruktural na ideya sa isang maliit at bukas nang base: Ling-3.0-tiny, isang 24-layer hybrid mixture-of-experts model na may 128 experts (8 active bawat token). Nanatiling frozen ang base weights; isang maliliit na cross-pass adapter lang ang naitrain na nagbibigay-daan sa ikalawang pass ng looped layers na bumasa ng state mula sa una. Humigit-kumulang 12.63M trainable parameters ang gumawa ng trabaho.

Ang disenyo-piling na iyon ang buong punto. Karaniwang ipinapakita ang looped depth bilang pagbabago ng arkitektura — muling naittrain o na-i-implement ang model. Dito, ito ay isang add-on: hindi nagbago ang base checkpoint, maliit ang adapter, at tumatakbo ang ikalawang pass sa pamamagitan ng isolated virtual layers sa halip na ng mga physical layer, kaya bit-for-bit ang unang pass ang unang pass ng orihinal na model.

## Paano gumagana ang loop

Ang 24 layers ng Ling-3.0-tiny ay naka-organisa bilang anim na bloke ng `[3 KDA + 1 MLA]` — tatlong KDA attention layers at isang MLA layer bawat bloke. Ang layout ng LingLoop ay:

- **Prelude, layers 0..3:** tumatakbo nang isang beses
- **Core, layers 4..19:** tumatakbo ng dalawang beses
- **Coda, layers 20..23:** tumatakbo nang isang beses

Gumagamit ang Pass 0 ng mga physical slot `4..19`. Muling pinapatakbo ng Pass 1 ang parehong 16 logical layers, ngunit sa pamamagitan ng **isolated virtual slots `24..39`** — magkahiwalay na weight sets para sa recurrent state, kaya hindi maaaring masira ng ikalawang pass ang una.

Sa pagitan ng dalawang pass, ipinapalitan ang state sa pamamagitan ng trained adapter:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Ang dinagdag na 12.63M parameters ay ang depth-attention readers at rank-64 zero-init gates sa palitan na iyon. Ang zero-init ay nangangahulugan na sa simula ng training ay halos identity pass ang adapter, na pinapanatiling buo ang pag-uugali ng frozen base habang natututo ang loop na gumawa ng kapaki-pakinabang sa ikalawang traversal.

Ito ay isang 8B-parameter machine pa rin na may mga 1.3B active bawat token. Ang 2x pass sa core layers ay kumokonsumo ng compute, hindi capacity — na eksaktong ang trade na kayang bayaran ng isang 5.3 GB quantized build sa isang 8 GB GPU.

Pinatakbo muna namin ang parehong ideya sa mas malaking base: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) ay binibilago ang layers 5..14 ng Ring-mini-2.0 na may 10.5M dinagdag na parameters. Ang LingLoop ang mas maliit na kapatid, inilapat sa hybrid KDA/MLA base:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Kabuuan / active | 16.4B / 1.4B | ~8B / 1.3B |
| Physical layers | 20 | 24 |
| Looped layers | `5..14` | `4..19` |
| Passes | 2 | 2 |
| Virtual slots | `20..29` | `24..39` |
| Dinagdag na params | 10.5M | 12.63M |
| GGUF arch | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 puntos higit sa base

Ang benchmark ay ang aming sampled BFCL tool-calling evaluation: 80 single-turn Python AST cases at 20 multi-turn simulator cases. Ang lahat ng anim na model sa ibaba ay tumatakbo sa parehong mga case. Sinuri namin ang LingLoop mula sa kanyang safetensors checkpoint, ang Inkling-2-Mini bilang IQ4_NL GGUF, at ang ibang baselines bilang Q4_K_M GGUF; pantay ang bigat ng mean sa parehong suites.

| Model | BFCL two-suite mean |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Tinalo ng looped model ang 35B-active Qwen3.6 MoE at ang Inkling 2 Mini ng malawak na margin, at nakaposisyon sa loob ng 6.25 puntos ng 27B-dense Qwen3.8 sa mga isang third ng active parameters bawat token.

Nasa split ang interesting na bahagi. Kumpara sa Ling-3.0-tiny base:

- Single-turn: **73/80 → 74/80** — malapit na sa kisame ang base sa one-shot tool calls, kaya halos walang idinagdag ang loop doon.
- Multi-turn: **2/20 → 6/20** — tatlong beses lumaki ang multi-turn completion ng loop.

Ang pattern na iyon ang argumento para sa looped depth sa mga agent setting: ay isang resolved na problema ang one-shot tool calls para sa maliliit na MoE models, ngunit ang multi-turn tool use ang lugar kung saan nababagsak ang 8B-class models, at ang ikalawang pass sa core layers ay isang murang paraan para bigyan ang model ng ikalawang pagkakataon na panatilihin ang sinulid ng isang multi-step tool conversation.

## Matched 8 GB run: LingLoop Q4_K_M vs Bonsai 2.5 27B

Para sa tool calling sa weight size na ito, ipinareha namin ang LingLoop sa kasalukuyang pinakamahusay na ternary-quantized na opsyon: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), na aming binalita nang mailabas ito bilang open source. Parehong tumatakbo ang dalawang GGUF builds sa parehong cases na may nareha na prompts, token caps, at scoring. Decimal GB ang mga file size.

| Matched benchmark | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL single-turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

Kukuha ng LingLoop ang single-turn at IFEval margins at magkakapatid ang multi-turn. Sa aming sampled average: **59.38% vs 57.50%** — isang 8B model na may 1.3B active parameters ang lumampas sa isang 27B ternary model na 0.37 GB mas malaki, sa tool-calling workload na kinalaman ng isang browser agent.

Dalawang tapat na paalala. Ang multi-turn ay 25% pa rin para sa parehong models, na mababa sa absolute terms; doblehin ito ng loop para sa LingLoop kumpara sa kanyang base, ngunit hindi pa magaling ang buong model class sa sustained tool conversations. At galing sa aming sampled subset ang parehong numero, hindi sa buong BFCL suite.

## Ano ang hindi LingLoop

Ilang hangganan na dapat ibigkas nang maaga, dahil ibinigkas din namin ito sa model card:

- **Text only.** Ang LingLoop ay isang text model. Kung gusto mo ng local model na kayang tingnan din ang mga page, ibang post iyon.
- **Kailangan nito ng isang partikular na llama.cpp build.** Ang GGUF arch ay `bailingmoe3_loop`, na wala pa sa stock llama.cpp. Gumamit ng build na may suporta sa `bailingmoe_loop` family — luntiang tumakbo ang aming validation sa `test-llama-archs -a loop` para sa `bailingmoe2_loop`, `bailingmoe3_loop`, at `inkling2_loop`.
- **Experimental ang mga quantized build.** Malapit na ire-reproduce ng BF16 at quantized checkpoints ang single-pass model — PPL sa 58-token parity prompt ay 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — ngunit inirerekomenda ang independent evaluation bago mo itayo ang production paths sa ibabaw nito.

Ang 8 GB fit ang pinaka-headline, gayunpaman: tumatakbo ang Q4_K_M build sa isang 8 GB GPU na may buong offload.

## Pagsisimula

Mga download (saiz sa decimal GB, mula sa [model page](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| File | Uri | Laki |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Quickstart gamit ang isang `bailingmoe3_loop`-capable llama.cpp build:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Ang completion path na iyon ang gumawa ng aming validation answer (`391` para sa 17 × 23). Gamitin ang `--single-turn` sa halip na `--no-conversation` para ilapat ang base Ling chat template; sa chat path ay maaaring maglabas ang model ng maikling chain-of-thought bago ang final answer.

## Diskusyon ng komunidad, at ang aming binabantayan

Ang [r/LocalLLaMA thread](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) ang tahanan ng mga detalye at mga tanong. Ang dalawang bagay na pinaka-binabantayan namin:

1. **Pag-upstream ng looped arch.** Gumagana ang `bailingmoe3_loop` sa aming llama.cpp build, ngunit hindi madaling patakbuhin ang model hanggang sa makarating ang looped-MoE archs sa isang stock o malawakang ginagamit na build. Ang bawat karagdagang ecosystem build na sumusuporta dito ay nagpapatingkad sa release para sa mas maraming tao.
2. **Ang multi-turn ang tunay na frontier.** Ang 25% multi-turn sa isang matched 8 GB run ang pinakamahusay na numero na meron kami sa saiz na ito, ngunit mababa pa rin ito sa absolute terms. Tatlong beses itong pinataas ng loop kumpara sa base, na nagsasabing tama ang direksyon; ang laki ng natitirang agwat ay nagsasabing marami pang trabaho sa small-model agent training.

At kung manatiling totoo ang 8 GB story, ang malinaw na susunod ay ang RingLoop sa 16B para sa 12–16 GB class — parehong loop, mas malaking base, nasa Hugging Face na.

## Sa kabuuan

Ang LingLoop ay isang maliliit na taya sa malaking ideya: na ang looped depth ay isang murang, additive na upgrade para sa maliliit na bukas na MoE bases sa halip na isang buong arkitektural na pagsulat-ulit. Ang isang frozen 8B model plus 12.63M trainable parameters ay kumita ng 10.63 puntos ng sampled BFCL higit sa kanyang base, tinalo ang isang 35B-active MoE at isang 27B ternary model sa mga matched quantized runs, at kasya sa isang 8 GB GPU.

Ito ay text-only, kailangan ng isang partikular na llama.cpp build, at mababa sa absolute terms ang multi-turn score nito. Ngunit sa 5.3 GB, ito ang kasalukuyang pinakamakapangyarihang tool-calling model na aming maituturo sa isang maliit-GPU WebBrain install — at akin ito, kaya patuloy naming mapapabuti.
