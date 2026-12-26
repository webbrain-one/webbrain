---
title: Ipinakilala ang openfal para sa lokal na pagbuo ng imahe at video
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  Ipinaglilingkod ng openfal ang mga model ng imahe at video sa lokal na hardware sa pamamagitan ng API na katulad ng fal, na may pila ng kahilingan, Python SDK, at Studio na nakabatay sa browser.
excerpt: >
  Isang lokal na server ng inference para sa Qwen-Image-2.1, Wan 2.2, at MiniMax H3 na may API at pila na magagamit ng mga app.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** ay nagbibigay sa mga application ng lokal na API para sa pagbuo ng mga imahe at video. Ang proyektong ito ay lumaki mula sa mga kahilingan para sa mga paliwanag ng video sa WebBrain. Ang paghawak sa mga kahilingang iyon offline ay nangangailangan ng paraan upang patakbuhin ang pagbuo ng media sa parehong machine ng browser agent.

## Mula prompt patungong file

Maaaring magsumite ng mga job ang mga app sa pamamagitan ng HTTP API na katulad ng fal o ng Python SDK. Ibinabalik ng server ang isang request ID para sa bawat job sa pila. Maaaring i-poll ng mga client ang status o mag-subscribe sa server-sent events, pagkatapos ay kunin ang tapos na imahe o video. Ang Studio na nakabatay sa browser ay nagbibigay-daan sa mga developer na subukan ang mga parehong workflow nang interactive.

Saklaw ng API ang pagbuo at pag-edit ng imahe gamit ang Qwen-Image-2.1, pagbuo ng video gamit ang Wan 2.2, at mga piniling workflow ng imahe at video gamit ang MiniMax H3. Nakikinig ang server sa localhost bilang default. Kapag nasa disk ang mga kinakailangang file ng model at mga input, maaaring patakbuhin offline ang pagbuo.

## Paano ginagamit ng openfal ang memory

Bahagyang hango sa lapit ng Strata sa mga limitasyon ng hardware, maaaring ilipat ng openfal ang mga block ng model sa pagitan ng system RAM at ng compute device habang nag-i-inference. Pinapayagan nitong mas kaunti ang mga weight ng model na sumasakop sa VRAM sa isang pagkakataon. Nag-iiba ang mga kinakailangan sa memory depende sa model at configuration.

## Ang sinusukat ng mga pagsubok sa RTX 5090

Sa mga pagsubok na naibalita sa isang RTX 5090, umabot sa average na **3.98 segundo** ang openfal para sa bawat warm na kahilingan ng Qwen-Image-2.1 Turbo sa 1344 × 768 at walong hakbang. Ihinahambing ng benchmark ang latency at peak VRAM sa apat na workload gamit ang ComfyUI at vLLM-Omni. Nag-iba ang pinakamabilis na engine depende sa workload. Tinala ng ulat ang mga pagkakaiba sa mga setting ng engine at haba ng output ng video. [Ulat ng benchmark sa RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Patakbuhin ang openfal

- [Source code at gabay sa setup](https://github.com/webbrain-one/openfal)
- [Website ng proyekto at mabilis na pagsisimula](https://openfal.org/)

Ang openfal ay isang independiyenteng proyekto. Ang code ng server ay lisensyado ng MIT, at nananatili ang mga weight ng model sa kanilang upstream na lisensya.

Kapag nagbabahagi ng isang pagtatupad sa mas maliit na GPU, isama ang model ng GPU, available na VRAM, checkpoint, at mga setting ng pagbuo.
