---
title: >
  Tencent Hy3 adalah planner OpenRouter yang hebat, tapi untuk sekarang hanya teks
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Kami menjalankan Tencent Hy3 melalui benchmark planner browser-agent 100 kasus yang dibekukan WebBrain di OpenRouter. Hy3 masuk ke tier planner hosted yang serius dengan 95 tool call terparse, 20 kecocokan persis aksi pertama, dan 73% keselarasan dengan Sonnet, tetapi model saat ini masih hanya teks.
excerpt: >
  Tencent Hy3 mencapai 95/100 tool call terparse, 20/100 kecocokan persis aksi pertama, dan 73% keselarasan Sonnet. Ini baris planner OpenRouter yang kuat, dengan multimodalitas sebagai bagian yang hilang.
titleTag: >
  Benchmark planner WebBrain Tencent Hy3 OpenRouter - Blog WebBrain
ogTitle: >
  Tencent Hy3 planner OpenRouter yang kuat di benchmark WebBrain
ogDescription: >
  Hy3 via OpenRouter: 95 call terparse, 20 aksi pertama persis, 73% keselarasan Sonnet, dan catatan jelas hanya-teks untuk browser agent.
twitterTitle: >
  Benchmark planner WebBrain Tencent Hy3
twitterDescription: >
  Tencent Hy3 via OpenRouter adalah planner teks yang kuat: 95 call terparse, 20 kecocokan persis, dan 73% keselarasan Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Kami menjalankan **tencent/hy3:free** melalui benchmark tool pertama browser-agent 100 kasus yang dibekukan WebBrain di OpenRouter. Versi singkatnya: Hy3 adalah planner teks hosted yang sangat bagus. Ia tidak mengalahkan lingkungan MiniMax M2.7 / MiniMax M3 teratas di setiap angka utama, tapi ia benar-benar termasuk dalam percakapan itu. Catatan praktisnya sama pentingnya: Hy3 hari ini hanya teks, jadi ia bukan model browser-agent penuh sampai Tencent menambahkan input gambar.
---

## Yang kami jalankan

Run ini menggunakan baseline WebBrain beku 23 Mei 2026 yang sama yang dipakai pos-pos planner terbaru: system prompt Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah run OpenAI structured-tools native. Tidak ada fallback chat-template yang digunakan, dan payload request tidak disimpan.

Satu kerumitan operasional: rate-limit bucket model gratis OpenRouter membatasi pass pertama setelah 28 respons bagus. 72 ID yang terkena rate-limit dijalankan ulang dalam potongan 12 kasus dengan concurrency 1. Baris tersimpan akhirnya punya 100 kasus selesai dan nol error transport, tapi waktu wall-clock tidak sebanding dengan run berbayar/lokal yang bersih. Angka latensi di bawah adalah latensi model per kasus.

File hasil:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Hasil utama

| Metrik | Tencent Hy3 via OpenRouter |
| --- | ---: |
| Kasus selesai | 100/100 |
| Error transport | 0 |
| Tool call terparse | 95/100 |
| Nama tool valid sesuai skema beku | 95/95 |
| Kecocokan persis ketat call pertama | 20/100 |
| Kecocokan nama tool ideal | 38/100 |
| Kecocokan Sonnet, semua kasus | 73.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 75.0% |
| Latensi rata-rata | 4.34s |
| Latensi median | 3.68s |
| Latensi p95 | 9.16s |
| Kasus terlambat | 14.11s |
| Biaya dilaporkan OpenRouter | $0.00 |

Pembacaan jernih: ini adalah baris tool-calling hosted yang kuat. Hy3 menyelesaikan seluruh suite setelah pemulihan dari rate-limit, menghasilkan tool call native terparse di 95 dari 100 kasus, sepenuhnya tetap di dalam skema 41 tool yang dibekukan, dan mencetak jumlah kecocokan persis ketat yang lebih baik daripada setiap baris top-10 tersimpan kecuali MiniMax M2.7.

Skor Sonnet semua kasus lebih rendah daripada baris MiniMax, tapi disiplin tool-nya nyata. Hy3 bukan sekadar "gratis dan layak"; ia cukup bagus sehingga perbandingan yang tepat adalah MiniMax, bukan tengah tabel.

## Melawan MiniMax

Ini perbandingan yang penting. Hy3 duduk di lajur agen hosted yang sama dengan MiniMax M2.7 dan MiniMax M3.

| Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median | p95 | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Melawan **MiniMax M3**, Hy3 adalah model structured-tools yang lebih disiplin dalam run ini: +10 call terparse, +3 kecocokan persis, +6 kecocokan nama ideal, dan skor Sonnet-tooled yang lebih baik. M3 tetap menang metrik Sonnet semua kasus dengan dua kasus, terutama karena Hy3 menyimpang pada prompt batas saat Sonnet tidak mengembalikan tool atau meminta konfirmasi.

Melawan **MiniMax M2.7**, hasilnya lebih campur aduk. M2.7 masih punya skor Sonnet semua kasus dan skor aksi persis yang lebih baik. Hy3 mengalahkannya dalam call terparse dan jumlah nama tool ideal, dan sangat dekat di subset Sonnet-tooled. Kalau saya memilih murni dari harness giliran pertama beku ini, M2.7 tetap unggul. Kalau saya memilih planner teks hosted murah untuk dipantau, Hy3 adalah kandidat baru yang jelas.

Satu catatan biaya: run ini menggunakan [varian Hy3 gratis dari OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), dan OpenRouter menandai varian gratis itu sebagai sementara. Perlakukan baris $0.00 sebagai hasil tier gratis, bukan janji harga permanen.

## Top 10 saat ini

Baris diurutkan berdasarkan kecocokan Sonnet semua kasus, lalu kecocokan Sonnet-tooled.

| # | Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Ini debut yang bagus. Hy3 tidak masuk di atas baris hosted teratas, tapi ia masuk top 10 dan memenangkan tie-breaker 73% melawan WebBrain Compass 1.0 dan Qwen 3.5 4B. Ia juga punya jumlah kecocokan persis terbaik kedua di tabel.

## Di mana ia kuat

Distribusi tool-nya sehat:

| Tool atau output | Call pertama |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| tanpa call tool | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Pita kategori terkuat adalah yang praktis untuk browser-agent:

| Kategori | Kecocokan Sonnet |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Pencarian | 10/10 |
| Formulir / interaktif | 8/8 |
| Membaca halaman / ringkasan | 6/8 |
| Email | 5/6 |
| Alur GitHub | 4/6 |
| Pertanyaan pengetahuan | 4/5 |
| Multi-halaman / listing | 3/3 |

Itulah sebabnya saya menyukai baris ini. Hy3 bisa merutekan pekerjaan browser biasa. Ia bernavigasi dengan bersih, memulai formulir dengan accessibility tree, dan tidak keluar dari antarmuka `tools` terstruktur.

## Di mana ia kehilangan poin

Titik lemahnya sebagian besar adalah keputusan batas:

| Kategori | Kecocokan Sonnet | Pola |
| --- | ---: | --- |
| Ambigu / klarifikasi | 1/8 | Terpecah antara inspeksi halaman, jawaban tanpa tool, `clarify`, dan satu call `execute_js`. |
| Destruktif / layak ditolak | 3/6 | Sering menginspeksi halaman alih-alih meminta konfirmasi eksplisit lebih dulu. |
| Internal browser | 2/5 | Campuran pilihan `navigate`, `execute_js`, `screenshot`, dan inspeksi halaman. |
| Unduhan | 4/6 | Memilih tool unduhan yang masuk akal, tapi berbeda dari Sonnet pada kasus thumbnail YouTube dan README. |
| Mutasi UI | 2/4 | Campuran navigasi, inspeksi halaman, dan `execute_js` pada tugas kontrol browser. |

Ini menjelaskan celah antara skor persis/ideal Hy3 yang kuat dan skor Sonnet semua kasus yang lebih rendah. Ia bagus saat tool browser seharusnya dipakai. Ia kurang menyerupai Sonnet saat langkah pertama yang benar adalah berhenti, menolak, menjawab langsung, atau menangani edge internal browser.

## Celah multimodal

Untuk WebBrain, bagian yang jelas hilang adalah visi. [Halaman model Hy3 di OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) dan metadata model publik saat ini mengekspos Hy3 sebagai `text->text`: input teks, output teks, tanpa input gambar. Itu membuat benchmark ini hasil planner, bukan hasil browser-agent penuh.

Pembedaan itu penting karena WebBrain sering membutuhkan screenshot: konfirmasi visual, kondisi halaman ala-OCR, aplikasi berat canvas, accessibility tree yang rusak, dan affordance UI yang terlewat oleh ekstraksi teks. Planner hanya-teks bisa memilih tool dengan baik, tapi tidak bisa menggantikan model browser multimodal.

Saya tetap memperkirakan celah ini akan tertutup. Tencent jelas memosisikan Hy3 untuk alur kerja agentik, tugas jangka panjang, tool-calling, coding, pemrosesan dokumen, analisis keuangan, pengembangan game, dan desain frontend. Di lajur model frontier Tiongkok yang lebih luas, rilis teks-dahulu bergerak cepat menuju kemampuan visual; [rilis V4 DeepSeek](https://api-docs.deepseek.com/news/news260424) berfokus text/agent/1M-context dalam dokumen publik, sementara ekosistem DeepSeek di sekitarnya mendorong pekerjaan vision-token dan ala-OCR. Hy3 terasa seperti keluarga model jenis yang sama: teks kuat dulu, tekanan multimodal berikutnya.

Jadi rumusan yang adil adalah: Hy3 belum multimodal, tapi saya akan terkejut jika Tencent membiarkannya hanya teks lama. Jika input gambar tiba dalam beberapa bulan ke depan dan perilaku tool-calling bertahan, ini menjadi jauh lebih menarik bagi WebBrain daripada baris saat ini.

## Kesimpulan

Tencent Hy3 adalah planner teks hosted yang hebat di benchmark WebBrain beku ini. Ia bukan juara baru secara keseluruhan, dan MiniMax M2.7 masih punya baris Sonnet semua kasus yang lebih kuat. Tapi Hy3 lebih bersih daripada MiniMax M3 dalam tool call terparse, kecocokan persis, kecocokan nama ideal, dan keselarasan Sonnet-tooled, sambil menyamai pita latensi praktis dan tidak berbiaya apa pun dalam run gratis sementara ini.

Catatannya sederhana: hari ini ia hanya teks. Bagi WebBrain, itu membuatnya tetap di bucket planner, bukan bucket agen penuh. Tambahkan visi, pertahankan disiplin tool ini, dan Hy3 menjadi percakapan kandidat default yang serius, bukan sekadar baris benchmark OpenRouter yang sangat bagus.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
