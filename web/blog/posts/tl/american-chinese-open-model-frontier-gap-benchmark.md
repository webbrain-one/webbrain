---
title: >
  Nagsisikip ang dalawang agwat sa AI: open weight ng Amerika at frontier models ng China
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Isang pagsubok sa planner ng WebBrain na pinunong-konsensus at may kamalayan sa gastos, sa labindatlong modelo ng OpenRouter mula sa OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot, at Tencent.
excerpt: >
  Pinuno ng DeepSeek V4 Flash at Tencent HY3 ang aming konsensus sa unang aksyon na walang reference model, habang 100-sa-100 si Gemini 3.6 Flash sa mga wastong tawag at nagiging kahanga-hangang murang American open-weight na kontender ang Poolside Laguna XS. Binabago ng inilabas na Vision NVFP4 graft ng GLM-5.2 ang kuwento ng kanyang modality, at nananatiling aming praktikal na pipili para sa RTX 5090 ang Qwen 3.6 27B.
titleTag: >
  Benchmark ng open-weight at frontier model ng US-China - WebBrain Blog
ogTitle: >
  Nagsisikip ang dalawang agwat sa AI: ang aming benchmark sa planner na may labindatlong modelo
ogDescription: >
  Labindatlong modelo ng OpenRouter, 1,300 mapaghahambing na tawag, walang hukom na reference model: kalidad ng konsensus, latency, modality, arkitektura, bilang ng parameter, at totoong gastos ng pagsubok.
twitterTitle: >
  Pagsubok sa planner na may labindatlong modelo: nagsisikip ang dalawang agwat sa AI
twitterDescription: >
  Pinuno ang DeepSeek at HY3 sa konsensus; perpekto sa operasyon ang Gemini; pinapalakas ng Laguna XS ang open weights ng US; nananatiling pipili para sa RTX 5090 ang Qwen 27B.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Nagsisikip ang dalawang agwat nang sabay-sabay.** Ang mga inilabas na American open-weight mula sa Thinking Machines at Poolside ay sa wakas ay nagpapaulit-ulit na hindi isang panig ang usapan sa murang, self-hostable na modelo. Sa frontier, inilalagay ng mga lab ng China ang mga model tulad ng Kimi K3 at GLM-5.2 na mas malapit na sa operasyonal na teritoryo na tinutugunan ng Claude, Gemini, Grok, at GPT. Sinubukan namin ang labindatlong route ng OpenRouter sa parehong 100-case na payload ng WebBrain browser planner, pagkatapos ay pinunong namin ang mga ito nang hindi ginagawang hukom ang Sonnet 5—o kahit anong ibang solitaryong modelo—gaya ng lahat. Ang resulta ay nakakaengganyo, kumplikado, at mas kapaki-pakinabang kaysa sa leaderboard na iisang numero: pinuno ng mga murang Intsinis na text planner ang unang aksyon sa konsensus, kahanga-hangang malinis ang Gemini 3.6 Flash, tunay na American value na resulta ang maliit na active na Poolside Laguna XS, halos tatambalin ng Kimi K3 ang katatagan ng dispatch ng Sonnet 5, at nananatiling ang model na ilalagay namin sa isang RTX 5090 workstation ang Qwen 3.6 27B.
---

## Ang maikling bersyon

Nagpadala kami ng **1,300 mapaghahambing na kahilingan**—100 bawat modelo—sa parehong payload ng WebBrain Chrome planner. Kumpletong natapos ang lahat ng labindatlong set ng resulta nang walang huling error sa API. Sa halip na suukin ang “pagkakasundo sa Claude Sonnet 5”, inihambing namin ang normalisadong unang aksyon ng bawat modelo sa labindalawang ibang modelo sa bawat kaso.

Mga pangunahing natuklasan:

- **Inuuna ng DeepSeek V4 Flash 0731 ang konsensus ng kapwa sa eksaktong aksyon**, sinundan ng Tencent HY3. Parehong sobrang murang text-only na planner ang mga ito sa mga route na aming sinusubok, kaya hindi ito kumpletong ranggo ng browser-agent.
- **Nanatiling pinakamalinis na dispatcher ang Claude Sonnet 5** ayon sa mas simpleng panukat ng harness: 98 aksyong wasto sa schema at 47 ideal na pagpili ng pangalan ng tool, parehong pinakamataas sa grupo. Nagkasya rin itong $7.22 para sa replay na ito dahil walang naiulat na pagbabasa ng prompt-cache.
- **Ang Gemini 3.6 Flash ang operasyonal na kahanga-hanga.** Naglabas ito ng 100 tawag na wasto sa schema, ikaapat sa eksaktong konsensus ng kapwa, at pinanatili ang median na 1.96 segundo habang tumatanggap ng teksto, imahe, video, audio, at file.
- **Ang Poolside Laguna XS 2.1 ang American open-weight na kahanga-hanga.** Ang 33B/3B-active na text model na ito ay ika-pito sa ranggo, tumutugon sa median na 1.15 segundo, at nagkasyang $0.073 para sa replay. Kailangan pa ring pagbutihin ang katumpakan ng argumento nito, pero hindi na ito novelty row.
- **Nanatiling pinakamatibay na patunay ang Kimi K3 na nagsisikip ang agwat ng Chinese frontier.** Naglabas ito ng 97 wastong tawag at 44 ideal na pagpili ng tool, malapit sa 98 at 47 ng Sonnet, habang sumasang-ayon sa tool family ng Sonnet sa 86 kaso. Mabagal ito rito, at hindi mura ang pinasubukang list price nito sa OpenRouter.
- **Nanatiling aming pinaka-balanseng Claude-like na value generalist ang MiniMax M3**, kahit hindi ito ang pinakamalapit sa Sonnet sa makitid na panukat ng unang aksyon na ito. Pinagsasama nito ang 1M na context, input ng imahe at video, 23B-active na MoE, median latency na 2.85 segundo, at gastos ng replay na $0.504.
- **Kailangan ng GPT-5.6 ng dalawang-turnong pagsubok, hindi pagtatanggpi.** Madalas pinili ng Luna at lalo na ng Terra ang `get_accessibility_tree`, isang maingat na hakbang na obserbasyon na pinararusa ng harness na unang-aksyon-lamang na ito. Ang aming empirikal na karanasan sa GPT-5.6 sa labas ng harness na ito ay napakalakas; ang simpleng pagtanggal ng mga row ng tree ay magpapakilala pa rin ng selection bias.
- **Nanatiling aming pipili para sa isang RTX 5090 ang Qwen 3.6 27B.** Ito ang tanging dense na 27B model sa grupong ito, kayang i-quantize nang makatwiran sa 32GB na consumer GPU, sumusuporta ng vision at video, at iiwasan ang bawat-token na bayarin sa API. May kahitang schema ang kasalukuyang row nito sa OpenRouter, kaya ang lokal na deployment ay pa rin makikinabang sa pag-validate ng argumento.

Ang mga konklusyong iyon ay deployment-specific. Iba-ibang produkto ang isang text-only na planner, isang multimodal na cloud agent, at isang pribadong agent na isang GPU lang. Ang isang pandaigdigang ranggo ay nagtatago ng higit pa sa ipinapakita.

## Ano talaga ang labindatlong modelo

Madalas ginagamit nang maluwag ang “open source” sa mga talakayan tungkol sa model. Ginagamit namin ang **open-weight** para sa mga checkpoint na maaaring i-download at pinaghihiwalay ang mga hosted na saradong model. Ang mga bilang ng parameter sa ibaba ay galing sa mga model card ng mga lab kapag inilagay; ang em dash ay nangangahulugang hindi nagpublik ang developer ng maaasahang bilang para sa eksaktong model na iyon.

| Modelo | Lab / access | Arkitektura | Kabuuan / aktibong parameter | Mga input sa pinasubukang route |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, US, sarado | Hindi ibinahagi | — / — | Teksto, imahe, file |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, open-weight | Sparse-attention MoE | 428B / ~23B | Teksto, imahe, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, US, sarado | Hindi ibinahagi | — / — | Teksto, imahe, file |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, US, sarado | Hindi ibinahagi | — / — | Teksto, imahe, video, audio, file |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, US, sarado | Hindi ibinahagi | — / — | Teksto, imahe, file |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, US, open-weight | Mixed-attention MoE | 33B / 3B | **Teksto lamang** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, open-weight | MoE + MLA + DSA | 744B / 40B | **Teksto lamang sa pinasubukang route** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, open-weight | MoE | 284B / 13B | **Teksto lamang** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, US, hosted preview; pending ang weights | MoE | 276B / 12B | Teksto, imahe, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, open-weight | **Dense** | 27B / 27B | Teksto, imahe, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, open-weight | MoE | 2.8T / 104B | Teksto at imahe sa routeng ito; ang opisyal na checkpoint ay multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, US, sarado | Hindi ibinahagi | — / — | Teksto, imahe, file |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, open-weight | MoE | 295B + 3.8B MTP / 21B | **Teksto lamang** |

Nililinaw ng talahanayan ng parameter kung bakit maaaring maligaw ang “maliit”. Aktibo lang ang 3B parameter ng Laguna XS mula sa 33B na checkpoint. Ang Inkling Small ay 276B-total na MoE kahit 12B lang ang aktibong parameter. Aktibo ang 13B sa 284B ng DeepSeek, 21B sa 295B ng HY3, at humigit-kumulang 23B sa 428B ng MiniMax M3. Nasa ibang klase ng imprastraktura ang Kimi K3 sa 2.8 trilyong total at 104B na aktibo. Ang Qwen ang kakaiba sa kabilang direksyon: lahat ng 27B dense na parameter ay nakikilahok, pero ang buong model ay sapat na compact para maging praktikal ang lokal na inference sa isang kahon pagkatapos ng quantization.

Ipinapakita rin nito kung bakit hindi basta maaaring idineklara ang DeepSeek at HY3 bilang ang dalawang pinakamahusay na browser model. Natanggap ng kanilang mga pinasubukang route ang textual na estado ng pahina at mga tool schema pero hindi kayang tingnan ang screenshot. Text-only din ang Laguna XS. Text-only ang pinasubukang OpenRouter route ng GLM-5.2, kahit na binabago ng inilabas na Vision NVFP4 checkpoint ang mas malawak na kuwento ng deployment nito. Mas malawak ang input surface ng Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi, at ng mga GPT-5.6 route. **Hindi nagpadala ang benchmark na ito ng mga imahe, video, audio, o file sa kahit anong modelo**, kaya ang multimodality ay konteksto ng produkto kaysa na nakamarkahang bentahe.

## Ano ang aming pinatakbo

Ito ang **full-tier**, hindi-niyip na suite ng planner nang ayon ito sa commit `7182c21f`: 100 Chrome first-action na kaso bawat modelo, 48 available na Act tool, native structured tool calls, at walang naka-save na request body. Itinama ng [audit ng replay ng Ling 3.1 noong Oktubre 6](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) ang naunang bilang ng tool na 41; nag-e-export ang naka-pin na source ng 48 tool para sa mga Act-mode na kaso na ito.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Mahalaga ang checkout. Pinatakbong namin ang orihinal na sampung modelo sa commit `7182c21f`, pagkatapos ay ginawang fast-forward ang repository mula sa `origin/main`. Nang idagdag ang Laguna XS, Grok, at Gemini, natuklasan naming nagbago ang source ng Chrome prompt/tool. Kaya muling pinatakbong namin ang tatlong iyon sa isang detached na `7182c21f` worktree at ginagamit lang ang mga result directory na `-7182` na iyon sa paghahambing ng labindatlong modelo. Iniipon ng mga hilaw na file ang metadata ng run; hindi humahalo ang mga post-pull na sample sa ranggo.

Mahalaga rin ang “hindi niyip”. Gumamit ang mga naunang post ng WebBrain ng isang niyip na baseline noong Mayo 2026 at madalas na nag-ulat ng pagkakasundo sa isang naka-save na Sonnet reference. Gumagamit ang run na ito ng isang naka-pin na code checkout kaysa sa historical na frozen snapshot na iyon. Angkop ito para ihambing ang labindatlong run na may parehong payload na ito sa isa't isa, hindi para i-splice ang kanilang mga porsyento sa mas lumang mga frozen na talahanayan.

Sa wakas, ito ay isang pagsubok sa unang aksyon. Tinatanong nito kung i-dispatch ng modelo ang tamang panimulang tool at mga argumento. Hindi nito pinapayagan ang isang modelo na mag-browse ng dalawampung turno, mabangon sa maingat na obserbasyon, magpakahulug ng screenshot, mag-execute ng code, o mag-revise ng plano pagkatapos makita ang resulta ng tool. Hindi pa alinlangan ang mga iyon; mahalaga ang epekto ng mga ito sa GPT-5.6, sa mga multimodal na modelo, at sa mga espesyalista ng agent na mahabang saklaw.

## Isang ranggo ng konsensus, hindi ranggo ng Sonnet

Para sa bawat kaso, inihambing namin ang isang modelo sa bawat isa sa labindalawang ibang modelo. Ang pangunahing marka ay ang bahagi ng mga **1,200 pairwise na paghahambing** na iyon kung saan parehong pinili ng dalawang modelo ang parehong normalisadong buong aksyon: pangalan ng tool kasama ang normalisadong mga argumento. Ang pangalawang marka ay naghahambing lang ng pangalan ng tool.

Ito ay leave-one-out na konsensus. Nagbibigay ang Sonnet ng isang boto ng kapwa kapag winawasto ang ibang modelo, tulad ng lahat ng ibang modelo, at hindi kayang husgahan ang sarili. Walang modelang binibigyan ng pribilehiyo bilang reference.

| Ranggo | Modelo | Konsensus sa eksaktong aksyon | Konsensus sa pangalan ng tool | Wasto sa schema / nailabas | Ideal na tool | Eksaktong ideal | Median | p95 | Gastos ng replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Hindi ground truth ang konsensus. Maaaring magbahagi ng parehong mahinang gawi ang labindalawang modelo, at maaaring magkaiba ang tunay na mas mahusay na modelo para sa mabuting dahilan. Kaya pananatilihin ng talahanayan ang mga deterministikong ideal-tool at exact-ideal na column ng harness. Gayunpaman, mas magandang sagot ang konsensus sa “ano ang kolektibong pananaw ng mga modelo?” kaysa tahimik na gawing saligbatang batas ang Sonnet 5.

Hindi ingay ang senyas ng pagkakasundo. Pinili ng lahat ng labindatlong modelo ang parehong tool family sa **30 sa 100 kaso**. Sa 73 kaso, sumang-ayon ang hindi bababa sa sampu sa labindatlo. Isang kaso lang ang may nangungunang tool family na sinusuportahan ng lima o mas kaunting modelo, at walang kaso na patas sa plurality. Ang mean plurality ay 10.89 modelo sa labindatlo.

Napakalakas ng ilang pairwise na pagkakasundo sa tool family:

| Magkapares | Parehong tool family |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Iyon ang kaibuturan ng resulta sa frontier. Independiyenteng pinili ng Kimi K3 at Sonnet 5 ang parehong unang tool sa 86 sa 100 prompt. Pinili rin ng Grok at DeepSeek ang parehong tool family ng 86 beses, kahit na tumugma lang ang eksaktong normalisadong mga aksyon nilang 47 beses. Iba ang konsensus ng tool family at ang katumpakan ng argumento.

## Pinuno ang DeepSeek at HY3; binabago ng Gemini ang gitna

Ang DeepSeek V4 Flash ang pinakamalinas na kahanga-hanga sa halaga ng gastos. Inuuna nito ang konsensus ng eksaktong aksyon, naglabas ng 90 wastong tawag, tumugma sa 39 ideal na pangalan ng tool, at natapos sa median na 1.56 segundo. Ang buong replay na 100 tawag ay nagkasya ng limang sentimo. Ang maximum nitong 39.63 segundo ay isang outlier sa buntot; nanatili ang p95 sa 5.24 segundo.

Ang HY3 ang mas matatag na pangalawang puwesto. Nasa 3.5 puntos ng konsensus sa likod ng DeepSeek, pinili nito ang 41 ideal na tool, at walang output na hindi wasto sa schema. Sa $0.246 para sa replay, nananatiling sapat itong mura para ilagay sa likod ng mga retry o verifier.

Umaakyat sa ikatlo ang Sonnet kapag sumali ang tatlong bagong kapwa modelo sa pool ng konsensus. Pag-aari pa rin nito ang pinakamatibay na simple dispatch na row: 98 wastong tawag at 47 ideal na pagpili ng tool. Dumarating ang Gemini 3.6 Flash sa katabing ikaapat na may tanging 100/100 na rate ng tawag sa grupo, median na 1.96 segundo, at p95 na 3.71 segundo.

Gumalaw sa ikalima ang GLM-5.2 sa eksaktong konsensus pero pinanatili ang pinakamahusay na exact-ideal na bilang ng grupo sa 20. Mabilis ito sa median na 1.73 segundo at may mahigpit na p95 na 4.44 segundo. Nabigo ang tatlong tawag sa schema validation dahil may ligaw na quote sa accessibility filter—`visible"`—na isang maliit na kaparusahan sa pagbuo na may malaking kahihinatnan sa production kung hindi i-validate ng caller ang mga argumento.

Ikinakabahagi ng DeepSeek at HY3 ang mahalagang kahinaan: **text-only ang mga pinasubukang route nila**. Kayang magplano sila base sa URL, accessibility tree, kinuhang teksto ng pahina, at naunang estado ng tool, pero hindi sila kayang maging tanging model ng WebBrain kapag ang isang canvas app, chart, sira na accessibility tree, o screenshot ang naglalaman ng napakahalagang impormasyon. Kaya ng Gemini. Hindi kaya ng pinasubukang route ng GLM, pero ang hiwalay na Vision NVFP4 checkpoint nito ay nagpapababa sa istruktural na hadlang na iyon kaysa sa unang tingin.

## Gemini 3.6 Flash at Grok 4.5

Inilalarawan ng [pahina ng model ng Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) ang Gemini 3.6 Flash bilang isang production model na may 1,048,576-token na input window, input ng teksto/imahe/video/audio/PDF, function calling, structured outputs, thinking, at preview computer use. Binibigyang-wastong ng aming sample sa OpenRouter ang dispatch side nang kakaibang kalinisan: 100 nailabas na tawag, 100 wasto sa schema na tawag, 36 ideal na pagpili ng tool, 14 eksaktong ideal, at walang error sa API.

Pinili pa rin ng Gemini ang `get_accessibility_tree` una sa 59 kaso. Sa 41 kaso nitong direktang aksyon, pinili nito ang ideal na tool ng 36 beses—87.8%. Tumugma ang apatnapu't anim sa 59 tawag nitong obserbasyon sa plurality ng kapwa. Ang profil na iyon ay mas mukhang isang mabilis na model na ang default na patakaran ay mas gustuhin ang pag-refresh ng estado bago kumilos kaysa na mahinang router. Maaaring makabuluhang mapabuti ng isang dalawang-turnong pagtataya ang tila kalidad nito, gaya ng inaasahan namin para sa GPT-5.6.

Iba ang [Grok 4.5](https://x.ai/news/grok-4-5). Ika-sampu ito sa eksaktong konsensus pero ikalawa sa konsensus ng pangalan ng tool sa 79.7%. Karaniwang sumasang-ayon ito sa **anong uri ng aksyon** ang gagawin, pagkatapos ay nagkakaiba sa mga argumento. Naglabas ang route ng 94 wastong tawag, 36 ideal na pangalan ng tool, 17 eksaktong ideal, median na 2.61 segundo, at gastos ng replay na $2.274. Tumugma ang apatnapu't lima sa 49 tawag nitong accessibility-tree sa plurality ng kapwa. Isang koherente at mabilis na frontier planner ito, pero hindi sinusuportahan ng marka ng argumento ng unang aksyon na ito ang paglalagay nito sa malapit sa tuktok.

## Ang Kimi K3 ang resulta sa agwat ng frontier

Napakalaki ng [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3): 2.8T na kabuuang parameter, 104B na aktibo, 93 layer, at arkitekturang 1M na context. Nakumpleto ng route ang 97 sa 100 kaso na may wastong tawag ng tool, pinili ang ideal na tool ng 44 beses, at sumang-ayon sa tool family ng Sonnet sa 86 kaso.

Nanaig pa rin ang Sonnet sa mga batayang metric ng dispatch—98 wastong tawag at 47 ideal na tool—at higit sa tatlong segundo na mas mabilis sa median sa sample na ito. Ang median na 7.54 segundo at p95 na 26.15 segundo ng Kimi ang pinakamabagal sa grupo. Pero hindi na kategoryal ang agwat ng kalidad. Sa task na ito, mukhang isang frontier multimodal na kapwa na mas masamang serving profile ang Kimi, hindi hiwalay na tier ng model.

Kailangan ng gastos ng maingat na pagpapahayag. Ang **napagmasapan na gastos ng replay** ng Kimi ay $1.563 kumpara sa $7.222 ng Sonnet, pero hindi ibig sabihin na mas mababa ang list price ng Kimi. Noong panahon ng pagsubok, inilista ng OpenRouter ang Kimi sa $3/$15 bawat milyong input/output token, habang ang Sonnet 5 ay may panimulang presyong $2/$10. Iniulat ang run ng Kimi na 91% ng mga prompt token ay mga cache read; walang iniulat ang Sonnet. Pabor ng Kimi ang bill ng workload dahil ni-cache ng route ang paulit-ulit na input ng tool schema, hindi dahil mas mababa ang headline na presyo ng token nito.

Ang pagkakaibang iyon ang eksaktong dahilan kung bakit isinasama namin ang parehong presyo at napagmasapang gastos.

## MiniMax M3: pa rin ang pinaka-balanseng Claude-like na value generalist

Pa rin suportado ng aming subhetibong pananaw sa produkto ang MiniMax M3 bilang pinaka-akit na **Claude-like na value generalist** sa set na ito. Hindi iyon ang pareho ng pag-aangkin na nanalo ito sa talahanayang ito.

Hindi ginagawa ng sinusukang datos ng unang aksyon ang M3 na pinakamalapit na model sa Sonnet 5. Pinili nila ang parehong tool family sa 69 kaso at ang parehong normalisadong aksyon sa 49. Mas mataas ang pagkakasundo sa tool family sa Sonnet ng Kimi, GLM, HY3, at DeepSeek sa run na ito.

Mas malawak ang kasong M3:

- 428B kabuuang parameter pero humigit-kumulang 23B lang ang aktibo bawat token;
- input ng teksto, imahe, at video sa pinasubukang route;
- humigit-kumulang isang milyong token ng context;
- median latency na 2.85 segundo;
- 89 nailabas na tawag, 86 wasto sa schema;
- napagmasapang gastos ng replay na $0.504.

Humaharang ang tatlong kabiguan sa schema sa walang-pagtitinding rekomendasyon: isang hindi wastong `extract_data` enum, object-valued na `clarify` option kung saan kinakailangan ang mga string, at isang hindi wastong key ng `press_keys`. Naaayos ang mga iyon sa pag-validate at pag-ulit. Higit sa lahat, naghahatid ang M3 ng mas malawak na capability surface kaysa sa mga text-only na pinuno habang nagkasya ng humigit-kumulang isang-katlo ng napagmasapang replay ng Kimi at ibinabalik ang median na tugon nito ng 2.6 beses na mas mabilis.

Kaya ang pagpapahayag na base sa ebidensya ay: **hindi ang M3 ang nanalo sa konsensus at hindi ito ang pinakamalapit sa Sonnet sa mga unang aksyon, pero nananatili itong aming pinakamahusay na kabuuang balanse ng Claude-like na pag-uugali ng agent, multimodality, latency, context, at gastos ng hosted.** Ang mas mahahabang trajektoriya, kalidad ng prosa, gawaing biswal, at pag-uugali sa pagbangon ay nangangailangan ng ibang benchmark.

## Maingat ang GPT-5.6, hindi lang simpleng nabibigo

Inilalagay ng hilaw na ranggo ang GPT-5.6 Luna at Terra sa pinakailalim. Hindi gayon ang pakiramdam nila sa mas malawak na paggamit. Sa aming sariling empirikal, pang-araw-araw na gawain, napakagaling gumana ang GPT-5.6—madalas ay sobrang galing—kapag kayang tingnan ang estado, tumanggap ng mga resulta ng tool, at magpatuloy ng trajektoriya. Anedotal ang obserbasyong iyon kaysa na marka ng benchmark, pero mahalaga itong konteksto sa pagpapakahulugan ng harness na tumitigil eksakto sa unang kahilingan ng model para sa mas maraming estado.

| Route ng GPT-5.6 | `get_accessibility_tree` una | Mga kaso ng direktang aksyon | Ideal na tool sa mga direktang aksyon | Eksaktong ideal sa mga direktang aksyon |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Hindi kailanman `get_accessibility_tree` ang ideal na unang aksyon ng suite; inaasahan nito na kumilos ang model mula sa estadong nasa prompt na. Madalas humihingi pa rin ng GPT-5.6 ng bagong accessibility snapshot. Madalas sumasang-ayon ang ibang modelo: tumugma ang hakbang na obserbasyon ng Luna sa plurality ng kapwa sa 43 sa 54 tawag nitong tree. Tumugma ang Terra sa 46 sa 80. Tumugma ang Gemini sa 46 sa 59, at tumugma ang Grok sa 45 sa 49. Hindi natatangi sa OpenAI ang pagiging maingat na tree-first; sistematiko na pinapagantimpalaan ng disenyo ng pagsubok na ito ang mga modelang agad kumikilos.

Gaganda ba ang mga numero kung aalisin namin ang mga row na iyon? Mekanikal, oo: nagiging 69.6% ang rate ng ideal na tool ng Luna sa 46 kaso kung saan pumili ito ng direktang aksyon, at 60% ang ng Terra sa 20. Pero iyon ay **pagpili ng mga kaso pagkatapos makita ang sagot ng model**. Pinapagantimpalaan nito ang mababang coverage at hindi ipinapakita kung ano ang gagawin ng alinmang model pagkatapos matanggap ang tree.

Ang tamang follow-up ay isang dalawang-turnong pagtataya na tolerante sa obserbasyon:

1. tanggapin ang `get_accessibility_tree` bilang isang pansamantalang hakbang na pagbabasa;
2. ibalik ang isang deterministiko o tunay na resulta ng tree;
3. wastuhin ang susunod na aksyon, kabuuang latency, kabuuang token, at kung binago ng karagdagang obserbasyon ang desisyon.

May hindi pagkakatugma rin ng API na dapat ibunyag. Ayon sa [gabay sa reasoning ng OpenAI](https://developers.openai.com/api/docs/guides/reasoning), mas mataas na kahusayan at pagganap ang naaabot ng mga reasoning model sa pamamagitan ng Responses API kaysa sa Chat Completions, at inirerekomenda ang paglipat ng mga reasoning item sa mga function call. Sinubukan namin ang mga route na `openai/gpt-5.6-luna-pro` at `openai/gpt-5.6-terra-pro` na Chat Completions-compatible ng OpenRouter, walang ginamit na explicit na reasoning-effort override, at tumigil sa unang aksyon. Totoo ang mababang ranggo para sa **slot na ito**; hindi ito patunay na masamang gumagana ang GPT-5.6 sa isang kumpletong agent o sa direktang stack ng OpenAI. Ang aming empirikal na karanasan ay tumuturo sa kabaligtarang direksyon.

Kahanga-hanga pa rin ang Luna. Inilalagay ng OpenAI ang Luna tier para sa mabisang malaki-dami na gawain, at ang route nito sa OpenRouter ay nagkasya lang ng $0.228 para sa lahat ng 100 tawag. Kung ang dalawang-turnong pagsubok ay magbabago ng mga maingat na obserbasyon na iyon sa mga mabubuting aksyon, maaaring maging isa sa pinaka-ekonomikal na hosted na planner sa set ang Luna.

## Katatagan: perpektong paghahatid ng API ay hindi perpektong paghahatid ng tool

Kumpletong natapos ng lahat ng labindatlong mapaghahambing na set ng resulta ang bawat HTTP request nang walang huling error sa API. Kakaiba itong kalinisan. Hindi gaano ka-uniporme ang dispatch sa antas ng tool.

| Modelo | Walang nailabas na tool | Mga tawag na hindi wasto sa schema | Pangunahing kaparusahan |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Karamihan ay quoted o masamang format na accessibility `filter`; isang hindi wastong key |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Hindi wastong mga halaga ng enum/option/key |
| GLM-5.2 | 11 | 3 | Ligaw na quote sa accessibility filter |
| Poolside Laguna XS 2.1 | 11 | 1 | Hindi wastong key ng `press_keys` |
| Inkling Small | 16 | 0 | — |

Hindi kabiguan ng API ang “walang tool”. Ibig sabihin ay sumagot ang model sa prosa o tumigil nang hindi nagdi-dispatch ng istrukturadong aksyon. Depende sa prompt, maaaring makatwiran na pag-uugali sa hangganan iyon. Iba naman ang aksyong hindi wasto sa schema: maaaring halata sa tao ang intensyon, pero hindi ligtas ma-execute ito ng mahigpit na agent.

Ang siyam na kabiguan sa validation ng Qwen ang pinakamalaking babala sa operasyon sa suite. Karamihan ay bersyon ng isang quoted na `visible` accessibility filter, na nagmumungkahi na isang compact na ayos sa side ng adapter ang makakabangon ng karamihan ng row na iyon. Hangga't wala pang ayos na iyon, dapat ang agent ay mag-validate, mag-normalize lang ng mga halagang walang-kalabuan, at mag-retry kaysa ipasa ang masamang pormat na mga argumento sa browser.

## Gastos: iba ang sinasabi ng list price at ng presyo ng workload

Ito ang mga list price ng OpenRouter na nakikita noong panahon ng pagsubok, sinundan ng totoong kabuuan ng `usage.cost` sa mga naka-save na tugon. Maaaring magbago ang mga presyo, at maaaring magbago ang routing ng provider o patakaran sa cache kahit hindi nagbabago ang slug ng model.

| Modelo | Input / output bawat 1M token | Prompt token na naiulat na naka-cache | Totoong gastos ng 100 tawag |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 panimula | **0%** | **$7.222** |

Ang labindatlong mapaghahambing na replay ay nagkasya ng **$17.065 sa kabuuan**. Ang Sonnet lang ang bumubuo ng 42.3% ng bill na iyon. Naghatid ang DeepSeek ng pinakamataas na marka ng eksaktong konsensus sa 0.7% ng napagmasapang gastos ng Sonnet, pero malaki ang depende ng ratio na iyon sa 96.8% na bahagi ng cache-read ng DeepSeek at sa zero ng Sonnet.

Mas makitid ang mga praktikal na aral sa gastos:

- Napakamura ng DeepSeek para sa paulit-ulit na schema na text planning sa route na ito.
- Halos kasing-hanga ng Laguna XS: ang pangalawang pinakamurang replay, median na 1.15 segundo, at tunay na kompetitibong row ng konsensus.
- Gumagana ang mababang list price ng HY3 kahit walang malaking naiulat na benepisyo ng cache.
- Krediblong budget route ang Luna kung ang dalawang-turnong daloy ng obserbasyon ay bibigyang-wasto ang pag-uugali nito.
- Pinagsasama ng Gemini ang tanging 100/100 na resulta ng wastong tawag sa buong input multimodality sa gastos ng workload na nasa gitna ng talahanayan.
- Nasa kapaki-pakinabang na gitna ang M3: mura, multimodal, at mas mabilis kaysa Kimi.
- Mabilis at koherente ang Grok sa antas ng tool family, pero ang replay nitong $2.274 ay hindi nakambal ng nangungunang konsensus ng eksaktong aksyon rito.
- Laging mas mababa ang napagmasapang bill ng Kimi kaysa sa Sonnet, pero mas mataas ang list price nito sa ilalim ng pansamantalang panimulang presyo ng Sonnet.
- May gastos sa hardware at kuryente ang lokal na Qwen, pero walang metered na bill ng API token at walang data path sa side ng provider.

## Tunay na tagumpay ng ecosystem ang GLM-5.2 Vision

Ang route ng `z-ai/glm-5.2` sa OpenRouter sa pagsubok na ito ay text-only. Pero mas mahalaga ang [checkpoint ng GLM-5.2-Vision-NVFP4 ng Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) kaysa sa isang spekulatibong “baka dumating ang vision” na paalala. Ito ay isang inilabas, maaaring i-query na vision-language artifact na inidikit ang MoonViT-3d tower ng Kimi-K2.6 sa niyip na GLM-5.2 text backbone sa pamamagitan ng bagong sinanay na 49.5M-parameter na PatchMerger projector. Ayon sa card, hindi binago ang 744B-total/40B-active na GLM backbone ni ang vision tower.

Isang makabuluhang tagumpay iyon para sa ecosystem ng GLM. May standard na halimbawa ng OpenAI multimodal message, 1M na maximum context, MIT licensing, at handang SGLang/Baseten deployment file ang checkpoint. Ipinapakita nito na maaaring makakuha ng paningin ang isang malakas na text-only na reasoning backbone nang hindi muling sinasanay ang buong model.

Infrastraktura pa rin ang sukat ng deployment: humigit-kumulang **466GB**, Blackwell lamang, na may 8×B200 para sa 1M context o 4×B200 para sa 256K. Hindi ito ang route ng OpenRouter na aming winasto, hindi isang single-RTX-5090 na model, at hindi namin pinatakbo ang benchmark ng vision nito. Kaya walang numerikong kredito ito sa talahanayan.

Natatalo ng DeepSeek V4 Flash at HY3 ang GLM sa lawak ng produkto sa aspetong ito: text-only ang mga pinasubukang route nila at wala kaming katumbas na inilabas na vision checkpoint na ituturo. Imumungkahi ng pamamaraan ng GLM na posibleng teknikal para sa mga ito ang isang katulad na niyip-backbone na vision graft. Hinuha iyon, hindi isang naipadalang kakayahan. Hangga't wala pang checkpoint at pagtataya, ang GLM ang may ekosistemang bentahe na ito.

## Balik-usapan ang American open weights

Ginagawa ng Laguna XS 2.1 na mas konkretong malaki ang claim ng American open-weight. Inilalarawan ng [model card ng Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) ang isang 33B-total, 3B-active na MoE na may 40 layer, 256 expert na may kasamang isang shared expert, 262K context, maaaring i-download na quantization, at lokal na operasyon sa isang Mac na may 36GB RAM. Sa aming run na may parehong payload, ika-pito ito sa eksaktong konsensus, naglabas ng 88 wastong tawag sa schema, tumutugon sa median na 1.15 segundo, at nagkasya ng $0.073.

Isang kahanga-hangang mabisang row iyon. Isang text-to-text na espesyalista sa coding lang ito, pinili ang ideal na tool ng 31 beses, at umabot lang sa limang eksaktong ideal na aksyon. Isang argumento ng `press_keys` ang hindi wasto sa schema. Kaya hindi isang unibersal na browser model o kampeon ng katumpakan ng argumento ang Laguna XS. Pero ito ang unang compact na American open-weight na model sa kohorteng ito na sabay na kompetitibo, mabilis, praktikal sa lokal, at halos libreng i-host.

Ika-labing-isa sa eksaktong konsensus ang Inkling Small, naglabas ng 84 tawag ng tool, at hindi kampeon ng marka. Iba ang kahalagahan nito: isang 276B-total/12B-active na open-weight na preview na may input ng teksto, imahe, at audio, median latency na 1.05 segundo sa pinasubukang hosted route, at gastos ng replay na $0.243. Sabi ng Thinking Machines, ilalabas nito ang buong weights kapag kumpleto na ang pagsubok.

Hindi rin ito nag-iisa. Binigyang-wastong ng aming naunang [pagsubok sa buong laki ng Inkling](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) ang input ng imahe at audio at nakitang isang napakaparseable at malawak na model. Ipinakita ng [pagsubok sa Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) ng Poolside ang isang napakamurang 118B-A8B na American coding model, habang inayos ng [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) ang karamihan sa problema ng walang-tool ng S sa 225B-A23B.

Ang mga mas lumang row ng Laguna S at M.1 ay galing sa frozen suite at hindi maaaring ipasok nang numeriko sa talahanayang konsensus na ito. Iba ang Laguna XS: muling pinatakbong namin ito sa eksaktong payload na `7182c21f` na ginamit dito, kaya direktang mapaghahambing ang posisyon nito sa ika-pitong puwesto. Anim na buwan ang nakalipas, domonado ang usapan sa murang open-weight na agent ng Qwen, MiniMax, Tencent, DeepSeek, StepFun, at Z.ai. Bigyan na tayo ng Thinking Machines at Poolside ng mga maaasahan at maaaring i-download na opsyon para sa mga developer ng US sa ilang sukat at may ibat-ibang palitan sa modality.

Nagsisikip ang agwat. **Hindi ito nasara.** Hawak ng mga Intsinis na open-weight na model ang unang dalawang posisyon at anim sa siyam na nangunguna, habang nagbibigay ang Kimi ng pinakamatibay na open-weight na multimodal frontier na row. Pero mayroon nang isang $0.073 na model ng Amerika ang Poolside na nakaupo sa pagitan ng MiniMax M3 at Kimi K3 sa eksaktong konsensus ng kapwa. Mahirap isipin iyon sa merkado ng murang agent kakaunti lang na henerasyon ng model ang nakalipas.

## Nagsasara ang Chinese frontier models ng ibang agwat

Ang ikalawang agwat ay nasa pagitan ng mga lab ng China at ng nangungunang saradong US frontier API. Nagbibigay ang pagsubok na ito ng tatlong iba't ibang uri ng ebidensya:

1. **Halos tatambalin ng Kimi K3 ang katatagan ng dispatch ng Sonnet** at sumasang-ayon sa kanyang unang tool sa 86% ng mga kaso habang nananatiling open-weight at multimodal.
2. **Inuuna ng GLM-5.2 ang lahat ng model sa eksaktong ideal na bilang**, ika-lima sa konsensus ng kapwa, at ngayon ay may krediblong inilabas na daan patungong vision—kahit na text-only ang pinasubukang OpenRouter route dito at may tatlong kabiguan sa schema.
3. **Ginagawa ng DeepSeek V4 Flash at HY3 ang malakas na pagkakasundo ng planner na commodity-priced na inference**, muli na may hadlang na text-only.

Konberhensiya iyon, hindi pagkakapantay. Pinakamahusay pa rin ang bilang ng ideal na pangalan ng tool ng Sonnet. Ang Gemini ang tanging model na may 100 wastong tawag at ikaapat sa ranggo; mabilis ang Grok at may 79.7% na konsensus ng tool family. Mas mababa ang sukat ng GPT-5.6 sa disenyo ng isang turno na ito at mas magaling itong gumana sa aming empirikal na multi-step na paggamit. Maaaring baligtarin ng vision, audio, computer-use na trajektoriya, pagbangon sa coding, mga hangganan ng kaligtasan, multilingual na prosa, at katatagan ng provider ang isang desisyon sa deployment.

Gayunpaman, hindi na kapaki-pakinabang na default ang “mas mura ang mga model ng China pero malinaw na isang tier ang pagkakaiba”. Sa planning ng unang aksyon, kapwa ang mga nangungunang open-weight na route ng China na may magkakaibang palitan sa modality at serving. Ginagawa ng Kimi K3 at GLM-5.2 na nakikitang mas makitid ang agwat ng frontier; ginagawa ng DeepSeek at HY3 na mas mahirap ang ekonomiya para sa lahat ng hosted na kalaban.

## Ano ang aming i-deploy para sa bawat trabaho

| Pangangailangan sa deployment | Aming pipili mula sa grupong ito | Bakit |
| --- | --- | --- |
| Pinakamurang hosted na text-state planner | **DeepSeek V4 Flash** | Pinakamataas na eksaktong konsensus, 1.56s median, $0.050 replay |
| Maingat na text-only na alternatibo | **Tencent HY3** | Ikalawang ranggo ng konsensus, 41 ideal na tool, malinis na schema, mababang list price |
| Katatagan ng saradong multimodal dispatch | **Claude Sonnet 5** | 98 wastong tawag at 47 ideal na pagpili ng tool |
| Mabilis na saradong multimodal loop | **Gemini 3.6 Flash** | 100 wastong tawag, ikaapat na ranggo ng konsensus, 1.96s median, malawak na input modality |
| Open-weight na multimodal frontier | **Kimi K3** | 97 wastong tawag, 44 ideal na tool, 86% pagkakasundo sa tool sa Sonnet |
| Pinaka-balanseng Claude-like na value generalist | **MiniMax M3** | Imahe/video, 1M context, 23B active, magandang latency at napagmasapang gastos |
| Compact na US open-weight na text/coding planner | **Poolside Laguna XS 2.1** | 33B/3B active, 1.15s median, $0.073 replay, lokal na quantization |
| Open-weight na vision sa sukat ng imprastraktura | **GLM-5.2 Vision NVFP4** | Tunay na inilabas na vision graft, pero nangangailangan ng 4–8 B200 GPU at hindi winasto rito |
| Preview route na may kakayahan sa audio | **Inkling Small** | Teksto, imahe, at audio na may 276B-total/12B-active na MoE footprint; pending ang weights |
| Route na maraming dami para muling subukin sa dalawang turno | **GPT-5.6 Luna** | Napakababang list price; madalas na makatwiran ang mga direktang aksyon matapos alisin ang maingat na obserbasyon |
| Isang RTX 5090, pribado at offline | **Qwen 3.6 27B na naka-quantize** | Dense 27B, multimodal, praktikal na lokal na deployment sa antas ng 32GB |

Karapat-dapat na bigyang-diin ang huling row. **Pa rin ang Qwen 3.6 27B ang pinakamahusay na model sa set na ito na patakbuhin sa isang consumer RTX 5090 na kahon.** Ginamit ng bagong resulta ng Qwen na ito ang OpenRouter, hindi ang aming lokal na GPU, kaya ang latency nito ay hindi paghahambing ng hardware. Hinango rin ang rekomendasyon sa hardware sa aming naunang [lokal na run ng Qwen 3.6 27B NVFP4 planner](/blog/qwen36-27b-nvfp4-planner-benchmark/), kung saan umabot ang model sa median na 1.76 segundo sa native structured tools.

Hindi perpekto ang model. May siyam na hindi wastong tawag sa schema ang hosted na full-suite row, at nangangailangan ang isang dense na 27B model ng 4-bit-class na quantization kaysa sa BF16 para mag-iiwan ng kapaki-pakinabang na espasyo sa isang 32GB GPU para sa KV cache at concurrency. Pero walang 284B–2.8T na MoE sa talahanayang ito na isang praktikal na alternatibo sa isang card. Nagbibigay ang Qwen ng ilang kalidad ng hosted frontier kapalit ang privacy, offline na availability, napapaunang gastong marginal, multimodality, at isang deployment na talagang maaaring pag-aari ng isang indibidwal.

## Sa kabuuan

Hindi nagbubuga ang benchmark na ito ng isang unibersal na kampeon. Nagbubuga ito ng mas kaakit-akit na mapa.

Pinuno ng DeepSeek V4 Flash at Tencent HY3 ang konsensus ng unang aksyon na walang reference model, pero text-only ang mga pinasubukang route nila. Nananatiling pinuno ng ideal na tool ang Claude Sonnet 5 sa pinakamataas na napagmasapang gastos ng replay. Ikaapat ang Gemini 3.6 Flash na may perpektong row ng 100 wastong tawag at malawak na multimodality. Ikalima ang GLM-5.2, nangunguna sa eksaktong ideal na aksyon, at kumukuha ng malaking ekosistemang bentahe mula sa inilabas na Vision NVFP4 graft ng Baseten. Sapat na malapit sa Sonnet sa pag-uugali ng dispatch ang Kimi K3 para gawing konkretong konberhensiya ng Chinese frontier, kahit na mas mabagal ito at hindi mura sa list price. Nananatiling aming pinaka-balanseng Claude-like na multimodal value generalist ang MiniMax M3.

Hinihiling ng maingat na tree-first na pag-uugali ng GPT-5.6 ang isang patas na dalawang-turnong pagsubok bago gumawa sinuman ng malawak na konklusyon sa kakayahan. Hindi ito diplomatikong palamuti: napakagaling gumana ang GPT-5.6 sa aming empirikal na multi-step na paggamit, at malinaw na inirerekomenda ng OpenAI ang Responses API kaysa sa Chat Completions para sa mas magandang kahusayan at pagganap ng reasoning model. Kinikilala ng resulta ng unang aksyon ang isang hindi pagkakatugma ng patakaran ng harness na dapat subukin, hindi ang hatol sa pamilya ng model.

Parehong eksakto rin ang dapat na konklusyon sa heopolitika. **Lumalapit ang mga ekosistema ng open weight ng Amerika at China** dahil ngayon ay ika-pito sa ranggo ang Laguna XS bilang isang 33B/3B-active, $0.073 na text planner at nagbibigay ang Inkling ng multimodal na lawak. Nangunguna pa rin ang ekosistema ng China sa partikular na talahanayan ng planner na ito at may mas malakas na open-weight na multimodal frontier. Sa parehong panahon, **isinasara ng mga lab ng China ang agwat ng frontier model**: lumalapit ang Kimi K3 sa katatagan ng aksyon ng Sonnet, habang ginagawa ng GLM, DeepSeek, at Tencent na napakamura ng malakas na planning. Ipinapakita ng kahanga-hangang row ng Gemini sa ikaapat na puwesto at ng mataas na konsensus ng tool family ng Grok na hindi nakatigil ang saradong larangan ng US.

Para sa isang hosted na sistema, pumili ayon sa modality, latency, pag-uugali ng cache, at katatagan ng tool—hindi ayon sa nasyonalidad o isang numero ng benchmark. Para sa isang consumer workstation, mas simple ang sagot: **pa rin ang Qwen 3.6 27B ang pinaka-kumbinsing model dito para sa isang RTX 5090.** Hindi ito ang pinakamalaki o ang pinakamataas ang marka na route. Ito ang model na ang kakayahan, modality, pag-aari, at kinakailangan ng hardware ay nagtatagpo sa isang makina na talagang maiilalagay ng mga tao sa ilalim ng mesa.

## Mga hilaw na resulta

Ang mga naka-commit na result directory ay:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Ang na-derive na ranggo na walang reference model, kabuuang token, percentile ng latency, at kabuuan ng gastos ay naka-save sa:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Walang naka-save na request body o API key sa mga file na iyon.

Mga tag: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
