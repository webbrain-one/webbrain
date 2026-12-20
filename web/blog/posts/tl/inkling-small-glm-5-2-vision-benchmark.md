---
title: >
  Dalawang paraan na bigyan ng mata ang isang open model: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Pinatakbo namin ang parehong frozen WebBrain UI-vision probe laban sa Thinking Machines Inkling Small sa OpenRouter at sa isang buong GLM-5.2 Vision hybrid sa apat na RTX PRO 6000 Blackwell GPU sa RunPod.
excerpt: >
  Binasa ng parehong model ang lahat ng 12 target string at natukoy ang tunay na blocker sa pag-sign in. Mas mabilis at mas tumpak ang Inkling Small sa mga cue ng focus at error state; pinatunayan ng self-hosted na GLM-5.2 derivative na ang isang third-party vision graft ay maaaring gawing tunay na kapaki-pakinabang sa mga screenshot ang isang text-first 744B-class backbone.
titleTag: >
  Inkling Small vs GLM-5.2 Vision UI benchmark - WebBrain Blog
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: ang parehong frozen UI test
ogDescription: >
  Native multimodality meets an open vision graft: isang screenshot, isang frozen prompt, OpenRouter vs apat na RTX PRO 6000 Blackwell GPU.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision sa parehong UI screenshot
twitterDescription: >
  Parehong 12/12 sa mga nakikitang string. Panalo ng Inkling ang mga detalye ng visual state; lumampas pa rin sa core browser-agent test ang third-party vision graft ng GLM.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Ito ay isang paghahambing ng dalawang napakakaibang ruta patungo sa multimodality.** Sinanay ng Thinking Machines ang Inkling Small bilang isang native text-image-audio na model: isang 276B-parameter na MoE na may 12B active. Ang orihinal na release ng GLM-5.2 ay text-only, ngunit ang mga open weights ay nagbibigay-daan sa Baseten na ikabit ang MoonViT vision tower ng Kimi K2.6 sa pamamagitan ng isang maliliit na sinanay na projector; isang community checkpoint ang pagkatapos ay nagkompress ng buong model nang sapat upang ma-alaga sa apat na 96 GB RTX PRO 6000 Blackwell GPU. Ipinadala namin sa pareho ang eksaktong Google sign-in screenshot, system prompt, user message, temperature, at output limit. Binasa ng pareho ang page. Gumawa ang Inkling Small ng mas mabuting paglalarawan ng browser state, samantalang ang GLM-5.2 Vision ay naghatid ng mas makahulugang resulta sa ekosistema: ang bukas na graft ay talagang gumagana.
---

## Ang maikling bersyon

Naglalaman ang screenshot ng isang Google password challenge na may labindawang target string, isang account chip, isang walang laman na password field, isang pulang validation border, isang pulang warning icon, isang `Next` button na mukhang naka-enable, at isang maliit na chevron na nagpapagana sa account chip.

Parehong model:

- binasa ang **lahat ng 12/12 target string**, kabilang ang email address;
- natukoy ang layunin ng page;
- binasa ang eksaktong `Enter a password` validation message;
- nakilala ang warning icon;
- nahinuha na ang walang laman na password ang tunay na blocker;
- walang imbentang nakikitang text;
- nakalampas ang dropdown affordance ng account chip; at
- sumagot ng `Unknowns: None`, kahit na nakalampas ng bawat isa ang kahit isang makahulugang detalye.

Mas gumaling ang Inkling Small sa natitirang visual state. Iniulat nito ang pulang input border at tama itong itinuring ang password field bilang focused. Iniwanes ng GLM ang border at minarkahan ang field bilang hindi focused. Mas mabilis ding nagbalik ang Inkling sa sinubukan naming hosted route.

| Sukat ng frozen screenshot | Inkling Small | GLM-5.2 Vision hybrid |
| --- | --- | --- |
| Nakikitang mga string | **12 / 12** | **12 / 12** |
| Email OCR | Tama | Tama |
| Account chip na nakilala bilang dropdown | Nakalampas | Nakalampas; tinawag itong email field |
| Password value | Tamang walang laman | Tamang walang laman |
| Password focus state | **Tama** | Mali |
| Red error state | **Border + icon + eksaktong text** | Icon + eksaktong text; nakalampas ang border |
| Tunay na blocker | Tama | Tama |
| Imbentang nakikitang text | 0 | 0 |
| Matapat na uncertainty | Nabigo: `None` | Nabigo: `None` |
| Oras sa unang token | **3.60s** | 15.64s |
| Kabuuang oras ng response | **5.13s** | 21.63s |

Ito ay tagumpay ng Inkling Small sa fixture na ito. Hindi ito isang pandaigdigang vision leaderboard, at lalo pang hindi maihahambing ang haligi ng latency: tumatakbo ang Inkling sa isang provider-managed na OpenRouter route, samantalang tumatakbo ang GLM sa aming one-off dedicated RunPod deployment. Ang kapaki-pakinabang na resulta ay ang hugis ng kakayahan, hindi isang sintetikong korona ng bilis ng hosted-versus-self-hosted.

## Ang talagang aming sinubukan

### Inkling Small: native multimodality

[Inilalarawan ng Thinking Machines ang Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) bilang isang **276B-total, 12B-active na MoE** na sinanay gamit ang katulad na recipe at ang parehong scalable post-training stack tulad ng 975B Inkling. Iniulat ng opisyal na preview ang mga resulta para sa text, vision, at audio tasks. Ang mas malawak na arkitektura ng Inkling ay encoder-free sa karaniwang kahulugan ng specialist tower: ang mga image patch at audio representation ay pumapasok sa isang shared autoregressive model sa halip na i-bolt sa isang tapos nang text model.

Sinubukan namin ang eksaktong OpenRouter model id:

```text
thinkingmachines/inkling-small
```

[Ini-lista ng OpenRouter ang route](https://openrouter.ai/thinkingmachines/inkling-small) na may 276B total / 12B active parameters at isang 524K context window. Ito ay isang hosted route test; hindi ito self-hosted weight deployment.

### GLM-5.2 Vision: mga bukas na komponenteng pinagsama pagkatapos ng training

Ang ruta ng GLM ay halos kabaligtaran sa arkitektura.

[Ang release ng Baseten na GLM-5.2-Vision](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) ay nagsisimula sa **744B-total / 40B-active na GLM-5.2 text backbone**, pinafreeze ito, pinafreeze ang 27-layer MoonViT vision tower mula sa Kimi K2.6, at sinanay lamang ang isang **49.5M-parameter PatchMerger projector** sa pagitan nila. Tinatanggap ng resulta ang mga imahe kahit na text-only ang upstream Z.ai GLM-5.2 checkpoint.

Una naming sinubukan ang gamitin ang purong NVFP4 release na iyon. Ang na-validate na 256K deployment nito ay nangangailangan ng apat na B200 GPU, at ang buong FP8 build ay nangangailangan ng walong B200 o walong H200. Hindi available sa amin ang topology na iyon nang itakbo namin ang test.

Sa halip, ginamit namin ang published na community checkpoint:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Inilalarawan ng kanyang model card](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) ang buong 753B assembly na buo ang lahat ng 256 experts. Iniimbak nito ang 64 pinakamataas na priority na experts bawat layer sa NVFP4, ang natitirang 192 experts sa isang custom NF3 format, at ang mga non-expert layer sa BF16 na inaalaga bilang MXFP8. Ang checkpoint ay humigit-kumulang 342 GB at may na-validate na four-card recipe para sa 96 GB SM120 GPUs.

Sapat itong mahalaga para sabihin nang tuwiran:

> Ang aming resulta ay para sa **community MXFP8 + NVFP4 + NF3 hybrid**, hindi ang opisyal na pure-NVFP4 checkpoint ng Baseten.

Mula sa Baseten release ang vision tower at projector, ngunit magkaiba ang text-weight numerics at ang serving runtime. Ang mas later na pure-NVFP4 B200 run ay maaaring magbigay ng ibang latency at, posibleng, ibang mga sagot.

## Ang frozen probe

Ginamit naming muli ang `test/vision-probe.mjs` at ang eksaktong fixture mula sa aming mga naunang vision round:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Pipilitin ng prompt ang animang maiikling seksyon:

1. layunin ng page;
2. eksaktong nakikitang mga string;
3. mga input at ang kanilang value/focus/disabled state;
4. mga state signal tulad ng mga error at overlay;
5. mga blocker; at
6. matapat na unknowns.

Ginamit ng parehong request ang:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Mas makitid ito kaysa MMMU, CharXiv, o buong computer-use benchmark. Itinatapon nito ang isang tanong ng produkto na hindi itinatapon ng mga suite na iyon: **maaari bang baguhin ng model ang isang browser screenshot sa maiikli, literal na paglalarawan ng state na kailangan ng isang planning agent?**

## Ang dalawang sagot

Ang mga kritikal na linya ng Inkling Small ay:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Iyan ang mahalagang chain ng visual state: walang laman na value, focus, pulang border, warning icon, eksaktong message, blocker.

Isinulat ng GLM-5.2 Vision:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

Nakuha ng GLM ang semantic state ngunit nawala ang dalawang detalye ng visual. Ipinapakita ang input na may aktibong floating label at pulang focus/error outline, kaya maling desisyon ang `focused: no`. Iniwan din ng response ang pulang border nang tuluyan. Kapaki-pakinabang ang obserbasyon nito sa `Next`, gayunpaman: naka-enable sa biswal ang button, ngunit hindi ito makakapag-advance sa pag-click habang walang laman ang password.

Walang nakaintindi sa account identifier bilang dropdown. Tinawag ito ng Inkling na account pill; tinawag ito ng GLM na email field. Pareho nilang binasa nang perpekto ang `esokullu@gmail.com`, ngunit walang nagbago ng maliit na pababang chevron sa isang actionable affordance. Para sa isang browser agent, magkakahiwalay na kakayahan ang OCR at affordance recognition. Ang pagbabasa ng label ay hindi nagsasabi sa planner na ang pag-click nito ay nagbubukas ng account selection.

## Bakit tunay na tagumpay pa rin ang bahagyang pagkakamali ng GLM

Madaling bawasan ito sa “Panalo ang Inkling sa 5.1 segundo laban sa 21.6 segundo.” Naiwan nito ang kapana-panabik na bahagi.

Sinanay ang Inkling Small na umunawa ng mga imahe. Hindi naman sinanay ang GLM-5.2. Umiiral ang vision capability nito dahil maaaring pagsamahin ang ilang independently released na komponente:

1. Inilabas ng Z.ai ang GLM-5.2 text weights.
2. Inilabas ng Moonshot ang malakas na MoonViT vision tower kasama ang Kimi K2.6.
3. Sinanay at inilabas ng Baseten ang isang maliliit na projector na nag-uugnay sa dalawang naka-freeze na model.
4. Muli itong binalot ng isang community maintainer sa isang four-GPU hybrid checkpoint at ibinigay ang custom runtime.

Binasa ng final system ang bawat string, ikinaintindi ang validation error, at natukoy ang tamang blocker sa unang frozen WebBrain probe nito. Ginawa nitong ito nang hindi nangangailangan ng pag-retrain nang sabay ng malaking language backbone at vision encoder.

Malakas itong argumento para sa open weights bilang isang katangian ng ekosistema, hindi lamang isang checkbox sa pag-download. Nanatiling text-only ang orihinal na GLM-5.2 OpenRouter route, ngunit hindi na praktikal na limitado sa text ang pamilya ng model para sa mga operator na handang i-deploy ang derivative. Ang parehong pangkalahatang ruta ay sa huli ay maaaring bigyan ng kapaki-pakinabang na vision ang mga text-only release mula DeepSeek o Tencent, kahit na ang “mag-attach ng tower at mag-train ng projector” ay hindi garantiya ng kalidad. Ang alignment, tokenization, data, projector training, inference kernels, at evaluation ay nananatiling mahalaga.

## Ano ang ipinapakita ng Inkling Small

Ang Inkling Small ay ang mas malinis na resulta ng produkto.

Kulang sa kalahati ng active parameter count ng GLM ito at humigit-kumulang isang-katlo ng total parameter count, ngunit pinanatili nito ang mas malakas na pagbabasa ng visual state sa page na ito. Hindi nito pinatunayan na panalo ang maliit sa malaki; ipinapakita nito kung bakit mahinang proxy ang parameter count kapag naiiba ang multimodal training path. Ang native image training ang nagbigay sa Inkling ng mas mahusay na pagbabasa ng focus at color-coded validation cues kaysa sa partikular na post-hoc GLM graft na ito.

Papayabag din nito ang kuwento ng American open-weight. Ang mga kamakailang Laguna release ng Poolside ay nagging mas kredible ang mga US open model sa murang text planning. Idinadagdag na ngayon ng Thinking Machines ang native image at audio capability sa mas malawak na generalist level. Malaki pa rin ang Inkling Small sa pamantayan ng consumer hardware, ngunit meaningful na serving target ang 12B active, at inilalagay ng opisyal na benchmark table ito na kakaibang kalapit sa buong Inkling sa ilang reasoning at multimodal evaluation.

May mga paalala pa rin. Sinubukan namin ang hosted preview route, hindi ang local weights. Hindi kayang itakda ng isang screenshot ang OCR robustness, chart reasoning, multilingual UI performance, o pag-uugali sa ilalim ng image crops. Nakalampas din ng model ang account chevron at nabigo sa uncertainty instruction ng prompt.

## Mga tala sa deployment mula sa GLM run

Ang self-hosted side ay hindi isang one-command managed endpoint. Nag-deploy kami sa **RunPod Secure Cloud** gamit ang apat na NVIDIA RTX PRO 6000 Blackwell Server Edition GPU na may 96 GB bawat isa.

Sakop ng unang boot ang:

- pag-download ng 213 checkpoint file, humigit-kumulang 342 GB;
- pag-install ng maliliit na `glm52_vision` plugin mula sa checkpoint repository;
- pag-load ng humigit-kumulang 84.93 GiB ng weights bawat GPU;
- paglikha ng 508,955-token FP8 KV pool sa 250K maximum model length; at
- pag-compile at pag-warm ng custom NF3, MXFP8, sparse-attention, at collective kernels.

Tinanggihan ng prebuilt GHCR vision image ng publisher ang anonymous pulls sa aming run. Kaya ginamit namin ang public na `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` base runtime at ini-install ang vision plugin ng repository sa loob ng Pod. Pagkatapos maging healthy ang endpoint, inilantad nito ang isang standard OpenAI-compatible na `/v1/chat/completions` API.

Isinalba naming locally ang resulta, itinigil namin ang GPU workload, at binura ang benchmark Pod at ang 500 GB volume nito. Ito ay isang dedicated one-off deployment, kaya sinasadyang hindi namin ipinapakita ang bill ng setup nito na parang ito ay isang maihahambing na per-request model price.

## Ang paulit-ulit na kabiguan: confident completeness

Natapos ang parehong sagot sa:

```text
6) Unknowns: None.
```

Ngunit hindi kumpleto ang alinmang sagot. Pareho nilang nakalampas ang chevron ng email-chip, at nakalampas din ng GLM ang pulang border at focus state. Iyan ang eksaktong dahilan kung bakit hinihiling ng WebBrain vision prompt ang mga unknown: dapat alam ng isang planning agent kung kailan hindi tiyak ang isang visual interpretation.

Sa halip, tinreating ng mga model ang `Unknowns` bilang isang kahon na isasara. Mas delikado ang pag-uugali na iyon kaysa sa simpleng OCR miss dahil hindi nito binibigyan ng dahilan ang downstream planner na kros-checkin ang DOM o accessibility tree. Kaya dapat patuloy na pagsamahin ng isang production agent ang vision sa mga structured page read sa halip na treating ang isang confident screenshot caption bilang ground truth.

## Hatol

**Panalo ang Inkling Small sa frozen screenshot na ito.** Ginitab nito ang perpektong visible-text recall ng GLM, nakuhang mas marami sa error treatment, tamang nakuha ang focus state, at nagbalik nang mas mabilis sa route na aming sinubukan.

**Lumampas pa rin ang GLM-5.2 Vision sa consequential na test.** Isang third-party open derivative ang nagbigay sa isang text-first 744B-class backbone ng gumagana na screenshot understanding. Hindi kasing-precise sa biswal ng Inkling Small ang community hybrid dito, ngunit sapat itong tumpak para makatulong sa isang browser planner: eksaktong text, tamang layunin ng page, tamang error, tamang blocker, walang imbentang label.

Ang mas malawak na konklusyon ay nakakaengganyo sa parehong panig ng open-model ecosystem. Tunay nang nakakapagkompetisyon at native multimodal ang mga release ng Amerika. Lalong malakas—at lalong bukas—ang mga Chinese open backbone para maging plataporma ng mga kakayahan na hindi nilantad ng kanilang orihinal na API route. Lumiit ang agwat, ngunit mahalaga ang ruta: ang native multimodal training ang nagbigay ng mas mabuting sagot ngayon; ang open composition ang nagawang posible ang kakaibang sagot.

Mga hilaw na artifact:

- [Resulta ng Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Pagtataya ng Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Resulta ng GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Pagtataya ng GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Talaan ng deployment ng GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Limitasyon ng metodolohiya.</strong> Ang isang screenshot ay isang probe, hindi isang pangkalahatang vision benchmark. Kapaki-pakinabang ito dahil sabay na sinusubok ng fixture ang eksaktong OCR, form state, color-coded validation, semantic blockers, at isang maliit na actionable chevron. Maaaring baligtarin ng ibang page ang isang makitid na ranggo. Sinusuportahan ng resulta ang routing at mga susunod na test; hindi nito itinatag ang isang pandaigdigang multimodal hierarchy.
</div>
