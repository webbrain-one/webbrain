---
title: >
  Paghahambing ng Maliliit na Vision Model: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Itinakda ng Qwen 3.8 27B ang matibay na 74/100 reference sa 100-case browser-vision benchmark ng WebBrain. Ihinahambing namin ito sa Qwen 3.5 0.8B at sa 450M at 1.6B na local VLM ng Liquid AI—at ipinaliliwanag kung bakit maaaring maglalarawan ng kapaki-pakinabang na fallback ang mahinang benchmark score.
excerpt: >
  Mas malinaw na mas mahusay ang Qwen 3.8 27B. Ang kagilagilalas ay ang kakayahan ng Qwen 3.5 0.8B at ng maliliit na LFM2.5-VL model na maibalik pa rin ang kapaki-pakinabang na estado ng browser, lalo na kapag local fallback ang vision sa halip na buong agent.
titleTag: >
  Paghahambing ng Maliliit na Vision Model: LFM 2.5 VL vs Qwen 3.5 0.8B - WebBrain Blog
ogTitle: >
  Paghahambing ng Maliliit na Vision Model: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Isang mahigpit na 100-case WebBrain vision benchmark ang naglalagay sa Qwen 3.8 27B sa malayo nang unahan, habang ipinapakita kung saan kayang kumita ng lugar sa browser agent ang mga model na wala pang 2B.
twitterTitle: >
  Paghahambing ng Maliliit na Vision Model: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Nakakuha ng 74/100 ang Qwen 3.8 27B. Nakakuha ng 20 ang Qwen 3.5 0.8B. Mas mababa ang naka-score na maliliit na LFM2.5-VL model—ngunit ibang problema ng produkto ang fallback vision.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Hindi kahalili ng isang frontier API o ng matibay na local model tulad ng Qwen 3.8 27B ang maliliit na vision model.** Malinaw iyon sa bagong 100-case benchmark namin. Ipinapakita rin nito ang mas kapaki-pakinabang: maaaring saki na pa rin ang isang maliliit na model kapag panahon-panahong local fallback ang vision, hindi ang utak na responsable sa buong browser session.
---

## Ang resulta sa isang sulyap

Gumawa kami ng bagong suite na may 100 case sa paligid ng eksaktong screenshot-description call na ginagamit ng WebBrain para sa `inspect_viewport`, mga tool ng screenshot, at awtomatikong routing ng screenshot. [Kumpleto ang benchmark—mga imahe, rubric, validation, at runner—at makavailable ito sa GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Ang mga case ay umaagos mula sa malalaki at maliwanag na control patungo sa makakapal na talahanayan, tsart, multilingual OCR, overlay, magkasalungat na signal, oklusyon, at sinasadyang hindi mabasang teksto.

Ang [Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) ang pangunahing reference. Ito ang resulta na ginagamit naming batayan sa paghahambing ng maliliit na model, hindi ang diin na magkakahawa ang bilang sa lahat ng 27B deployment o lahat ng API.

| Model | Mga parameter | Nakapasa | Karaniwang rubric score | Pagbasa |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Matibay na local reference |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Hindi inaasahang mahusay na maliliit na kandidato |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Mas mabuting partial coverage, mas mababang strict pass rate |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Napakaliit na fallback, hindi kahalili ng pangkalahatang VLM |

Sinasadyang hindi namin ihinahambing ang latency dito. Tumakbo ang Qwen 3.8 27B bilang NVFP4 sa pamamagitan ng vLLM sa isang remote GPU; tumakbo ang Qwen 3.5 0.8B sa pamamagitan ng LM Studio; ginamit ng mga LFM row ang MLX. Iba-iba ang mga makina, quantization, at inference stack. Kapaki-pakinabang pa rin ang paghahambing ng kalidad dahil pareho ang 100 imahe, ang production prompt, at ang deterministic grader na natanggap ng bawat row. Hindi magiging kontroladong paghahambing ng model ang mga bilang ng bilis.

## Ano ang ibig sabihin ng "pasa"

Hindi ito leaderboard ng pangkalahatang image captioning. Sinusubok nito ang isang makitid ngunit mahalagang kontrata ng browser agent.

Para sa bawat 1280×720 viewport, dapat ibalik ng model ang anim na istrukturadong seksyon: layunin ng page, eksaktong nakikitang teksto, inputs, state signal, blocker, at mga hindi alam. Tinitingnan ng grader ang mga weighted fact at minamarkahan ang mga kritikal na error. Hindi pumapasa ang mahusay na sumagot kung mawawala sa kaniya ang blocking modal, magbabago ang eksaktong label ng button, iuugnay ang status sa maling row ng talahanayan, o tiyak na hulaan ang sinasadyang hindi mabasang teksto.

Nililinaw ng kahigpitang iyon kung bakit mahalaga ang mean rubric score kasunod ng binary pass rate. Nakapasa lang ng isang case ang LFM2.5-VL-450M, ngunit ipinapakita ng 21.6% mean score nito na nakakuha pa rin ito ng mga piraso ng kapaki-pakinabang na ebidensya. Mas mataas nang kaunti ang mean score ng LFM2.5-VL-1.6B kaysa sa Qwen 3.5 0.8B, ngunit mas madalas tumawid ang Qwen sa buong success threshold. Mas nakapokus sa kumpletong sagot ang mga kapaki-pakinabang na fact ng Qwen; mas kumalat ang 1.6B LFM ng partial credit sa buong suite.

## Malinaw na reference ang Qwen 3.8 27B

Nakapasa ng 74 case ang Qwen 3.8 27B at pinanatili ang 93.2% mean rubric score. Higit sa lahat, naging kapaki-pakinabang pa rin ito habang humihirap ang suite: 85% sa mga madaling case, 80% sa parehong basic at intermediate case, 70% sa advanced case, at 55% sa hamong huling-kapat ng suite.

Winagi nito ang ilang kategoryang may kinalaman sa browser: dashboard, tsart, talahanayan ng datos, kanban board, toast notification, consent banner, karaniwang larawan, at mababang contrast o nakookludeng nilalaman. Ang lawak na iyon ang itsura ng dapat na primary local vision model. Hindi lang malaking teksto ang binabasa nito; pinananatili nito ang ugnayan at estado sa iba't ibang uri ng interface.

Kung kaya mong patakbuhin ang Qwen 3.8 27B nang lokal, ito ang malinaw na pagpipilian sa apat na ito. Makatwirang pagpipilian din ang matibay na frontier vision API kapag mas mahalaga ang local hardware, setup time, o model storage kaysa sa pagpapanatili ng screenshot sa device.

## Ang Qwen 3.5 0.8B ang kagilagilalas

Ang kawili-wiling resulta ng maliliit na model ay ang Qwen 3.5 0.8B. Ang dalawang puwang pagkapasa sa 100 ay malayo sa 27B reference, ngunit kahanga-hanga ito para sa model na wala pang isang bilyong parameter.

Hindi pantay ang pagkalat ng kakayahan nito. Nakapasa ito sa lahat ng limang data-table case, apat sa limang photo-understanding case, at tatlo sa limang map-and-travel case. Mas mababa ang katatagan nito sa authentication, checkout, modal, consent, email, kanban, multilingual OCR, at uncertainty calibration.

Ginagawa ng profile na iyon ang kandidato para sa targeted routing, hindi pangkalahatang vision backend. Kung alam na ng WebBrain na row extraction, simpleng larawan, o mapa ang kasalukuyang task, maaaring magbigay ang 0.8B model ng kahanga-hangang magandang ebidensya. Kung nakadepende ang task sa panandaliang error, blocker, o eksaktong maliliit na teksto ng UI, ayon sa benchmark huwag itong tiwalaan nang mag-isa.

Hindi pa namin ibinatay ang Qwen 3.5 0.8B sa WebGPU path ng WebBrain. Madali itong i-serve sa pamamagitan ng LM Studio o vLLM, ngunit ibang problema ng engineering ang integrasyon ng buong multimodal stack nito sa browser runtime. Sapat na malakas ang resulta para sa tingin namin na sulit itong galugarin.

## Baseline ang mga resulta ng LFM, hindi kisame

Modesto ang hilaw na bilang ng LFM2.5-VL. Nakapasa ng 12 case ang 1.6B model; nakapasa ng isa ang 450M model. Pinaka-kapaki-pakinabang ang mas malaking LFM sa mga larawan, talahanayan, kanban board, at mapa. Madalas na nabawi ng 450M checkpoint ang ilang nakikitang teksto o pangkalahatang estado ng page ngunit nabigo sa buong kontrata, lalo na sa eksaktong label, blocker, at uncertainty.

Dapat tayong tapat tungkol dito. Malayo ang LFM2.5-VL-450M sa Qwen 3.8 27B, at hindi makatarungan ng pagtakbo na ito na tingnan ito bilang pangkalahatang kahalili ng frontier VLM.

Hindi rin ito ang katapusan ng kuwento ng LFM. Malinaw na inirerekomenda ng Liquid AI ang use-case fine-tuning para sa parehong 450M at 1.6B checkpoint at nilalathala ang mga supervised fine-tuning path. Sinubukan namin ang off-the-shelf model. Hindi pa namin i-fine-tune ang mga ito sa screenshot format ng WebBrain, control state, disiplina ng eksaktong label, blocker detection, o "huwag maghula" na pag-uugali.

Ginagawa nito ang mga resultang ito na kapaki-pakinabang na before-picture. Maaaring direktang targetin ng WebBrain-specific training set ang mga kabiguan na ibinubunyag ng benchmark na ito. Hindi garantiya ang fine-tuning, at ang anumang pagbuti ay dapat na makaligtas sa parehong held-out suite, ngunit panatag na praktikal ang LFM family para sa eksperimentong ito dahil maliliit ang checkpoint at malinaw na nilalayon para sa adaptation.

## Bakit inilalagay pa rin ng WebBrain ang 450M fallback

Hindi hinihiling ng WebBrain sa vision model na patakbuhin ang buong agent. Ang pangunahing planner ang patuloy na pumipili ng tool, nag-iisip sa kasaysayan, at nagdesisyon kung ano ang susunod na gagawin. Madalas na maaaring mabawi ang karamihan ng estado ng browser mula sa URL, teksto ng page, DOM, accessibility tree, at resulta ng tool. Pumapasok ang vision kapag kulang ang mga pinagmulang iyon: canvas, tsart, napiling estado, visual blocker, sira semantika, o screenshot pagkatapos ng mahalagang pagbabago ng estado.

Ibig sabihin, medyo bihira ang paggamit ng local vision model. Ang trabaho nito ay magdagdag ng ebidensyang visual kapag hindi sapat ang karaniwang browser-reading path.

Para sa tungkuling iyon, may tatlong bentahe sa produkto ang LFM2.5-VL-450M kahit mahina ang mahigpit na benchmark score nito:

- **Sapat na maliit para sa in-browser fallback.** Ang ONNX package ng WebBrain ay mga 770 MB at tumatakbo sa WebGPU sa mga suportadong Chromium system.
- **Maaaring manatili sa device ang screenshot.** Nagiging text context para sa napiling planner ang visual observation sa halip na mangailangan ng remote image upload.
- **Nakakahati ito ng pamilya sa offline text stack ng WebBrain.** Ginagamit ng [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) ang LFM2.5 2.6B para sa lokal na text generation at maaari itong palakasin ng offline retrieval mula sa naka-install na Wikipedia at document index. Binibigyan ng sidecar na 450M vision ang matibay na lokal na stack na iyon ng isang compact na kumpol ng mata.

Sa offline o degraded-network na senaryo, hindi laging "450M laban sa pinakamahusay na API" ang paghahambing. Maaaring ito ang "450M laban sa walang vision model sa kabuuan." Sinasabi sa amin ng benchmark na panatilihing makitid ang mga diin nito at pinapatunayan ang mga output nito; hindi sinasabi nito na walang halaga ang fallback.

## Isang praktikal na split stack

Modular pa rin ang mas gusto naming arkitektura:

1. Gamitin ang **Qwen 3.8 27B nang lokal** kung mayroon kang hardware at nais ang matibay na pribadong multimodal reference.
2. Gamitin ang **frontier vision API** kung mas gusto ang managed quality at tatanggapin ang image-data path ng provider.
3. O ipares ang murang text-only planner—tulad ng [Laguna S 2.1 sa pamamagitan ng OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark)—sa lokal na LFM2.5-VL-450M fallback ng WebBrain.

Madaling mababa ang tingin sa ikatlong opsyon. Hindi kailangang bumili ng browser agent ng image-capable call sa bawat planning turn kapag kakaunting estado lang ang nangangailangan ng pixel inspection. Maaaring patakbuhin ng murang text model ang pangunahing loop; pupunan ng lokal na sidecar ang visual gap kung kinakailangan lang.

Gumagawa rin ang WebBrain ng mas malalaking model-specific vision path. May available na experimental checkpoint para sa [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) at [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) sa aming Hugging Face page. Layunin ng mga proyektong iyon na gagawing native na kapaki-pakinabang sa screenshot ang malalakas na text-first model sa halip na umasa magpakailanman sa hiwalay na maliliit na captioner.

Hiwalay sa paghahambing na ito ang kasalukuyang Bonsai 27B opsyon. Ito ay beta, text-only path para sa lokal na stack ng WebBrain, kaya hindi nito pinapalitan ang vision fallback at hindi ito kabilang sa vision table na ito.

## Sa huli

Hindi pumapalit ang maliliit na model ng frontier API o ng bagong local model tulad ng Qwen 3.8 27B. Hindi rin naman ito ang layunin nila.

Ang Qwen 3.8 27B ang malinaw na pagpipilian sa kalidad sa pagtakbo na ito. Ang Qwen 3.5 0.8B ang pinaka-kahanga-hangang maliliit na model at karapat-dapat sa mas maraming trabaho, lalo na kung mapraktikal namin ang browser/WebGPU integration nito. Kapaki-pakinabang na adaptation target ang LFM2.5-VL-1.6B. Masama ang kasalukuyang mahigpit na success rate ng LFM2.5-VL-450M, ngunit nananatiling maliit, pribado, offline na available, at kayang mabawi ang partial visual evidence kapag hindi sapat ang mga karaniwang page-reading tool ng WebBrain.

Ito ang ibig sabihin ng "gumagana" dito. Hindi na nagiging 27B model ang 450M model, at hindi na nagtitiwala ang isang swerteheng caption dito. Ibig sabihin, kaya ng system na ireserva ang mahal o mabigat na vision para sa mga case na nangangailangan nito, panatilihin ang compact fallback sa device, patunayan ang mga obserbasyon nito ng browser-native ebidensya, at paunlarin ang maliliit na checkpoint sa pamamagitan ng task-specific fine-tuning sa paglipas ng panahon.

Mga tag: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
