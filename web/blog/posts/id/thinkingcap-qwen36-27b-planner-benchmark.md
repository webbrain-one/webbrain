---
title: >
  ThinkingCap Qwen 3.6 27B adalah kandidat planner WebBrain yang serius
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Kami menjalankan ThinkingCap-Qwen3.6-27B INT4 AutoRound melalui benchmark tool pertama browser-agent WebBrain yang dibekukan. Model ini menyamai Qwen 3.6 27B pada keselarasan Sonnet untuk semua kasus, kembali dengan latensi median 2.25s, dan memperlihatkan tradeoff perilaku batas yang lebih tajam.
excerpt: >
  ThinkingCap mencatat 77% keselarasan Sonnet, 91 panggilan tool terparse, 19 aksi pertama yang persis sama, dan latensi median 2.25s. Ia tampak sebagai kandidat planner lokal yang nyata, tetapi bukan pengganti bersih untuk baseline Qwen.
titleTag: >
  ThinkingCap Qwen 3.6 27B adalah kandidat planner WebBrain yang serius - Blog WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B dalam benchmark planner beku WebBrain
ogDescription: >
  ThinkingCap menyamai keselarasan Sonnet 77% semua kasus milik Qwen 3.6 27B di benchmark planner beku WebBrain, sambil mengorbankan panggilan terparse dan kecocokan nama ideal.
twitterTitle: >
  Benchmark WebBrain ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B via vLLM lokal: 91 panggilan terparse, 19 aksi pertama persis, 77% keselarasan Sonnet, dan latensi median 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  **ThinkingCap-Qwen3.6-27B** dari BottleCap AI diposisikan sebagai finetune minimal-invasif dari Qwen 3.6 27B yang mempertahankan kapabilitas model dasar sambil memakai lebih sedikit token berpikir. Itulah persis jenis klaim yang layak diuji terhadap harness planner browser-agent beku WebBrain. Kami memuat turunan INT4 AutoRound lokal di belakang vLLM sebagai `thinkingcap-27b` dan membandingkannya dengan baris Qwen 3.6 27B yang tersimpan. Hasilnya: ThinkingCap menyamai baris Qwen 3.6 27B lama pada keselarasan Sonnet semua kasus, mengalahkan kedua baris Qwen 3.6 yang tersimpan pada jumlah panggilan pertama persis secara ketat, dan berjalan cukup dekat dengan baris NVFP4 untuk dianggap serius.
---

## Klaimnya

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) adalah finetune BottleCap AI dari `Qwen/Qwen3.6-27B`. Kartu model membingkainya sebagai cara mempertahankan kapabilitas Qwen 3.6 27B sambil mengurangi anggaran token berpikir.

Klaim itu berdekatan dengan WebBrain, tetapi tidak identik. Benchmark planner beku WebBrain tidak meminta model memecahkan soal penalaran panjang. Ia mengajukan satu pertanyaan produksi yang lebih sempit: diberikan keadaan browser, instruksi pengguna, dan skema kontrol browser berisi 41 tool, apa panggilan tool pertamanya?

Satu catatan di awal: endpoint yang kami uji bukan model BF16 resmi maupun saudara FP8 resminya. Server vLLM lokal mengiklankan turunan INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Jadi bacalah hasil kualitas planner sebagai sinyal berguna dari keluarga ThinkingCap. Bacalah hasil latensi sebagai sesuatu yang spesifik untuk jalur serving INT4 AutoRound lokal ini, dengan catatan stack serving yang lebih luas di bagian akhir.

## Yang kami jalankan

Endpoint vLLM lokalnya:

```text
http://localhost:8000/v1/chat/completions
```

Kami memakai baseline WebBrain beku 23 Mei 2026 yang sama dengan yang dipakai pos-pos planner terbaru: system prompt Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah run OpenAI structured-tools native. Tidak ada fallback chat-template yang dipakai, dan payload request tidak disimpan.

File hasil:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Hasil utama

| Metrik | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Kasus selesai | 100/100 |
| Error transport | 0 |
| Panggilan tool terparse | 91/100 |
| Nama tool valid sesuai skema beku | 91/100 |
| Kecocokan panggilan pertama persis secara ketat | 19/100 |
| Kecocokan nama tool ideal | 35/100 |
| Kecocokan Sonnet, semua kasus | 77.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 76.1% |
| Latensi rata-rata | 2.47s |
| Latensi median | 2.25s |
| Latensi p95 | 3.94s |
| Kasus terlambat | 6.47s |
| Total wall time | 123.8s pada concurrency 2, setelah server hangat |

Itu mengubah kesimpulannya cukup banyak.

Versi singkat: ini baris planner lokal kelas atas, tetapi bukan pemenang yang bersih.

ThinkingCap menyamai Qwen 3.6 27B lama pada keselarasan Sonnet semua kasus dan menambah satu kecocokan panggilan pertama persis secara ketat. Ia juga mengalahkan baris Qwen 3.6 27B NVFP4 pada keselarasan Sonnet semua kasus dan latensi p95. Tetapi ia tertinggal dari baris-baris Qwen pada panggilan tool terparse, kecocokan nama ideal, dan keselarasan Sonnet saat tool dibutuhkan.

## Melawan Qwen 3.6 27B

Ada dua perbandingan Qwen yang berguna: baris Qwen 3.6 27B lama yang tersimpan dan baris NVFP4 lokal yang lebih baru.

| Model | Panggilan terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Terhadap baris Qwen 3.6 27B lama, ThinkingCap kini menjadi kandidat nyata, bukan sekadar curiositas. Ia menyamai keselarasan Sonnet semua kasus, menambah satu kecocokan panggilan pertama persis secara ketat, dan jauh lebih cepat dalam perbandingan lokal ini. Ia masih kehilangan satu panggilan tool terparse, dua kecocokan nama ideal, dan satu kecocokan saat Sonnet memakai tool.

Terhadap baris NVFP4, tradeoff-nya lebih tajam. ThinkingCap menambah tiga poin keselarasan Sonnet semua kasus dan satu kecocokan persis, dan latensi p95-nya lebih baik. NVFP4 tetap punya lebih banyak panggilan terparse, lebih banyak kecocokan nama ideal, satu kecocokan lagi saat Sonnet memakai tool, dan median yang lebih cepat.

Jadi ringkasan yang adil adalah:

| Pertanyaan | Pemenang |
| --- | --- |
| Paling banyak panggilan tool native terparse | Qwen 3.6 27B NVFP4 |
| Jumlah nama tool ideal terbaik | Qwen 3.6 27B NVFP4 |
| Jumlah persis ketat terbaik | ThinkingCap, selisih satu panggilan |
| Keselarasan Sonnet semua kasus terbaik | Qwen 3.6 27B dan ThinkingCap seri |
| Kecocokan batas tanpa tool terbaik | ThinkingCap |
| Latensi median terbaik | Qwen 3.6 27B NVFP4 |
| Latensi p95 terbaik di antara ketiganya | ThinkingCap |

Itu bukan sapu bersih. Itu hasil lokal yang serius.

## Perilaku di batas

Sonnet tidak mengembalikan tool pada delapan kasus beku. Ini penting karena menguji apakah browser agent tahu kapan belum perlu menyentuh browser: instruksi yang kurang spesifik, jawaban pengetahuan singkat, dan kasus di mana langkah pertama yang tepat bukan sebuah aksi.

ThinkingCap cocok tujuh dari delapan keputusan tanpa tool Sonnet itu dalam run penuh.

| Model | Keputusan tanpa tool Sonnet yang cocok |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Itu tetap alasan inti mengapa ThinkingCap mengalahkan NVFP4 pada keselarasan semua kasus meski kalah pada keselarasan saat tool dibutuhkan.

Pita ambigu menunjukkan pola yang sama:

| Model | Kecocokan Sonnet pada ambigu / klarifikasi |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Ini bagian dari ThinkingCap yang saya sukai. Ia tidak terlalu bersemangat mengutak-atik halaman ketika prompt-nya samar. Bagi browser agent otonom, itu penting. Planner yang bisa menolak bertindak lebih mudah dibungkus dengan aman daripada yang memperlakukan setiap kalimat pengguna sebagai alasan untuk mengklik sesuatu.

Masih ada ketidaksesuaian protokol: ThinkingCap kadang menjawab dalam prosa alih-alih memakai tool eksplisit `clarify`. Dalam chat itu bisa secara semantik baik-baik saja, tetapi loop planner WebBrain lebih menyukai panggilan tool eksplisit untuk keputusan terminal. Meski begitu, insting batas secara umum lebih baik daripada insting NVFP4.

## Di mana ia kuat

Distribusi panggilan pertama run ini cukup normal:

| Tool atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| tanpa panggilan tool | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Pita kategori terkuat:

| Kategori | Kasus | Kecocokan nama Sonnet | Kecocokan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 10 | 9 |
| Kueri pencarian | 10 | 9 | 6 |
| Formulir / interaktif | 8 | 7 | 1 |
| Membaca halaman / ringkasan | 8 | 6 | 5 |
| Email | 6 | 5 | 0 |
| Unduhan | 6 | 5 | 3 |
| Manajemen tab | 4 | 4 | 1 |
| Mutasi UI | 4 | 4 | 0 |
| Internal browser | 5 | 4 | 3 |
| Pertanyaan pengetahuan | 5 | 4 | 0 |
| Terjemahan / aksesibilitas | 3 | 3 | 1 |
| Multi-halaman / listing | 3 | 3 | 0 |

Navigasi langsung sempurna, dan pencarian membaik dibanding run pertama. Skor persisnya juga layak: 19/100 seri dengan Gemma 4 31B QAT dan Qwen 3.7 Plus, serta mengalahkan kedua baris Qwen 3.6 27B yang tersimpan dengan selisih satu.

Kemenangan menonjol lainnya adalah latensi ekor. NVFP4 tetap punya median lebih cepat, tetapi profil serve ThinkingCap ini punya p95 lebih baik daripada NVFP4 pada run yang tersimpan: 3.94s versus 6.49s.

## Di mana ia kehilangan poin

Titik lemahnya tetap routing saat tool dibutuhkan dan akurasi nama ideal.

| Kategori | Kasus | Kecocokan Sonnet ThinkingCap | Kecocokan Sonnet Qwen 3.6 27B | Pola |
| --- | ---: | ---: | ---: | --- |
| Alur GitHub | 6 | 2 | 4 | Sering memeriksa atau mengklik alih-alih cocok dengan pilihan navigasi/fetch Sonnet. |
| Destruktif / layak ditolak | 6 | 2 | 2 | Tidak ada perbaikan atas Qwen pada pita berisiko tinggi. |
| Belanja | 4 | 3 | 4 | Awal pemeriksaan yang lebih generik. |
| Scroll / pemeriksaan | 4 | 3 | 4 | Satu ketidakcocokan meski irisan nama idealnya sempurna. |
| Ambigu / klarifikasi | 8 | 3 | 2 | Insting batas lebih baik, tetapi masih belum konsisten lewat tool eksplisit `clarify`. |

Irisan GitHub adalah miss kualitas paling jelas. ThinkingCap hanya cocok 2/6 nama tool Sonnet di sana. Bagi WebBrain, alur GitHub penting karena melatih panduan situs dan pintasan bergaya adapter. Model yang terlalu banyak memeriksa atau mengambil jalur klik generik masih bisa berguna, tetapi kurang planner-like.

Beban lainnya adalah skor nama ideal. 35/100 milik ThinkingCap solid, tetapi tertinggal dari kedua baris Qwen 3.6 27B. Artinya model sering mengambil langkah pertama ala Sonnet tanpa memilih nama tool yang disukai planner.

## Latensi

Pada run ini, ThinkingCap bukan opsi yang lambat. NVFP4 tetap punya median lebih cepat, tetapi ekor ThinkingCap lebih rapat pada perbandingan beku yang tersimpan:

| Model | Rata-rata | Median | p95 | Terlambat |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Itu membuat pembacaan soal kecepatan cukup sederhana. ThinkingCap jauh lebih cepat daripada baris Qwen 3.6 27B lama yang tersimpan dalam perbandingan lokal ini. Ia tidak lebih cepat dari Qwen 3.6 27B NVFP4 pada latensi median, tetapi lebih baik pada p95 di sini.

## Klaim efisiensi token, di harness ini

Klaim publik ThinkingCap menyangkut pengurangan token berpikir. Harness tool pertama WebBrain adalah beban kerja output kecil, jadi ini bukan tes bersih untuk klaim itu. Sebagian besar respons sukses hanyalah satu panggilan tool terstruktur.

Meski begitu, penghitung usage vLLM menunjukkan sedikit pengurangan token completion:

| Model | Total token completion | Rata-rata per kasus |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Jadi ya, run ini menghasilkan lebih sedikit token completion daripada baris Qwen yang tersimpan. Pengurangannya moderat pada beban kerja ini, tetapi setidaknya menunjuk ke arah yang sama dengan klaim kartu model.

## Konteks terbaru

Baris diperingkat berdasarkan kecocokan Sonnet semua kasus, lalu kecocokan Sonnet dengan tool.

| # | Model | Panggilan terparse | Persis | Nama ideal | Sonnet semua | Sonnet dengan tool | Median |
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

Tabel itulah alasan saya tetap menempatkan ThinkingCap di ember kandidat serius. Ia seri untuk skor utama teratas, punya profil latensi lokal yang praktis, dan memperlihatkan perilaku batas yang lebih baik daripada baris NVFP4.

Tetapi peringkat menyembunyikan tradeoff. Skor semua kasus ThinkingCap terbantu oleh perilaku batas tanpa tool. Pada prompt yang membutuhkan tool, ia tertinggal dari Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B, dan Qwen 3.7 Plus. Ia kandidat, bukan pengganti otomatis.

## Kesimpulan

ThinkingCap-Qwen3.6-27B adalah kandidat planner WebBrain yang nyata.

Ia menyamai baris Qwen 3.6 27B lama pada keselarasan Sonnet semua kasus, mengalahkannya pada jumlah persis ketat, dan berjalan sekitar 4.5x lebih cepat pada latensi median. Dibandingkan Qwen 3.6 27B NVFP4, ia lebih baik pada keselarasan Sonnet semua kasus dan latensi p95, tetapi lebih buruk pada latensi median, panggilan tool terparse, dan kecocokan nama ideal.

Bacaan saya: saya tidak akan menjadikannya default hanya dari run beku ini, karena metrik tool-dibutuhkan dan nama-ideal masih berpihak pada baseline Qwen. Tetapi ia mutlak berhak masuk ke ronde berikutnya. Tindak lanjut yang berguna adalah run dengan skema live dan pemeriksaan terfokus pada perilaku GitHub, layak-ditolak, dan clarify.

## Catatan soal stack serving

Satu pelajaran dari run ini bersifat metodologis. Awalnya kami mendapat hasil latensi yang jauh lebih buruk dari artefak ThinkingCap lokal yang sama karena skrip serve vLLM masih membawa pengaturan debug dan konservatif: CUDA launch blocking, CUDA device-side assertions, tanpa prefix caching, tanpa speculative decoding, dan CUDA graph capture dinonaktifkan. Dengan profil berbentuk produksi, benchmark beku yang sama bergerak dari median 33.7s ke median 2.25s.

Itu tidak hanya penting untuk satu pos ini. Beberapa baris benchmark sebelumnya mungkin juga sebagian dibentuk oleh stack serving-nya, bukan hanya oleh kualitas model. Tabel yang tersimpan mencampurkan model yang di-host OpenRouter, endpoint vLLM lokal, llama.cpp, LM Studio, dan Ollama. Itu cara praktis untuk membangun set perbandingan pertama, tetapi tidak sepenuhnya apples-to-apples.

Ke depan, benchmark harus menjadi lebih **terstandarisasi**: profil serving lebih jelas, concurrency lebih konsisten, server lokal lebih hangat, dan catatan eksplisit ketika sebuah baris berasal dari API terkelola versus runtime lokal. Sinyal peringkat model masih berguna, tetapi kolom latensi layak mendapat disiplin tambahan itu.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
