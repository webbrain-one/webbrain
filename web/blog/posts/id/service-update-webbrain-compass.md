---
title: >
  Pembaruan layanan: WebBrain Compass pulih setelah gangguan upstream Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Pembaruan status singkat mengenai gangguan sementara WebBrain Compass yang disebabkan oleh masalah infrastruktur di Novita, yang kini telah teratasi.
excerpt: >
  Error intermiten yang memengaruhi WebBrain Compass telah teratasi menyusul masalah infrastruktur upstream pada Novita. Layanan kembali normal.
titleTag: >
  Pembaruan Layanan: WebBrain Compass Pulih - Blog WebBrain
ogTitle: >
  Pembaruan layanan: WebBrain Compass pulih
ogDescription: >
  WebBrain Compass kembali beroperasi sepenuhnya setelah gangguan sementara dengan penyedia infrastruktur kami, Novita.
twitterTitle: >
  Pembaruan layanan: WebBrain Compass pulih
twitterDescription: >
  Masalah koneksi WebBrain Compass sementara akibat error upstream Novita telah teratasi.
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
  Jika Anda mengalami error koneksi atau timeout dengan WebBrain Compass dalam beberapa hari terakhir, Anda tidak sendirian. Masalah upstream pada Novita, penyedia infrastruktur kami untuk inferensi ter-hosting, menyebabkan gangguan intermiten pada trafik Compass. Masalah dasarnya telah diidentifikasi dan diselesaikan, dan Compass kembali ke operasi normal yang stabil.
---

## Apa yang terjadi

WebBrain Compass adalah layanan perutean ter-hosting kami, yang dirancang untuk memungkinkan pengguna menguji dan menjalankan WebBrain langsung dari kotak tanpa memerlukan perangkat keras GPU lokal atau kunci API mereka sendiri. Inferensi yang menopang layanan ini di-hosting pada infrastruktur Novita.

Pada awal pekan ini, Novita mengalami error platform upstream yang menyebabkan putusnya koneksi secara sporadis, waktu respons yang menurun, dan inferensi yang gagal untuk permintaan yang dirutekan melalui Compass. Meski bukan pemadaman total, hal itu berarti beberapa sesi gagal di tengah giliran atau tidak dapat terhubung ke worker jarak jauh.

## Status saat ini

Novita telah menyelesaikan insiden tersebut, dan telemetri kami mengonfirmasi bahwa tingkat keberhasilan permintaan, jumlah error, dan latensi respons telah kembali ke baseline. Semua endpoint WebBrain Compass sehat.

Jika Anda membawa kunci API sendiri (melalui OpenRouter, Anthropic, OpenAI, dll.) atau menjalankan WebBrain sepenuhnya dengan model lokal melalui Ollama, LM Studio, atau vLLM, pengaturan Anda berjalan secara lokal atau terhubung langsung ke penyedia pilihan Anda, sehingga Anda tidak pernah terdampak insiden ini.

Terima kasih atas kesabaran Anda sementara masalah ini dibereskan. Jika Anda melihat masalah yang masih tersisa, beri tahu kami di [GitHub](https://github.com/webbrain-one/webbrain/issues) atau hubungi kami di Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
