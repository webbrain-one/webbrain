---
title: >
  Loyal 6GB: isang 27B ternary model sa 6.16 GB para sa mga lokal na planner
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Inilabas ng Loyal AI ang Loyal 6GB noong Disyembre 16, 2026: isang 26.90B ternary model na binuo sa Qwen3.8-27B na kasya sa iisang 6.16 GB na GGUF. Buong 262K na konteksto, pag-iisip, at pagtawag ng tool — na may mga benchmark mula sa vendor na mas mataas kaysa sa 16-bit na base at Ternary Bonsai 2.5.
excerpt: >
  Pinagsisiksik ng Loyal 6GB ang isang 27B na modelong nakabatay sa Qwen3.8 sa iisang 6.16 GB na file gamit ang mga ternary weight, habang pinapanatili ang buong 262K context window kasama ang pag-iisip at pagtawag ng tool. Nangunguna ang mga iskor na iniulat ng vendor laban sa Ternary Bonsai 2.5 sa pagsunod sa tagubilin at pagtawag ng tool. Ang kapalit: nangangailangan ito ng naka-patch na build ng llama.cpp, at wala pang mga independiyenteng benchmark sa ngayon.
titleTag: >
  Loyal 6GB: isang 27B ternary model sa 6.16 GB - WebBrain Blog
ogTitle: >
  Loyal 6GB: isang 27B ternary model sa 6.16 GB para sa mga lokal na planner
ogDescription: >
  Ginawang ternary ng unang checkpoint ng Loyal AI ang Qwen3.8-27B pababa sa isang 6.16 GB GGUF habang buo pa rin ang 262K konteksto, pag-iisip, at pagtawag ng tool. Natalo ng mga benchmark ng vendor ang Bonsai 2.5; hinihintay pa ang independiyenteng beripikasyon.
twitterTitle: >
  Loyal 6GB: 27B ternary model sa 6.16 GB
twitterDescription: >
  Ginawang ternary ng Loyal AI ang Qwen3.8-27B sa isang 6.16 GB GGUF — 262K konteksto, pag-iisip, pagtawag ng tool. Nangunguna ang iskor ng vendor sa Bonsai 2.5; wala pang independiyenteng benchmark.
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

Inilabas ng Loyal AI ang [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) sa Hugging Face noong Disyembre 16, 2026, at patuloy itong umaakyat sa trending charts mula noon — humigit-kumulang 265,000 na download at 650 na like sa loob ng limang araw. Ang maikling buod: isang modelong may 26.90B parameter na binuo sa Qwen3.8-27B, kung saan halos lahat ng weight ay nakaimbak bilang `-1`, `0`, o `+1`, na nakapaloob sa iisang 6.16 GB na GGUF — 8.7 beses na mas maliit kaysa sa parehong modelo sa 16 bit (53.8 GB). Pinapanatili nito ang buong 262K context window, nag-iisip bago sumagot, at tumatawag ng mga tool, at ang mga benchmark na iniulat ng vendor ay mas mataas kaysa sa parehong 16-bit na base model at sa Ternary Bonsai 2.5 27B ng Prism ML sa pagsunod sa tagubilin at pagtawag ng tool. Para sa sinumang nagpapatakbo ng lokal na planner sa isang 16 GB GPU, ito ang pinakabagong kalaban sa ternary 27B niche na aming sinusubaybayan.

## Ano ang Loyal 6GB

Ang Loyal 6GB ay ang unang checkpoint mula sa [Loyal AI](https://loyal.ai/) (nasa loyal.ai/6gb ang pangkalahatang-ideya ng modelo), at malinaw na sinasabi ng card na isa pa itong proyektong ginagawa: "This is the first checkpoint of Loyal 6GB. We are still training it." Nakaposisyon ito bilang personal-assistant na lokal na AI — sumusunod sa mga tagubilin, tumatawag ng mga tamang tool, at tinatapos ang trabaho — na may malinaw na argumento sa privacy: ang itinatanong mo ay nananatili sa iyong makina.

Tatlong kakayahan ang mahalaga para sa gawaing pang-agent, at lahat ay naroroon sa iisang checkpoint na ito:

- **Buong 262,144-token na konteksto** — hindi pinapaikli ng ternary compression ang context window.
- **Naka-on ang pag-iisip bilang default** — maaaring i-disable ang reasoning output bawat request gamit ang `chat_template_kwargs: {"enable_thinking": false}`.
- **Pagtawag ng tool** — function calling na tugma sa OpenAI sa pamamagitan ng llama-server, na may inirerekomendang presence penalty na 1.5 para sa mga usapang maraming tawag sa tool.

## Arkitektura: ternary Qwen3.8-27B

Inilalarawan ng [model card](https://huggingface.co/LoyalAI/loyal-6gb) ang modelo bilang isang dense 27B-class Transformer na binuo sa [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), gamit ang "hybrid linear and full attention." Nililimitahan ng ternary scheme ang mga decoder weight sa `{-1, 0, +1}`; ibinibigay ng file table sa card ang eksaktong layout:

| Bahagi | Format | Laki |
| --- | --- | --- |
| Mga decoder weight | ternary (TQ1_0) | 5.13 GB |
| Output head | Q3_K | 0.55 GB |
| Mga token embedding | Q2_K | 0.42 GB |
| **Kabuuang file** | `loyal-6gb.gguf` | **6.16 GB** (6,163,839,520 bytes) |

Ang buong modelo — mga weight, tokenizer, at chat template — ay nasa iisang GGUF file na may SHA-256 na `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (inilathala sa `SHA256SUMS`). Dahil 6.16 GB lamang ang sinasakop ng mga weight, ang isang 16 GB na card ay nagpapanatili ng humigit-kumulang 9 GB na headroom para sa KV cache — sapat upang magpatakbo ng mahahabang konteksto nang hindi hinahati ang modelo. Binabanggit din ng card na maaari mo itong patakbuhin sa CPU lamang gamit ang `--gpu-layers 0`.

## Runtime: kailangan ng naka-patch na llama.cpp

Ito ang pangunahing babala bago gamitin. Ang mga ternary weight ay nakaimbak sa isang **rotated basis**, kaya hindi gumagana ang file sa karaniwang llama.cpp. Kailangan mong i-build ang llama.cpp sa naka-pin na commit na `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` at ilapat ang `runtime/llama-cpp-explicit-post.patch` mula sa model repo, pagkatapos ay i-serve gamit ang:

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

Nagbibigay iyan ng OpenAI-compatible API sa `http://127.0.0.1:8080/v1`. Direktang galing sa card ang sampling recipe; pinipigilan ng presence penalty ang modelo sa pagbabago ng mga pangalan o code na kailangan nitong ulitin nang eksakto, at maaari itong ibaba papalapit sa 0 kapag nangyari iyon.

## Mga benchmark: iniulat ng vendor, at malakas

Ang lahat ng numero sa ibaba ay mula mismo sa Loyal AI, mula sa model card, katabi ng dalawang reference point: Qwen3.8-27B sa buong 16-bit at Ternary Bonsai 2.5 27B ng Prism ML (ang isa pang ternary 27B na binuo sa parehong base):

| Kakayahan | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Pagsunod sa tagubilin | IFEval | 91.3 | 90.8 | **91.8** |
| Pagsunod sa tagubilin (bagong panuntunan) | IFBench | 71.0 | 71.0 | **75.9** |
| Paglutas ng problema ng user | τ²-bench | 80.6 | 82.0 | **82.4** |
| Pagtawag ng tool | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Mga tool at memorya | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Pagkumpleto ng mga gawain | τ³-bench | 72.8 | 73.9 | **84.2** |

Nangunguna ang Loyal 6GB sa lahat ng anim na row sa mga numerong ito na sariling iniulat, kabilang ang 10.3-puntong lamang laban sa Bonsai 2.5 sa pagkumpleto ng gawain sa τ³-bench. Ang pagkakahati ng BFCL v4: non-live AST 84.4, live 78.2, irrelevance detection 77.9, memory 69.3, at multi-turn 53.0 — ang multi-turn score ang pinakamahinang bahagi at makatuwirang subukan muna bago pagkatiwalaan sa mahahabang agentic session.

## Mga independiyenteng benchmark: wala pa

Limang araw pa lang ang modelo, kaya **wala pang mga third-party benchmark** — bawat iskor sa itaas ay iniulat ng vendor. Patatakbuhin namin ito sa aming frozen browser-planner harness kapag naberipika nang end-to-end ang naka-patch na runtime, at ia-update ang post na ito ng magkatugmang resulta laban sa Bonsai 2.5 27B (na nasukat na namin sa aming paghahambing ng 16 GB GPU) at sa aming mga build ng LingLoop.

## OpenRouter: hindi nakalista

Sinuri laban sa OpenRouter model API noong Disyembre 21, 2026: ang Loyal 6GB ay **hindi nakalista sa OpenRouter**. Isa itong local-first release — ang download mismo ang produkto, at ang 6.16 GB file ay nakalaan upang ilagay sa sarili mong makina katabi ng iba mo pang mga app.

## Konteksto ng WebBrain: nadagdagan ng ikatlong pangalan ang ternary 27B niche

Mahigpit na sinusubaybayan ng aming saklaw ang niche na ito: ang Ternary Bonsai 2/2.5 27B ng Prism ML (~6 GB, parehong Qwen3.8-27B base) ang naging unang rekomendasyon namin sa planner para sa mga 16 GB GPU sa [paghahambing ng LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), at ginawang open-source ng [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) ang ternarization recipe. Ang Loyal 6GB ay ang ikatlong seryosong kalahok sa parehong base model, na may dalawang pagkakaibang mahalaga para sa WebBrain:

1. **Inaangkin nitong mas maganda ang mga numero sa pagtawag ng tool kaysa sa Bonsai 2.5** (BFCL v3/v4, τ-bench) — kung makumpirma ng mga independiyenteng pagtakbo kahit ang kalahati ng lamang na iyon, mauungusan nito sa papel ang kasalukuyang pangunahing kandidato bilang planner.
2. **Ang runtime ang sagabal.** Tumatakbo ang Bonsai sa runtime ng Prism ML; nangangailangan ang Loyal ng naka-pin na commit ng llama.cpp kasama ang isang patch. Kakailanganing ipadala ng offline model marketplace ng WebBrain ang custom build na iyon bago maging drop-in candidate ang modelong ito — hanggang sa panahong iyon, isa itong modelong "subaybayan at i-benchmark," hindi pa rekomendasyon.

Sa positibong panig: ang 6.16 GB na mga weight ay nag-iiwan ng komportableng KV-cache headroom sa parehong RTX 5060 Ti 16 GB at RTX 4060 Ti 16 GB, built-in na ang pag-iisip at pagtawag ng tool sa halip na idinagdag lang sa fine-tuning pagkatapos, at pinapanatili ng Apache 2.0 na malinis ang kadena ng paglilisensya (Apache 2.0 rin ang base na Qwen3.8-27B).

Hindi nagpapabagal ang lab: ang [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), isang Qwen4-35B-A3B fine-tune sa ilalim ng Apache 2.0, ay lumapag isang araw pagkatapos ng Loyal 6GB at trending na rin. Sulit bantayan — ngunit ang Loyal 6GB ang siyang nagpapabago sa usapan tungkol sa 16 GB GPU planner.

## Mga paalala

- **Unang checkpoint, sinasanay pa** — malinaw itong sinasabi ng card; asahang gagalaw pa ang mga numero.
- **Mga benchmark lamang ng vendor** — wala pang independiyente; ituring ang talahanayan bilang pahayag ng vendor hanggang sa masukat namin ito.
- **Kinakailangan ng naka-patch na llama.cpp** — wala pang suporta sa stock runtime; hinahadlangan nito ang agarang paggamit sa karamihan ng mga lokal na stack.
- **Multi-turn tool calling (53.0 sa BFCL v4)** ang pinakamahinang bahagi sa sariling mga numero ng card.