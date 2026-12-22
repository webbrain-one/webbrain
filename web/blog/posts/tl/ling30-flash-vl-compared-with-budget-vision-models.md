---
title: Ling 3.0 Flash VL kumpara sa mga budget vision model
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Nakakuha ang Ling 3.0 Flash VL ng 65 sa 100 browser screenshot para sa $0.0054 sa OpenRouter, kumpara sa anim na budget Qwen vision model gamit ang parehong mga imahe, prompt, at naka-archieve na rubric.
excerpt: Mas mura ang Ling kaysa sa bawat budget Qwen reference sa aming mga naka-save na run, na may 65 strict pass at 3.57-segundong mean latency. Nalalabas pa rin ang reasoning sa kabila ng mga disabling kwargs, at 22 response ang umabot sa output limit.
titleTag: Ling 3.0 Flash VL kumpara sa mga budget vision model - WebBrain Blog
ogTitle: Ling 3.0 Flash VL kumpara sa mga budget vision model
ogDescription: Isang tunay na 100-screenshot na pagsubok laban sa anim na budget Qwen reference. Parehong production input at grader, may petsang serving result, at hilaw na OpenRouter evidence.
twitterTitle: Ling 3.0 Flash VL laban sa mga budget Qwen vision model
twitterDescription: 65 strict pass, 3.57-segundong mean latency, at $0.0054 na bill para sa 100 screenshot. Matibay na presyo, may mga paalala sa reasoning at output format.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Tinapos ng Ling 3.0 Flash VL ang aming 100-screenshot na browser-vision test na may 65 strict pass, 88.1% na mean rubric score, at isang iniulat na bill na $0.0054 lang.** Ang 3.57-segundong mean latency nito ay nahuhulga sa pagitan ng dalawang pinakamalakas na budget Qwen vision reference: 30B-A3B Instruct sa 2.23 segundo at 32B Instruct sa 4.61 segundo. Ang Ling ang pinakamurang sinusukang run sa kumparatong ito, ngunit kailangang bigyang-pansin ang output budget at response format nito.

## Sa pagkakataong ito, tunay na screenshot

Ang aming naunang [kumparasyon ng Ling 3.0, Nex, at MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) ay sumubok sa text-only planner calls. Dito, tumatanggap ang Ling ng **100 tunay na 1280×720 screenshot** sa pamamagitan ng `image_url`, nang walang accessibility tree o kinuhang teksto ng pahina. Ang gawain ay ilarawan ang kasalukuyang viewport para sa planning agent ng WebBrain. Hindi namin hinihiling na pumili ito ng mga tool o magsagawa ng mga aksyon ng browser.

Inilalarawan ng [model card ng inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) ang isang native na image/video model na may **124B kabuuang parameter, 5.5B aktibo bawat token**, at hanggang 256K context. Sinusuportahan ng [route ng OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) ang visual input. Ang maliit na bilang ng aktibo ay concern sa per-token compute; hindi nito ginagawang model na 5.5B na i-load nang lokal.

Inihahambing namin ito sa anim na model sa aming [budget Qwen vision benchmark](/blog/qwen-budget-vision-openrouter). **Ang Ling lang ang bagong nasubok noong Oktubre 7; nananatili ang mga Qwen response sa kanilang mga run noong Agosto 22.** Ginamit namin ang parehong mga imahe, production prompt, tanong, at grader. Tinitingnan ng ulat ang bawat image hash, beripikahin ang prompt/scorer/question/rubric bytes laban sa Agosto Git revision, at ginagawa muli ang lahat ng **600 historical case score nang eksakto**.

Ang bawat request ay gumagamit ng hiwalay na system at user message, **temperature 0**, **max_tokens 800**, streaming usage, at ang orihinal na `enable_thinking: false`, `think: false`, at `thinking: false` chat-template kwargs. Naka-fixed ang teksto ng user; hindi ipinapadala ang case-specific focus question. Pinananatili namin ang provider auto-routing at gumamit ng concurrency na dalawa. Ang lahat ng 100 Ling response ay galing sa **Novita**, nang walang API error o retry. Ang isang hiwalay na one-image preflight ay naka-archieve ngunit hindi kasama sa ranking at sa 100-case bill.

## Pitong model, isang screenshot contract

Hinihiling ng production prompt ang anim na seksyon: layunin ng pahina, eksaktong nakikitang string, estado ng input, state signal, blocker, at hindi alam. Pinagsasama ng orihinal na deterministic grader ang weighted fact check at isang proportional na section-structure score. Ang strict pass ay umabot sa case threshold at nakapasa sa bawat critical check. **Ang anim na kumpletong seksyon ay sinusukat nang hiwalay, sa halip na maging isang independent na hard pass gate.** Mga rubric pass ang ito, hindi kumpletong browser task o human judgment ng pangkalahatang visual intelligence.

| Model | Petsa ng run | Strict pass / 100 | Mean rubric | Mean latency | Completion token | Iniulat na gastos / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | Agosto 22 | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | Agosto 22 | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | Agosto 22 | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | Oktubre 7 | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | Agosto 22 | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | Agosto 22 | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | Agosto 22 | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Natapos ng Ling ang apat na pass sa likod ng 32B Instruct at tatlo sa likod ng 30B-A3B Instruct, habang tinalo ang parehong Qwen thinking variant sa strict-pass count at mean latency. Laban sa 32B, parehong nakapasa ang dalawang model ng 58 screen; ang Ling lang ang nakapasa ng pito at ang Qwen lang ay nakapasa ng labing-isa. Laban sa 30B-A3B Instruct, ang katumbas na bilang ay 58, pito, at sampu. Ang maliliit na agwat na ito ay galing sa isang run bawat model at magkakaibang serving date; hindi ito nagtatayo ng matatag na statistical ranking.

Gumagamit ang talahanayan ng **aktwal na isinangguning `usage.cost`**, na may 100 numerikong cost record bawat model. Ang pagsusuri muli sa mga historical file ay nagbibigay ng **$0.07214 para sa Qwen3.5-35B-A3B**, sa halip na ang $0.099 ng mas naunang post, at **$0.50678 para sa lahat ng anim na Qwen run**. Ginagamit ng kumparatong ito ang mga maaaring gawing muli na hilaw bill na iyon. Ang lahat ng latency sa talahanayang ito ay mean, hindi median.

## Nabubuhay ang reasoning sa mga disabling kwargs

Sakop ng bill ng Ling ang **120,800 prompt token** at **51,778 completion token**, kabilang ang **33,885 iniulat na reasoning token**. Ang lahat ng 100 response ay nag-uulat ng reasoning usage sa kabila ng thinking-disabling kwargs ng request. Kaya hindi namin ito maituturing na epektibong non-thinking run. Dinodokumento ng model card ang `enable_thinking: false` para sa direct serving, ngunit ang pagpadala nito sa route na ito ay hindi nagtanggal sa iniulat na reasoning.

Ibinaalik ng route ang **22 response na may `finish_reason: "length"`**. May kahulugan ito sa ilalim ng 800-token budget: minsan nabibiguan ng sinusukang configuration na maghatid ng maiiksing final description na inaasahan ng planner. Hindi namin itinaas ang cap o binago ang reasoning control para sa Ling, dahil magbabago nito ang protocol kumpara sa mga naka-save na Qwen run. Ang isang hiwalay na run na may beripikadong reasoning control o mas malaking budget ay maaaring sumukat ng ibang configuration; hindi hinuhulaan ng mga resultang ito ang kanyang score.

Pinapakita ng case **046** ang pagkakaiba. Ang screenshot ay may upload-failure toast na nagsasabing “Upload failed” at “Network connection lost.” Kinikilala ng Ling ang mga string na iyon sa loob ng mahabang analysis/drafting response, pagkatapos ay umabot sa limit bago magprodyus ng hinihiling na state-signals section. Nakakuha ito ng **33.3%** at nabigo sa critical toast check. Nakita nito ang naaangkop na ebidensya, ngunit hindi ito dinala sa seksyon na tinitingnan ng grader.

May limitasyon din ang grader. Sa **case 021**, inilalarawan ng Ling ang pahina bilang “Sign-in page” at tama na itinatala ang Atlas heading at control. Tinatanggap ng naka-archieve na purpose check ang “sign in” o “login,” ngunit hindi ang hyphenated na baybay, kaya minamarkahan ito ng critical failure. Iniwan namin ang Agosto rubric na hindi binago para sa bawat model at ipinapakita ang halimbawang ito upang malinaw ang literal na pagtutugma ng score. Hindi ito direktang sukat ng kung gaano kadalas nauunawaan ng model ang login screen.

Nakikita ng section parser ang lahat ng anim na numbered section sa **98 response**; walang output na empty. Maaaring kahawig ng numbered analysis ang istrukturang iyon, kaya ang section coverage lamang ay hindi nagsasagawa ng tamang formatting. Gumagamit ang scoring ng final `content`; pinananatili ng bagong raw stream ang hiwalay na reasoning evidence. Ang historical `reasoningChars: 0` field ay sumasalamin sa stream-field convention ng lumang runner, hindi patunay na walang naganap na reasoning.

## Saang nagkakaiba ang mga visual result

Strict-pass rate ayon sa hirap, na may 20 screenshot sa bawat band:

| Antas | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Madali | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basic | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermediate | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Advanced | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Challenging | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Matatag ang Ling sa advanced screen, pagkatapos ay bumababa sa sampung pass sa challenging band. Mas partikular na ipinapakita ng kategorya ang lakas at kahinaan; may limang case lang ang bawat isa, kaya ang isang result ay nagbabago ng rate ng dalampung punto.

| Kategorya | Pass ng Ling / 5 | Pinakamataas na pass ng indibidwal na Qwen / 5 |
| --- | ---: | ---: |
| OCR sa maraming wika | **3** | 2 |
| Kalendaryo | 5 | 5 |
| Pagbabasa ng chart | 5 | 5 |
| Validation ng form | 1 | 1 |
| Modal overlay | 0 | 1 |
| Consent banner | 2 | 5 |
| Occlusion at contrast | 2 | 5 |

Ang multilingual OCR ang pinakamalinaw na kategoryang bentahe ng Ling sa maliliit na corpus na ito. Itinutugma nito ang perpektong resulta sa kalendaryo, chart, talahanayan, at kanban, ngunit hindi nilulutas ang karaniwang overlay at validation failure ng budget tier. **Ang lahat ng labing-walong screenshot na nabigo sa bawat Qwen model ay nabigo rin sa Ling.** Ang pitong natatanging pass nito laban sa alinmang nangungunang Qwen reference ay nangyayari sa ibang lugar; ang pagdaragdag ng Ling ay hindi nag-aalis sa kinabahaging failure set na iyon.

## Napakura, may isang tanong sa configuration

Gumagamit ang lahat ng Ling response sa nakuha na promotional rate ng Novita noong Oktubre 7: **$0.021/M input, $0.0616/M output, at $0.0042/M cached input**, inaanunsyo bilang 72% diskwento. Ini-uulat ng usage ang **20,480 cached prompt token**, o **17.0%** ng kabuuang prompt. Kaya ang naobserbahang bill ay sumasalamin sa parehong promosyon at state ng cache na ito. Hindi ito garantiya sa presyo sa hinaharap o isang uncached speed test.

Sa sinusukang bill, ang 1,000 katumbas na screenshot ay magkakahalaga ng humigit-kumulang **$0.054**, sa palagay na pareho ang token usage, rate, at kundisyon ng cache. Ito ay halos apat na beses na mas mura kaysa sa naka-save na 32B Instruct run at 4.5 beses na mas mura kaysa sa 30B-A3B Instruct. Ang matagumpay na request ng Ling ay may **3.46-segundong median** at **4.88-segundong p95**, habang pinananatili ng buong talahanayan ang mean para sa pagkakahambing.

Para sa eksaktong production contract na ito, pinananatili ng Qwen3-VL-30B-A3B Instruct ang mas magandang sinusukang kombinasyon ng strict pass at latency. Nag-aalok ang Ling ng mas mababang bill na may kompetitibong pass, ngunit nangangailangan ng malinaw na atensyon sa reasoning control, clipping, at output validation. Ang mababa nitong presyo ay nagpapahalaga sa follow-up na iyon; nakatatag na ng kasalukuyang run ang isang kapaki-pakinabang na budget vision result nang hindi idineklara na optimal ang serving configuration.

## Mga hilaw na resulta at ang paggawa muli

Sakop ng [100 hilaw na Ling case at buod](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) ang final text, kumpletong raw SSE stream, usage, provider, finish reason, latency, prompt metadata, at image hash. Naka-commit din ang [hiwalay na preflight](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production). Nananatili ang screenshot sa kinabahaging corpus; wala ang credential at authorization header.

Nilalaman ng [kumparasyon at audit artifact](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) ang lahat ng pitong row, case-level pass difference, naka-archieve na rubric, fixture/source hash, endpoint metadata, at ang historical regression check. Inilapat ang hindi binagong grader sa lahat ng 700 naka-score na screenshot.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Para sa bagong live run, itakda ang `VISION_PROBE_KEY` sa process environment at pumili ng bagong tag upang manatiling buo ang mga naka-commit na response:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Mga tag: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
