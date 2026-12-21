---
title: >
  Dala ng WebBrain 31 ang offline na WebGPU vision sa mga text-only model
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  Idinagdag ng WebBrain 31.0.0 ang opsyonal na offline vision na pinapagana ng WebGPU at ng LFM2.5-VL-450M na wala pang 1GB mula sa Liquid AI, na nagbibigay sa malalakas na text-only model ng isang lokal na visual layer.
excerpt: >
  Maaaring patakbuhin ng WebBrain 31.0.0 ang magaan na vision model nang lokal sa pamamagitan ng WebGPU, pagkatapos ay ipasa ang mga obserbasyon nito sa orihinal na text-only planner. Nagiging mas mahusay dito ang mga murang model tulad ng DeepSeek V4 Flash at Laguna S 2.1 nang hindi ikinikilos sa mas malalaking multimodal checkpoint.
titleTag: >
  Offline na WebGPU vision ng WebBrain 31 para sa mga text-only model - WebBrain Blog
ogTitle: >
  Dala ng WebBrain 31 ang offline na WebGPU vision sa mga text-only model
ogDescription: >
  Ang LFM2.5-VL-450M na wala pang 1GB mula sa Liquid AI ay nagbibigay sa WebBrain ng opsyonal na lokal na visual layer habang ang orihinal na text model ng user ang nananatiling planner.
twitterTitle: >
  WebBrain 31: offline na WebGPU vision para sa mga text-only model
twitterDescription: >
  Ang magaan na lokal na visual layer ay nangangahulugang ang mga murang text-only planner ay maaaring umunawa ng visual na kalagayan ng browser nang hindi lumilipat sa mas malaking multimodal checkpoint.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **Idinagdag ng WebBrain 31.0.0 ang opsyonal na offline vision na pinapagana ng WebGPU.** Ginagamit nito ang [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) mula sa Liquid AI, isang vision-language model na may 450M parameter na ang mga timbang ay wala pang isang gigabyte. Sapat itong maliit upang patakbuhin bilang lokal na visual layer sa browser, ngunit sapat din ang kakayahan para sa pag-unawa ng screenshot at visual grounding na kailangan ng isang browser agent.
---

## Vision mula sa WebBrain, planning mula sa iyong model

Ang mahalagang bahagi ng disenyong ito ay hindi pumapalit ang lokal na vision model sa iyong pangunahing model.

Ginagamit ng WebBrain ang LFM2.5-VL-450M upang suriin ang visual na kalagayan ng browser—mga screenshot, mga nakikitang control, ugnayan ng layout, mga napiling element, dialog, chart, canvas, at iba pang detalyeng maaaring hindi lumitaw sa text ng page o sa accessibility tree. Pagkatapos ay isinalin niya ang mga obserbasyong iyon sa text para pag-isipan ng pangunahing model.

Lumilikha ito ng malinaw na paghahati ng gawain:

1. **Nakikita ng LFM2.5-VL-450M ang page nang lokal.** Ang vision step ay pinapatakbo sa pamamagitan ng WebGPU sa device ng user.
2. **Isinalin ng WebBrain ang kapaki-pakinabang na visual state sa context.** Nakakakuha ang planner ng impormasyong kailangan nito nang hindi nangangailangan ng native image input.
3. **Ang orihinal na model ng user ang nagdedesisyon kung ano ang gagawin.** Maaaring manatiling hindi binago ang checkpoint, serving setup, at text-only interface nito.

Sa ibang salita, nagbibigay ang WebBrain ng mga mata habang ang model na iyong pinili ang nananatiling utak.

## Ano ang itsura nito sa WebBrain 31

Sa mga kasalukuyang bersyon, ang setting ay nasa ilalim ng **Mga Setting → Mga Modelo → Vision**. Ang tab ay pinangalanang Multimodal sa WebBrain 31.0.0. Paganahin ang **LFM2.5-VL local fallback** upang patakbuhin ang ONNX model sa iyong GPU. Patuloy na hahawakan ng aktibong provider ang planning at tool calls; ang in-browser fallback ay bumabasa ng mga screenshot nang lokal.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Mga setting ng Multimodal Vision ng WebBrain 31.0.0 na may paganang LFM2.5-VL local fallback" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 na may paganang LFM2.5-VL local fallback. Nananatili sa device ang mga screenshot, habang ang orihinal na aktibong provider ang mananagot pa rin sa planning at tool calls.</figcaption>
</figure>

## Bakit sapat na ang ganito kakaliit na vision model

Gumagamit ang LFM2.5-VL-450M ng 350M language backbone na may 86M-parameter SigLIP2 vision encoder. Iniulat ng model card ng Liquid AI ang mas malakas na performance ng vision sa tunay na mundo kaysa sa nakaraang henerasyon ng LFM2-VL-450M, kasama ang pinahusay na pag-sunod ng instruction, multilingual visual understanding, object detection, at bounding-box prediction.

Hindi ito dapat pumalit sa frontier planner, at eksaktong iyon ang dahilan kung bakit akma ito sa arkitekturang ito. Kailangan ng WebBrain na hikayatin ng lokal na model ang kapaki-pakinabang na visual na ebidensya: anong text ang nakikita, aling control ang mukhang napili, saan harang ng isang dialog ang page, kung may lumitaw na error state, o kung ano ang ipinapakita ng chart at canvas. Kayang hawakan ng mas malaking text model ang mas malawak na planning, pagpili ng tool, at pag-iisip.

I-download ng ONNX package na ginagamit ng WebBrain ang humigit-kumulang 770 MB mula sa Hugging Face sa unang paggamit, pagkatapos ay ini-cache nang lokal. Tumatakbo sa background ang download, kaya maaari kang lumipat ng tab o isara ang Mga Setting habang patuloy ito—basta bukas lang ang Chrome. Kapag na-cache na, nagbibigay ito ng vision nang hindi ipinapadala ang mga screenshot sa isang remote vision API. Kung lokal din ang pangunahing planner, maaaring manatili sa device ang buong workflow ng WebBrain.

## Nagiging mas kapaki-pakinabang dito ang mga malalakas na text-only model

Patuloy na tumuturo ang aming mga kamakailang benchmark sa parehong oportunidad: ang ilan sa pinakamahusay na price-performance results ay galing sa mga model na ang pangunahing limitasyon ay hindi kalidad ng planning, kundi ang kawalan ng image input.

Sa aming [pinakabagong benchmark ng planner na may labintatlong model](/blog/american-chinese-open-model-frontier-gap-benchmark), **ang DeepSeek V4 Flash ang nag-una sa exact-action peer consensus**. Ang buong 100-case replay ay nagkosta ng humigit-kumulang limang sentimo. Mabilis ito, mura, at napakakompetitibo—ngunit text-only.

**[Ipinakita ng Poolside Laguna S 2.1 ang katulad na trade-off sa kanyang klase.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Naabot nito ang 71% Sonnet alignment sa aming requested-high-reasoning planner run, bumalik sa 1.52-segundong median, at ang 100-case replay ay kumosta ng mas mababa sa tatlong sentimo. Mas mataas ng apat na puntos ang MiniMax M3 sa frozen test na iyon, ngunit ang naka-save replay nito ay $1.06. Text-only din ang OpenRouter route ng Laguna.

Iba-iba ang mga pananaw ng benchmark na ito, kaya hindi dapat pagsamahin ang mga percentage sa iisang ranking. Ang mahalaga ay ang konsistenteng signal ng produkto: parehong mahusay ang DeepSeek V4 Flash at Laguna S 2.1 para sa kanilang respective na klase at presyo, habang ang halaga ay malaki sa mura kaysa sa malalakas na katapat. Para sa pareho, ang vision ang halatang kulang na kakayahan.

May kahulugan ang kawalang-vision na iyon. Madalas kayang kumilos ang isang browser agent mula sa mga URL, text ng page, DOM, at accessibility data, ngunit may mga desisyibong impormasyong umiiral lamang sa biswal: isang canvas-rendered interface, isang sirang accessibility tree, isang napiling tab, isang naka-disable na button, isang drag target, isang chart, o ang huling kalagayan pagkatapos ng isang aksyon.

Binabago ng WebBrain 31 ang ekwasyon ng pagpili ng model. Sa halip na lumipat mula sa isang malakas at murang text model sa mas malaki o mas mamahaling multimodal variant, maaaring panatilihin ng mga user ang orihinal na DeepSeek V4 Flash, Laguna S 2.1, o ibang text-only model at hayaang magbigay ang WebBrain ng kulang na visual context nang lokal.

## Mas mura, mas pribado, at mas flexible

May tatlong praktikal na bentahe ang paghiwalay ng vision sa planning:

- **Mas mababang halaga.** Hindi nangangailangan ang visual understanding ng bayad na image call sa bawat screenshot, at maaaring panatilihin ng mga user ang murang text-only route para sa pangunahing agent loop.
- **Mas malaking privacy.** Kapag paganang ang offline vision, ipinoproseso ang mga screenshot sa device sa halip na i-upload sa isang vision provider. Kung remote ang planner, ang normal na text context nito ay sumusunod pa rin sa data path ng provider na iyon; ang imahe mismo ay hindi kailangang sumunod.
- **Mas maraming pagpipilian.** Hindi kailangang maghintay ng mga user ng espesyal na vision fine-tune o lumipat mula sa isang model na mahusay na sa kanilang mga task. Maaaring manatili ang orihinal, hindi binagong text checkpoint.

Ito rin ay mas sustainable na paraan upang paunlarin ang WebBrain. Maaaring maglingkod ang isang magaan na visual layer sa maraming iba't ibang planner, kaya ang bawat malakas na text-only release ay nagiging mas kumpletong opsyon ng browser-agent nang hindi nangangailangan ng bagong multimodal graft sa bawat model.

## Magagamit na sa WebBrain 31.0.0

Opsyonal ang offline WebGPU vision sa WebBrain 31.0.0. Maaaring paganahin ng mga user na may compatible na browser at device support ang lokal na model sa ilalim ng **Mga Setting → Mga Modelo → Vision**, habang patuloy na magagamit ang mga umiiral na lokal at hosted na vision configuration para sa mga taong mas gusto ito o nangangailangan ng ibang capability profile.

Patuloy kaming magbabahagi ng mga tala sa compatibility at aktwal na resulta ng WebBrain vision habang mas maraming tao ang gumagamit ng lokal na fallback.

Higit sa lahat, salamat sa **Liquid AI** sa paggawa ng LFM2.5-VL-450M na open source at bukas na magagamit. Ang isang mahusay na vision model na wala pang isang gigabyte ang nagpapa-praktikal ng nahahating arkitekturang ito, at ang pag-release nito sa ilalim ng LFM Open License ay nagbibigay sa mga proyekto tulad ng WebBrain ng pundasyong itatayo.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
