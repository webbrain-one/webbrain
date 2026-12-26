---
title: >
  Ipinagkakakilala ang OpenBonsai: open-source ternary quantization para sa maliliit na modelo sa aparato
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  Ang OpenBonsai ay isang open-source Apache-2.0 framework para sa ternary quantization, na nagko-compress ng mga 9B model tulad ng Qwen3.5-9B mula 18 GB hanggang ~2 GB sa isang RTX 5090.
excerpt: >
  Ipinakita ng Prism ML na ang mga 9B model ay kayang pasukin ang 2 GB gamit ang ternary weights, ngunit ang compression pipeline ay nanatiling sarado. Ang OpenBonsai ay isang Apache-2.0 recipe upang i-ternary ang iyong sariling mga model at fine-tune.
titleTag: >
  Ipinagkakakilala ang OpenBonsai: Open-Source Ternary Quantization - WebBrain Blog
ogTitle: >
  Ipinagkakakilala ang OpenBonsai: open-source ternary quantization para sa mga modelo sa aparato
ogDescription: >
  Dinala ng OpenBonsai ang open ternary quantization sa lokal na AI: i-compress ang Qwen3.5-9B mula ~18 GB hanggang ~2 GB sa loob ng 5 oras sa isang RTX 5090.
twitterTitle: >
  Ipinagkakakilala ang OpenBonsai: open-source ternary quantization
twitterDescription: >
  I-compress ang mga 9B model sa ~2 GB gamit ang open ternary quantization. Pinapayagan ka ng OpenBonsai na i-ternary ang iyong sariling mga model at fine-tune na may Prism ML compatibility.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang aming pangmatagalang target para sa WebBrain ay isang WebGPU model sa aparato na tumatakbo sa gitna ng browser agent.** Ang mga kamakailang eksperimento sa pinagsamang vision-language at decision models — kabilang ang [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) at [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — ay nagpapakita na ang maliliit na arkitektura ay lumalapit na. Ngunit ang pagtreno ng maliliit na model mula sa simula ay hindi ang tanging daan: ang pagliit ng mga mahusay na foundation model sa pamamagitan ng ternary quantization ay nagbubukas ng ganap na ibang ruta.
---

## Ang nawawalang kalahati ng ternary recipe

Ipinakita ng Prism ML ang magagawa ng ternary quantization sa kanyang mga Ternary Bonsai release: ang paglalagay ng isang 9B model sa humigit-kumulang 2 GB ng memorya sa pamamagitan ng paghihigpit sa mga weight sa ternary values `{-1, 0, +1}`.

Ang mga weight ay inilabas nang bukas, ngunit ang compression pipeline ay nanatiling nakasarado. Maaari mong i-fine-tune ang umiiral na ternary checkpoint, ngunit kung tinreno mo ang iyong sariling BF16 model o espesyalisadong fine-tune, walang pampublikong tool upang i-compress ito sa parehong format. Ang pagbaba mula full precision patungo sa ternary weights ay nanatiling proprietary black box.

Iyan ang agwat na isinagawa namin upang isara.

## Pagkalibrate batay sa mga bakas ng pag-iisip

Ang isang kamakailang papel mula sa Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) ang nagbigay ng susi na insight.

Ang tradisyonal na post-training quantization ay nagsusuri ng kahalagahan ng weight sa mga pangkalahatang korpus ng teksto. Ngunit kapag na-compress ang isang model pababa sa ternary precision, ang pangkalahatang kalibrasyon binubura ang mga pinong activation pathway na namumuno sa hakbang-sa-hakbang na pag-iisip. Nagmungkahi si Wang et al. ng ibang approach: kalibrasin ang compression gamit ang sariling mga bakas ng pag-iisip ng model.

Sa pamamagitan ng pagkondisyon sa quantizer batay sa mga internal activation na nabubuo tuwid sa tunay na paglutas ng problema, pinoprotektahan ng pipeline ang mga weight na nagmamaneho sa paggawa ng desisyon at pagpaplano.

Isinagawa namin at inulit-ulit ang approach na ito sa aming lab, gamit ang mga autonomous agent workflow upang pabilisin ang experimental loop.

## Ang dala ng OpenBonsai

Ang resulta ay **OpenBonsai**, isang Apache-2.0 framework na nagko-compress ng kahit anong BF16 model at fine-tune sa ternary weights na compatible sa runtime ng Prism ML.

Ang mga paunang resulta sa consumer hardware:

- **Qwen3.5-9B:** ~18 GB (BF16) na-compress sa ~2 GB sa ternary format.
- **Runtime:** Direktang drop-in compatibility sa `llama.cpp` fork ng Prism ML.
- **Hardware footprint:** Ang end-to-end compression ay tumatagal ng ~5 oras sa isang NVIDIA GeForce RTX 5090.
- **Portability:** Ang eksaktong parehong pipeline ay nag-compress ng Qwen3-8B nang walang architecture-specific na mga tweak sa code.

## Isang research preview

Ito ay isang research preview, hindi isang tapos na produkto. Habang ang mga na-compress na model ay nagbubuga ng magkakaugnay na henerasyon sa bahagi lamang ng memory footprint, nananatiling may nasusukat na quality delta kumpara sa mga hindi na-compress na base model at sa mga proprietary release ng Prism ML.

Sa halip na panatilihing pribado ang pipeline hanggang sa malutas ang bawat benchmark, inilalathala namin ang code, ang unang checkpoint, at ang aming mga failure log. Idinodokumento ng repository ang aming mga benchmark, mga kilalang failure mode, at mga calibration experiment na hindi umangat, na nagbibigay sa komunidad ng isang konkretong baseline na bubuoin.

## Mga resource at checkpoint

Ang framework at mga paunang checkpoint ay magagamit ngayon:

- 🤗 **Model checkpoint:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Code & pipeline:** [esokullu/openbonsai sa GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Dokumentasyon ng proyekto:** [openbonsai.org](https://openbonsai.org)

Kung tinitingnan mo ang extremong quantization o pinapatakbo ang mga agent sa edge hardware, subukan mo ito. Welcome ang mga pull request at ulat sa replikasyon.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
