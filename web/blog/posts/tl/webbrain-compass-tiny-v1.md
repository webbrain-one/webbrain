---
title: >
  Ipinapakilala ang WebBrain Compass Tiny: Compact tool routing na laki-edge para sa WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  Ang WebBrain Compass Tiny v1 ay isang private preview ng 2.6B model na ginawa para sa Compact tool loop ng WebBrain. Sa aming unang routing suite, ginagabayan nito ang Qwen3.6-35B-A3B sa pagsunod sa pangalan ng tool at tinalo ang lokal na LFM2.5 base model na pinag-aralan ng walong routing outcome, sa laki na nilalayon para sa edge deployment.
excerpt: >
  Ang 2.6B model ay hindi pumapalit sa 35B model sa pangkalahatang pag-iisip. Ngunit sa loob ng makitid, production-shaped na Compact routing loop ng WebBrain, naabot ng Compass Tiny v1 ang parehong pagsunod sa pangalan ng tool tulad ng Qwen3.6-35B-A3B at tinalo ang katugma nitong lokal na base model ng walong routing outcome.
titleTag: >
  Ipinapakilala ang WebBrain Compass Tiny v1 - WebBrain Blog
ogTitle: >
  WebBrain Compass Tiny v1: Compact browser-tool routing sa edge
ogDescription: >
  Unang sulyap sa 2.6B Compact model preview ng WebBrain, sa benchmark ng tool routing nito, at sa kailangan para sa isang open-weights release.
twitterTitle: >
  WebBrain Compass Tiny v1: Compact model na laki-edge
twitterDescription: >
  Ginagabayan ng Compass Tiny v1 ang 35B Qwen model sa WebBrain Compact tool-name routing. Mas maraming test at trabaho sa v1.1/v2 ang darating.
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
  **Ang WebBrain Compass Tiny v1 ay ang aming unang model na laki-edge na ginawa para sa Compact browser-tool loop.** Hindi namin ipinagmamalaki na ang 2.6B parameter ay katumbas ng 35B model sa pangkalahatang pag-iisip. Ang ipinapakita ng unang suite na ito ay mas makitid: isang nakatuon, grounded na routing policy ang maaaring magpakapakiaki ng maliliit na model sa loob ng tunay na browser agent. Ginagabayan ng Compass ang Qwen3.6-35B-A3B sa pagpili ng inaasahang pangalan ng tool, at tinalo nito ang LFM2.5-2.6B base model na pinag-aralan ng walong routing outcome. Ang Qwen3.8-27B ay nananatiling lider sa kalidad kung saan angkop ang gastos at footprint nito.
---

## Ang maikling bersyon

Ang Compass Tiny v1 ay private preview sa kasalukuyan. Inihahanda namin ang isang open-weights release upang ma-download at magana ito nang lokal, kapag tapos na ang natitirang pagsusuri sa release, pinagmulan, at packaging. Hanggang hindi pa tapos ang trabahong iyon, hindi ito pampublikong download, at ang artikulong ito ay hindi isang anunsyo ng release.

Na-tune ang model para sa tatlong Compact na pag-uugali sa WebBrain:

1. Sumagot o magtanong ng paglilinaw kapag iyan ang makatarungang susunod na hakbang.
2. Maglabas ng grounded Compact tool call kapag sinusuportahan ng konteksto ng page.
3. Mag-abstain o mag-escalate kapag hindi makatarungan ang direktang pagpapatupad.

Mas makitid iyan kaysa "maging mas matalinong model sa lahat," at ang pagkamakitid ang punto. Kailangang pumili ang isang browser agent ng susunod nitong aksyon mula sa isang limitadong toolset.

## Ang aming sinusukat

Ginamit namin ang kasalukuyang Compact Chrome suite: 100 first-action case at 100 stateful scenario. Labindalawang isa sa mga scenario ay sinasadyang wala sa saklaw ng Compact, kaya hindi kasama sa denominator ng kalidad ng scenario. Naiiwan ang 89 na niresahang scenario.

Ang talahanayan ay nag-uulat ng dalawang magkaibang senyas. Ang eksaktong reference action ay nangangahulugang tumugma ang tool at mga argumento sa canonical na susunod na aksyon. Ang inaasahang pangalan ng tool ay nagbibigay-puri sa model para sa pag-abot sa tamang tool kahit magkaiba ang mga argumento, na sumusukat sa routing kaysa sa natapos na browser task.

Ang canonical na susunod na aksyon ay isinulat ng Sonnet. Gumagana ito bilang reference sa regression, hindi bilang oracle para sa bawat makatwirang live-browser strategy: isang maingat na model ay maaaring magsiyasat bago i-click nang direkta. Tandaan iyan kapag binabasa ang column ng eksaktong reference.

| Model | Parameters | Structured call sa unang turn | Eksaktong reference action (sa 89) | Inaasahang pangalan ng tool (sa 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (lokal) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Kaya hindi tatalo ng Compass ang 35B model sa mahigpit na reference. Ginagabayan nito ito sa routing ng pangalan ng tool sa Compact suite na ito. Nakapagtalikod din ito ng 30 inaasahang pangalan ng tool outcome higit sa 9B Qwen at walo higit sa lokal na LFM base model. Para sa model na nilalayong tumakbo malapit sa edge ng produkto, kung saan ang laki, VRAM, latency, at controllability ay kasinghalaga ng hilaw na pangkalahatang kakayahan, magandang posisyong simula iyan.

## Ang kontroladong paghahambing ng base model

Ang row ng base model ang pinakamahalagang paghahambing para sa amin. Iserbisyo namin nang lokal ang naka-pin na `LiquidAI/LFM2.5-2.6B` base revision sa pamamagitan ng parehong bersyon ng vLLM, LFM2 parser, tokenizer, BF16 precision, 32K context window, Compact prompt, tools, at benchmark harness na ginamit namin para sa Compass.

Naglabas ang base model ng 80 structured call sa unang turn, apat na eksaktong reference scenario action, at 34 inaasahang pangalan ng tool outcome. Naglabas ang Compass ng 81, apat, at 42. Sa sinasadyang makitid na pagsukat na ito, pinapanatili ng fine-tune ang bilang ng eksaktong reference kung saan ito nasa dati at nagdadagdag ng walong inaasahang Compact routing outcome.

Ito ay isang limitadong resulta at mas gusto naming iulat ito gayon. Hindi gumagawa ang Compass ng malawak na laktaw sa pangkalahatang intelihensiya higit sa base nito. Ang pagsasanay na partikular sa WebBrain ay gumalaw sa routing policy ng susunod na aksyon patungo sa direksyong gusto namin, nang hindi ginagawang mas malaki ang model.

## Kung saan nananalo pa ang mas malalaking model

Ang Qwen3.8-27B ang pinakamahusay na model sa paghahambing na ito kung katanggap-tanggap ang budget at deployment footprint nito. Mayroon itong pinakamataas na eksaktong reference score, naglalabas ito ng tool call sa unang turn halos tuwid, at natapos nito ang mga scenario nang mabilis sa run na ito.

Hindi nakaposisyon ang Compass bilang kapalit ng klaseng iyon. Mas maliit ang claim: kayang pangasiwaan ng 2.6B specialist ang isang mabuting nakasaklaw na WebBrain Compact decision, kaya hindi na kailangang dumaan sa mas malaking planner ang bawat mababang panganib na hakbang ng browser.

Ang Qwen3.6-35B-A3B ay mahalagang reference point din, at ang pagkakapareho nito sa Compass sa inaasahang pangalan ng tool ay hindi dapat mababasa bilang pagkakapantay ng pangkalahatang intelihensiya. Patunay ito ng task specialization. Walang sinasabi ito tungkol sa malawak na pag-iisip, coding, kaalaman, multilingual na lawak, o maaasahang browser sa mahabang panahon.

## Ano ang susunod

Ngayon pa lang nagsisimula ang pagtataya. Idinadagdag namin ang mas maraming browser surface, mas mahahabang trajectory, pagbangon sa tool result, naka-calibrate na pag-uugali ng escalation, at mas malawak na multilingual case.

Nasa roadmap na isinasagawa ang Compass v1.1 at sa bandang huli ang v2, na may mas maraming data, mas targeted na pagtataya, at mas malinaw na release artifact. Kung matupad ang trabahong iyon, magiging open-weights na opsyon ang private preview na ito para sa mga team na gustong WebBrain-native Compact behavior nang hindi dinadala ang bawat aksyon sa malaking cloud model.

## Mga tala sa reproducibility

Ang bawat model sa talahanayan ay tumakbo laban sa parehong Compact Chrome harness at parehong structured tool schema. Humahawak ang runner ng susunod na response at hindi isinasagawa ang aksyon ng browser, kaya mga routing metric ang mga numerong ito kaysa sa end-to-end success rate. Nagbabago ang provider route, pag-uugali ng sampling, at model revision sa paglipas ng panahon, kaya basahin ito bilang dated benchmark snapshot kaysa sa permanenteng leaderboard.

Mga tag: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights
