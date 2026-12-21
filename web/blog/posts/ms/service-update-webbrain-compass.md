---
title: >
  Kemas kini perkhidmatan: WebBrain Compass dipulihkan selepas gangguan upstream Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Kemas kini status ringkas mengenai gangguan sementara WebBrain Compass yang disebabkan oleh masalah infrastruktur di Novita, kini telah diselesaikan.
excerpt: >
  Ralat berselang-seli yang menjejaskan WebBrain Compass telah diselesaikan susulan masalah infrastruktur upstream dengan Novita. Perkhidmatan telah kembali normal.
titleTag: >
  Kemas Kini Perkhidmatan: WebBrain Compass Dipulihkan - Blog WebBrain
ogTitle: >
  Kemas kini perkhidmatan: WebBrain Compass dipulihkan
ogDescription: >
  WebBrain Compass beroperasi sepenuhnya lagi selepas gangguan sementara dengan penyedia infrastruktur kami, Novita.
twitterTitle: >
  Kemas kini perkhidmatan: WebBrain Compass dipulihkan
twitterDescription: >
  Isu sambungan sementara WebBrain Compass akibat ralat upstream Novita telah diselesaikan.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Jika anda menghadapi ralat sambungan atau tamat masa dengan WebBrain Compass sepanjang beberapa hari lalu, anda tidak bersendirian. Satu masalah upstream dengan Novita, penyedia infrastruktur kami untuk inferens berhos, menyebabkan gangguan berselang-seli untuk trafik Compass. Masalah asas telah dikenal pasti dan diselesaikan, dan Compass kembali kepada operasi normal yang stabil.
---

## Apa yang berlaku

WebBrain Compass ialah perkhidmatan penghalaan berhos kami, yang direka untuk membolehkan pengguna menguji dan menjalankan WebBrain terus daripada kotak tanpa memerlukan perkakasan GPU setempat atau kunci API mereka sendiri. Inferens yang menyokong perkhidmatan ini dihoskan pada infrastruktur Novita.

Pada awal minggu ini, Novita mengalami ralat platform upstream yang membawa kepada putusan sambungan secara sporadik, masa respons yang merosot, dan inferens yang gagal untuk permintaan yang dihala melalui Compass. Walaupun bukan blackout sepenuhnya, ini bermakna beberapa sesi gagal pada pertengahan giliran atau tidak dapat menyambung ke pekerja jarak jauh.

## Status semasa

Novita telah menyelesaikan insiden itu, dan telemetri kami mengesahkan bahawa kadar kejayaan permintaan, bilangan ralat, dan latensi respons telah kembali ke garis asas. Semua endpoint WebBrain Compass sihat.

Jika anda membawa kunci API anda sendiri (melalui OpenRouter, Anthropic, OpenAI, dll.) atau menjalankan WebBrain sepenuhnya dengan model setempat melalui Ollama, LM Studio, atau vLLM, persediaan anda berjalan secara setempat atau menyambung terus ke penyedia pilihan anda, jadi anda tidak pernah terjejas oleh insiden ini.

Terima kasih atas kesabaran anda sementara perkara ini diselesaikan. Jika anda menyedari sebarang isu yang masih tertinggal, sila maklumkan kepada kami di [GitHub](https://github.com/webbrain-one/webbrain/issues) atau hubungi kami dalam Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
