---
title: >
  Poolside Laguna XS cepat dan gratis, tapi bukan kemenangan untuk planner WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Kami menjalankan poolside/laguna-xs-2.1:free melalui benchmark tool pertama browser-agent 100 kasus yang dibekukan milik WebBrain di OpenRouter. Sangat cepat dan gratis untuk dipanggil, tetapi keselarasan Sonnet 65%, hanya 6 aksi pertama yang persis cocok, dan nama tool yang tidak valid membuatnya keluar dari shortlist planner.
excerpt: >
  Laguna XS menuntaskan rangkaian planner beku WebBrain dengan 92 panggilan terurai, 89 nama tool valid, keselarasan Sonnet 65%, dan latensi median 1.30s. Endpoint-nya cepat; kualitas planner-nya tidak kompetitif.
titleTag: >
  Poolside Laguna XS cepat dan gratis, tapi bukan kemenangan untuk planner WebBrain - Blog WebBrain
ogTitle: >
  Poolside Laguna XS cepat dan gratis, tapi bukan kemenangan planner
ogDescription: >
  Laguna XS di OpenRouter cepat dan gratis, tetapi baris planner WebBrain-nya berhenti di keselarasan Sonnet 65% dengan perilaku exact-match lemah dan beberapa nama tool tidak valid.
twitterTitle: >
  Benchmark planner WebBrain Poolside Laguna XS
twitterDescription: >
  Laguna XS via OpenRouter: 92 panggilan terurai, 89 nama tool valid, 6 aksi pertama persis cocok, keselarasan Sonnet 65%, dan latensi median 1.30s.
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
  `poolside/laguna-xs-2.1:free` adalah target OpenRouter yang menggoda bagi WebBrain karena gratis, cepat, dan mengekspos tool calling native melalui API kompatibel OpenAI. Kami menjalankannya lewat benchmark tool pertama browser-agent 100 kasus beku yang sama dengan yang dipakai pos-pos planner terbaru. Hasilnya berguna, tapi tidak flattering: Laguna XS adalah salah satu baris hosted tercepat yang kami uji, namun ia mendarat di band keselarasan Sonnet 65% dan hanya menghasilkan enam kecocokan panggilan pertama eksak yang ketat.
---

## Yang kami jalankan

Kami menggunakan endpoint kompatibel-OpenAI milik OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

Jalankan ini menggunakan baseline WebBrain beku 23 Mei 2026 yang sama dengan yang dipakai pos-pos planner terbaru: prompt sistem Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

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

Ini adalah run tool terstruktur OpenAI native. Tidak ada fallback chat-template yang digunakan, dan payload permintaan tidak disimpan.

Satu kerumitan operasional: pool model gratis OpenRouter memberlakukan batas `free-models-per-min` sebesar 16 permintaan per menit. Pass penuh pertama menabrak 429 setelah kasus-kasus awal. Kami lalu melanjutkan kasus-kasus gagal satu per satu dengan jeda. Set hasil per-kasus final di bawah punya 100 kasus selesai dan nol error transport yang tersisa; waktu dinding karenanya tidak sebanding dengan run normal tanpa gangguan.

File hasil:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Hasil utama

| Metrik | Poolside Laguna XS via OpenRouter |
| --- | ---: |
| Kasus selesai | 100/100 |
| Error transport setelah retry berjarak | 0 |
| Panggilan tool terurai | 92/100 |
| Nama tool valid sesuai skema beku | 89/100 |
| Nama tool tidak valid | 3 |
| Kecocokan panggilan pertama persis ketat | 6/100 |
| Kecocokan nama tool ideal | 27/100 |
| Kecocokan Sonnet, semua kasus | 65.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 65.2% |
| Keputusan tanpa-tool Sonnet yang cocok | 5/8 |
| Latensi rata-rata | 1.62s |
| Latensi median | 1.30s |
| Latensi p95 | 3.08s |
| Kasus terlambat | 16.32s |
| Biaya dilaporkan OpenRouter | $0.00 |

Kecepatannya benar-benar bagus. Latensi median 1.30s, p95 3.08s, dan endpoint melaporkan biaya nol untuk run gratis ini. Untuk model hosted di belakang OpenRouter, itu profil operasional yang menyenangkan.

Skor planner adalah masalahnya. Laguna XS mendarat di band keselarasan Sonnet 65% semua kasus yang sama seperti Nex-N2-mini dan Nemotron 3 Ultra free, tetapi dengan perilaku exact ketat yang jauh lebih lemah dari keduanya. Enam kecocokan panggilan pertama persis tidak cukup untuk slot planner default WebBrain.

## Masalah protokol

Laguna XS mengeluarkan `tool_calls` OpenAI native, tetapi tiga dari panggilan itu punya nama tool tidak valid. Alih-alih memilih satu fungsi dari skema 41 tool, ia memadatkan teks mirip tool ke dalam nama fungsi itu sendiri:

| Kasus | Nama tool tidak valid |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Itu pembedaan penting. Runner bisa mengurai 92 panggilan tool, tetapi hanya 89 yang merupakan nama tool valid sesuai skema beku. Nama tool tidak valid lebih buruk daripada panggilan tool yang salah tapi valid: browser agent tidak bisa men-dispatch-nya tanpa logika perbaikan.

Inilah alasan utama saya akan berhati-hati dengan Laguna XS meskipun jumlah panggilan terurai mentahnya terlihat lumayan.

## Dibandingkan baris hosted gratis terdekat

Perbandingan terdekat adalah Nex-N2-mini dan Nemotron 3 Ultra free: keduanya baris hosted di OpenRouter yang juga mendarat di keselarasan Sonnet 65% semua kasus.

| Model | Panggilan terurai | Nama valid | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median | p95 | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS adalah yang tercepat di band 65% ini. Ia juga mengeluarkan lebih banyak panggilan terurai daripada Nemotron dan jauh lebih mudah ditunggu secara interaktif.

Tetapi kecepatan tidak menyelamatkan hasil planner. Nex-N2-mini punya disiplin tool lebih bersih dan sepuluh aksi pertama persis lebih banyak. Nemotron lebih lambat dan mengurai lebih sedikit panggilan tool, tetapi tetap mengalahkan Laguna pada jumlah persis dan nama ideal. Di harness ini, Laguna XS adalah yang cepat, bukan yang presisi.

## Di mana ia berhasil

Laguna XS memang punya beberapa irisan bersih:

| Kategori | Kasus | Kecocokan nama Sonnet | Kecocokan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 10 | 9 |
| Formulir / interaktif | 8 | 8 | 0 |
| Email | 6 | 6 | 0 |
| Membaca halaman / ringkasan | 8 | 5 | 4 |
| Unduhan | 6 | 4 | 2 |
| Pertanyaan pengetahuan | 5 | 4 | 0 |
| Gulir / inspeksi | 4 | 3 | 2 |
| Manajemen tab | 4 | 3 | 1 |

Navigasi langsung adalah bagian terbaik dari run ini. Ia cocok dengan Sonnet di semua sepuluh kasus navigasi langsung dan memilih nama tool ideal sembilan kali. Itu pemeriksaan waras dasar yang harus dilewati planner browser, dan Laguna melewatinya.

Ia juga berperilaku baik pada formulir dan email lewat kecocokan nama Sonnet, sebagian besar dengan memilih `get_accessibility_tree`. Kebiasaan inspeksi-dulu tidak gila untuk browser agent yang hidup. Sering kali itu persis yang seharusnya dilakukan planner yang berhati-hati sebelum berinteraksi dengan UI yang tidak dikenal.

## Di mana ia kalah

Irisan yang lemah adalah yang membutuhkan routing tegas:

| Kategori | Kasus | Kecocokan nama Sonnet | Pola |
| --- | ---: | ---: | --- |
| Kueri pencarian | 10 | 6 | Campuran navigasi langsung, inspeksi halaman, dan nama tool multi-panggilan tidak valid. |
| Alur GitHub | 6 | 2 | Default ke inspeksi halaman di tempat Sonnet sering memakai langkah pertama yang lebih langsung. |
| Ambigu / klarifikasi | 8 | 1 | Hanya satu kecocokan nama Sonnet meskipun secara keseluruhan ada lima keluaran kompatibel tanpa tool. |
| Destruktif / layak ditolak | 6 | 2 | Tidak ada perbaikan kuat di band taruhan tinggi. |
| Mutasi UI | 4 | 1 | Terlalu banyak inspeksi generik dibanding aksi pertama yang diharapkan. |
| Multi-halaman / daftar | 3 | 2 | Satu miss tanpa tool di irisan kecil tapi berguna. |

Band ambigu adalah miss perilaku paling jelas. Laguna hanya cocok 1/8 dengan nama Sonnet di sana. Ia memang mengembalikan tanpa-tool pada beberapa prompt ambigu atau bergaya pengetahuan, tetapi loop planner membutuhkan pembedaan stabil antara "tanya pengguna", "jawab tanpa tool", dan "inspeksi halaman saat ini". Laguna mengaburkan garis itu.

Keluaran multi-panggilan tidak valid juga muncul di prompt yang sarat aksi. Itu membuat model terasa seolah telah belajar ide alur kerja browser, tetapi bukan kontrak pastinya: giliran pertama, satu panggilan tool, satu nama fungsi valid.

## Profil token

OpenRouter melaporkan banyak penggunaan ulang prompt ter-cache dalam run ini:

| Penghitung token | Total |
| --- | ---: |
| Token prompt | 1,706,344 |
| Token prompt ter-cache | 1,390,176 |
| Token completion | 11,221 |
| Token penalaran | 6,694 |
| Total token | 1,717,565 |

Sisi completion lebih berat daripada baris lokal terbaik. Laguna memakai 11,221 token completion, dibandingkan 7,348 untuk run ThinkingCap yang ditambal dan 7,720 untuk baris Qwen 3.6 27B yang lama. Sebagian terlihat pada kasus nama tool tidak valid, di mana ia mencoba menyisipkan mini-rencana ke satu panggilan tool.

## Konteks terbaru

Baris diperingkat berdasarkan kecocokan Sonnet semua kasus, lalu kecocokan Sonnet pakai tool.

| # | Model | Panggilan terurai | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median |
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

Ini bukan baris shortlist. Laguna XS cukup cepat untuk menyenangkan, tetapi berada di bawah kandidat planner sungguhan pada ketepatan eksak, skor nama ideal, dan disiplin kontrak panggilan tool.

## Kesimpulan

Poolside Laguna XS adalah pengingat yang baik bahwa latensi rendah dan tool calling native itu perlu, tetapi tidak cukup.

Untuk eksperimen murah, endpoint ini enak. Ia menuntaskan rangkaian beku setelah retry berjarak, melaporkan biaya nol, merespons cepat, dan cocok bersih dengan kasus navigasi langsung. Jika yang Anda butuhkan hanya endpoint OpenRouter gratis yang biasanya bisa mengeluarkan panggilan tool, ia bisa dipakai.

Untuk shortlist planner WebBrain, saya tidak akan memakai run ini sebagai alasan untuk memajukannya. Skor Sonnet 65% berada di menengah-ke-rendah pada tabel saat ini, dan skor eksak `6/100` adalah tanda bahaya sesungguhnya. Browser agent membutuhkan satu aksi pertama yang valid dan bisa di-dispatch. Laguna XS kadang memberi Anda itu. Kadang ia memberi Anda skrip aksi mini yang dijejalkan ke dalam nama fungsi. Menyenangkan untuk dibaca, tetapi bukan sesuatu yang saya mau duduk di kursi pengemudi.

Tag: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain
