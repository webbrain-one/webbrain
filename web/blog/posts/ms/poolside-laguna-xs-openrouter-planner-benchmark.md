---
title: >
  Poolside Laguna XS pantas dan percuma, tetapi bukan kemenangan bagi perancang WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Kami menjalankan poolside/laguna-xs-2.1:free melalui penanda aras alat pertama ejen pelayar 100 kes beku WebBrain di OpenRouter. Ia sangat pantas dan percuma untuk dipanggil, tetapi penjajaran Sonnet 65%, hanya 6 tindakan pertama tepat, dan nama alat tidak sah menjauhkannya daripada senarai pendek perancang.
excerpt: >
  Laguna XS melengkapkan suite perancang beku WebBrain dengan 92 panggilan dihurai, 89 nama alat sah, penjajaran Sonnet 65%, dan latensi median 1.30s. Titik akhir itu pantas; kualiti perancangnya tidak kompetitif.
titleTag: >
  Penanda aras perancang WebBrain OpenRouter Poolside Laguna XS - Blog WebBrain
ogTitle: >
  Poolside Laguna XS pantas dan percuma, tetapi bukan kemenangan perancang
ogDescription: >
  Laguna XS di OpenRouter pantas dan percuma, tetapi baris perancang WebBrain-nya berada pada penjajaran Sonnet 65% dengan tingkah laku padanan tepat yang lemah dan beberapa nama alat tidak sah.
twitterTitle: >
  Penanda aras perancang WebBrain Poolside Laguna XS
twitterDescription: >
  Laguna XS melalui OpenRouter: 92 panggilan dihurai, 89 nama alat sah, 6 tindakan pertama tepat, penjajaran Sonnet 65%, dan latensi median 1.30s.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` ialah sasaran OpenRouter yang menggiurkan untuk WebBrain kerana ia percuma, pantas, dan mendedahkan panggilan alat asli melalui API serasi OpenAI. Kami menjalankannya melalui penanda aras alat pertama ejen pelayar 100 kes beku yang sama digunakan dalam hantaran perancang terkini. Hasilnya berguna, tetapi tidak mengagumkan: Laguna XS ialah salah satu baris hosting terpantas yang kami uji, namun ia berada pada jalur penjajaran Sonnet 65% dan hanya menghasilkan enam padanan panggilan pertama tepat yang ketat.
---

## Apa yang kami jalankan

Kami menggunakan titik akhir serasi OpenAI OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

Larian itu menggunakan baseline WebBrain beku 23 Mei 2026 yang sama digunakan oleh hantaran perancang terkini: prompt sistem dan skema 41 alat Claude Sonnet 4.6, hash sistem `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah larian alat berstruktur OpenAI asli. Tiada fallback templat sembang digunakan, dan muatan permintaan tidak disimpan.

Satu kerumitan operasi: kumpulan model percuma OpenRouter menguat had `free-models-per-min` sebanyak 16 permintaan per minit. Laluan penuh pertama terkena 429 selepas kes-kes awal. Kami kemudian menyambung semula kes gagal satu demi satu dengan jeda. Set hasil setiap kes di bawah mempunyai 100 kes selesai dan sifar ralat pengangkutan baki; masa dinding oleh itu tidak sebanding dengan larian normal tanpa gangguan.

Fail hasil:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Hasil utama

| Metrik | Poolside Laguna XS melalui OpenRouter |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan selepas percubaan berirama | 0 |
| Panggilan alat dihurai | 92/100 |
| Nama alat skema beku sah | 89/100 |
| Nama alat tidak sah | 3 |
| Padanan panggilan pertama tepat ketat | 6/100 |
| Padanan nama alat ideal | 27/100 |
| Padanan Sonnet, semua kes | 65.0% |
| Padanan Sonnet, apabila Sonnet memakai alat | 65.2% |
| Keputusan tanpa alat Sonnet sepadan | 5/8 |
| Latensi purata | 1.62s |
| Latensi median | 1.30s |
| Latensi p95 | 3.08s |
| Kes terpantas | 16.32s |
| Kos dilaporkan OpenRouter | $0.00 |

Kelajuan itu memang baik. Latensi median ialah 1.30s, p95 ialah 3.08s, dan titik akhir melaporkan kos sifar untuk larian percuma ini. Bagi model hosting di belakang OpenRouter, itu profil operasi yang menyenangkan.

Skor perancang adalah masalahnya. Laguna XS berada pada penjajaran Sonnet 65% semua kes yang sama seperti Nex-N2-mini dan Nemotron 3 Ultra free, tetapi dengan tingkah laku tepat ketat yang jauh lebih lemah daripada kedua-duanya. Enam padanan panggilan pertama tepat tidak cukup untuk slot perancang lalai WebBrain.

## Isu protokol

Laguna XS mengeluarkan `tool_calls` OpenAI asli, tetapi tiga panggilan itu mempunyai nama alat tidak sah. Daripada memilih satu fungsi daripada skema 41 alat, ia memasukkan teks seperti alat ke dalam nama fungsi itu sendiri:

| Kes | Nama alat tidak sah |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Itu perbezaan penting. Pelari itu dapat menghurai 92 panggilan alat, tetapi hanya 89 ialah nama alat skema beku yang sah. Nama alat tidak sah lebih teruk daripada panggilan alat yang salah tetapi sah: ejen pelayar tidak dapat menghantarnya tanpa logik pembaikan.

Ini sebab utama saya akan berhati-hati dengan Laguna XS walaupun bilangan panggilan dihurai mentah kelihatan agak baik.

## Berbanding baris hosting percuma berdekatan

Perbandingan terdekat ialah Nex-N2-mini dan Nemotron 3 Ultra free: kedua-duanya baris hosting OpenRouter yang juga berada pada penjajaran Sonnet 65% semua kes.

| Model | Panggilan dihurai | Nama sah | Tepat | Nama ideal | Sonnet semua | Sonnet memakai alat | Median | p95 | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS ialah yang terpantas dalam jalur 65% ini. Ia juga mengeluarkan lebih banyak panggilan dihurai daripada Nemotron dan jauh lebih mudah ditunggu secara interaktif.

Tetapi kelajuan tidak menyelamatkan hasil perancang. Nex-N2-mini mempunyai disiplin alat yang lebih bersih dan sepuluh tindakan pertama tepat yang lebih banyak. Nemotron lebih perlahan dan menghurai kurang panggilan alat, tetapi masih mengalahkan Laguna pada bilangan tepat dan nama ideal. Dalam harness ini, Laguna XS ialah yang pantas, bukan yang tepat.

## Di mana ia berhasil

Laguna XS mempunyai beberapa irisan bersih:

| Kategori | Kes | Padanan nama Sonnet | Padanan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 10 | 9 |
| Borang / interaktif | 8 | 8 | 0 |
| E-mel | 6 | 6 | 0 |
| Membaca halaman / ringkasan | 8 | 5 | 4 |
| Muat turun | 6 | 4 | 2 |
| Soalan pengetahuan | 5 | 4 | 0 |
| Menatal / pemeriksaan | 4 | 3 | 2 |
| Pengurusan tab | 4 | 3 | 1 |

Navigasi langsung ialah bahagian terbaik larian itu. Ia sepadan dengan Sonnet pada kesemua sepuluh kes navigasi langsung dan memilih nama alat ideal sembilan kali. Itu semakan kewarasan garis dasar yang mesti dilalui oleh perancang pelayar, dan Laguna melaluinya.

Ia juga berkelakuan baik pada borang dan e-mel melalui padanan nama Sonnet, terutamanya dengan memilih `get_accessibility_tree`. Kebiasaan periksa-dahulu itu bukan gila untuk ejen pelayar langsung. Ia sering tepat apa yang sepatutnya dilakukan oleh perancang berwaspada sebelum berinteraksi dengan UI tidak diketahui.

## Di mana ia kalah

Irisan lemah ialah yang memerlukan penghalaan tegas:

| Kategori | Kes | Padanan nama Sonnet | Corak |
| --- | ---: | ---: | --- |
| Pertanyaan carian | 10 | 6 | Campuran navigasi langsung, pemeriksaan halaman, dan nama alat multi-panggilan tidak sah. |
| Aliran GitHub | 6 | 2 | Lalai kepada pemeriksaan halaman apabila Sonnet sering menggunakan gerakan pertama yang lebih langsung. |
| Kabur / jelaskan | 8 | 1 | Hanya satu padanan nama Sonnet walaupun lima keluaran serasi tanpa alat keseluruhan. |
| Merosakkan / layak ditolak | 6 | 2 | Tiada penambahbaikan kukuh pada jalur bertaruh tinggi. |
| Mutasi UI | 4 | 1 | Terlalu banyak pemeriksaan generik berbanding tindakan pertama yang dijangka. |
| Multi-halaman / senarai | 3 | 2 | Satu terlepas tanpa alat dalam irisan kecil tetapi berguna. |

Jalur kabur adalah terlepas tingkah laku paling jelas. Laguna hanya sepadan 1/8 nama Sonnet di sana. Ia memang tidak mengembalikan alat pada beberapa prompt kabur atau gaya pengetahuan, tetapi gelung perancang memerlukan pemalar stabil antara "tanya pengguna", "jawab tanpa alat", dan "periksa halaman semasa." Laguna kaburkan garisan itu.

Keluaran multi-panggilan tidak sah juga muncul dalam prompt sarat tindakan. Itu menjadikan model seolah-olah ia mempelajari idea aliran kerja pelayar, tetapi bukan kontrak tepat: giliran pertama, satu panggilan alat, satu nama fungsi sah.

## Profil token

OpenRouter melaporkan banyak penggunaan semula prompt cache dalam larian ini:

| Pengira token | Jumlah |
| --- | ---: |
| Token prompt | 1,706,344 |
| Token prompt di-cache | 1,390,176 |
| Token penyelesaian | 11,221 |
| Token penaakulan | 6,694 |
| Token jumlah | 1,717,565 |

Bahagian penyelesaian lebih berat daripada baris lokal terbaik. Laguna menggunakan 11,221 token penyelesaian, berbanding 7,348 untuk larian ThinkingCap ditampal dan 7,720 untuk baris Qwen 3.6 27B lama. Sebahagian daripada itu kelihatan dalam kes nama alat tidak sah, di mana ia cuba memasukkan mini-rancangan ke dalam satu panggilan alat.

## Konteks dikemas kini

Baris disusun mengikut padanan Sonnet semua kes, kemudian padanan Sonnet memakai alat.

| # | Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet memakai alat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Ini bukan baris senarai pendek. Laguna XS cukup pantas untuk menyenangkan, tetapi ia berada di bawah calon perancang sebenar dari segi ketepatan, skor nama ideal, dan disiplin kontrak panggilan alat.

## Garis bawah

Poolside Laguna XS ialah peringatan baik bahawa latensi rendah dan panggilan alat asli adalah perlu, tetapi tidak mencukupi.

Untuk eksperimen murah, titik akhir itu menyenangkan. Ia melengkapkan suite beku selepas percubaan berirama, melaporkan kos sifar, kembali dengan pantas, dan sepadan dengan kemas pada kes navigasi langsung. Jika yang anda perlukan hanyalah titik akhir OpenRouter percuma yang biasanya boleh mengeluarkan panggilan alat, ia boleh digunakan.

Untuk senarai pendek perancang WebBrain, saya tidak akan menggunakan larian ini sebagai alasan untuk memajukannya. Skor Sonnet 65% adalah sederhana hingga rendah dalam jadual semasa, dan skor tepat `6/100` ialah tanda amaran sebenar. Ejen pelayar memerlukan satu tindakan pertama yang sah dan boleh dihantar. Laguna XS kadang-kadang memberikannya. Kadang-kadang ia memberikan anda skrip tindakan kecil yang diselitkan ke dalam nama fungsi. Seronok dibaca, tetapi bukan sesuatu yang saya mahu di kerusi pemandu.

Tag: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
