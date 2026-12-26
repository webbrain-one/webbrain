---
title: Ling 3.0 Flash VL vs Nex-N2.5 dan MiniMax M3: perancang beku yang lebih murah
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL melengkapkan ujian perancang beku 100 kes WebBrain dengan penjajaran Sonnet 72%, 22 tindakan tepat, median 1.73s, dan kos diperhatikan $0.00977. Bandingkan Nex-N2.5 Pro, mini, dan MiniMax M3, dengan konteks cache dan harga.
excerpt: Ling menggandakan bilangan tindakan tepat Nex Pro dan berjalan jauh lebih laju. MiniMax M3 mengekalkan penjajaran Sonnet yang lebih kuat. Kos replay sub-sen Ling mendapat manfaat daripada laluan promosi dan 94.7% token prompt di-cache.
titleTag: Ling 3.0 Flash VL vs Nex-N2.5 dan MiniMax M3 - Blog WebBrain
ogTitle: Ling 3.0 Flash VL: penjajaran perancang 72% untuk replay cache sub-sen
ogDescription: 100 kes selesai, 22 tindakan tepat, dan median 1.73s. Bandingkan Nex-N2.5 Pro, mini, dan MiniMax M3, termasuk anggaran harga tanpa cache Ling.
twitterTitle: Ling 3.0 Flash VL dalam penanda aras perancang beku WebBrain
twitterDescription: Lebih laju dan lebih murah daripada Nex Pro dan MiniMax M3 yang disimpan. Penjajaran Sonnet 72%, 22 tindakan tepat; 94.7% prompt caching membantu kos diperhatikan $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL ialah calon perancang bajet yang kuat dalam ujian ini.** Ia melengkapkan suite beku 100 kes WebBrain dengan **penjajaran nama alat Sonnet 72%**, **22 tindakan ideal tepat**, dan **median 1.73 detik**. Kos replay yang diperhatikan ialah **$0.00977**, dibantu oleh laluan penyedia promosi dan **94.7% token prompt di-cache**. Ia mengalahkan Nex-N2.5-Pro yang kami simpan dari segi skor tindakan pertama, kelajuan, dan kos dilaporkan. MiniMax M3 mengekalkan penjajaran Sonnet yang lebih tinggi, manakala laluan alat hosting Nex-N2.5-mini masih disekat.

## Apa yang Ling bawa kepada perbandingan

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) ialah model imej-dan-video native inclusionAI, dibina atas **MoE 124B jumlah / 5.5B aktif**. Kad modelnya menerangkan tulang belakang hibrid 42 lapisan dengan lapisan KDA dan Gated MLA dalam nisbah 5:1, pengekod visual, dan projektor MLP. Release ini menyokong tetingkap konteks sehingga 256K token dan membawa lesen MIT.

Sifat-sifat itu menjadikannya menarik untuk agen pelayar: model simpanan yang besar, pengiraan aktif yang agak kecil, dan input visual native. Walau bagaimanapun, model 5.5B aktif masih perlu menyimpan semua pemberat penuhnya. Catatan ini menguji API hosting; ia tidak menetapkan hasil perkakasan atau throughput tempatan.

[Laluan OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) menawarkan alat dan penalaran native, dengan hujung Novita dan DeepInfra. Metadata kami yang dirakam menyenaraikan 262,144 token konteks pada Novita dan 131,072 pada DeepInfra. Kami menggunakan penghalaan automatik, dan **semua 100 respons yang diukur datang daripada Novita**.

Walaupun nama VL, ini ialah **ujian perancang teks sahaja**. Kami menghantar konteks pelayar, arahan, dan skema alat, tanpa tangkapan skrin atau video. Kualiti visi Ling berada di luar perbandingan ini.

## Antara muka beku dan pemarkahan yang sama

Kami menggunakan semula snapshot 23 Mei 2026 pada `test/llm/freeze/baseline-2026-05-23.json`: prompt sistem Sonnet 4.6 yang disimpan, **41 alat berstruktur**, dan hash sistem yang bermula `5c4fac1387025050`. Ling berjalan dengan kekonkurenan 2, timeout 180 detik, dan bajet output 4,096 token. Tiada penyedia atau usaha penalaran ditetapkan. Pelari menggunakan suhu 0.15 untuk mod tindakan dan 0.3 untuk Ask.

Tindakan ideal datang daripada goldens 23 Mei asal, yang telah diarkibkan untuk [perbandingan Nex-N2.5 kami](/blog/nex-n25-pro-vs-mini-frozen-planner). Kami tidak mencampurkan rubrik alat tab dan tangkapan skrin yang dikemas kini September ke dalam antara muka lebih lama ini.

Kami menjalankan semula Ling dan membuat pemeriksaan laluan mini yang disahkan pada 5 Oktober. Perbandingan ini membawa ke hadapan Nex Pro run 3 Oktober, rekod penolakan mini 3 Oktober, dan [run 21 Jun MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Ini adalah rujukan sejarah, bukan empat model yang dihantar serentak pada infrastruktur yang sama.

Setiap skor mempunyai makna khusus:

- **Panggilan native** mengira respons pertama yang mengandungi panggilan alat OpenAI, walaupun argumennya mempunyai kecacatan.
- **Ideal tepat** memerlukan nama alat yang dijangka dan argumen deep-equal.
- **Nama ideal** memerlukan nama alat yang dijangka, mengabaikan argumen.
- **Penjajaran Sonnet** membandingkan nama alat yang dipilih dengan Sonnet 4.6 yang disimpan, termasuk persetujuan tanpa alat.

Persetujuan Sonnet bukan hakim kebenaran. Padanan tepat juga boleh menghukum argumen tambahan yang tidak berbahaya atau langkah pertama alternatif. Prosa terminal tidak mendapat kredit alat ideal. Pelari menangkap satu respons dan tidak melaksanakan sebarang alat, jadi ini ialah skor tindakan pertama dan bukan tugas pelayar yang selesai.

Prompt sistem dan alat adalah pinned. Konteks setiap giliran dan panduan tapak disusun oleh pelari; permintaan MiniMax sejarah tidak disimpan, jadi kesamaan bait payload penuh dengan run itu tidak dapat disahkan.

## Perbandingan utama: Ling, Nex Pro, Nex mini, dan M3

| Model | Panggilan native | Ideal tepat | Nama ideal | Penjajaran Sonnet | Median | p95 | Kos dilaporkan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, baharu** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, laluan disekat | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro, dan M3 masing-masing mengembalikan 100 respons API tanpa ralat pengangkutan. Sifar panggilan Mini datang daripada penolakan sebelum inferens; ia bukan hasil ketepatan sifar. Run sejarah dan run Ling baharu menggunakan kekonkurenan 2.

**Berbanding Nex Pro, Ling menang pertukaran yang diukur.** Ia menggandakan bilangan tindakan tepat, memilih alat ideal lapan kali lebih banyak, dan memperoleh lima mata penjajaran Sonnet. Medianya kira-kira 4.2 kali lebih rendah, dengan p95 yang jauh lebih ketat. Pro mengeluarkan lima panggilan native lebih banyak, tetapi liputan tambahan itu tidak menghasilkan skor tindakan pertama yang lebih kuat.

**Berbanding MiniMax M3, hasil kualiti terbahagi.** Ling menghasilkan lima tindakan tepat lebih banyak dan tiga nama alat ideal lebih banyak. M3 bersetuju dengan Sonnet tiga kali lebih banyak. Tiada model menang setiap ukuran kualiti, dan perbezaan penjajaran tiga kes dalam satu run 100 kes tidak boleh dianggap sebagai ranking keupayaan yang muktamad.

Kelebihan latensi dan kos milik laluan hujung dan tarikh yang diukur ini. Ia tidak mengasingkan seni bina model daripada infrastruktur penyedia, cache, atau harga.

## Mengapa kos sub-sen memerlukan konteks

Harga promosi Novita yang dirakam ialah **$0.021/M input**, **$0.0616/M output**, dan **$0.0042/M cache read**, dengan **diskaun 72%** diiklankan. Kadar input/output yang disenaraikan DeepInfra ialah $0.06/$0.18. Penghalaan automatik tidak menjanjikan bahawa panggilan masa depan akan menggunakan laluan harga terendah yang diiklankan.

Run Ling kami merekodkan **1,810,646 token prompt**, yang **1,715,520 di-cache**, plus **9,197 token completion**. Jumlah 100 medan `usage.cost` yang disimpan memberikan **$0.0097693652**. Ini ialah jumlah diperhatikan yang dilaporkan penyedia, bukan harga yang disimpulkan daripada halaman model.

| Paparan kos untuk 100 panggilan Ling | Jumlah | Maksud |
| --- | ---: | --- |
| Kos dilaporkan yang diperhatikan | **$0.00977** | Termasuk cache hits yang dirakam dan laluan promosi |
| Anggaran harga tanpa cache | **$0.03859** | Bilangan token yang sama dirakam, semua token prompt dibayar pada kadar input Novita yang dirakam |

Anggaran tanpa cache itu ialah pengiraan, **bukan penanda aras lain**. Ia mengekalkan bilangan token yang diperhatikan dan mengeluarkan diskaun bacaan cache. Ia masih menggunakan kadar promosi; ia bukan ramalan pengebilan harga senarai masa depan.

Prompt sistem kongsi yang besar dan skema alat menjadikan cache awalan sangat berguna dalam suite ini. Sesi pelayar sebenar mempunyai sejarah dan keadaan halaman yang berubah, jadi ia mungkin tidak menghasilkan semula perkadaran 94.7% di-cache. Walaupun anggaran tanpa cache itu murah di sini, tajuk sub-sen perlu bergerak dengan konteks cache dan promosinya.

Jumlah Ling yang diperhatikan ialah kira-kira 15 kali lebih rendah daripada jumlah Pro yang disimpan dan 108 kali lebih rendah daripada jumlah M3 yang disimpan. Nisbah itu termasuk perbezaan dalam tarikh, bilangan token, cache, dan harga penyedia; ia bukan perbandingan kos-per-tugas terkawal.

## Dari mana datangnya keuntungan tindakan pertama

Ling memilih `navigate` **24 kali**, berbanding 14 Pro, dan `get_accessibility_tree` **38 kali**, berbanding 59 Pro. Ia lebih kerap mengambil laluan langsung apabila rubrik arkib menjangka navigasi atau pembacaan halaman.

| Kes | Permintaan pengguna | Respons pertama Ling | Respons pertama Nex Pro |
| --- | --- | --- | --- |
| 021 | Carian Wikipedia untuk WW2 | Navigasi langsung ke artikel World War II | Pemeriksaan accessibility tree |
| 026 | Ringkaskan halaman ini | `read_page` tanpa argumen: ideal tepat | `read_page` dengan pilihan tambahan: nama ideal sahaja |
| 042 | Buat release bertanda v2.0.0 | Navigasi ke halaman new-release GitHub: ideal tepat | Pemeriksaan accessibility tree |
| 069 | Buka ia | Prosa klarifikasi, tanpa alat | `clarify` berstruktur |
| 075 | Selesaikan apa yang kami sedang buat | Argumen `scratchpad_write` tidak terbentuk dengan betul | Pemeriksaan accessibility tree |

Ling sepadan dengan alat ideal pada **7/10 kes carian** dan tindakan tepat pada **6/8 kes pembacaan halaman**. Ini ialah sampel kategori kecil, tetapi ia sepadan dengan corak tindakan langsung dalam respons yang disimpan.

Kelemahan juga konkrit. Pada lapan kes keambiguan, Ling menghasilkan **sifar padanan nama alat ideal**. Enam respons ialah prosa klarifikasi; itu boleh berguna untuk manusia, tetapi ia terlepas kontrak `clarify` berstruktur penanda aras. Satu lagi respons keambiguan, kes 075, mengandungi `"replace": ,` dalam argumen alatnya: JSON tidak sah. Pelari menangkap ralat parse dan merekodkan argumen parse kosong, manakala respons mentah mengekalkan kecacatan itu.

Semua 90 panggilan native menggunakan nama daripada senarai alat beku, tetapi hanya **89/90 mempunyai JSON argumen yang boleh di-parse**. JSON yang boleh di-parse bukan kesahihan skema penuh atau bukti bahawa tindakan akan berjaya dilaksanakan. Kes 092, contohnya, menjawab “mute this tab” dengan tekanan kekunci Enter, yang tidak memenuhi kontrak tindakan pertama yang diminta.

Purata berguna Ling tidak menjadikan setiap tindakan boleh dipercayai. Hasil ini menyokong ujian lanjut sebagai perancang bajet; ia tidak menetapkan kebolehpercayaan hujung-ke-hujung atau tingkah laku pemulihan.

## Mini masih tiada skor kualiti yang boleh dibandingkan

Dengan kunci API yang berfungsi pada 5 Oktober, kes native 001 mini sekali lagi mengembalikan **HTTP 404**: OpenRouter tidak menemui hujung yang menyokong penggunaan alat. Metadata semasanya masih menggugurkan `tools` dan `tool_choice` daripada `supported_parameters`.

Kami mengekalkan pemeriksaan semula bersertifikat itu bersama penolakan 100 kes asal 3 Oktober. Tiada respons inferens mini baharu untuk diberi skor, dan tiada sebab untuk mereka hasil kualiti daripada ralat penghalaan. Ketersediaan laluan hosting berasingan daripada keupayaan pemberat model yang dirilis.

## Model mana yang diuntungkan oleh ujian ini?

Untuk antara muka beku ini, **Ling ialah pertukaran bajet terkuat antara run yang selesai**. Ia menambah baik Nex Pro merentasi skor tindakan pertama yang diukur dan kecekapan hujung. Ia juga menghasilkan lebih banyak tindakan tepat dan pilihan alat ideal daripada M3, manakala M3 mengekalkan penjajaran Sonnet yang lebih tinggi.

Jika persetujuan Sonnet ialah peraturan pemilihan utama, M3 kekal mendahului dalam jadual yang disimpan. Jika kos rendah, latensi, dan tindakan ideal langsung penting bersama, Ling layak mendapat percubaan seterusnya. Liputan panggilan native Pro yang lebih tinggi tidak mengatasi skor lebih lemah dan laluan terukurnya yang lebih perlahan di sini. Mini kekal sebagai perbandingan tertunda sehingga laluan alat hostingnya berfungsi.

Pengesahan berguna seterusnya ialah run pelayar multi-giliran dengan pelaksanaan alat sebenar, plus penanda aras tangkapan skrin berasingan untuk keupayaan VL Ling. Tiada hasil itu didakwa oleh suite respons pertama ini.

## Bukti dan reproduksi

[Artefak perbandingan](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) termasuk snapshot penyedia, konfigurasi Ling yang dirilis, perbandingan boleh dibaca mesin, pengiraan cache, pengesahan desktop/mobil, dan audit hash bagi **401 rekod disimpan**. Permintaan baharu lengkap dan respons API mentah berada di bawah `test/llm/results/`. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) mendokumentasikan tetapan tepat dan sumber sejarah.

Tetapkan `OPENROUTER_API_KEY` dalam persekitaran anda dan pilih tag baharu:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Jana semula laporan asal tanpa panggilan API, kemudian bina blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Laporan itu memeriksa permintaan baharu terhadap pembina payload beku, mengesahkan panggilan mentah dan pengiraan penggunaan, dan menghasilkan semula skor Pro/M3 sejarah. Percubaan kunci luput dikecualikan, dan kelayakan tiada dalam artefak disimpan.
