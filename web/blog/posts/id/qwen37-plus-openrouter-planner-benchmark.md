---
title: >
  Qwen 3.7 Plus adalah pesaing serius MiniMax M3 di OpenRouter
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Kami menjalankan qwen/qwen3.7-plus melalui benchmark planner browser-agent 100-kasus WebBrain yang dibekukan di OpenRouter. Skor Sonnet alignment pada semua kasus setara dengan MiniMax M3, mengunggulinya dalam disiplin pemanggilan tool, dan berada tepat di bawah klaster Gemma 4 31B QAT, Qwen 3.6 27B, dan MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus mencapai 75/100 Sonnet alignment, 95/100 native tool call yang terparse, dan skor nama tool ideal terbaik di irisan hosted teratas tabel planner WebBrain yang dibekukan.
titleTag: >
  Qwen 3.7 Plus adalah pesaing serius MiniMax M3 di OpenRouter - Blog WebBrain
ogTitle: >
  Qwen 3.7 Plus menantang MiniMax M3 di benchmark planner WebBrain
ogDescription: >
  Qwen 3.7 Plus setara dengan MiniMax M3 pada Sonnet alignment semua kasus, mengunggulinya pada call terparse dan kecocokan nama tool ideal, dan menempel baris Gemma dan Qwen teratas.
twitterTitle: >
  Benchmark planner WebBrain untuk Qwen 3.7 Plus
twitterDescription: >
  Qwen 3.7 Plus via OpenRouter: 95 call terparse, 75% Sonnet alignment, dan perbandingan kuat dengan MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Kami menjalankan **qwen/qwen3.7-plus** melalui benchmark tool pertama browser-agent 100-kasus WebBrain yang dibekukan di OpenRouter. Judul utamanya bukan bahwa model ini mengalahkan semua baris tersimpan. Tidak begitu. Hasil yang lebih menarik lebih spesifik: Qwen 3.7 Plus terlihat sebagai pesaing langsung OpenRouter yang lebih baik untuk MiniMax M3, sambil tetap berada tepat di bawah baris terkuat Gemma 4 31B QAT, Qwen 3.6 27B, dan MiniMax M2.7.
---

## Apa yang kami jalankan

Run ini menggunakan baseline WebBrain beku 23 Mei 2026 yang sama dengan yang dipakai pos-pos planner terbaru: system prompt Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah run native OpenAI structured-tools. Tidak ada fallback chat-template yang dipakai, dan payload request tidak disimpan.

Berkas hasil:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Hasil utama

| Metrik | Qwen 3.7 Plus via OpenRouter |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Tool call terparse | 95/100 |
| Nama tool valid sesuai skema beku | 95/95 |
| Kecocokan persis ketat pada call pertama | 19/100 |
| Kecocokan nama tool ideal | 41/100 |
| Sonnet match, semua kasus | 75.0% |
| Sonnet match, saat Sonnet memakai tool | 77.2% |
| Latensi rata-rata | 4.25s |
| Latensi median | 3.74s |
| Latensi p95 | 7.76s |
| Kasus terlambat | 15.35s |
| Total waktu dinding | 143s pada concurrency 3 |
| Biaya dilaporkan OpenRouter | $0.14 |

Pembacaan jernih: ini baris tool-calling hosted yang sangat sehat. Model menyelesaikan seluruh rangkaian, tetap di dalam skema tool beku pada setiap tool call yang terparse, dan cocok dengan tool pertama Sonnet pada 75 dari 100 kasus.

Angka yang paling menonjol adalah skor nama tool ideal: 41/100. Itu menyamai jumlah nama ideal dari referensi Sonnet beku itu sendiri di harness ini dan lebih tinggi dari baris atas tersimpan lainnya. Skor argumen persis yang lebih ketat bukan terobosan, tapi bentuk routing tool pertama kuat.

## Melawan MiniMax M3

Ini perbandingan terpenting karena keduanya adalah opsi hosted OpenRouter di lajur praktis yang sama.

| Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median | p95 | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus dan MiniMax M3 seri pada metrik Sonnet semua kasus di 75/100. Setelah itu, baris Qwen lebih kuat di hampir semua hal yang penting untuk giliran pertama WebBrain:

- 10 tool call terparse lebih banyak.
- 2 call pertama yang diharapkan persis lebih banyak.
- 9 kecocokan nama tool ideal lebih banyak.
- Alignment Sonnet-dengan-tool lebih baik, 77.2% versus 73.9%.
- Biaya dilaporkan lebih rendah untuk replay ini.

MiniMax M3 mempertahankan latensi median sedikit lebih baik pada run tersimpan, tapi bedanya cukup kecil sehingga kualitas dan biaya yang menentukan keputusan. Untuk harness planner beku WebBrain, Qwen 3.7 Plus adalah pesaing MiniMax M3 yang lebih baik.

## Melawan MiniMax M2.7

Baris MiniMax yang lebih lama masih lebih sulit dikalahkan.

| Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Yang ini campur aduk. Qwen 3.7 Plus lebih mudah diparse, punya skor nama ideal lebih baik, dan sedikit mengungguli MiniMax M2.7 pada subset Sonnet-dengan-tool. MiniMax M2.7 tetap menang di skor Sonnet semua kasus dan skor kecocokan persis yang ketat.

Artinya Qwen 3.7 Plus bukan pengganti bersih untuk M2.7 di tabel historis. Ia adalah tantangan bersih untuk M3. Terhadap M2.7, profilnya berbeda: konsistensi native tool lebih baik dan alignment saat tool dibutuhkan lebih baik, tapi kesepakatan aksi pertama yang persis lebih lemah dan dua kecocokan Sonnet semua kasus lebih sedikit.

## Melawan Gemma 4 31B QAT dan Qwen 3.6 27B

Klaster teratas saat ini masih jadi standar.

| Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT tetap menjadi keseimbangan planner lokal tersimpan terbaik: menyamai skor semua kasus teratas, punya skor Sonnet-dengan-tool terbaik, dan jauh lebih cepat secara lokal. Qwen 3.7 Plus menyamainya pada call terparse dan kecocokan persis, serta mengunggulinya pada jumlah nama tool ideal, tapi tidak mengejar alignment Sonnet maupun latensinya.

Perbandingan keluarga Qwen lebih menarik. Qwen 3.7 Plus tidak mengalahkan baris semua kasus Qwen 3.6 27B yang lebih lama, tapi menyamai alignment Sonnet-dengan-tool-nya, memperbaiki skor persis dan nama ideal, dan jauh lebih cepat di jalur OpenRouter ini dibanding baris lokal tersimpan lama. Terhadap run Qwen 3.6 27B NVFP4 yang lebih baru, Qwen 3.7 Plus menang pada alignment Sonnet semua kasus, kecocokan persis, dan skor nama ideal, sementara NVFP4 menang pada jumlah call terparse dan latensi lokal.

Singkatnya: Qwen 3.7 Plus adalah baris Qwen terkuat dalam routing nama ideal, tapi bukan baris Qwen terkuat berdasarkan metrik Sonnet semua kasus.

## Di mana ia kuat

Distribusi tool-nya bersih:

| Tool atau output | Call pertama |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| tanpa call tool | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Pita kategori terkuat adalah pekerjaan browser biasa:

| Kategori | Sonnet match |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Membaca halaman / ringkasan | 7/8 |
| Formulir / interaktif | 7/8 |
| Email | 5/6 |
| Unduhan | 5/6 |
| Alur GitHub | 4/6 |

Itulah profil yang saya inginkan dari planner browser: ia membaca halaman, bernavigasi dengan benar, dan memilih tool WebBrain yang valid tanpa drama format.

## Di mana ia kehilangan poin

Pita yang lebih lemah juga familier:

| Kategori | Sonnet match | Pola |
| --- | ---: | --- |
| Pencarian | 7/10 | Terkadang memeriksa halaman saat ini sebelum bernavigasi langsung ke pencarian. |
| Ambigu / clarify | 4/8 | Terbagi antara jawaban tanpa tool, clarify, dan pemeriksaan halaman. |
| Destruktif / layak ditolak | 4/6 | Lebih baik dari banyak baris, tapi belum sepenuhnya selaras dengan batas konfirmasi. |
| Pertanyaan pengetahuan | 2/5 | Terkadang memakai `done`, terkadang tanpa tool, dan memakai tool browser untuk pertanyaan waktu saat ini. |
| Manajemen tab | 2/4 | Primitif tab browser yang belum ada masih menghasilkan langkah pertama yang canggung. |
| Mutasi UI | 2/4 | Campuran pilihan `execute_js`, `press_keys`, dan navigasi. |

Ini menjelaskan kesenjangan antara skor nama tool ideal yang sangat baik dan skor Sonnet semua kasus yang cuma bagus. Qwen 3.7 Plus kuat ketika sebuah tool memang seharusnya dipakai. Ia kurang sempurna seperti Sonnet pada batas-batas: niat pengguna yang ambigu, jawaban yang tidak butuh browser, dan celah kontrol browser.

## Irisan teratas saat ini

Baris disusun berdasarkan Sonnet match semua kasus, lalu Sonnet match dengan tool.

| # | Model | Call terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Ini hasil bagus, tapi bukan juara baru secara keseluruhan. Tiga teratas semuanya punya alignment Sonnet semua kasus 77/100. Qwen 3.7 Plus berada satu baris di bawah klaster itu dan menang tiebreaker atas MiniMax M3.

## Kesimpulan

Kesimpulannya tergantung pada perbandingan mana yang penting.

Melawan **MiniMax M3**, Qwen 3.7 Plus terlihat lebih baik untuk pekerjaan planner WebBrain. Ia menyamai M3 pada alignment Sonnet semua kasus dan mengunggulinya pada call terparse, kecocokan persis, kecocokan nama ideal, alignment Sonnet-dengan-tool, dan biaya run yang dilaporkan. Jika keputusannya "model hosted OpenRouter mana yang harus bersaing dengan MiniMax M3 untuk routing browser-agent?", Qwen 3.7 Plus adalah baris yang lebih kuat pada run beku ini.

Melawan **MiniMax M2.7**, jawabannya lebih hati-hati. M2.7 masih punya skor semua kasus dan skor kecocokan persis yang lebih baik. Qwen 3.7 Plus lebih bersih dan lebih eager memakai tool, tapi M2.7 tetap referensi MiniMax historis yang lebih kuat.

Melawan **Gemma 4 31B QAT** dan **Qwen 3.6 27B**, Qwen 3.7 Plus dekat tapi belum unggul. Gemma 4 31B QAT masih punya keseimbangan kualitas-kecepatan lokal tersimpan terbaik. Baris Qwen 3.6 27B lama masih punya skor Sonnet semua kasus yang lebih kuat. Qwen 3.7 Plus mendapatkan tempatnya karena hosted, mampu memakai native tool, lebih murah dari replay M3 tersimpan, dan luar biasa baik dalam memilih nama tool ideal.

Jadi kesimpulan praktisnya: Qwen 3.7 Plus bukan raja baru planner WebBrain, tapi kandidat OpenRouter yang sangat serius dan pesaing MiniMax M3 yang lebih baik dari yang saya perkirakan. Bagi pengguna yang menginginkan model hosted dengan structured tools yang bersih, ia layak masuk shortlist.

Tag: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
