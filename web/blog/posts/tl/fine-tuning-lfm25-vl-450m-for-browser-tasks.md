---
title: >
  Mula 16K Hanggang 50K Browser Screenshot: Fine-Tuning ng LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Kung paano ginawa ng WebBrain na dalubhasa sa browser ang 450M vision-language model ng Liquid AI gamit ang isang sinuring unang dataset na 16,646 halimbawa, isang tutong pangalawang dataset na 50,000 halimbawa, LoRA, at isang 100-kaso na test na inilagay sa labas ng training.
excerpt: >
  Ang hilaw na 450M model ay nagsimula malapit sa zero sa mahigpit na browser contract ng WebBrain. Ang dalawang round ng data ay dala ito sa 44/100 sa na-deploy na WebGPU package—higit sa isang 3B LFM run at nasa parehong hanay ng mas malalaking Qwen at Gemma model.
titleTag: >
  Fine-Tuning ng LFM2.5-VL-450M para sa Browser Tasks - WebBrain Blog
ogTitle: >
  Mula 16K hanggang 50K screenshot: binuo ang WebBrain VL 2 450M
ogDescription: >
  Isang reproducible na salaysay ng data, LoRA training, validation, ONNX export, at browser benchmark sa likod ng 450M WebGPU vision model ng WebBrain.
twitterTitle: >
  Ang kuwento ng fine-tuning sa likod ng WebBrain VL 2 450M
twitterDescription: >
  Base model: malapit sa zero na mahigpit na pass. Unang dataset: 30/100. Dataset na 50K: 36/100 PyTorch at 44/100 sa na-deploy na WebGPU package.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang unang resulta ng benchmark ay sapat pang masama para maging kapaki-pakinabang.** Ang off-the-shelf na LFM2.5-VL-450M ay kayang mabawi ang mga piraso ng browser state, ngunit halos hindi nito natugunan ang eksaktong anim na seksyon na screenshot contract ng WebBrain. Pinanatili naming maliit ang model at binago sa halip ang data. Ang unang round ng training na nakabatay sa target na 20K ay nagproduka ng 16,646 tinanggap na halimbawa. Ang ikalawang round ay pinalawak ang corpus sa eksaktong 50,000 screenshot at tuonan ang mga natirang kabiguan. Ang na-deploy na resulta ngayon ay pumapasa sa 44 sa parehong 100 held-out na kaso—at tumatakbo sa loob ng browser sa pamamagitan ng WebGPU.
---

## Bakit magsimula sa LFM2.5-VL-450M?

Ang malinaw na paraan upang paunlarin ang kalidad ng vision ay gumamit ng mas malaking model. Para sa local fallback ng WebBrain, hindi kumpleto ang sagot na iyon. Kailangang i-download ang model sa isang extension, kasya kasabay ng pangunahing browser workload, panatilihin ang mga screenshot sa device, at tumatakbo sa mga consumer WebGPU implementation.

Ang [LFM2.5-VL-450M ng Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) ay nagbigay sa amin ng kapaki-pakinabang na hugis ng pagsisimula: isang tunay na maliliit na multimodal checkpoint, isang architecture na maaaring i-export para sa browser inference, at isang pamilya ng model na dinisenyo upang ma-adapt. Ang hilaw na checkpoint ay hindi pa magaling sa partikular naming response contract. Iyon ang eksperimento.

Ang target ay sinadyang makitid. Batay sa isang 1280×720 browser viewport, gumawa ng anim na seksyon para sa isang browser-automation agent:

1. layunin ng page at kasalukuyang task;
2. eksaktong nakikitang teksto;
3. mga kontrol at input na may aksyon;
4. mga senyas ng state, selection, loading, o validation;
5. mga blocker tulad ng modal, consent layer, at security challenge;
6. mga hindi alam, hindi mabasang teksto, at kawalan ng katiyakan.

Ang layunin ay hindi ituro sa isang 450M model ang buong computer vision. Ito ay gawing mas magaling sa isang production call na ito.

## Ang hindi nagbagong evaluation gate

Ipinatagal namin ang isang suite na 100 kaso bago pumili ng final checkpoint. Saklaw nito ang mga authentication screen, resulta ng paghahanap, checkout, validation, modal, toast message, loading state, consent banner, dashboard, chart, talahanayan, email, kanban, kalendaryo, mapa, larawan, multilingual OCR, occlusion, security challenge, at calibration ng katiyakan.

Ang [suite ay pampubliko sa GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Sinuri ang mga training at validation image para sa eksakto at perceptual na overlap sa mga 100 kaso na iyon. Ang benchmark ay tinakbo lamang pagkatapos ng checkpoint selection; hindi ito ginamit bilang training loss o early-stopping oracle.

Mahalaga ang pagkakahiwalay na iyon. Kung wala ito, ang “44/100” ay maaaring ibig sabihin lang na na-memorya ng model ang aming release test.

## Unang round: target na 20K, 16,646 tinanggap na halimbawa

Ang unang corpus ay plano bilang isang humigit-kumulang 20K browser-GUI dataset. Ang mga pagsusuri sa lisensya, deduplication, structural validation, at pagsusuri ng label ay nag-iwan ng **16,646 tinanggap na row**:

| Source | Tinanggap na row | Gampanin |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Malawak na layout at teksto ng webpage |
| Farama Foundation MiniWoB++ | 4,592 | Masisigang browser task at kontrol |
| docling-project/ScreenParse | 2,493 | Pag-parse ng screen at istruktura ng GUI |
| **Kabuuan** | **16,646** | Unang naka-freeze na training corpus |

Ang bawat screenshot ay ipinares sa production system prompt ng WebBrain at sa isang anim na seksyon na teacher response. Kahalintulad ng bigat ng imahe ang respons: kayang kilalanin ng model ang isang login screen ngunit maaari pa ring mabigo sa WebBrain kung gagawa ito ng mga label, lalaktawan ang mga blocker, o hindi papansinin ang mga kinakailangang seksyon.

Ang unang LoRA fine-tune na ito ay gumalaw ng resulta ng release-lineage mula sa **0/100 mahigpit na pass at 4.17% mean rubric** tungo sa **30/100 at 70.06%** sa ilalim ng parehong PyTorch/Transformers evaluation path. Hindi ito production-ready, ngunit patunay nito na may malaking task-specific capacity ang maliit na base.

## Ikalawang round: panatilihin ang kapaki-pakinabang na row, tuunan ang mga kabiguan

Hindi tinapon ng 50K corpus ang unang round. Pinanatili nito ang 16,646 sinuring halimbawa at nagdagdag ng **33,354 tutong browser-GUI screenshot**, na nagproduka ng eksaktong 50,000 unique na row:

| Bahagi | Row |
| --- | ---: |
| Sinuring corpus ng unang round | 16,646 |
| Sintetikong corpus ng browser-GUI na tinuunan | 33,354 |
| **Kabuuan** | **50,000** |

Ang “Sintetiko” dito ay hindi ibig sabihin na may image generator na gumuhit ng humigit-kumulang na website. Gumawa kami ng kontroladong HTML/CSS browser interface at ipina-render ang mga ito bilang screenshot sa isang tunay na browser. Bigay-nito kami ng eksaktong kaalaman tungkol sa mga label, state, blocker, disabled control, overlay, contrast, at multilingual string na naroroon sa bawat eksena.

Ang tutong halo ay nakatuon sa mga failure mode na inilantad ng unang round: 8,000 multilingual OCR example, 4,500 form, 3,500 modal at consent state, 3,500 talahanayan, 2,500 authentication scene, 2,500 loading state, 2,500 dashboard, 2,500 kalendaryo, 1,500 occlusion at contrast example, kasama ang pangkalahatang obserbasyon ng browser.

Ang mga teacher label ay higit na ginawa ng `qwen/qwen3.6-35b-a3b`, na may 366 tinanggap na label mula sa isang local Q4 variant. Tinanggihan ng structural at grounding filter ang maselang output, ngunit maaari pang maglaman ng OCR mistake o hallucination ang mga teacher label; sinasabi ito nang malinaw ng dataset card.

Ang final split ay naglalaman ng **46,879 training row at 3,121 validation row**, na pinagsama ayon sa task/site at dinededuplicate ayon sa pagkakakilanlan ng imahe.

Ang [50K dataset ay nailathala sa Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), na may row-level provenance, split metadata, teacher identifier, at leakage check na nakadokumento sa dataset card nito.

## Pagtuturo sa wala pang isang porsyento ng model

Ang ikalawang round ay gumamit ng supervised LoRA fine-tuning sa isang RTX 4090 na may 24 GB VRAM:

| Setting | Halaga |
| --- | --- |
| Base checkpoint | LiquidAI/LFM2.5-VL-450M |
| Kabuuang parameter | 452,847,616 |
| Trainable LoRA parameter | 4,128,768, humigit-kumulang 0.91% |
| LoRA configuration | rank 16, alpha 32, dropout 0.05 |
| Effective batch size | 16 |
| Precision | BF16 |
| Habang ng training | isang epoch, 2,929 step |
| Peak VRAM | 23,272 MiB |

Patuloy na tumatalas ang validation loss hanggang sa katapusan. Sinukatto ng deterministic post-training evaluator ang 0.326301 sa step 2,500 at 0.324976 sa step 2,929, kaya pinili namin ang final checkpoint sa halip na huminto nang maaga.

Maliit lang ang adapter. Kapag pinagsama, nananatiling parehong 453M parameter class ang na-lathalang model kaysa sa base nito; ang pagdagdag ng mas maraming training example ay nagbabago ng weight, hindi ang bilang ng parameter.

## Ano ang nagbago sa dalawang round

Ang pinakamalinis na paghahambing ng lineage ay gumagamit ng parehong PyTorch/Transformers evaluator:

| Checkpoint | Training example | Mahigpit na pass | Mean rubric | Error |
| --- | ---: | ---: | ---: | ---: |
| Off-the-shelf LFM2.5-VL-450M | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

Ang unang round ng data ang nagproduka ng matinding pagtaas. Ang ikalawang round ay nagproduka ng mas maliit ngunit tunay na pag-unlad sa parehong held-out suite: anim na karagdagang buong pass at 4.93 mean-rubric point. Pamilyar ang kurba ng fine-tuning na iyon. Kapag natutunan na ng maliit na model ang malawak na task at grammar ng output, ang mas maraming data ay kadalasang nagpapabuti ng mabibigat na edge case sa halip na ulitin ang unang lukso.

Ang naunang [tiny-model benchmark](/blog/tiny-vision-models-qwen38-reference/) ay nag-ulat ng hilaw na 450M checkpoint sa 1/100 at 21.6% sa pamamagitan ng MLX. Iba ang inference at decoding stack na iyon sa PyTorch row ng release-lineage sa itaas, kaya hindi namin binabawasan ang isang numero sa kabila ng isa. Parehong nagsasabi ang dalawang sukat ng praktikal na kuwento: ang model na walang fine-tuning ay malayo sa ibaba ng mga browser-specific checkpoint.

## Ang na-deploy na resulta ng WebGPU

Hindi sapat ang tagumpay ng training kung bumagsak ang browser export. Pinagsama namin ang adapter, ini-export ang model sa ONNX, pinanatili ang embeddings at vision encoder sa FP16 upang mapangalagaan ang detalye ng maliliit na teksto at GUI, at i-quantize ang pinagsamang decoder sa symmetric Q4.

Ang na-deploy na package ay pumasa sa isang tunay na Transformers.js/WebGPU smoke test at nagproduka ng resultang ito sa release gate:

| Deployment | Mahigpit na pass | Mean rubric | Anim na seksyon na kumpletuhan | Error |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Mga resulta ng mahigpit na pass para sa webbrain-vl-2, tatlong sukat ng Qwen 3.5, gemma4-e4b, at lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Ang na-deploy na WebGPU row ay ipinapakita kasama ang parehong resulta ng benchmark ng compact model na ginamit sa aming pinalawak na paghahambing.*

Hindi karaniwang nangangako ng mas mataas na kalidad ang quantization. Maaaring lumipat ang autoregressive generation depende sa numerical format, runtime kernel, at decoding behavior, at sa suite na ito ang mga paglipat na iyon ang nagtapos sa pagtawid ng mas maraming mahigpit na threshold. Ilalathala namin ang parehong row sa halip na magkunwari na ang isang runtime ay unibersal na katangian ng checkpoint.

Ang [pinagsamang model](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) at [WebGPU-ready ONNX package](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) ay parehong available sa Hugging Face.

## Isang dalubhasang 450M kumpara sa mas malalaking model

Ang model na 450M na may fine-tune ay gumawa ng bagay na hindi hulaan ng hilaw na sukat nito. Ang na-deploy na resulta nito na 44/100 ay nasa parehong hanay ng mahigpit na pass tulad ng Qwen 3.5 2B sa 39/100 at Gemma 4 E4B sa 41/100. Ang Qwen at Gemma ay may mas mataas na mean rubric score, kaya ang tamang pahayag ay task-specific parity, hindi unibersal na pagka-unlad.

![Scatter plot ng performance-versus-parameter para sa webbrain-vl-2, Qwen 3.5, gemma4-e4b, at lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Sa X ang parameter at sa Y ang mahigpit na pass, nakauupo ang browser-specific na 450M model sa kaliwang itaas. Ipinapakita ang Gemma E4B sa effective 4B class nito.*

Mas matindi ang resulta laban sa LFM2.5-VL-3B. Ang 3B MLX run ay nakakuha ng 0/100 mahigpit na pass at 7.76% mean dahil paulit-ulit nitong binabalewala ang kinakailangang numbered anim na seksyon na contract. Mas maaasahan na sinunod ng WebBrain V2 ang contract na iyon at nakakuha ng 44/100 kahit na humigit-kumulang isang pito lang ang bilang ng parameter nito.

Hindi nito **pinatutunayan** na ang 450M ay pangkalahatang mas malakas na vision model kaysa sa LFM 3B. Pinatutunayan nito ang mas kapaki-pakinabang para sa product engineering: sa ilalim ng eksaktong browser-observation prompt at grader ng WebBrain, ang mas malitang dalubhasa ay mas mabisa kaysa sa mas malaking off-the-shelf checkpoint.

Salamat sa Liquid AI. Ang fine-tune ay kayang ilantad lamang ang capacity at adaptability na umiiral sa pundasyon. Nagbigay ang LFM2.5-VL-450M ng sapat na pareho upang makagawa ng kapaki-pakinabang na browser specialist nang hindi ginagawang multi-gigabyte inference appliance ang extension.

## Isang mas murang WebBrain stack

Maaaring hatiin ng WebBrain ang planning at vision sa halip na magbayad ng multimodal API sa bawat turn:

1. Itakbo ang pangunahing text-and-tool loop sa pamamagitan ng murang hosted planner tulad ng [Poolside Laguna S 2.1 on OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. I-route ang kakaunting tawag na talagang nangangailangan ng pixel sa WebBrain VL 2 450M locally sa pamamagitan ng WebGPU.
3. Panatilihin ang pagsuporta ng mga mataas-impactang obserbasyon gamit ang DOM, accessibility, at browser-native state.

Kaakit-akit ang ekonomiya. Ang na-save naming 100-kaso replay ng high-reasoning planner na Laguna S ay nag-ulat ng **$0.0227**, samantalang ang hiwalay na 100-kaso planner replay ng GPT-5.6 Luna Pro ay nag-ulat ng **$0.228**—humigit-kumulang sampung beses na mas marami. Gumamit ang mga run na iyon ng iba't ibang rebisyon ng benchmark at hindi ito dapat tingnan bilang kontroladong paghahambing ng pagsingil, ngunit ipinapakita nito ang lawak ng available na budget tier. Maaari ring magbago ang presyo at cache behavior ng OpenRouter.

Ang local vision side ay walang idadagdag na remote image-token bill pagkatapos ng model download. Dahil dito, makatwiran na itakbo ang WebBrain sa isang murang text-only API at pribadong local screenshot fallback sa humigit-kumulang isang order-of-magnitude na mas mababang naobserbahang planner cost kaysa sa isang ekonomikal na hosted route tulad ng Luna, nang hindi tinatalikuran nang ganap ang visual recovery.

Kung kayang itakbo ang isang malakas na local multimodal model o mas gusto ang isang frontier vision API, nananatiling kahusayan ang mga opsyon na iyon. Ang punto ay hindi na sila ang tanging makatuwirang paraan upang bigyan ng mata ang isang browser agent.

## Ano ang itinuro ng eksperimento sa amin

Ang mas maraming parameter ay makapangyarihang general-purpose prior. Ang mas mabuting data ay makapangyarihang product-specific prior.

Hindi sapat ang off-the-shelf na 450M model para sa screenshot contract ng WebBrain. Itinuro ng unang 16,646 tinanggap na halimbawa ang task sa model. Pinalawak ng 50K corpus ang mabibigat na browser state at muling pinabuti ang held-out na resulta. Pinanatili ng ONNX export—at sa release run na ito ay bahagyang pinabuti—ang behavior sa runtime na talagang itatakbo ng mga user.

Iyon ang kapangyarihan ng fine-tuning: hindi ginagawang pantay sa 4B ang 450M sa lahat, ngunit ginagawang kahanga-hangang magaling ang 450M sa eksaktong trabaho na kailangan ng system mo.

Tag: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
