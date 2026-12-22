---
title: >
  Ipinakilala ang Vision Mode (aka "Tesla" mode): WebBrain sa bisyon lamang
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Binibigyang-daan ng Vision mode (aka "Tesla" mode) na kumilos ang WebBrain sa bisyon lamang. Tulad ng Tesla na nagmamaneho gamit ang mga kamera, ang mga Act run ng WebBrain ay nakakakita ng page bilang mga screenshot lamang at kumikilos gamit ang mouse at keyboard. Isara ito at mas gagana ang WebBrain na parang Waymo, dahil dinadagdag ang accessibility tree ng page.
excerpt: >
  Binibigyang-daan ng Vision mode (aka "Tesla" mode) na makakita ng page sa pamamagitan ng mga screenshot ang mga Act run, tulad ng kotse na nagmamaneho gamit ang kamera lamang. Isara ito at mas gagana ang WebBrain na parang Waymo, dahil binabasa rin nito ang istruktura ng page.
titleTag: >
  Ipinakilala ang Vision Mode - WebBrain Blog
ogTitle: >
  Ipinakilala ang Vision mode (aka "Tesla" mode)
ogDescription: >
  Vision mode ng WebBrain (aka "Tesla" mode): pasok na mga screenshot, labas na mouse at keyboard. Isara ito at mas gagana ito na parang Waymo, na may accessibility tree bilang karagdagang sensor.
twitterTitle: >
  Ipinakilala ang Vision mode sa WebBrain
twitterDescription: >
  Bisyon lamang (aka "Tesla" mode), tulad ng Tesla sa mga kamera. Isara ito para sa lapit ng Waymo: mga screenshot kasama ang accessibility tree ng page.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Nakikita ng Vision mode (aka "Tesla" mode) ang web sa pamamagitan ng mga pixel lamang.** Tulad ng Tesla na nagmamaneho gamit ang mga kamera, maaaring gumana ang mga Act run ng WebBrain nang direkta mula sa mga screenshot.
---

## Dalawang paraan ng pagmamaneho

May dalawang kilalang paraan upang magtayo ng self-driving na kotse. Nagsugal ang Tesla sa mga kamera: tinitingnan ng kotse ang daan tulad ng isang tao at hinuhulaan ang lahat ng iba pa mula sa mga larawan. Nagsasampa ang Waymo ng mga sensor: lidar, radar at mga kamera, kasama ang mga detalyadong mapa, kaya hindi umaasa ang kotse sa isang uri ng input.

Ganoon din ang pagpipiling dapat gawin ng isang browser agent.

Kapag nakabukas ang **Vision mode** (aka "Tesla" mode), nakikita ng isang Act run ang tab bilang mga screenshot lamang. Walang accessibility tree, walang reference ng elemento at walang CSS selector sa pananaw ng model. Nagkoklick, nagta-type, nagse-scroll at nagda-drag ito sa mga coordinate ng screen, tulad ng gagawin mo gamit ang mouse at keyboard.

Kapag **nakasara** ang Vision mode, mas gumagana ang WebBrain na parang Waymo. Binabasa ng agent ang accessibility tree ng page, tinutukoy ang mga elemento sa pamamagitan ng reference at selector, at ginagamit ang mga screenshot bilang isa pang input kapag kailangan.

## Bakit bisyon lamang

- **Gumagana ito kung kulang o nakalilito ang istruktura ng page.** Madalas lumilitaw bilang walang lamang kahon sa accessibility tree ang mga Canvas editor, mapa, tsart, laro at custom na widget. Sa screen, malinaw naman ang mga ito.
- **Nakikita nito ang nakikita mo.** Kung may cookie banner na nakatakop sa isang button, nakikita ng model ang banner, hindi ang button na parang nakakapindot sa DOM.
- **Magaling na rito ang mga model ngayon.** Sapat na tumpak ang pagtuturo ng mga kasalukuyang vision model upang pindutin ang maliliit na button at link. Ibinabalik ng WebBrain sa page ang mga sagot nila para sa iyo, sa pamamagitan ng mga retina display, zoom ng browser, at mga model na sumasagot sa mga coordinate 0–1000.
- **Manatiling mura ito.** Nagsisimula ang isang run mula sa isang buong screenshot. Pagkatapos ng bawat aksyon, ipinapadala lang ng WebBrain ang bahagi ng screen na nagbago, bagong buong frame kung karamihan ang nagbago, o isang linyang "walang nakikitang pagbabago". Maaaring mag-zoom ang model sa maliliit na teksto kapag kailangan.

## Kailan panalo ang Waymo

Hindi laging sapat ang bisyon lamang, at kusang lumilipat ang WebBrain sa accessibility tree kapag ang istruktura ng page lang ang kayang gawin ang trabaho:

- sa ilang hakbang sa paligid ng file upload, dahil ang native file chooser ay bumubukas sa labas ng page, kung saan hindi maabot ng mga screenshot;
- habang tumatakbo ang workflow ng site na ang pagkumpleto ay kailangang patunayan laban sa listahan mismo ng mga elemento ng page;
- sa natitirang bahagi ng task kapag hinihiling mong basahin ang buong usapan, dahil kailangang kumpirmahin ng WebBrain na naabot nito ang huling mensahe;
- sa WhatsApp Web at Telegram, kung saan tinitingnan ng WebBrain kung kanino ang chat sa pamamagitan ng istruktura ng page.

Kapag tapos na ang upload, o kapag umalis ang run sa workflow o sa chat page, bumabalik ito sa bisyon sa bagong screenshot.

Baka gusto mo ring isara ang Vision mode mismo: kapag gumagamit ka ng maliliit na local model na mas magaling sa pagbabasa ng teksto kaysa sa mga pixel, o kapag gusto mo ang pinakatumpak na pagtukoy ng elemento sa site na may mahahabang form. Kung hindi mismo tumatanggap ng larawan ang model mo, awtomatikong bumabalik ang WebBrain sa accessibility tree.

## Paano ito gamitin

Ang Vision mode ay **Auto** by default, kaya ang bawat Act run na tumatanggap ng mga larawan ang model ay ginagamit na ito. Upang baguhin ito, buksan ang **Settings → Advanced → Vision mode** at pumili ng **Auto** o **Off**. Ang **Vision screenshot size**, katabi nito, ay nagpapalit ng detalye para sa mga token: Economy, Balanced o Sharp.

Nadadala ang mga setting mo: kung isinara mo na ang Vision mode, manatiling nakasara ito. Walang pagbabago sa mga run ng Ask at Dev, dahil sa Act lang nagagamit ang Vision mode.

Piliin ang kotse na bagay sa daan. Gusto naming marinig kung alin ang minamaneho mo.

Ang Tesla at Waymo ay mga trademark ng kanilang kaugnay na may-ari. Walang kaugnayan ang WebBrain sa alinmang kompanya; analohiya lamang ang mga pangalan.

Mga tag: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
