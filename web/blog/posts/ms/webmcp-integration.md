---
title: >
  WebMCP: Laman Web sebagai Alat untuk Ejen AI, dan Mengapa Kami Teruja
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP membolehkan laman web mendedahkan alat berstruktur kepada ejen AI. Perbualan dengan pasukan Gemini-in-Chrome Google sedang mendorong kami ke arah integrasi, dan kami tidak boleh lebih teruja.
excerpt: >
  Satu piawai pelayar baharu membolehkan laman web menghulurkan menu tindakan kepada ejen AI dan bukannya memaksa mereka menjeling tangkapan skrin. Satu isu GitHub mencetuskan perbualan yang boleh mengubah cara WebBrain berfungsi dengan web.
titleTag: >
  WebMCP: Laman Web sebagai Alat untuk Ejen AI - Blog WebBrain
ogTitle: >
  WebMCP: Laman Web sebagai Alat untuk Ejen AI, dan Mengapa Kami Teruja
ogDescription: >
  WebMCP membolehkan laman web mendedahkan alat berstruktur kepada ejen AI. Perbualan dengan pasukan Gemini-in-Chrome Google sedang mendorong kami ke arah integrasi.
twitterTitle: >
  WebMCP + WebBrain: Teruja dengan Web Agentik
twitterDescription: >
  WebMCP membolehkan laman web mendedahkan alat berstruktur kepada ejen AI. Perbualan GitHub dengan pasukan Gemini-in-Chrome Google membuat kami memikirkan semula cara WebBrain berinteraksi dengan web.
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

Buat masa ini, jika anda menonton ejen AI berinteraksi dengan laman web, anda akan melihat sesuatu yang pelik: model berbilion parameter menjeling tangkapan skrin, meneka segi empat biru yang mana ialah butang hantar, mengikis elemen DOM, dan berharap tiada apa yang bergerak sejak muat semula terakhir. Ia berfungsi, agak-agak. Tetapi ia setara dengan mendikte surat dengan menerangkan bentuk setiap huruf kepada seorang jurukaligrafi.

Ada cara yang lebih baik, dan ia sedang tiba ke pelayar.

## Apakah WebMCP?

[WebMCP](https://github.com/webmachinelearning/webmcp) ialah satu piawai web yang dicadangkan — ditulis bersama oleh jurutera di Google dan Microsoft, dibangunkan melalui W3C's Web Machine Learning Community Group — yang membolehkan laman web mendedahkan "alat" berstruktur terus kepada ejen AI yang berjalan dalam pelayar.

Daripada ejen menyongsang-reka antara muka halaman untuk mencari cara mencari, menapis, menempah, atau membeli, halaman itu sendiri mengisytiharkan apa yang boleh dilakukannya: ini alat-alatnya, ini inputnya, ini outputnya. Ejen membaca menu dan memanggil fungsi. Tiada tangkapan skrin. Tiada tekaan. Tiada pemilih CSS rapuh yang rosak setiap kali laman mengeluarkan reka bentuk semula.

Permukaan API-nya kemas. Halaman mendaftarkan alat melalui `document.modelContext.registerTool()` — fungsi JavaScript dengan nama, penerangan, dan definisi input JSON Schema. Ejen menemuinya, memadankan niat pengguna dengan alat yang betul, dan mengajalnya. Pelayar menjadi perantara keseluruhan proses itu.

## Percubaan origin

WebMCP dikeluarkan dalam Chrome 146 Canary pada awal 2026, dan mulai Jun 2026 Chrome 149 mempunyai [percubaan origin](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) yang dibuka. Spesifikasi masih Draf Kumpulan Masyarakat — belum di landasan piawai W3C rasmi — tetapi trajektorinya jelas. Angular mempunyai sokongan eksperimen. Cloudflare Browser Run menyokongnya. Ekosistem sedang bergerak.

Penanda aras awal menunjukkan pengurangan beban pengiraan kira-kira 67% berbanding interaksi ejen berasaskan tangkapan skrin. Penggunaan token jatuh secara dramatik — beberapa anggaran meletakkannya 89% lebih cekap daripada pendekatan berasaskan piksel. Itu bukan penambahbaikan marginal. Itu perbezaan antara model tempatan yang benar-benar boleh membantu dan model yang tenggelam dalam konteks sebelum menekan satu butang.

## Mengapa ini penting untuk WebBrain

WebBrain membaca DOM dan pokok kebolehaksesan. Ia tidak mengambil tangkapan skrin. Itu sudah meletakkan kami dalam kedudukan yang lebih baik daripada ejen berasaskan piksel, tetapi kami masih menghadapi masalah asas: halaman itu direka untuk mata manusia, bukan untuk model bahasa yang cuba mencari elemen mana untuk berinteraksi.

WebMCP mengubah persamaan. Jika halaman mendedahkan keupayaannya sebagai alat berstruktur, model perancang kami tidak perlu mentafsir keadaan UI yang kabur untuk bertindak — ia hanya perlu memilih alat yang betul dan mengisi parameter. Itu lebih cepat, lebih murah, lebih boleh dipercayai, dan lebih selamat, kerana ejen beroperasi dalam permukaan yang ditentukan dan bukannya mempunyai kebebasan penuh ke atas setiap elemen pada halaman.

## Perbualan yang memulakannya

Pada 8 Julai, [Dominic Farolino](https://github.com/domfarolino) — salah satu daya penggerak di belakang WebMCP dan pasukan Gemini-in-Chrome — membuka [isu #305](https://github.com/webbrain-one/webbrain/issues/305) di repo kami. Proposisinya ringkas: WebBrain boleh mencari alat WebMCP melalui Chrome DevTools Protocol dan memuatnya ke dalam konteks model, memberikan ejen pandangan berstruktur tentang apa yang halaman boleh lakukan sebelum ia cuba melakukan apa-apa.

Ini tepat jenis perbualan yang kami sukai. Satu pasukan luar dengan pengalaman mendalam platform pelayar, melihat WebBrain dan bertanya: bagaimana kita menjadikannya berfungsi lebih baik? Integrasi mungkin lurus — cari alat melalui CDP, hidangkan kepada perancang, biarkan model memilih — tetapi implikasinya signifikan. Ia bermakna WebBrain boleh beroperasi pada dua peringkat: sandaran serbaguna membaca DOM apabila tiada apa-apa yang lain, dan laluan cepat menggunakan alat diisytiharkan apabila halaman menawarkannya.

Kami teruja tentang ini. Benar-benar.

## Satu jemputan

Inilah yang berlaku apabila orang dari pelbagai sudut ekosistem bertembung. Dominic membina AI asli-pelayar di Google. Kami membina ejen pelayar utama-tempatan. WebMCP ialah jambatan antara keduanya, dan hakikat bahawa seseorang dari dunia itu menghubungi kami memberitahu kami bahawa kita semua menyelesaikan masalah yang sama dari sudut berbeza.

Kami mahukan lebih banyak pertembungan seperti ini.

Jika anda mengusahakan sesuatu yang bersebelahan dengan ejen pelayar — sama ada sambungan pelayar, model tempatan, alat kebolehaksesan, pelayan MCP, atau produk yang bergantung pada automasi web — marilah berbual dengan kami. Buka satu isu. Mulakan perbincangan. Kongsi idea "faydali" anda: yang berguna, yang pelik, yang anda tidak boleh berhenti fikirkan.

Web agentik tidak akan membina dirinya sendiri. Tetapi ia mungkin membina dirinya sendiri jika cukup ramai orang dengan kepingan teka-teki yang berbeza mula membandingkan nota.

[Sertai perbualan di GitHub](https://github.com/webbrain-one/webbrain/issues/305) — dan bawalah idea paling gila anda.
