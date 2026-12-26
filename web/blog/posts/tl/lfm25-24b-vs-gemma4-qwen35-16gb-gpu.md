---
title: >
  2.45B lang aktibo: LFM 2.5 24B vs Gemma 4, Qwen 3.5, at Ternary Bonsai 2 para sa 16 GB GPU
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Sinubukan namin ang LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B, at Ternary Bonsai 2 27B sa 100 frozen na kaso ng browser-planner, inihahambing ang mga pagpili ng tool, pag-iisip, at vision.
excerpt: >
  Malapit sa mga kilalang planner ang maliit na aktibong daan ng Liquid, ngunit binago ng Ternary Bonsai 2 ang aming rekomendasyon: 77% pagkaurong sa Sonnet at 17 eksaktong aksyon mula sa isang language model na mga 6 GB.
cardTitle: >
  16 GB GPU: LFM 2.5, Gemma, Qwen, at Bonsai 2
titleTag: >
  2.45B lang aktibo: LFM 2.5 24B vs Gemma 4, Qwen 3.5, at Ternary Bonsai 2 para sa 16 GB GPU - WebBrain Blog
ogTitle: >
  LFM 2.5 24B vs Gemma, Qwen, at Ternary Bonsai 2 para sa 16 GB GPU
ogDescription: >
  Magkakatulad na frozen na kahilingan, 100 kaso bawat model. Nangunguna ang Bonsai sa pagkaurong sa Sonnet at eksaktong aksyon; nangunguna ang Qwen 3.5 sa inaasahang pagpili ng tool ng isang kaso. Pinag-aralan nang hiwalay ang pag-iisip, vision, at memory.
twitterTitle: >
  LFM 2.5 vs Gemma, Qwen, at Ternary Bonsai 2 para sa 16 GB GPU
twitterDescription: >
  Inuulit namin ang 100 frozen na kahilingan bawat model. Naabot ng Ternary Bonsai 2 ang 77% pagkaurong sa Sonnet at 17 eksaktong aksyon, binabago ang aming rekomendasyon para sa 16 GB GPU.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Patuloy na binibigyan tamin ng Liquid AI ng mga nakakaaliw na dahilan para balikan ang mga local model. Naipakita ng mga maliit na model LFM 3 nito ang kahanga-hangang kakayahan para sa kanilang sukat: sa aming [paghahambing sa araw ng paglunsad](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), nagwagi ang LFM3-VL-2B ng anim sa siyam na pangkalahatang suite ng vision at text laban sa aming Compass model na batay sa MiniCPM.

Ngunit paano ang pinakamalaking model ng Liquid, na inilabas nang kaunti nang mas maaga?

**Iniiwan ng LFM 2.5 24B-A2B ang 24 bilyong parameter habang inaaktibo ang mga 2.45 bilyon bawat token.** Kaya ito nakakaakit na hamon para sa consumer hardware. Sinubukan namin ito laban sa dalawang kilalang kandidato ng WebBrain—**Gemma 4 26B-A4B at Qwen 3.5 9B**—gamit ang aming orihinal na frozen browser-planner benchmark.

Para sa taong may 16 GB GPU, karapat-dapat ba ang pinakabagong model na palitan ang mga lumang paborito? Tingnan natin kung paano sila gumagana.

Nagdugdag din kami ng ikaapat na kandidato: **ang Ternary Bonsai 2 27B ng Prism ML**, isang malakas na quantized na bersyon ng **Qwen3.8-27B**, isa sa pinakamalakas na open-weight model na sinuri namin para sa trabaho ng browser. Nakapagtatag na ang Qwen3.8 ng malakas na [local browser-vision reference](/blog/tiny-vision-models-qwen38-reference); tinatanong ng Bonsai kung gaano karami sa pagiging kapaki-pakinabang ng model na iyon ang nakaligtas sa mas maagresibong compression ng weight.

Ang ternary compression ay paksa rin ng aming [trabaho sa OpenBonsai](/blog/openbonsai-open-source-ternary-quantization), na bumubuo ng bukas na pipeline para i-compress ang mga model at espesyalisadong fine-tune. Ang checkpoint na sinubukan dito ay ang inilabas na Bonsai 2 model ng Prism ML.

## Anong 16 GB GPU?

Kasama rito ang **RTX 4060 Ti 16 GB** at **RTX 5060 Ti 16 GB**, kasabay ng **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti, at RTX 5080**.

Suriin ang eksaktong configuration: ang regular na RTX 4060 at RTX 5060 ay may 8 GB, at may 8 GB bersyon din ang parehong Ti model. [Mga espesipikasyon ng NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Ang aming paghahambing ay tungkol sa pagpili ng model para sa budget ng memory na iyon. Hindi nasukatan namin ang mga model na ito sa lahat ng kard na iyon.

## Apat na model, dalawang daan sa mas maliit na deployment

| Model | Arkitektura | Aktibong parameter bawat token | Input ng screenshot |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Mga 9B | Oo |
| Gemma 4 26B-A4B | MoE | Mga 3.8B | Oo |
| LFM 2.5 24B-A2B | MoE | Mga 2.45B | **Hindi—text only** |
| Ternary Bonsai 2 27B | **Dense, ternary weight** | Mga 27B | Oo, kasama ang vision projector |

Ang Qwen 3.5 9B at Bonsai 2 27B ay **mga dense model**. Inaaktibo ng Gemma at Liquid ang isang subset ng kanilang nakaimbak na parameter para sa bawat token. Binabawasan ng kanilang mas maliliit na aktibong bilang ang computation, habang ang buong weight footprint ay mahalaga pa rin para sa deployment. Tingnan ang opisyal na [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B), at [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) model cards.

Tinutugunan ng dalawang mas maliit na aktibong daan at ng maagresibong compression ng Bonsai ang iba't ibang gastos. Nagko-compute pa rin ang Bonsai sa pamamagitan ng isang dense 27B-class language model; binabawasan ng ternary weight ang nakaimbak nitong footprint. Ang **PTQ1_0 language-model file nito ay mga 5.95 GB**, kasama ang opsyonal na **0.63 GB Q8 vision projector**. Mga sukat ng component ang mga iyon, hindi total na VRAM measurement. [Mga detalye ng model at packing ng Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Ang Qwen 3.5 at Gemma ang mas lumang mga reference point dito. Ang Liquid at Bonsai ang mas bagong hamon, ngunit ang petsa ng paglabas lamang ay hindi marami ang sinasabi tungkol sa maaasahang browser tool.

## Ang parehong frozen na pagsubok

Ginamit muli namin ang naka-archive na resulta ng Mayo 23 ng Qwen at Gemma at pinatakbo ang Liquid at Bonsai sa **eksaktong parehong 100 naka-save na kahilingan**:

- Ang parehong system prompt at **41 tool definition**.
- Ang parehong bawat-kaso na user message at page context.
- Temperatura na **0.15** at **4,096-token** output budget.
- Ang hiniling na model lang ang nagbago.

Sinuri namin ang lahat ng 200 makasaysayang Qwen/Gemma request body laban sa naka-archive na reference bago patakbuhin ang mga bagong kandidato. Ang pag-uulit ng mga naka-save na kahilingan na iyon ay nag-iwas din sa mga pagbabago na ipinakilala ng message builder ngayon.

Tumakbo ang Liquid nang local sa pamamagitan ng llama.cpp gamit ang **UD-Q4_K_XL**, na may naka-enable na thinking. Lahat ng 100 kahilingan ay nagtagumpay. Ang bawat tugon ay naglalaman ng ebidensya ng pag-reason, at walang naabot ang output limit.

Tumakbo ang Bonsai nang local gamit ang **PTQ1_0**, na may **32,768 context bawat slot** at ang normal nitong thinking mode na naka-enable. Inpanatili namin ang unang 22 matagumpay na kaso nang lumipat sa **apat na sabay-sabay na kahilingan** para sa natitirang 78. Ang dalawang nabigong transport attempt—isang naantala ng server restart, isang naabot ang HTTP waiting limit—ay na-archive at inulit na may magkakatulad na kahilingan. Ang huling scored na set ay naglalaman ng **100 matagumpay na tugon**, lahat ay may ebidensya ng pag-reason at walang putol ng output budget. Hindi binago ng mga retry ang prompt, tool definition, temperatura, o token limit.

Inipanatili ng mga makasaysayang model ang kanilang orihinal na serving condition. Magkakaiba ang backend, quantization, template, at hardware, at hindi lubos na naitala ang kanilang thinking setting. Kaya iniiwan namin ang response time sa paghahambing na ito.

## Ang mga resulta

Lahat ng bilang sa ibaba ay mula sa 100.

| Model | Inilabas na tool call | Pagkaurong sa Sonnet | Inaasahang tool na napili | Eksaktong tool + argumento |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Ang Bonsai ang naglalabas ng pinakamaraming unang tawag: **96 native call, lahat ng 96 ay schema-valid**. Ang Liquid ay naglalabas ng **95 native na unang tawag**, na ang **94 ay sumusunod sa mga inireklamo na schema**. Walang bagong model ang nangailangan ng content-parsing fallback.

Manatiling malapit sa mga kilalang model ang kabuuang pagkaurong sa Sonnet ng Liquid: **69 laban sa 70 para sa Qwen at 71 para sa Gemma**. Naabot ng Bonsai ang **77**, ang pinakamataas sa apat-na-model na takbo na ito. Isang tanging takbo ang mga ito, kaya ang maliliit na agwat ay hindi dapat ituring na maaasahang pangkalahatang ranggo.

May lalong kapaki-pakinabang na detalye sa likod ng mga score na iyon. Sa **92 kaso kung saan talagang nagtawag ng tool ang Sonnet**, tinutugma ng Bonsai ang pagpili nitong tool ng **73 beses**, kumpara sa **65** para sa parehong Liquid at Gemma at **64** para sa Qwen. Kaya ang bentahe ng Bonsai ay lumilitaw din kapag inalis ang mga kinabahaging walang-tool na sagot. Ang dalawang-puntong kabuuang bentahe ng Gemma sa itaas ng Liquid ay galing sa karagdagang kinabahaging walang-tool na tugon.

**Kompetitibo ang Liquid sa mga lumang reference sa malawak na pagpili ng tool.** Laban sa mga ideal na aksyon na hiwalay na isinulat, **ang Qwen ang nangunguna sa inaasahang pagpili ng tool, 35 kaysa sa 34 ng Bonsai**, habang **ang Bonsai ang nangunguna sa eksaktong tugma ng tool-at-argumento, 17 kaysa sa 15 ng Qwen**. Walang model ang nananalo sa lahat ng kolum.

Mga pagsusukat ng panimulang aksyon ang mga ito. Walang napatupad na browser tool, kaya hindi sinusukat ng talahanayan ang mga natapos na gawain.

## Bakit kailangan ng konteksto ang anim na eksaktong tugma

Ang **6/100 eksaktong-aksyon na score ng Liquid** ang pinakahinakitang resulta nito, ngunit sinasadyang literal ang eksaktong pagtutugma.

Halimbawa, sa YouTube navigation case, ibinalik ng Liquid:

```text
https://www.youtube.com
```

Inaasahan ng reference:

```text
https://www.youtube.com/
```

Nabilang iyon bilang mahigpit na hindi tugma kahit na sa karaniwan ay magkatulad na pahina ang maaabot ng parehong address.

Substantive ang ibang pagkakaiba. Sa Firefox extensions-management case, ginawa ng Liquid ang **`https://about:addons`** sa halip na **`about:addons`**. Ang kanyang iisang schema violation ay `press_keys({key: "m"})`, labas sa inireklamo na key enum.

Kaya pinagsasama ng eksaktong score ang walang-samang pagkakaiba sa spelling at mga tunay na depekto sa argumento. Inipanatili namin ang pareho sa mga resulta sa halip na ituring ang lahat ng hindi tugma bilang pantay na may kahulugan.

Pinili rin ng Liquid ang `get_accessibility_tree` **51 beses**, eksaktong katumbas ng bilang ng Gemma; pinili ito ng Bonsai **47 beses** at ng Qwen **39 beses**. Nakakatulong ang masagisag na inspeksyon-muna na pagpili na ipaliwanag kung bakit ang paglalabas ng mas maraming tool call ay hindi awtomatikong nagbubuga ng mas maraming ideal-aksyon na tugma.

## Binago ng Bonsai ang rekomendasyon

Nangunguna ang ternary checkpoint sa dalawang kapaki-pakinabang na sukat nang sabay: **77/100 pagkaurong sa Sonnet at 17/100 eksaktong aksyon**. Ang **34 inaasahang-tool na tugma** nito ay isa lang din mababa sa Qwen 3.5 9B. Ginagawa nito itong pinakamalakas na kabuuang planner candidate sa apat-na-model na takbo na ito, habang ang makitid na agwat sa eksaktong aksyon ay karapat-dapat pa ring ingatan.

May tiyak ang ilang tagumpay nito. Sa Firefox extensions-management case, pinipili ng Bonsai ang inaasahang **`about:addons`**. Sa coffee-shop search case, binubuo nito ang inaasahang Google search URL na kasama na ang query; una munang nagna-navigate sa homepage ng Google ang Qwen at Gemma.

Isang nakakaaliw na resulta para sa isang malakas na quantized na dense 27B model. Ang pagsukat sa compression loss mismo ay nangangailangan ng hiwalay na uncompressed Qwen3.8-27B baseline na may parehong protocol. Sinanay namin ang text planning dito; ang nakaligtas na kalidad ng screenshot ay nangangailangan din ng sariling pagtataya.

Mahalaga ang runtime compatibility. Ang aming **PTQ1_0** na takbo ay gumagamit ng tumutugmang ternary-capable llama.cpp build. Sundin ang [mga tagubilin sa packing at runtime ng Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) kapag pumipili ng file at server.

## Napipilitan ang pag-iisip—at inirerekomenda pa rin ito ng WebBrain

Ang LFM 2.5 24B-A2B ay isang **reasoning-only model**. Sinisimulan ng template nito ang generation sa `<think>`; bahagi ng normal nitong operasyon ang pag-iisip. [Liquid model card](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Hindi inaalis ng maliit na aktibong parameter count ang gawaing bumuo ng reasoning token. Binabawasan ng MoE ang computation bawat token, habang nagdadagdag ang thinking ng token bago ang huling aksyon.

Inirerekomenda ng WebBrain ang thinking mode para sa browser automation kahit na ano, kaya ang pag-uugali ng Liquid ay umiisa sa aming inirerekomendang paggamit. Ang pagkakaiba ay napipilitan ang pag-iisip para sa checkpoint na ito.

Sa takbo na ito, kinakaya ng 4,096-token budget ang kanyang pag-reason at mga sagot nang walang putol.

Nag-iisip din ang Bonsai by default, at ang lahat ng 100 scored na tugon nito ay naglalaman ng ebidensya ng pag-reason. Kumikina sa parehong output-token budget ang mga sagot nito pagkatapos mailit ang dalawang nabigong transport.

## Ang pinakamalaking kahinaan: hindi nakikita ng Liquid

**Text only ang LFM 2.5 24B-A2B.**

Magamit nito ang text ng pahina, accessibility tree, at resulta ng browser tool. Saklaw nito ang malaking bahagi ng browser automation. Ngunit hindi nito masusing masusuri nang direkta ang isang screenshot kapag ang kapaki-pakinabang na ebidensya ay isang unlabeled na icon, isang canvas, isang chart, o isang visual state na wala sa accessibility tree.

Inipanatili ng Qwen at Gemma ang kakayahang iyon. Sinusuportahan din ng Bonsai ang image input sa pamamagitan ng kanyang opsyonal na vision projector, bagama't walang screenshot ang frozen planner run na ito.

Maaari mong ipares ang Liquid sa hiwalay na vision model, ngunit nagdadagdag iyon ng isa pang component at isa pang pangangailangan sa memory. Para sa taong nais ng isang local model na saklaw ang planning at screenshot, malaking kahinaan ito.

## Ano ang itatakbo namin sa isang 16 GB card

**Ang Ternary Bonsai 2 27B ang aming unang planner candidate ngayon kapag may magagamit na compatible ternary runtime.** Nangunguna ito sa pagkaurong sa Sonnet at eksaktong aksyon sa paghahambing na ito, na may language-model file na mga 5.95 GB. Pinapanatili rin ng opsyonal na vision component nito ang posibilidad ng one-model setup, saklaw ang pagtataya ng daan na iyon sa napiling backend.

**Nanatiling kapaki-pakinabang na conventional baseline ang Qwen 3.5 9B.** Nangunguna ito sa inaasahang pagpili ng tool ng isang kaso, sinusuportahan ang screenshot, at malapit sa Bonsai sa eksaktong aksyon. Reasonable pa ring simulan ito kung ang espesyalisadong ternary serving path ay nagdadagdag ng ayaw na setup work.

**Nanatiling malapit na alternatibo ang Gemma 4 26B-A4B**, lalo na kung maayos na itong gumagana sa iyong napiling quantization at context. Suriin ang buong pangangailangan sa memory: ang ilang 4-bit package kasama ang vision projector ay lumampas sa magagamit na budget bago ang context allocation. [Mga Gemma quantization file](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**Karapat-dapat isaalang-alang ang LFM 2.5 24B-A2B para sa text-based na browser workflow.** Tinutugma nito ang pagkaurong sa tool name ng Gemma sa mga tool na kaso ng Sonnet at nagbubuga ng native call nang consistent. Kaakit-akit ang napakaliit nitong aktibong daan, ngunit ang mas mahinang resulta sa eksaktong aksyon at ang kawalan ng vision ang humaharang dito bilang aming default na kapalit.

Malapit sa mga kilalang manlalaro ang pinakamalaking LFM 2.5 ng Liquid sa malawak na pagpili ng tool. Ang pinaka nagbabago sa aming shortlist ay ang Bonsai: isang malakas na quantized na bersyon ng isang malakas na open-weight model, na may pinakamagandang kabuuang planner result dito at weight footprint na angkop para sa mas maraming pagsubok sa isang 16 GB GPU.

I-download ang [apat-na-model na comparison data](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). Ang [benchmark evidence directory](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) ay naglalaman ng ulat, request hash, naka-archive na rubric reference, at reproduction command.
