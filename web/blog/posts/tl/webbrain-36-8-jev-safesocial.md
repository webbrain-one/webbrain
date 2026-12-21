---
title: >
  Dumating ang Jev at SafeSocial sa WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  Idinagdag ng WebBrain 36.8.0 ang Jev para sa opsyonal na mabilis na mga desisyon ng browser at ang SafeSocial, ang aming sariling 13.6 MB na lokal na image classifier ng Instagram. Sinasadyang halo-halo ang aming mga resulta: hindi pinabilis ng Jev ang aming mga workload, habang mahusay naman ang mas maliit na SafeSocial model para sa makitid nitong trabaho.
excerpt: >
  Idinagdag ng WebBrain 36.8.0 ang dalawang napakakaibang feature ng maliliit na model. Ang Jev ay isang classifier-plus-LLM na browser sidecar na hindi nagbigay ng makahulugang pagbilis sa aming mga pagsubok. Ang SafeSocial ay ang aming sariling pampublikong 13.6 MB na lokal na classifier na kahanga-hangang gumagana sa moment-to-moment na pag-filter ng Instagram.
titleTag: >
  Jev at SafeSocial sa WebBrain 36.8.0 - WebBrain Blog
ogTitle: >
  Dumating ang Jev at SafeSocial sa WebBrain 36.8.0
ogDescription: >
  Dalawang dagdag na maliliit na model, dalawang napakakaibang resulta: hindi pinabilis ng Jev ang aming mga browser-agent workload, samantalang ginagawang praktikal ng SafeSocial ang isang compact na lokal na Instagram filter.
twitterTitle: >
  Jev at SafeSocial sa WebBrain 36.8.0
twitterDescription: >
  Ang Jev ay isang classifier na may kasamang LLM sidecar. Ang SafeSocial ay isang 13.6 MB na lokal na Instagram image classifier. Ipinalabas namin ang pareho, at hindi pareho ang kwento ng performance.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Nagdadala ang WebBrain 36.8.0 ng dalawang opsyonal na feature na parehong gumagamit ng maliit na model upang manatiling nakatuon ang mas malaking sistema: tumutulong ang **Jev** sa pagpili ng browser operation, samantalang inuuri ng **SafeSocial** ang mga larawan ng Instagram sa iyong device. Parang mga bersyon ng ideyang ito sila. Sa praktika, nagturo sila sa amin ng kapaki-pakinabang na aral: mahusay ang isang maliit na model kapag makitid ang tanong, ngunit ang pagdaragdag nito sa pangkalahatang browser loop ay hindi awtomatikong nagpapabilis ng loop.
---

## Dalawang maliliit na model, dalawang napakakaibang trabaho

Madaling buod ang headline para sa 36.8.0: **Available na ang Jev at SafeSocial sa WebBrain.** Ang mas interesting na kwento ay na halos magkabaligtaran ang mga problemang sinosolusyunan nila.

Nakatabi ang Jev sa pangunahing browser agent. Tinitingnan nito ang isang may hangganan at istrukturadong view ng page, at maaari nitong i-classify ang susunod na supported na operasyon: click, fill, select, check, scroll, wait, o posibleng pagkumpleto. Nanatiling available ang mas malaking model para sa pag-iisip, visual input, mga kontrol na hindi supported, pagbuo ng teksto, at beripikasyon. Sa ibang salita, hindi kapalit na utak ang Jev. Ito ay isang mabilis na layer ng desisyon sa paligid nito.

Masyadong makitid ang SafeSocial. Tinitingnan nito ang isang larawan o video poster ng Instagram at sumasagot sa maliit na grupo ng mga tanong ng classification: mukhang romance at selos ba ito, luxury at status, travel and lifestyle, social FOMO, o ibang napiling kategorya ng social comparison? Kung tataas ang score sa naka-configure na threshold, maaaring i-blur, itago, pangitain, o magbigay ng babala ang WebBrain bago mo desisyunan kung ipapakita ang larawan.

Mahalaga ang pagkakaibang iyon. Hindi kailangan ng isang classifier na maunawaan ang buong task kung malinaw ang decision boundary. Karaniwang kailangan iyon ng isang browser agent.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Si Jev na nakatayo sa tabi ng isang mas malaking transformer classifier sa isang nakakatawang comparison meme" loading="lazy">
  <figcaption>Minsan ang maliliit na classifier ang eksaktong tamang tool. Minsan problema pa rin ng browser agent ang page.</figcaption>
</figure>

## Jev: isang classifier plus isang LLM

Ang pinakasimpleng paraan upang isipin ang aming Jev integration ay **classifier + LLM**.

Ipinapalit ang browser state sa isang compact na imbentaryo ng mga nakitang kontrol. Ini-classify ng Jev ang susunod na operasyon at, kung kinakailangan, ang target control mula sa imbentaryong iyon. Kung ang napiling operasyon ay pag-fill ng isang field, isang language model pa rin ang naghahanda ng text value. Kung nangangailangan ang page ng visual understanding, isang iframe, isang canvas, isang file upload, kahit anong keyboard widget, o isang aksyon sa labas ng supported na set, bumabalik sa pangunahing model ang WebBrain. Ang napiling target ay idinadagdag din sa observed na document state at tinitingnan muli bago ipatupad.

Kaakit-akit ang ayos na ito may dahilan: karamihan sa mga browser step ay hindi open-ended na pagsulat. Sa isang matatag na page, mas maliit na tanong ang "i-click ang nakikitang button na ito" kaysa sa "mag-reason sa buong browser transcript, tool schema, at screenshot, pagkatapos ay mag-emit ng valid na tool call." Masasagot ng isang specialist ang maliliit na tanong na iyon sa mas maliit na output space.

Pero kailangang bayarin ng sidecar ang pag-iral nito mismo. Kailangan pa ring obserbahan ng WebBrain ang page, buuin ang may hangganang state, gumawa ng Jev request, i-validate ang resulta, at desisyunan kung kailangan ang pangunahing model. Sa isang workflow na madalas magpalit ng page, humihingi ng screenshot, nangangailangan ng verification, o bumabalik sa pangunahing model, maaaring dominahan ng mga karagdagang step na iyon.

## Ang tapat na performance result

Dito naiiba ang aming karanasan sa excitement sa paligid ng mga Jev integration sa komunidad.

Inuulat ng [Browser Use Jev Ultrafast project](https://github.com/browser-use/jev-ultrafast) ang 25% mas mababang median task time sa isang maliit na matched na Google Flights comparison: mula 9.450 segundo hanggang 7.092 segundo. Inuulat din nito ang malaking pagbaba sa browser protocol calls, mula median na 1,092 hanggang 101. Kahanga-hangang malinaw ang [performance notes](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) sa mga hangganan: anim na magkabaligtad na run, isang task, isang Chrome profile, tatlong pares, at walang claim na ito ay isang malawak na agent benchmark. Hinahawakan ng [community discussion on X](https://x.com/Layton_Gott/status/2101031818413650111) ang parehong pundamental na pangako: maaaring maging lubos na mabilis ang mga browser agent dahil sa Jev kapag ang loop ay idinisenyo sa paligid ng mga indexed action at isang maliit na helper model.

Hindi namin nakuha ang performance gain na iyon mula sa Jev sa WebBrain.

Hindi ito claim na mabagal ang Jev, o na mali ang resulta ng Browser Use. Isang ulat ito tungkol sa aming workload at aming arkitektura. Sa WebBrain, madalas kailangang humawak ng pangunahing model ng higit pa sa malinis na action selection: mga screenshot, pagpapaliwanag ng page, mga value na nakadepende sa task, mga safety gate, pagbangon mula sa lumang page, completion evidence, at mga site na hindi kasya sa makitid na structured-control path. Kapaki-pakinabang ang Jev kapag maaari nitong tiyak na kunin ang isang maliit na supported na step. Hindi gaano kapaki-pakinabang kapag nabayad na ng sistema ang obserbasyon at kailangan pa rin agad ang pangunahing model pagkatapos.

Kaya ang kasalukuyang rekomendasyon ng 36.8.0 ay modeste: i-enable ang Jev kung gusto mong mag-experiment sa isang mabilis na action sidecar at may available na TypeSafe configuration, pero huwag itong i-on na inaasahan ang isang garantadong speed multiplier. Sukatin ang mga sarili mong task. Maaaring magbago ang resulta habang nagiging mas maigi ang state representation, fallback policy, at action coverage.

## SafeSocial: ang maliit na model na bagay sa tanong

Mas friendly ang performance story ng SafeSocial dahil sinasadyang maliit ang trabaho nito.

  Isang **opsyonal na lokal na multilabel image classifier** ito, hindi chat provider. Aming sariling model ang SafeSocial: binuo namin ang trigger classifier para sa social-comparison use case ng WebBrain, pagkatapos ay ini-public ito sa [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) para magamit din ng ibang proyekto. Ang pag-enable nito ay nagda-download nang isang beses ng isang 13.6 MB na EfficientNet-Lite0 model mula sa Hugging Face at pinapanatili ito sa browser. Tumatakbo sa device ang image classification. Naka-off ito by default, at gumagana lamang ito sa mga larawan ng Instagram at cover images ng video.

  Mahalagang pagkakaiba ito mula sa isang pribadong feature checkpoint. Amin ang browser integration, pero available ang model bilang isang standalone artifact. Kung nagbuo ka ng feed filter, browser extension, batch-analysis tool, o ibang local-first experiment, hindi mo kailangang ulitin ang WebBrain UI para subukan ang classifier. Magsimula sa [pampublikong SafeSocial model](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), pagkatapos ay gumawa ng sarili mong desisyon tungkol sa labels, thresholds, at presentation.

Idinisenyo ang kasalukuyang mga kategorya sa paligid ng mga social-comparison trigger:

- Romance at selos
- Social FOMO
- Luxury at status
- Travel at lifestyle
- Body and beauty comparison
- Achievement at tagumpay
- Popularidad
- Exclusivity at access

Pinipili mo kung aling mga kategorya ang may kahulugan sa iyo, inaaayos ang score threshold, at pinipili kung ano ang mangyayari sa isang match. Palaging maaaring ipakita ang isang na-filter na larawan. Hindi guarantee ng kaligtasan ang classifier; mga taya ng model ang kanyang mga score, at sinasadyang experimental ang feature.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Mga setting ng WebBrain SafeSocial na nagpapakita ng opsyonal na lokal na Instagram image classifier, mga kategorya, at score threshold" loading="lazy">
  <figcaption>Opt-in, naka-configure, at lokal ang SafeSocial pagkatapos ng isang-beseng model download.</figcaption>
</figure>

Mga 13.6 MB lang ang model, pero ang mahalagang bahagi ay hindi ang file size mismo. Ang mahalaga ay nagtatanong ang model ng isang bagay na maliit ang answer space, sa sandaling pumasok ang larawan sa feed mo. Hindi kailangan nitong sumulat ng talata, mag-navigate ng site, mag-infer ng multi-step goal, o magdesisyon kung kumpleto na ang task. Kailangan lang nitong magproduce ng sapat na kapaki-pakinabang na label nang mabilis.

Para sa mga moment-to-moment na desisyon sa Instagram, kahanga-hangang epektibo ang simpleng classifier sa aming mga kamay. Iyon ang klaseng resulta na gusto namin sa isang opsyonal na feature: maliit na maliit para balewalain kung hindi mo kailangan, lokal na lokal para manatili sa iyong device ang classification, at nakatuon na nakatuon para magpaliwanag kami ng ginagawa nito.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Feed ng Instagram na may larawang pinalambot ng SafeSocial at isang Show image button" loading="lazy">
  <figcaption>Kapag may tugmang napiling kategorya ang SafeSocial, pinapalambot ang larawan at maaari itong ipakita nang tahasan.</figcaption>
</figure>

## Bakit kapaki-pakinabang ang kontrast

Parehong halimbawa ang Jev at SafeSocial ng isang malawak na engineering instinto: i-route ang isang makitid na desisyon sa mas maliit na model sa halip na hilingin sa isang general-purpose model na gawin ang lahat.

Maigi ang instinto, pero magkaiba ang ekonomiya.

Para sa SafeSocial, pumapalit ang classifier sa isang desisyong kung hindi ay nangangailangan ng iyong atensyon. Tumatakbo ito sa gilid ng feed, na may nakatakdang set ng labels at isang lokal na model na maliit na maliit para i-download nang isang beses. Walang kailangang gisingin ang isang general na LLM para sa bawat larawan.

Para sa Jev, isinisingit ang classifier sa isang mas malaking agent loop. Maaari nitong babaan ang pasan ng pangunahing model, pero dinadagdag din nito ang isang remote na desisyon, isang state-extraction path, validation, at fallbacks. Dumadaan ito kapag mas maliit ang mga gastos na iyon kaysa sa reasoning work iniwasan nito. Natalo ito, o simpleng katumbas lang, kapag dominado ng visual reasoning, page transitions, o verification ang workflow.

Ito rin ang dahilan kung bakit hindi performance category ang "maliit na model" sa sarili nito. Ang mga tamang tanong ay:

1. Ano ang eksaktong decision boundary?
2. Gaano kadalas masasagot ng maliit na model ang tanong nang walang fallback?
3. Mas mura ba ang paghahanda at pag-validate ng input nito kaysa sa trabaho na pumapalit ito?
4. Ano ang mangyayari kapag hindi ito tiyak?

May malinaw na sagot ang SafeSocial sa lahat ng apat ngayon. Aktibo pa ring experiment ang Jev para sa aming mas malawak na browser-agent workload.

## Ano ang aasahan sa 36.8.0

Opsyonal ang parehong feature.

Gamitin ang Jev kung gusto mong subukan ang classifier-plus-LLM na browser path sa mga sarili mong task. Panatilihing responsibilidad ng pangunahing model ang mga bahaging nangangailangan ng reasoning, visual understanding, hindi supported na kontrol, at malayang completion checks.

Gamitin ang SafeSocial kung gusto mo ng naka-configure na buffer laban sa napiling mga tema ng Instagram comparison. Naka-disable ito sa simula, idina-download ang maliit na model nito lang kapag inihanda mo ito, nag-classify nang lokal, at pinapayagan kitang ipakita ang kahit anong na-filter nito.

Ang mas malaking aral mula sa release na ito ay kaayaayang hindi glamorosa: ipinalabas namin ang parehong feature, sinukat nang tapat, at nakakuha ng dalawang magkaibang sagot. Maaaring maging mas mabilis ang Jev para sa WebBrain habang nagiging mas makitid ang path at mas marami sa browser loop ang maaaring servisuhan ng mga istrukturadong desisyon. Naipapakita na ng SafeSocial kung gaano kalayo ang marating ng isang simpleng, nakatuon na classifier kapag sapat na maliit ang tanong.

Magandang simula iyon.

Mga tag: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
