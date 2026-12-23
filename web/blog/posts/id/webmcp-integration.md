---
title: >
  WebMCP: Situs Web sebagai Alat untuk Agen AI, dan Mengapa Kami Antusias
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP memungkinkan situs web menyajikan alat terstruktur kepada agen AI. Percakapan dengan tim Gemini-in-Chrome dari Google mendorong kami menuju integrasi, dan kami tidak bisa lebih antusias.
excerpt: >
  Sebuah standar browser baru memungkinkan situs web menyerahkan daftar pilihan tindakan kepada agen AI, alih-alih memaksa mereka menyipit menatap tangkapan layar. Satu isu di GitHub memicu percakapan yang bisa mengubah cara WebBrain bekerja dengan web.
titleTag: >
  WebMCP: Situs Web sebagai Alat untuk Agen AI - Blog WebBrain
ogTitle: >
  WebMCP: Situs Web sebagai Alat untuk Agen AI, dan Mengapa Kami Antusias
ogDescription: >
  WebMCP memungkinkan situs web menyajikan alat terstruktur kepada agen AI. Percakapan dengan tim Gemini-in-Chrome dari Google mendorong kami menuju integrasi.
twitterTitle: >
  WebMCP + WebBrain: Antusias dengan Web Agentik
twitterDescription: >
  WebMCP memungkinkan situs web menyajikan alat terstruktur kepada agen AI. Percakapan di GitHub dengan tim Gemini-in-Chrome dari Google membuat kami memikirkan ulang cara WebBrain berinteraksi dengan web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Saat ini, jika Anda melihat agen AI berinteraksi dengan sebuah situs web, Anda akan melihat sesuatu yang absurd: model bermiliar parameter menyipit menatap tangkapan layar, menebak persegi biru mana yang merupakan tombol kirim, mengais elemen DOM, dan berharap tidak ada yang bergerak sejak penyegaran terakhir. Ia bekerja, semacamnya. Tapi itu setara dengan mendiktekan surat dengan mendeskripsikan bentuk setiap huruf kepada seorang kaligrafer.

Ada cara yang lebih baik, dan cara itu sedang hadir ke browser.

## Apa itu WebMCP?

[WebMCP](https://github.com/webmachinelearning/webmcp) adalah standar web yang diusulkan — ditulis bersama oleh para insinyur di Google dan Microsoft, dikembangkan melalui W3C's Web Machine Learning Community Group — yang memungkinkan situs web menyajikan "alat" terstruktur langsung kepada agen AI yang berjalan di browser.

Alih-alih agen membongkar-balik antarmuka halaman untuk mencari tahu cara menelusuri, memfilter, memesan, atau membeli, halaman itu sendiri mendeklarasikan apa yang bisa dilakukannya: ini alat-alatnya, ini inputnya, ini outputnya. Agen membaca daftar menu dan memanggil fungsi-fungsinya. Tanpa tangkapan layar. Tanpa tebakan. Tanpa selector CSS rapuh yang rusak setiap kali situs merilis desain ulang.

Permukaan API-nya bersih. Sebuah halaman mendaftarkan alat melalui `document.modelContext.registerTool()` — fungsi JavaScript dengan nama, deskripsi, dan definisi input JSON Schema. Agen menemukannya, mencocokkan niat pengguna dengan alat yang tepat, dan memanggilnya. Browser memediasi seluruh prosesnya.

## Uji coba origin

WebMCP dirilis di Chrome 146 Canary pada awal 2026, dan per Juni 2026 Chrome 149 memiliki [uji coba origin](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) yang terbuka. Spesifikasinya masih berupa Community Group Draft — belum di jalur standar resmi W3C — tapi arahnya jelas. Angular memiliki dukungan eksperimental. Cloudflare Browser Run mendukungnya. Ekosistemnya sedang bergerak.

Benchmark awal menunjukkan pengurangan beban komputasi sekitar 67% dibandingkan interaksi agen berbasis tangkapan layar. Penggunaan token turun drastis — beberapa estimasi menyebutnya 89% lebih efisien daripada pendekatan berbasis piksel. Itu bukan peningkatan marginal. Itu perbedaan antara model lokal yang benar-benar bisa membantu dan model yang tenggelam dalam konteks sebelum menekan satu tombol pun.

## Mengapa ini penting bagi WebBrain

WebBrain membaca DOM dan accessibility tree. Ia tidak mengambil tangkapan layar. Itu sudah menempatkan kami di posisi yang lebih baik daripada agen berbasis piksel, tapi kami masih menghadapi masalah mendasar: halaman itu dirancang untuk mata manusia, bukan untuk model bahasa yang berusaha mencari tahu elemen mana yang harus diinteraksi.

WebMCP mengubah persamaannya. Jika sebuah halaman menyajikan kemampuannya sebagai alat terstruktur, model planner kami tidak perlu menafsirkan keadaan UI yang ambigu untuk bertindak — ia hanya perlu memilih alat yang tepat dan mengisi parameternya. Itu lebih cepat, lebih murah, lebih andal, dan lebih aman, karena agen beroperasi dalam permukaan yang terdefinisi alih-alih memiliki kebebasan penuh atas setiap elemen di halaman.

## Percakapan yang memulainya

Pada 8 Juli, [Dominic Farolino](https://github.com/domfarolino) — salah satu penggerak di balik WebMCP dan tim Gemini-in-Chrome — membuka [issue #305](https://github.com/webbrain-one/webbrain/issues/305) di repo kami. Proposisinya sederhana: WebBrain bisa menemukan alat-alat WebMCP melalui Chrome DevTools Protocol dan memuatnya ke dalam konteks model, memberi agen pandangan terstruktur tentang apa yang bisa dilakukan halaman sebelum ia mencoba melakukan apa pun.

Ini persis jenis percakapan yang kami sukai. Sebuah tim eksternal dengan pengalaman mendalam di platform browser, melihat WebBrain dan bertanya: bagaimana kita membuat ini bekerja lebih baik? Integrasinya bisa jadi lugas — temukan alat melalui CDP, sajikan kepada planner, biarkan model memilih — tapi implikasinya signifikan. Artinya WebBrain bisa beroperasi di dua tingkat: fallback serbaguna berupa membaca DOM ketika tidak ada yang lain tersedia, dan jalur cepat berupa penggunaan alat terdeklarasi ketika halaman menawarkannya.

Kami antusias tentang ini. Sungguh.

## Sebuah undangan

Inilah yang terjadi ketika orang-orang dari sudut berbeda ekosistem bertabrakan. Dominic membangun AI native-browser di Google. Kami membangun agen browser local-first. WebMCP adalah jembatan di antara keduanya, dan fakta bahwa seseorang dari dunia itu menghubungi kami memberi tahu kami bahwa kita semua memecahkan masalah yang sama dari sudut berbeda.

Kami ingin lebih banyak tabrakan seperti ini.

Jika Anda mengerjakan sesuatu yang berdekatan dengan agen browser — entah itu ekstensi browser, model lokal, alat aksesibilitas, server MCP, atau produk yang mengandalkan otomasi web — marilah berbicara dengan kami. Buka sebuah issue. Mulai sebuah diskusi. Bagikan ide-ide "faydali" Anda: yang berguna, yang aneh, yang tidak bisa berhenti Anda pikirkan.

Web agentik tidak akan membangun dirinya sendiri. Tapi ia mungkin membangun dirinya sendiri jika cukup banyak orang dengan kepingan-kepingan teka-teki yang berbeda mulai bertukar catatan.

[Bergabunglah dalam percakapan di GitHub](https://github.com/webbrain-one/webbrain/issues/305) — dan bawalah ide-ide gila Anda.
