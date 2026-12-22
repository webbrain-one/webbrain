---
title: >
  MiniMax M3 dan WebBrain Compass 1.0 memasuki benchmark planner WebBrain yang dibekukan
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Kami menjalankan MiniMax M3 melalui OpenRouter dan WebBrain Compass 1.0 melalui api.webbrain.one melawan benchmark tool pertama browser-agent 100 kasus WebBrain yang dibekukan, lalu memperbarui tabel perbandingan Sonnet 4.6.
excerpt: >
  MiniMax M3 berada di 75% keselarasan tool pertama dengan Sonnet, di bawah hasil run MiniMax M2.7 yang lebih lama. WebBrain Compass 1.0 mencapai keselarasan 73% dengan biaya run jauh lebih rendah, tetapi latensi lebih tinggi di jalur uji ini.
titleTag: >
  MiniMax M3 dan WebBrain Compass 1.0 memasuki benchmark planner WebBrain yang dibekukan - Blog WebBrain
ogTitle: >
  MiniMax M3 dan WebBrain Compass 1.0 di bench planner WebBrain yang dibekukan
ogDescription: >
  Dua run hosted baru yang kompatibel dengan OpenAI bergabung ke benchmark tool pertama WebBrain: MiniMax M3 via OpenRouter dan WebBrain Compass 1.0 via api.webbrain.one.
twitterTitle: >
  Benchmark planner MiniMax M3 dan WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: keselarasan Sonnet 75%. WebBrain Compass 1.0: 73%. Harness WebBrain 41 tool yang dibekukan sama.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Kami menambahkan dua run planner hosted kompatibel OpenAI ke benchmark tool pertama WebBrain yang dibekukan: **minimax/minimax-m3** melalui OpenRouter dan **webbrain-cloud 1.0** melalui `https://api.webbrain.one/v1`. Yang mengejutkan, MiniMax M3 tidak mengalahkan hasil MiniMax M2.7 yang lebih lama di harness ini. WebBrain Compass berada tak jauh di belakang M3 dalam keselarasan dengan Sonnet, jauh lebih murah untuk replay, tetapi jauh lebih lambat di jalur endpoint ini.
---

## Apa yang kami jalankan

Kedua run menggunakan 100 prompt browser-agent satu-giliran yang sama dan baseline beku yang sama yang kami pakai untuk hasil planner yang sebanding:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Jangkar kompatibilitas adalah prompt WebBrain Sonnet 4.6 yang dibekukan pada 23 Mei 2026 dan skema 41 tool, hash sistem `5c4fac1387025050`. Kedua endpoint hosted ini sama-sama mendukung tool terstruktur OpenAI native, sehingga run yang dipublikasikan memakai set tool beku lama sebagai `tools` native, bukan fallback panggilan teks yang dipakai untuk eksperimen kompatibilitas template chat lokal.

File hasil:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Hasil utama

| Metrik | MiniMax M3 via OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Kasus selesai | 100/100 | 100/100 |
| Kesalahan transport | 0 | 0 |
| Panggilan tool terurai | 85/100 | 90/100 |
| Kecocokan tepat panggilan pertama (ketat) | 17/100 | 16/100 |
| Kecocokan nama tool vs ideal | 32/100 | 35/100 |
| Kecocokan Sonnet, semua kasus | 75.0% | 73.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 73.9% | 72.8% |
| Latensi median | 3.1s | 8.8s |
| Latensi p95 | 8.2s | 47.1s |
| Total waktu dinding | 214s pada konkurensi 2 | 1,388s pada konkurensi 1 |
| Biaya run yang dilaporkan | $1.06 | $0.12 |

Pembacaan jernih: MiniMax M3 adalah planner hosted yang solid, tetapi bukan peningkatan atas hasil MiniMax M2.7 kami yang tersimpan untuk benchmark tool pertama yang spesifik ini. WebBrain Compass 1.0 sedikit lebih lemah dalam keselarasan dengan Sonnet, tetapi lebih murah di field pemakaian yang dilaporkan dan menghasilkan lebih banyak panggilan tool terurai.

Latensi butuh satu catatan. MiniMax M3 berjalan dengan konkurensi 2, sama seperti run gaya OpenRouter yang lebih lama. WebBrain Compass harus berjalan dengan konkurensi 1; percobaan konkurensi 2 menghasilkan kegagalan transport dari lingkungan ini. Jadi bandingkan latensi median per kasus secara langsung, tetapi perlakukan waktu dinding sebagai sesuatu yang spesifik pada jalur endpoint.

## MiniMax M3 vs MiniMax M2.7

Ini perbandingan yang paling saya pedulikan.

| Model | Panggilan terurai | Tepat | Nama | Sonnet semua | Sonnet pakai tool | Median | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 tidak mundur secara katastropik. Model ini masih melacak Sonnet lebih baik daripada kebanyakan run lokal. Tetapi hasil M2.7 yang lebih lama tetap lebih kuat di setiap metrik kualitas yang kami publikasikan di sini: lebih banyak panggilan tool terurai, lebih banyak aksi pertama yang tepat, kesepakatan nama tool lebih tinggi, dan keselarasan Sonnet lebih baik. M3 juga melaporkan biaya jauh lebih tinggi untuk replay ini.

Itu tidak berarti M3 model yang lebih lemah secara umum. Ini harness routing browser-agent tool pertama yang sempit, dibekukan pada skema WebBrain yang lebih lama. Artinya, kami tidak boleh diam-diam mengganti M2.7 dengan M3 di tabel planner hanya karena nama modelnya lebih baru.

## WebBrain Compass 1.0

WebBrain Compass 1.0 berada tepat di bawah MiniMax M3 dalam keselarasan dengan Sonnet:

| Model | Panggilan terurai | Tepat | Nama | Sonnet semua | Sonnet pakai tool | Median | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Profilnya berbeda. WebBrain Compass menghasilkan lebih banyak panggilan tool dan skor nama tool ideal sedikit lebih baik daripada M3, tetapi lebih jarang selaras dengan pilihan tool pertama Sonnet dan berlatensi jauh lebih tinggi di run ini. Model ini juga melaporkan biaya jauh lebih rendah untuk replay 100 kasus.

Untuk penggunaan produk, ini profil cloud default yang wajar: murah, kompatibel OpenAI, mampu memakai tool native, dan cukup dekat dengan tier planner hosted teratas untuk berguna. Di papan peringkat benchmark, ia berada di bawah MiniMax M3 dan di atas baris Qwen 3.5 4B pada skor Sonnet semua kasus.

## Perbandingan Sonnet 4.6 yang diperbarui

Tabel ini memakai run Claude Sonnet 4.6 yang tersimpan sebagai referensi tool pertama. "Cocok semua" menghitung semua 100 prompt. "Cocok saat Sonnet memakai tool" hanya menghitung 92 prompt saat Sonnet mengeluarkan panggilan tool. "Tepat" dan "Nama" adalah replay yang lebih ketat terhadap `expected/NNN.json`, bukan terhadap referensi Sonnet.

| # | Model | Cocok semua | Cocok saat Sonnet memakai tool | Tingkat panggilan tool | Tingkat nama valid | Tepat | Nama | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Bagian atas tabel makin ramai, tetapi kesimpulannya tidak berubah. Hasil keselarasan Sonnet terbaik yang tersimpan masih klaster Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 bergabung tepat di bawah klaster itu. Karena M3 kira-kira dua kali ukuran M2.7, hasil itu sulit dibenarkan untuk pekerjaan ini: lebih besar, lebih mahal, dan lebih lemah di run planner beku bukanlah pertukaran yang layak.

WebBrain Compass 1.0 berada satu baris lebih rendah, tetapi ini cerita produk yang lebih berguna di sini. Ia pendatang yang bagus dengan tier gratis, dan memberi orang jalur WebBrain yang berfungsi ketika mereka belum punya LLM lokal. Ia juga seharusnya terus membaik seiring kami menyetel optimasi sisi browser di sekitar route hosted.

## Apa yang berubah

Untuk routing planner hosted, saya akan mempertahankan MiniMax M2.7 di tabel di depan MiniMax M3 sampai M3 menang pada run ulang dengan prompt lebih baru atau format tool berbeda. M3 bagus, tetapi hasil WebBrain beku tidak membenarkan perubahan model default, apalagi ketika model yang lebih baru berukuran sekitar dua kali lipat.

Untuk WebBrain Compass, hasilnya lebih berorientasi produk daripada papan peringkat. Ia melewati antarmuka tool terstruktur lama dengan mulus, menyelesaikan semua 100 kasus tanpa kesalahan transport di run final, dan tetap dekat dengan tier MiniMax hosted pada keselarasan Sonnet. Latensinya butuh kerja endpoint, tetapi bentuk kualitas/biaya dapat dipakai, dan tier gratis menjadikannya default praktis bagi siapa pun yang ingin mencoba WebBrain sebelum menyiapkan model lokal.

Uji adil berikutnya adalah prompt produksi dan skema tool saat ini, bukan yang dibekukan pada 23 Mei. Run beku menjawab "bagaimana dibandingkan dengan baris historis kami?" Run skema langsung menjawab "ke mana WebBrain harus merutekan hari ini?"

Tag: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
