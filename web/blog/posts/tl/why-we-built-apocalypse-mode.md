---
title: >
  Kailangan ng mundo ang offline access. Kaya ginawa namin ang Apocalypse Mode.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Maaaring mawala ang internet dahil sa sakuna, digmaan, pagkabigo ng imprastraktura, at mga hindi inaasahan. Pinapanatili ng Apocalypse Mode ng WebBrain ang lokal na AI, Wikipedia, at mga praktikal na sanggunian na handa sa browser.
excerpt: >
  Parang permanente ang internet hanggang sa hindi na ito ganun. Nihahanda ng Apocalypse Mode ang isang self-contained na lokal na core—mga modelo ng teksto at bisyon na WebGPU, offline Wikipedia, at Emergency Box na puno ng praktikal na dokumento—bago mawala ang koneksyon.
titleTag: >
  Bakit Namin Ginawa ang Apocalypse Mode para sa Offline Access - WebBrain Blog
ogTitle: >
  Kailangan ng mundo ang offline access. Kaya ginawa namin ang Apocalypse Mode.
ogDescription: >
  Maghanda ng lokal na AI, offline Wikipedia, at mga praktikal na sanggunian bago kunin ang network ng mga sakuna, digmaan, pagkabigo ng imprastraktura, o mga hindi inaasahan.
twitterTitle: >
  Bakit ginawa ng WebBrain ang Apocalypse Mode
twitterDescription: >
  Lokal na WebGPU inference, offline Wikipedia, at Emergency Box—na-download bago maging problema ang network.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Parang permanente ang internet hanggang sa hindi na ito ganun.** Pinuputol ng sakuna ang kuryente at fiber. Pinag-iisa ng digmaan ang isang rehiyon. Binabaran ng pamahalaan ang access. Binabaha ng bagyo ang data center. Napuputol ang cable, napapabayaan ang provider, o nawawalan lang ng inaasahang connection ang isang karaniwang pamilya. Hindi nagbobook ng appointment ang hindi inaasahan—at hindi dapat mawala kasama ang signal ang kapaki-pakinabang na kaalaman.
---

## Malakas ang network, ngunit hindi garantisado

Tahimik na pinapalagay ng modernong software na laging sasagot ang network. Nakatira ang mga dokumento natin sa cloud. Remote ang mga search box natin. Pinapadala ng mga AI assistant natin ang bawat tanong sa isang data center. Kahit ang simpleng materyales ng sanggunian ay madalas nakabalot sa application na nagiging walang lamang shell kapag hindi maabot ang mga server nito.

Karamihan sa mga araw, maginhawa ang disenyong iyon. Sa pinakamasasamang araw, ito ay iisang punto ng kabiguan.

Ang mga sakuna at digmaan ang pinakamatalim na halimbawa, ngunit hindi sila ang tanging mga ito. Maaaring mawala ang koneksyon habang naglalakbay, sa mga rural na lugar, pagkatapos ng pinsala sa imprastraktura, sa ilalim ng sensura, o dahil kaya-wala ng isang sambahayan ang maaasahang connection. Minsan ang kabiguan ay tumatagal ng ilang minuto. Minsan ay mas matagal pa. Anuman ang dahilan, ang access sa pundamental na kaalaman at mga tool ng pag-iisip ay hindi dapat nakadepende nang buo sa aktibong account, malusog na route, at sa computer ng iba.

Kaya namin lumikha ng **Apocalypse Mode**.

## Isang maliit, self-contained na core

Nihahanda ng Apocalypse Mode ang isang gumagana na lokal na core sa loob ng WebBrain bago mo ito kailanganin:

- Isang **2.6-bilyong parameter na modelo ng teksto** para sa lokal na usapan at pag-iisip.
- Isang compact na **modelo ng bisyon** na kayang umintindi ng mga screenshot sa device.
- Isang mahahanap na **arkibo ng Wikipedia** na nagbubukas ng buong mga artikulo nang walang web.
- Isang **Emergency Box** para sa mga textbook ng OpenStax, mga sanggunian sa kalusugan sa emergency, mga field manual, at iba pang praktikal na PDF.

Sa mga suportadong sistema ng Chromium, tumatakbo ang dalawang modelo sa pamamagitan ng **WebGPU**. Ginagamit ng browser ang GPU na nasa computer na rin; walang hiwalay na inference server na i-install at walang kinakailangang remote model endpoint para sa lokal na takbo. Maaaring manatili sa device ang mga screenshot. Binabasa ang Wikipedia at mga na-download na dokumento mula sa storage na pinamamahalaan ng browser.

Kapag na-download na ang mga resource na iyon, self-contained ang core sa profile ng browser. Hindi nangangailangan ng koneksyon sa internet ang lokal na inference, paghanap ng arkibo, pagbabasa ng artikulo, at mga naka-install na PDF.

Ang hakbang ng paghahanda ay nangangailangan. Hindi makarating ang mga modelo, arkibo, at aklat pagkatapos mawala ang daan papunta sa kanila. Iyon ang punto ng mode: ilipat ang mga kapaki-pakinabang na byte sa hardware na kontrolado mo habang karaniwan pa ang network.

## Bakit binabago ng WebGPU ang kayang ingatan ng browser

Maganda pa rin ang offline na kaalaman, ngunit ang bunton ng mga file ay humihingi pa rin sa taong nasa ilalim ng presyon na alam nang eksakto kung saan lilingon at paunawa ang mahahanap.

Nagdudagdag ang lokal na inference ng isa pang layer. Kayang sumagot ang modelo ng teksto mula sa impormasyong available na sa kanya at kumuha ng maiiksi at may-angkin na mga talata mula sa naka-install na arkibo ng Wikipedia. Kayang suriin ng modelo ng bisyon ang screenshot sa lokal na paraan. Magkasama, nagbibigay sila ng modéstong ngunit kapaki-pakinabang na ibabaw ng pag-iisip nang hindi ginagawang network request ang bawat tanong.

Sinasadyang pinili namin ang mga modelong maliit na sapat para sa consumer hardware. Hindi sila frontier na sistema ng data center, at hindi namin ipinapakita ang mga ito bilang ganun. Ang trabaho nila ay resilience: maging naroon, pribado, at magamit kapag ang alternatibo ay walang kahit anong modelo.

Ang WebGPU ang nagbibigay-daan sa amin na ihatid ang kakayahang iyon sa pamamagitan ng browser. Pinapanatili nitang madaling lapitan ang setup—buksan ang WebBrain, paganahin ang mode, hayaang matapos ang mga download—habang ginagamit ang on-device acceleration para sa inference. Walang cloud token. Walang API balance. Walang round trip.

## Dapat mabasa ang kaalaman, hindi lang itabi

Hindi pareho ang “na-download” at “handâ.” Ang backup na hindi pa nabubuksan ng sinuman ay pag-asa, hindi plano.

Kasama sa Apocalypse Mode ang offline na reader ng Wikipedia dahil kapaki-pakinabang lang ang arkibo kung maaari itong hanapin at mabuksan ang artikulo ng isang tao. Nagsisimula ang basic setup sa mas maliit na Simple English, text-only na edisyon. Maaaring magdagdag ng ibang wika, mas kumpletong edisyon, o arkibong may mga larawan ang mga taong may mas maraming espasyo. Sinusuri ng WebBrain ang kasalukuyang metadata ng arkibo at beripikahin ang kapalit bago alisin ang lumang gumaganang kopya.

Ginagamit ng Emergency Box ang parehong prinsipyo para sa mga dokumento. Inaayos nito ang isang curated na istante ng mga sanggunian sa edukasyon, kalusugan, at field; ini-download ang mga PDF sa lokal na storage; at binibigyan sila ng offline na reader. Maaaring i-pause at i-resume ang mga download. Maaaring alisin ang mga resource kapag mas mahalaga ang storage.

Walang koleksyon na makakahula sa bawat emergency, at ang isang dokumento ay hindi kapalit ng doktor, trained responder, o lokal na awtoridad. Tumatanda rin ang gabay sa medikal. Sinasabi ito nang diretso ng Emergency Box dahil ang resilience ay nangangailangan ng tapat na hangganan, hindi fantasy.

## Hindi ibig sabihin ng offline ay hindi mapapahamak

Inaalis ng Apocalypse Mode ang aktibong network sa core path pagkatapos ng setup. Hindi nito maaalis ang bawat dependency sa pisikal na mundo.

Kailangan pa rin ng device ng kuryente. Kailangang mabuhay ang profile ng browser at ang storage nito. Maaaring punasan ng pag-clear ng data ng extension ang kit. Maaaring masira ang hardware. Nangangailangan pa rin ng koneksyon ang balitang live, mga kasalukuyang babala, mga hosted provider, at mga website na hindi mo na-download. Nagbibigay ang Firefox ng offline na library at Emergency Box, ngunit hindi nito inilalantad ang WebGPU model stack ng Chromium.

Mga dahilan ito para mag-practice, hindi para sumuko. Buksan ang lokal na chat nang nakadiskonekta ang network. Hanapin ang Wikipedia. Basahin ang naka-install na PDF. Suriin muli ang kit pagkatapos ng mga browser migration at storage cleanup. Panatilihin ang external na kopya ng source files kung pinapayagan ang licensing at mga pangangailangan. Tingnan ang WebBrain bilang isang layer sa mas malaking plano ng paghahanda na kasama ang kuryente, komunikasyon, suplay, at ekspertiyo ng tao.

## I-download habang kaya pa

Karaniwang humihingi ang software na i-download ito dahil kawili-wili ang isang launch. Humihingi ang Apocalypse Mode ng mas seryosong dahilan: **ang availability bukas ay nakadepende sa paghahanda ngayon**.

I-install ang WebBrain. Buksan ang Apocalypse Mode. Hayaang umabot sa Ready ang modelo ng teksto, modelo ng bisyon, at arkibo ng Wikipedia. Pumili ng mga aklat at field reference na may kahulugan para sa iyong wika, rehiyon, pamilya, at trabaho. Pagkatapos, subukan offline.

Kailangan ng mundo ng access na nakakaligtas sa mga sakuna, digmaan, pagkabigo ng imprastraktura, sensura, at mga hindi inaasahan. Kailangan nito ng mga tool na manatiling kapaki-pakinabang kapag hindi maabot ang server. Ito ang aming unang praktikal na sagot: lokal na inference sa pamamagitan ng WebGPU, lokal na kaalaman sa open formats, at karanasan sa browser na dinisenyo upang manatiling malapit ang pareho.

[Basahin ang kumpletong gabay sa setup ng Apocalypse Mode](/docs/apocalypse-mode/), pagkatapos [i-download ang WebBrain habang kaya pa](/#download).

Panatilihin ang WebBrain sa iyong browser. Panatilihin itong handa.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
