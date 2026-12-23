---
title: >
  Paghahambing ng Maliliit na Vision Model II: Sumali sa Paligsahan ang WebBrain, Gemma 4, at Mas Malalaking Model ng Qwen 3.5
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  Sumali ang WebBrain VL 2 450M sa aming benchmark ng browser-vision na may 100 kaso kasama ang Qwen 3.5 2B at 4B at Gemma 4 E4B, habang pinanatili ang mga naunang baseline ng Qwen at LFM para sa konteksto.
excerpt: >
  Ang isang 450M fine-tune na partikular sa browser ay umabot sa parehong strict-pass na antas ng Qwen 3.5 2B at Gemma 4 E4B habang nananatiling maliit para sa WebGPU. Ito ang magiging default na local vision model ng WebBrain.
titleTag: >
  Paghahambing ng Maliliit na Vision Model II: WebBrain vs Qwen 3.5 at Gemma 4 - WebBrain Blog
ogTitle: >
  Paghahambing ng Maliliit na Vision Model II: Sumali ang WebBrain sa Qwen at Gemma
ogDescription: >
  Umabot ang WebBrain VL 2 450M sa 44 strict pass sa isang benchmark ng browser na may 100 kaso, malapit sa Qwen 3.5 2B at Gemma 4 E4B sa mas kaunting parameter.
twitterTitle: >
  Sumali ang WebBrain VL 2 450M sa paligsahan ng maliliit na vision
twitterDescription: >
  44/100 strict pass sa browser-vision suite ng WebBrain: katulad ng Qwen 3.5 2B at Gemma 4 E4B sa tinatayang isang-kapat hanggang isang-siyam na dami ng parameter.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang isang 450M model na sinanay para sa isang makitid na gawain ay maaaring makipagpaligsahan sa mas malalaking general-purpose vision model sa gawaing iyon.** Nakapasa ang WebBrain VL 2 450M ng 44 sa aming 100 kaso ng browser-vision sa na-deploy nitong configuration na ONNX/WebGPU. Nakapasa ang Qwen 3.5 2B ng 39 at ang Gemma 4 E4B ng 41. Mas mataas pa rin ang kanilang mean rubric score, kaya hindi ito ang pag-aangkin na panalo ng 450M ang parehong model sa lahat ng aspeto. Ito ay patunay na ang task-specific fine-tuning ay maaaring dalhin ang isang tunay na maliliit na model sa parehong kapaki-pakinabang na antas ng browser observation.
---

## Ang pinalawang talahanayan

Itinatag ng [unang paghahambing ng maliliit na vision](/blog/tiny-vision-models-qwen38-reference/) ang baseline: ang mga off-the-shelf na LFM2.5-VL model ay compact ngunit mahina sa eksaktong kontrata ng screenshot ng WebBrain, habang ang Qwen 3.5 0.8B ay hindi inaasahang magaling para sa sukat nito.

Idinagdag ng follow-up na ito ang apat na row: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, at **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Nakita ng bawat model ang parehong 100 screenshot, ang parehong anim na bahaging production prompt, at ang parehong deterministic rubric.

![Mga resulta ng strict pass para sa webbrain-vl-2, tatlong sukat ng Qwen 3.5, gemma4-e4b, at lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Isang benchmark, isang production prompt, at 100 held-out browser screenshot. Nangangailangan ang strict pass ng kumpletong anim na bahaging kontrata ng observation.*

| Model | Uri ng parameter | Strict pass | Mean rubric | Mga error | Pagbasa |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Pinakamalakas na model sa talahanayang ito ng maliliit na model |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, na-deploy ONNX | **453M** | **44/100** | 76.2% | 0 | Pinakamahusay na efficiency ng strict pass; handa para sa WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Mas mahusay na partial coverage, tatlong mas kaunting buong pass |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Katulad na kabuuang antas ng browser observation |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Malakas na off-the-shelf baseline na sub-1B |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Mas madalas na partial evidence kaysa sa kumpletong sagot |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Ang off-the-shelf na simula |

Ang buong [benchmark source, screenshot, inaasahang mga katotohanan, scoring code, at nak-commit na result file ay nasa GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Sinadyang hindi namin isinama ang LFM2.5-VL-3B sa paghahambing na ito. Hindi nagsunod ang pagpapatakbo nito nang maaasahan sa numeradong anim na bahaging kontrata ng output, kaya ang pagsama nito sa leaderboard ng compact model ay lalo namang susukatin ang kabiguan sa formatting kaysa sa kapaki-pakinabang na visual na pag-unawa. Pag-usapan namin ang resulta na iyon nang hiwalay sa kwento ng fine-tuning.

## Sinusukat ng strict pass at mean rubric ang magkaibang bagay

Ang strict pass ay isang kumpletong sagot sa ilalim ng production kontrata ng WebBrain. Kailangang magbalik ang model ng anim na numeradong bahagi na sakop ang layunin ng pahina, eksaktong nakikitang teksto, inputs, state signal, blocker, at mga hindi alam. Kailangang mabawi nito ang mga weighted fact para sa kasong iyon nang walang kritikal na contradiksyon o mabisang hula.

Nagbibigay ang mean rubric score ng partial credit. Maaaring matamnan ng model ang pamagat ng pahina, dalawang control, at isang error message ngunit mabigo ang kaso dahil hindi niya napansang modal na humaharang sa buong viewport. Nag-aambag ang sagot na iyon sa mean score ngunit hindi sa bilang ng strict pass.

Kaya nangangailangan ang tatlong gitnang row ng maingat na pagpapahayag:

- Mas maraming **kumpletong pass** ang WebBrain V2 kaysa sa Gemma E4B at Qwen 2B.
- Mas **mataas ang average rubric score** ng Gemma at Qwen, ibig sabihin mas marami silang nababawi na inaasahang ebidensya sa lahat ng 100 kaso.
- Ang makatarungang konklusyon ay na ang tatlo ay nasa katulad na antas ng pagganap sa gawain—hindi na unibersal na mas mabuti ang 450M model.

## Ang binili ng fine-tuning

Gumagamit ang WebBrain V2 ng parehong 452,847,616-parameter na pundasyon na LFM2.5-VL-450M tulad ng one-pass base row. Ang 4,128,768 parameter ng LoRA lamang—mga 0.91% ng model—ang trainable. Hindi nagiging multi-billion-parameter model ang merged checkpoint pagkatapos ng training; nananatili itong 453M model na ang pag-uugali ay idinirek sa mga screenshot ng browser at sa kontrata ng tugon ng WebBrain.

Gumagamit ang na-deploy na package ng FP16 embedding at vision encoder weight na may symmetric-Q4 merged decoder. Ang buong package nito sa browser ay humigit-kumulang **0.81 GB**. Para sa sukat, ang mga local artifact na ginamit sa bagong paghahambing ay humigit-kumulang 1.75 GB para sa Qwen 2B MLX 4-bit, 3.06 GB para sa Qwen 4B MLX 4-bit, at 6.86 GB para sa Gemma E4B MLX 4-bit. Hindi ganap na mapapalit ang mga bilang ng byte—gumagamit ang WebBrain ng ONNX habang ang ibang row ay gumagamit ng MLX—ngunit inilalarawan nila ang praktikal na pagkakaiba sa download at storage.

Sa nominal na bilang ng parameter, may humigit-kumulang **isang-kapat na dami ng parameter ng Qwen 2B** at **isang-siyam ng Gemma E4B** ang WebBrain V2. Iyon ang resulta ng efficiency na dapat ipagdiwang.

![Scatter plot ng performance laban parameter para sa webbrain-vl-2, Qwen 3.5, gemma4-e4b, at lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Sa parameter sa X at strict pass sa Y, ang WebBrain V2 ang malinaw na efficiency outlier sa itaas na kaliwa. Ang label na E4B ng Gemma ay tumutukoy sa effective 4B class nito.*

## Nananatiling nangunguna ang Qwen 4B sa talahanayang ito

Ang Qwen 3.5 4B ang pinakamalakas na row sa mga model na nakalap dito: 55 strict pass at 83.4% na mean rubric score. Nagpapatuloy ang bentahe nito sa mas mabibigat na kaso, at mas maaasahan ito sa multilingual OCR kaysa sa mas maliliit na row.

Kung matatakpan ng iyong deployment ito nang komportable, ang Qwen 4B ang mas mataas na kalidad na general-purpose na pagpipilian sa pangkat na ito. Tumutugon ang resulta ng WebBrain sa ibang kahinaan: gaano karaming browser-specific vision ang kasya sa isang extension-friendly local sidecar na tumatakbo sa WebGPU.

## Kaya nagiging default ang WebBrain V2

Karaniwang binabasa ng WebBrain ang browser sa pamamagitan ng istrukturadong source muna: teksto ng pahina, state ng DOM, impormasyon ng accessibility, URL, at resulta ng tool. Tinatawag ang vision kapag ang mga pixel ay naglalaman ng impormasyong hindi nakuhang ng mga source na iyon—chart, content ng canvas, napiling state, overlay, mababang contrast na label, o screenshot pagkatapos ng makahulugang pagbabago ng state.

Ginagantimpalaan ng arkitekturang iyon ang isang compact na espesyalista. Hindi kailangan ng model na palitan ang planner o lutasin ang bawat multimodal na problema. Kailangan nitong gawing maaasahang ebidensya ang browser viewport na sapat na kadalasan upang hindi ma-block ang main agent, habang pinapanatiling local ang mga screenshot at makatwiran ang download.

Para sa papel na iyon, ang V2 ay malaking upgrade kaysa sa hilaw na 450M fallback:

- 44 strict pass sa halip na isa sa nakaparehong deployed/off-the-shelf na talahanayan;
- walang API o per-image token cost pagkatapos ng download;
- tunay na Transformers.js/WebGPU smoke pass, hindi lamang server-side ONNX inference;
- bukas na bobot na checkpoint, pampublikong dataset, artifact ng pagtataya, at manifest ng release.

Kaya ginagawa naming **default na local vision model sa WebBrain ang WebBrain VL 2 450M**, pinalitan ang off-the-shelf na pag-uugali ng LFM2.5-VL-450M para sa fallback slot na ito. Tulad ng palagi, dapat kumpirmahin ng agent ang mga visual na pag-aangkin na may mataas na impluwensya bago mag-click, magsumite, magbayad, o magbago ng state ng account.

## Ang kapangyarihan ng fine-tuning

Ang WebBrain VL 2 450M ay isang open-weight na maliliit na vision model na nakatuon sa mga gawain ng browser at maaaring patakbuhin sa WebGPU. Sa pagsusulit na ito ay katulad ng pagganap nito sa Qwen 3.5 2B at Gemma 4 E4B habang gumagamit ng mas kaunting parameter—tinatayang isang-kapat hanggang isang-siyam na dami.

Hindi nito pinapaliit ang lahat ng problema ng vision sa 450M parameter. Ipinapakita nito na ang isang makitid na production kontrata, isang held-out benchmark, targeted na data, at disiplinado na fine-tuning ay maaaring dalhin ang isang maliliit na model nang mas malayo kaysa sa ipinapahiwatig ng hilaw nitong checkpoint.

Ang kapangyarihan ng fine-tuning, sa totoo.

Mga tag: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
