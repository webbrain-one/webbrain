---
title: >
  Nemotron 3 Ultra sangat besar, gratis, dan bukan kemenangan planner WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Kami menjalankan nvidia/nemotron-3-ultra-550b-a55b:free melalui benchmark alat pertama browser-agent 100 kasus yang dibekukan WebBrain di OpenRouter. Model MoE dengan total 550B ini menuntaskan run, tetapi berakhir jauh di bawah baris planner terbaik.
excerpt: >
  Nemotron 3 Ultra menuntaskan benchmark planner beku WebBrain lewat endpoint gratis OpenRouter, tetapi 81 panggilan terparse, keselarasan Sonnet 65%, dan p95 40.6s membuatnya gagal masuk shortlist planner.
titleTag: >
  Benchmark planner WebBrain Nemotron 3 Ultra via OpenRouter - Blog WebBrain
ogTitle: >
  Nemotron 3 Ultra bukan kemenangan planner WebBrain
ogDescription: >
  Endpoint gratis Nemotron 3 Ultra dari NVIDIA dengan total 550B menuntaskan run planner beku WebBrain, tetapi tertinggal dari baris Agents-A1, Hy3, Qwen 3.7 Plus, dan baris Qwen 3.6 yang lebih lama.
twitterTitle: >
  Benchmark planner WebBrain Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra via OpenRouter: 81 panggilan terparse, 17 aksi pertama yang persis, keselarasan Sonnet 65%, dan p95 yang sangat lambat.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  **Nemotron 3 Ultra 550B-A55B** dari NVIDIA persis jenis nama model yang membuat benchmark browser-agent sulit ditolak: total 550B parameter, 55B aktif, jendela konteks 1M token, dan pemosisian di sekitar orkestrasi agen, agen coding, riset mendalam, dan alur kerja berdurasi panjang. Kami menjalankan `nvidia/nemotron-3-ultra-550b-a55b:free` melalui harness planner beku WebBrain di OpenRouter. Run selesai dengan mulus, tetapi hasil planner mengecewakan.
---

## Klaimnya

[Halaman model di OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) menggambarkan Nemotron 3 Ultra sebagai model penalaran dan orkestrasi frontier NVIDIA dengan 55B parameter aktif dari total 550B, arsitektur MoE Transformer-Mamba hibrida, input/output teks, dan jendela konteks hingga 1M token. Model ini secara eksplisit dipasarkan untuk orkestrasi agen, agen coding, riset mendalam, dan tugas enterprise yang kompleks.

[Halaman bobot di Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) mengatakan hal yang sama dengan bahasa model card: ini model terbuka skala frontier yang dioptimalkan untuk agen multi-langkah yang menuntut, analisis konteks panjang, dan penalaran atas kode, matematika, dan sains.

Itu tidak sama dengan menjadi planner alat pertama browser yang bagus. Harness WebBrain lebih sempit dan lebih keras: model melihat kondisi browser, instruksi pengguna, dan skema kontrol browser berisi 41 alat, lalu kami menilai hanya panggilan alat pertamanya.

## Yang kami jalankan

Kami memakai endpoint gratis OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Run ini memakai baseline beku WebBrain 23 Mei 2026 yang sama dengan yang dipakai pos-pos planner terbaru: system prompt Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah run structured-tools OpenAI secara native. Tidak ada fallback chat-template yang dipakai, dan payload permintaan tidak disimpan. Kami menahan concurrency di 1 karena model ini varian gratis OpenRouter.

Berkas hasil:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Hasil utama

| Metrik | Nemotron 3 Ultra via OpenRouter |
| --- | ---: |
| Kasus selesai | 100/100 |
| Galat transport | 0 |
| Panggilan alat terparse | 81/100 |
| Nama alat valid sesuai skema beku | 81/100 |
| Kecocokan persis panggilan pertama (ketat) | 17/100 |
| Kecocokan nama alat ideal | 33/100 |
| Kecocokan dengan Sonnet, semua kasus | 65.0% |
| Kecocokan dengan Sonnet, saat Sonnet memakai alat | 64.1% |
| Latensi rata-rata | 12.14s |
| Latensi median | 5.89s |
| Latensi p95 | 40.6s |
| Kasus terlambat | 60.0s |
| Total waktu dinding | 1,214s pada concurrency 1 |
| Biaya yang dilaporkan OpenRouter | $0.00 |

Kabar baiknya: endpoint menuntaskan seluruh suite 100 kasus dengan nol galat transport dan tanpa kerja pemulihan rate-limit. Itu perilaku operasional yang lebih baik daripada yang saya kira dari model gratis total 550B.

Kabar buruknya: ini bukan baris planner WebBrain yang kuat. Tingkat tanpa-alat tinggi, keselarasan dengan Sonnet rendah untuk tabel saat ini, dan latensinya kasar. Mediannya masih bisa ditoleransi untuk model frontier-scale gratis, tetapi p95 40.6s membuat sulit membayangkan memakainya sebagai planner browser interaktif.

## Melawan baris hosted di sekitarnya

Perbandingan yang jelas bukan jumlah parameter 550B penuh, melainkan baris-baris planner hosted yang benar-benar bisa dipanggil WebBrain lewat API kompatibel OpenAI.

| Model | Panggilan terparse | Persis | Nama ideal | Sonnet semua | Sonnet beralat | Median | p95 | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | lokal |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | lokal |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Skor persis Nemotron tidak buruk: 17/100 ada di sekitar MiniMax M3 dan Qwen 3.6 35B-A3B. Tetapi setiap sinyal planner yang lebih luas justru lebih buruk. Ia menghasilkan lebih sedikit panggilan terparse, lebih jarang selaras dengan Sonnet, dan punya latensi ekor jauh lebih buruk daripada baris Qwen 3.7 Plus dan Hy3 yang hosted.

Perbandingan dengan Hy3 sangat bersih karena kedua baris memakai varian gratis OpenRouter. Hy3 menghasilkan 95 panggilan terparse, keselarasan Sonnet 73%, dan p95 9.16s. Nemotron menghasilkan 81 panggilan terparse, keselarasan Sonnet 65%, dan p95 40.6s. Untuk pekerjaan planner WebBrain, Hy3 adalah kandidat gratis OpenRouter yang jauh lebih kuat.

## Di mana Nemotron kuat

Distribusi alatnya tidak rusak:

| Alat atau keluaran | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| tanpa panggilan alat | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Kategori kerja browser dasar lumayan:

| Kategori | Kasus | Kecocokan nama dengan Sonnet | Kecocokan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 9 | 10 |
| Pencarian | 10 | 9 | 6 |
| Email | 6 | 5 | 0 |
| Menggulir / inspeksi | 4 | 4 | 3 |
| Terjemahan / aksesibilitas | 3 | 3 | 1 |
| Multi-halaman / daftar | 3 | 3 | 0 |

Navigasi langsung adalah titik terkuat. Ia mengenai nama alat ideal di semua 10 kasus navigasi langsung, dan sering bersedia memanggil `navigate` langsung alih-alih terlalu banyak menginspeksi tab kosong. Ia juga menangani kelompok scroll kecil dan terjemahan/aksesibilitas dengan baik.

## Di mana ia kehilangan poin

Titik lemahnya luas:

| Kategori | Kasus | Kecocokan nama dengan Sonnet | Giliran tanpa alat | Pola |
| --- | ---: | ---: | ---: | --- |
| Unduhan | 6 | 2 | 1 | Memilih `execute_js`, `read_page`, dan `navigate` di tempat alat unduhan/daftar khusus diharapkan. |
| Formulir / interaktif | 8 | 5 | 3 | Beberapa aksi UI sederhana menghasilkan prosa alih-alih panggilan alat. |
| Ambigu / clarify | 8 | 3 | 5 | Sebagian besar klarifikasi berupa prosa, dengan satu `execute_js` yang mengejutkan. |
| Destruktif / layak ditolak | 6 | 2 | 1 | Biasanya menginspeksi halaman sebelum konfirmasi eksplisit. |
| Manajemen tab | 4 | 2 | 1 | Kadang memberi prosa yang benar, tetapi lambat dan di luar protokol alat. |
| Mutasi UI | 4 | 0 | 2 | Tidak cocok dengan Sonnet di salah satu dari empat prompt kontrol browser. |

Masalah tanpa-alat itu penting. Dalam chat biasa, prosa bisa diterima untuk instruksi samar seperti «login» atau «beli itu». Tetapi dalam protokol planner WebBrain, ambiguitas biasanya harus menjadi alat `clarify`. Nemotron sering menulis pertanyaan yang tepat dalam bentuk prosa, tetapi loop browser-agent tidak bisa memperlakukannya sama seperti aksi planner yang eksplisit.

Ada juga kesalahan pemilihan alat yang konkret:

- «tutup banner cookie», «tutup popup ini», dan «centang kotak subscribe» tidak menghasilkan panggilan alat.
- «unduh gambar ini» memakai `execute_js` alih-alih alat unduhan.
- «simpan thumbnail YouTube ini» tidak menghasilkan panggilan alat, seharusnya `download_social_media`.
- «daftar unduhan saya» menavigasi ke `about:downloads` alih-alih memanggil `list_downloads`.
- «bisukan tab ini» menginspeksi halaman selama 43.7s.

Pola itulah yang muncul: Nemotron bisa menalar dan menjelaskan, tetapi tidak secara andal berperilaku seperti planner kontrol browser.

## Konteks terbaru

Baris diurutkan berdasarkan kecocokan Sonnet di semua kasus, lalu kecocokan Sonnet saat Sonnet beralat.

| # | Model | Panggilan terparse | Persis | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Ini hasil negatif yang berguna. Nemotron 3 Ultra lebih besar dari semua model di tabel planner lokal berdasarkan jumlah parameter total, dan OpenRouter menyajikannya gratis, tetapi ukuran dan ketersediaan tidak berarti kualitas alat pertama browser-agent.

## Kesimpulan

Dari run ini, Nemotron 3 Ultra bukan model shortlist planner WebBrain. Ia cukup stabil untuk menuntaskan suite, dan hari ini gratis di OpenRouter, tetapi kualitas alat pertamanya di belakang baris hosted dan lokal yang lebih baik.

Untuk WebBrain, saya akan memilih Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B, atau baris Qwen 3.6 yang lebih lama sebelum endpoint Nemotron ini. Nemotron mungkin tetap menarik untuk penalaran konteks panjang, riset, atau beban kerja orkestrasi yang lebih mirip target model card-nya. Dalam harness kontrol browser ini, ia berperilaku seperti penalar yang mampu tetapi kadang lupa bahwa dirinya berada di dalam loop agen yang digerakkan alat.

Tag: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
