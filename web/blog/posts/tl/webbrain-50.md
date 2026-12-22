---
title: >
  Narito ang WebBrain 50: isang vision-first na browser agent para sa mga bagong offline model
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  Inaangkop ng WebBrain 50 ang aming accessibility-tree at token-efficiency backend sa pagtalbog ng maliliit na offline model. Naka-on na bilang default ang vision-first mode — nagsasalita ang mga screenshot at mas malapit sa page ang mga decision model — habang pinapanatili namin ang accessibility tree para sa mga text-only model at mas magaan na prompt para sa maliliit at mahinang makina.
excerpt: >
  Mabilis na nagbago ang mundong offline LLM sa mga nakaraang buwan. Sinagot ito ng WebBrain 50: vision-first na ang default, mas involved at mas mabilis ang mga decision model, at nanatili ang accessibility-tree backend para sa mga text-only model at hamak na hardware. Mas nagagawa ng Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 at Nanbeige ang personal at pribadong AI.
titleTag: >
  Narito ang WebBrain 50: isang vision-first na browser agent para sa mga bagong offline model - WebBrain Blog
ogTitle: >
  WebBrain 50 ay narito: vision-first para sa mga bagong offline model
ogDescription: >
  Ginagawa ng WebBrain 50 na default ang vision-first at retune ang aming token-efficient backend para sa pagtalbog ng maliliit na offline model — habang pinapanatili ang accessibility tree para sa mga text-only model at mas magaan na makina.
twitterTitle: >
  Narito ang WebBrain 50
twitterDescription: >
  Vision-first bilang default, naaayon sa bagong uri ng maliliit na offline model. Nanatili ang accessibility tree para sa text-only at hamak na hardware. Libre, open-source, sa iyong browser.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Labas na ang WebBrain 50.** Malaki ang nagbago ng marketplace ng offline LLM sa mga nakaraang buwan — ang mga model na **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** at **Nanbeige 3.3 3B** ang nagging mas makapangyarihan ang "AI ng bayan" kaysa noong isang taon na ang nakalipas. Kaya retune namin ang accessibility-tree at token-efficiency backend ng WebBrain para sa katotohanang iyon: **naka-on na bilang default ang vision-first mode.** Nagsasalita ang mga screenshot, mas malapit sa page ang mga decision model, at mas mabilis ang buong sistema. Pinapanatili pa rin namin ang accessibility tree para sa mga text-only model at mas magaan na prompt para sa maliliit na model at mga makinang kulang sa resources — at araw-araw na itinataas pa ng aming LingLoop 2, LFM 3 at Nanbeige ang kisame.
---

## Gumalaw ang landscape ng offline model

Noong labing-dalawang buwan ang nakalipas, ang isang tunay na kapaki-pakinabang na browser agent ay kailangang umasa sa cloud API. Wala na ang palagay na iyon. Ang alon ng maliliit, quantized, at on-device na model — Ternary Bonsai 2 Vision, LFM 2.5 ng Liquid AI at ang vision line ng LFM 3, Nanbeige ng Michionlion, ang pamilyang Qwen 3.8, at mga bagong kalahok tulad ng Inkling 2 Mini — ay tumatakbo na sa browser sa karaniwang hardware. Nakikita nila ang mga screenshot, nag-iisip sila tungkol sa isang page, at gumagawa ng maliliit na decide-act-continue na tawag na kailangan ng agent sa libu-libong beses bawat task.

Itinayo ang WebBrain sa ibang sugal: isang **accessibility-tree** backend na ininhinyera para sa **token efficiency**, dahil maliliit ang mga model at may bayad ang bawat token. Tama pa rin ang sugal na iyon — ngunit nagbago ang lakas ng mga model, at ang pinakamabilis na paraan upang maunawaan ang isang modernong visual na web page ay madalas na tingnan mo lang ito. Kaya sa 50, inangkop namin ang backend sa bagong katotohanan sa halip na sa lumang limitasyon.

## Vision-first na ang default

Ang pinakamalaking pagbabago: **naka-on na bilang default ang vision-first mode.** Dati binabasa ng WebBrain ang accessibility tree at umaagaw sa screenshot lamang kung kailangan, ngayon itinuturing nito ang naka-render na page — ang screenshot — bilang isang first-class na input. Nagsasalita ang mga screenshot. Ang layout, kulay, icon, canvas widget, at lahat ng pinapalamutak ng DOM tree ay nagiging nakikita ng agent.

Dahil ngayon ay kayang-kaya at murang patakbuhin nang lokal ang mga decision model, mas **masangkot** sila: tumitingin, humuhusga, at kumikilos nang mas maraming konteksto, at dahil nangyayari ang paghusga on-device, mas **mabilis** din ito. Walang round-trip sa server sa pagitan ng "ano ang nasa screen" at "ano ang dapat kong gawin next."

## Hindi namin itinapon ang accessibility tree

Ang vision-first ang default, hindi ang tanging mode. Nandoon pa rin ang landas ng accessibility-tree, at ito pa rin ang tamang kagamitan sa dalawang lugar:

- **Mga text-only model.** Kung hindi nakakakita ang model na pinili mo, binabasa ng WebBrain ang istrukturadong tree gaya ng dati.
- **Maliliit at mahihinang makina.** Sa mas mababang hardware, bumababa kami sa mid-tier na prompt at umasa sa tree, kaya mabilis at magaan pa rin ang agent sa halip na pilitin ang vision sa lahat.

Maitatakmo mo ito sa Settings: ang vision mode ay `auto` bilang default (nag-o-on ito kapag handa na ang kayang vision model) at maaaring pilitin na on o off.

## Ano ang susunod, araw-araw

Hindi tumitigil ang mga model, at hindi rin ang aming backend. Itinaas ng mga araw-araw na build ang kisame ng on-device habang umuunlad ang **LingLoop 2**, **LFM 3** at **Nanbeige 3.3 3B** — mas magandang vision, mas magandang tool-calling, mas maliliit na footprint. Ang WebBrain 50 ang aming sugal na hindi na kompromiso ang personal, pribado, at offline na browser agent: ito na ang default.

Libre at open-source ang WebBrain (GPL-3.0-or-later), gumagana sa Chrome, Edge at Firefox, walang kailangang account, at tumatakbo sa kahit anong model na gusto mo — kabilang ang lokal na model. Mag-update sa 50 at panoorin itong tumitingin.
