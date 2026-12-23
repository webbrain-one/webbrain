---
title: >
  Binabasa ng WebBrain ang mga patente: mga mungkahing aksyon para sa Google Patents, Espacenet, at USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Buksan ang isang patente sa Google Patents, Espacenet, FreePatentsOnline o USPTO at ang side panel ng WebBrain ay nag-aalok na ng one-click na aksyon sa patente: i-summarize ang patente, maghanap ng prior art at mga katulad na patente, at kunin ang mga claim at legal na status.
excerpt: >
  Sakop na ng mga suggested-action pill ng WebBrain ang vertical ng mga patente. Isang click ang bumibigkas sa patente kasama ang mga identifier, partido, petsa, at mga independent claim, naghahanap ng prior art sa Espacenet at Google Patents, o nagli-lista ng mga claim at ng legal na status na ipinapakita ng pahina — lahat ay read-only, may disclaimer na hindi ito opinyon ng legal.
titleTag: >
  Binabasa ng WebBrain ang mga patente: mga mungkahing aksyon para sa Google Patents, Espacenet, at USPTO - WebBrain Blog
ogTitle: >
  Binabasa ng WebBrain ang mga patente: buod, prior art, mga claim at status
ogDescription: >
  One-click na mga buod ng patente, mga paghahanap ng prior art sa Espacenet at Google Patents, at pagkuha ng mga claim/legal na status — read-only, sa Chrome at Firefox.
twitterTitle: >
  Binabasa na ng WebBrain ang mga patente
twitterDescription: >
  May one-click na aksyon para sa pagbubuod, prior art, at mga claim/status ang mga pahina ng Google Patents, Espacenet at USPTO. Read-only. Chrome at Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang ikapitong slice ng [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ay para sa mga patente.** Buksan ang isang patente sa Google Patents, Espacenet, FreePatentsOnline o USPTO at ang side panel ay nag-aalok ng **I-summarize ang patenteng ito** (mga identifier, assignee at mga imbentor, mga petsa, larangang teknikal, ang problemang sinosolusyunan, at isang plain-language na pagbasa ng mga independent claim), **Hanapin ang prior art at mga katulad na patente** (isang rendered na paghahanap sa Espacenet at Google Patents), at **Kunin ang mga claim at legal na status** (ang mga independent claim salita-sa-salita kasama ang status na iniuulat ng pahina). Lahat ay read-only: hindi kailanman nagfi-file o nag-e-edit ang WebBrain, at bawat buod ay nagsasabi nang malinaw na hindi ito opinyon ng legal tungkol sa saklaw o bisa.
---

## Ang parehong pattern, sa pinakamapal na mga dokumento

Ang mga patente ang pinakamainam na "basahin mo itong dingding ng teksto para sa akin" na pahina: isang front page ng mga identifier at petsa, pagkatapos ay seksyon ng mga claim na nakasulat sa legal na jargon, pagkatapos ay ang specification. Ang deteksyon ay hugis-URL — mga database ng patente at ang USPTO — at binabasa ng mga aksyon ang bukas na pahina at, para sa prior art, ginagamit ang rendered na paghahanap ng patente ng browser sa halip na isang mauhong JSON API.

## Ano ang makakamtan mo

- **I-summarize ang patenteng ito** ang nag-uulat ng pamagat, mga numero ng publikasyon at aplikasyon, assignee at mga imbentor, mga petsa ng pag-file at priority, ang larangang teknikal, ang problema, at isang plain-language na buod ng mga independent claim, sinasipi ang mga numero ng claim na inaasa nito. Ang isang PDF ng patente ay dumaan sa parehong `read_pdf` na path tulad ng mga PDF ng paper at label.
- **Hanapin ang prior art at mga katulad na patente** ang kinukuha ang pamagat, klasipikasyon at mga claim, pagkatapos ay naghahanap sa Espacenet at Google Patents at pinagsasama ang mga mas maagang o kaugnay na dokumento kasama ang mga numero ng publikasyon at mga link — nilabel bilang isang panimulang paghahanap, hindi isang pormal na opinyon ng prior art.
- **Kunin ang mga claim at legal na status** ang inuulit ang mga independent claim nang buo, binubuod ang mga dependent na claim, at iniuulat ang status na ipinapakita ng pahina (aktibo, expired, abandoned, pending) kasama ang mga pangyayari ng pamilya at maintenance, na tinutukoy na hindi ito independiyenteng na-verify.

## Read-only, at tapat tungkol sa mga limitasyon

Ang saklaw at bisa ng patente ay mga legal na tanong, kaya bawat aksyon ay nagdidisclaimer na hindi ito opinyon ng legal at nagsasabi kung aling status ang salamin ng pahina sa halip na ipagmalaki na kasalukuyan ang register. Walang nagfi-file, nagbabayad ng bayarin, o nag-e-edit ng talaan. Ang mga search root (`patents.google.com/`) at mga lookalike na host ay walang aksyon sa patente.

## Availability

Chrome at Firefox, sa WebBrain 50.10.1 at pataas. Ito ang slice ng mga patente ng [issue #335](https://github.com/webbrain-one/webbrain/issues/335); ang mga slice ng siyentipiko, programmer, estudyante, legal, medikal at pinansyal ay nailunsad na dati, at ang mga slice ng jobs, real-estate, balita, paglalakbay at support ang nakaplano sa susunod sa parehong pattern.
