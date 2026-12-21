---
title: >
  Ipinakilala ang WebBrain Compass Tiny: Compact tool routing na sukat-edge para sa WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  Ang WebBrain Compass Tiny v1 ay isang private preview ng 2.6B model na ginawa para sa Compact tool loop ng WebBrain. Sa unang routing suite namin, katumbas nito ang Qwen3.6-35B-A3B sa pagsunod sa pangalan ng tool, at tinalo nito ang local LFM2.5 base model na pinagtuunan ng training ng walong routing outcome, sa sukat na nakadisenyo para sa edge deployment.
excerpt: >
  Ang 2.6B model ay hindi pumapalit sa 35B model sa pangkalahatang pag-iisip. Ngunit sa makitid, production-shaped na Compact routing loop ng WebBrain, umabot ang Compass Tiny v1 sa parehong pagsunod sa pangalan ng tool tulad ng Qwen3.6-35B-A3B at tinalo ang katugma nitong local base model ng walong routing outcome.
titleTag: >
  Ipinakilala ang WebBrain Compass Tiny v1 - WebBrain Blog
ogTitle: >
  WebBrain Compass Tiny v1: Compact browser-tool routing sa edge
ogDescription: >
  Unang sulyap sa preview ng 2.6B Compact model ng WebBrain, sa benchmark ng tool-routing nito, at sa kailangan para sa isang open-weights release.
twitterTitle: >
  WebBrain Compass Tiny v1: Compact model na sukat-edge
twitterDescription: >
  Katumbas ng Compass Tiny v1 ang 35B Qwen model sa WebBrain Compact tool-name routing. Darating pa ang mas maraming test at ang gawaing v1.1/v2.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang WebBrain Compass Tiny v1 ang aming unang model na sukat-edge na ginawa para sa Compact browser-tool loop.** Hindi namin idineklara na ang 2.6B parameter ay katumbas ng 35B model sa pangkalahatang pag-iisip. Ang ipinapakita ng unang suite na ito ay mas makitid: ang isang nakatuon at grounded na routing policy ay maaaring gumawa ng kapaki-pakinabang na maliit na model sa loob ng tunay na browser agent. Katumbas ng Compass ang Qwen3.6-35B-A3B sa pagpili ng inaasahang pangalan ng tool, at tinalo nito ang LFM2.5-2.6B base model na pinagtuunan ng training ng walong routing outcome. Ang Qwen3.8-27B ang nananatiling pinuno sa kalidad kung saan angkop ang gastos at footprint nito.
---

## Ang maikling bersyon

Ang Compass Tiny v1 ay isang private preview sa kasalukuyan. Inihahanda namin ang isang open-weights release upang ma-download at ma-run ito nang locally, kapag tapos na ang mga natitirang pagsusuri sa release, provenance, at packaging. Hanggang hindi matapos ang gawaing iyon, hindi ito pampublikong download, at hindi ito isang anunsyo ng release.

Naka-tune ang model para sa tatlong Compact na pag-uugali sa WebBrain:

1. Sumagot o magtanong ng paglilinaw kapag iyon ang makatarungang susunod na hakbang.
2. Maglabas ng grounded Compact tool call kapag sinusuportahan ng konteksto ng pahina.
3. Mag-abstain o mag-escalate kapag ang direktang pag-execute ay hindi makatarungan.

Mas makitid ito kaysa "maging mas matalinong model sa lahat," at ang pagkakamakitid ang punto. Kailangang pumili ang isang browser agent ng susunod na aksyon mula sa isang constrained na toolset.

## Ang aming sinukat

Pinatakbo namin ang kasalukuyang Compact Chrome suite: 100 kaso ng unang aksyon at 100 stateful na senaryo. Sinasadyang wala sa saklaw ng Compact ang labing-isa sa mga senaryo, kaya sila ay hindi kasama sa denominator ng kalidad ng senaryo. Ibig sabihin, may 89 nire-score na senaryo.

Nag-uulat ang talahanayan ng dalawang magkaibang signal. Ang exact reference action ay nangangahulugang tumugma ang tool at ang mga argumento sa canonical na susunod na aksyon. Ang expected tool name ay nagbibigay ng kredit sa model para sa pag-abot sa tamang tool kahit magkaiba ang mga argumento, na sumusukat sa routing kaysa sa isang nakumpletong browser task.

Isinulat ng Sonnet ang canonical na susunod na aksyon. Nagagamit ito bilang regression reference, hindi bilang oracle para sa bawat makatarungang live-browser strategy: maaaring imbestigahan ng isang maingat na model ang isang bagay bago ito i-click nang direkta. Tandaan iyon kapag binabasa ang column ng exact-reference.

| Model | Mga parameter | Structured call sa unang turn | Exact reference action (sa 89) | Expected tool name (sa 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| Base model na LFM2.5-2.6B (local) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Kaya hindi tatalo ng Compass ang 35B model sa mahigpit na reference. Katumbas ito nito sa tool-name routing sa Compact suite na ito. Nakapag-iwan din ito ng 30 expected-tool-name na resulta sa itaas ng 9B Qwen at walo sa itaas ng local LFM base model. Para sa isang model na nilalayong tumakbo malapit sa edge ng produkto, kung saan ang sukat, VRAM, latency, at controllability ay kasing-halaga ng hilaw na pangkalahatang kakayahan, magandang simula iyon.

## Ang kontroladong paghahambing ng base model

Ang row ng base model ang pinakamahalaga sa aming paghahambing. Ibinigay namin ang naka-pin na base revision na `LiquidAI/LFM2.5-2.6B` nang locally sa pamamagitan ng parehong bersyon ng vLLM, LFM2 parser, tokenizer, BF16 precision, 32K context window, Compact prompt, tools, at benchmark harness na ginamit namin para sa Compass.

Naglabas ang base model ng 80 structured call sa unang turn, apat na exact-reference na aksyon ng senaryo, at 34 expected-tool-name na resulta. Naglabas ang Compass ng 81, apat, at 42. Sa sinasadyang makitid na pagsukat na ito, iniwan ng fine-tune ang bilang ng exact-reference kung saan ito nasa dati at nagdagdag ng walong expected Compact routing na resulta.

Ito ay isang bounded na resulta at mas gusto naming iulat ito gayon. Hindi gumagawa ang Compass ng malawak na tatalon sa pangkalahatang katalinuhan kumpara sa base nito. Ginagalaw ng training na partikular sa WebBrain ang routing policy sa susunod na aksyon sa direksyong nais namin, nang hindi ginagawang mas malaki ang model.

## Kung saan nananalo pa ang mas malalaking model

Ang Qwen3.8-27B ang pinakamahusay na model sa paghahambing na ito kung tanggap ang budget at deployment footprint nito. Mayroon itong pinakamataas na exact-reference na score, naglalabas ito ng tool call sa unang turn halos tuwing beses, at mabilis nitong nakumpleto ang mga senaryo sa pagtakbo na ito.

Hindi inilalagay ang Compass bilang kapalit ng ganitong klase. Mas maliit ang claim: kayang pangasiwaan ng isang 2.6B na specialist ang isang mabuti na naka-scope na desisyong WebBrain Compact, kaya hindi na kailangang dumaan sa isang mas malaking planner ang bawat mababang panganib na hakbang ng browser.

Mahalagang reference point din ang Qwen3.6-35B-A3B, at hindi dapat sobrang basahin ang pagkakahiwalay nito sa Compass sa expected tool name bilang pagkakapantay ng pangkalahatang katalinuhan. Patunay ito ng task specialization. Walang sinasabi ito tungkol sa malawak na pag-iisip, coding, kaalaman, multilingual na lawak, o long-horizon na reliability ng browser.

## Ano ang susunod

Nagsisimula pa lang ang pagtataya. Idinadagdag namin ang mas maraming browser surface, mas mahahabang trajectory, tool-result recovery, calibrated na escalation behavior, at mas malawak na multilingual na kaso.

May Compass v1.1 at sa huli v2 ang aktibong roadmap, kasama ang mas maraming data, mas targeted na pagtataya, at mas malinaw na release artifact. Kung matupad ang gawaing iyon, magiging isang open-weights na opsyon ang private preview na ito para sa mga team na nais ang WebBrain-native na Compact behavior nang hindi ipinapasa sa malaking cloud model ang bawat aksyon.

## Mga tala sa reproducibility

Ang bawat model sa talahanayan ay tumakbo laban sa parehong Compact Chrome harness at sa parehong structured tool schema. Kinukuha ng runner ang susunod na response at hindi niya isinatupad ang aksyon ng browser, kaya mga routing metric ang mga numerong ito kaysa sa end-to-end na success rate. Nagbabago ang provider route, sampling behavior, at model revision sa paglipas ng panahon, kaya basahin ito bilang isang dated na benchmark snapshot kaysa sa isang standing leaderboard.

Mga tag: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
