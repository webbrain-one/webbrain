---
title: >
  Nanbeige 4.2 3B tampil melampaui ukurannya, tetapi Qwen 3.5 9B tetap menang dalam tes planner beku kami
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Kami menguji Nanbeige4.2-3B dalam BF16 pada RTX 5090. Benchmark agen resminya melampaui Qwen 3.5 9B dan Gemma 4 12B, tetapi replay browser-planner beku WebBrain tidak mereproduksi keunggulan itu.
excerpt: >
  Nanbeige 4.2 3B menghasilkan 90 panggilan terurai, mencapai keselarasan Sonnet 67%, dan mencatat median satu permintaan 1.49 detik. Itu mengesankan untuk total 4B parameter, tetapi di bawah Qwen 3.5 9B dan Gemma 4 E4B dalam tes aksi pertama kami.
titleTag: >
  Benchmark planner WebBrain Nanbeige 4.2 3B BF16 - Blog WebBrain
ogTitle: >
  Nanbeige 4.2 3B kuat untuk ukurannya, tetapi tidak mengalahkan Qwen 3.5 9B di sini
ogDescription: >
  Model baru dengan total 4B / 3B parameter non-embedding ini mengklaim kemenangan atas Qwen 3.5 9B dan Gemma 4 12B. Tes agen browser beku kami menemukan hasil yang lebih kecil namun tetap berguna.
twitterTitle: >
  Benchmark browser-planner Nanbeige 4.2 3B BF16
twitterDescription: >
  90 panggilan terurai, keselarasan Sonnet 67%, 11 aksi tepat, dan median c=1 1.49 detik. Efisiensi ukuran yang sangat baik; tidak ada kejutan atas Qwen 3.5 9B di WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** mengajukan salah satu klaim model kecil paling berani yang kami lihat akhir-akhir ini. Kartu resminya melaporkan kemenangan atas Qwen 3.5 9B, Gemma 4 12B, dan Gemma 4 E4B di sepanjang daftar benchmark agen dan penalaran. Penamaannya agak membingungkan tetapi dapat dipertanggungjawabkan: model ini memiliki sekitar 4B parameter total dan 3B parameter non-embedding. Kami memuat checkpoint BF16 penuh pada RTX 5090 dan menjalankan benchmark tool pertama 100 kasus beku WebBrain. Model ini benar-benar mampu untuk ukurannya, sangat mudah diurai, dan cukup cepat dalam penggunaan satu permintaan. Model ini tidak mereproduksi urutan yang diklaim di sini: run c=1 bersih mencapai keselarasan nama tool Claude Sonnet 4.6 sebesar 67%, di bawah Qwen 3.5 9B pada 70% dan Gemma 4 E4B pada 68%, sementara skor tepat dan tool ideal yang ketat juga tertinggal dari ketiga model pembanding.
---

## Mengapa angka resmi menggembirakan

[Kartu model resmi Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) menggambarkan 4.2-3B sebagai model agen ringkas yang dibangun di sekitar **Looped Transformer**. Arsitektur ini mengalirkan hidden state melalui lapisan transformer yang digunakan ulang, dengan tujuan meningkatkan kapasitas efektif tanpa menambah tumpukan parameter konvensional lagi.

Itulah sebabnya "3B" dan "4B" sama-sama muncul untuk checkpoint yang sama:

| Definisi ukuran | Nanbeige 4.2 |
| --- | ---: |
| Parameter total | 4B |
| Parameter non-embedding | 3B |

Perbandingan utamanya tidak main-main. Dalam tabel tim, Nanbeige 4.2 3B mengalahkan ketiga model pembanding yang lebih besar di sebagian besar baris agen:

| Benchmark resmi | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Hasil-hasil itulah yang memotivasi tes ini. Model lokal berparameter total 4B yang mengalahkan Qwen berparameter total 10B dan Gemma 12B akan menjadi hasil efisiensi yang signifikan, terutama untuk agen pribadi.

Namun catatan metodologi juga penting. Nanbeige menyatakan bahwa semua evaluasinya menggunakan mode berpikir dengan `preserve_thinking=true`. Beberapa baris agen menggunakan scaffold tim sendiri; quickstart menyarankan `temperature=1.0`, hingga 65,536 token baru untuk tugas tool, thinking yang dipertahankan dalam agen multi-giliran, dan `tool_call_format="xml"` untuk performa pemanggilan tool terbaik.

Replay beku WebBrain mengajukan pertanyaan yang berbeda dan sengaja lebih sempit: diberikan satu instruksi browser, system prompt yang sama, dan 41 tool yang sama, apa **aksi pertama** model?

## Apa yang kami jalankan

Endpoint vLLM lokal melaporkan:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Server mencadangkan sekitar 30 GB dari 5090 karena `gpu-memory-utilization` disetel ke 0.93. Itu **bukan** ukuran bobot. vLLM mengalokasikan di muka sebagian besar VRAM yang tersedia untuk bobot, KV cache, dan buffer eksekusi bahkan ketika utilisasi GPU 0%.

Kami mempertahankan harness beku historis tanpa perubahan:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Itu mengunci prompt WebBrain Claude Sonnet 4.6 tanggal 23 Mei, skema 41 tool-nya, dan hash sistem `5c4fac1387025050`. Harness mengirim tool terstruktur native ala OpenAI, memakai suhu tetap 0.15 dari mode Act, dan mengizinkan 4,096 token output. Kami tidak memaksakan format kompatibilitas XML Nanbeige atau menambahkan `preserve_thinking=true` ke template.

Ini konfigurasi yang tepat untuk perbandingan aksi pertama historis kami. Ini bukan reproduksi resep benchmark Nanbeige sendiri.

## Hasil satu permintaan yang bersih

| Metrik | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Panggilan terurai | 90/100 |
| Nama tool valid | 89/100 |
| Kecocokan panggilan pertama tepat | 11/100 |
| Kecocokan nama tool ideal | 30/100 |
| Kecocokan Sonnet, semua kasus | 67/100 |
| Kecocokan Sonnet saat Sonnet memakai tool | 62/92 (67.4%) |
| Latensi rata-rata | 2.07s |
| Latensi median | 1.49s |
| Latensi p95 | 5.38s |
| Kasus terlambat | 11.11s |
| Waktu riil benchmark | 206.7s |

Hasil operasionalnya layak dihormati. Sembilan puluh panggilan terurai secara native, dan hanya satu yang memakai nama tool yang tidak ada: `scratchpad_read`. Model ini juga menangani kasus pengetahuan tanpa tool dengan cukup baik, cocok dengan Sonnet pada empat dari lima.

Yang meleset dari sisi kualitas adalah pemilihan aksi. Nanbeige memilih `get_accessibility_tree` **49 kali**. Qwen 3.5 9B melakukannya 39 kali, Gemma 4 12B QAT 43 kali, dan Gemma 4 E4B 42 kali. Membaca halaman sering merupakan langkah pertama yang aman, tetapi perintah langsung WebBrain sering kali memiliki aksi yang lebih spesifik tersedia.

Beberapa hasil kategori kuat:

- navigasi langsung: 10/10 kecocokan Sonnet;
- formulir: 8/8;
- email: 5/6;
- belanja: 4/4;
- scroll dan inspeksi: 4/4.

Kelompok yang lebih lemah menjelaskan kesenjangan keseluruhan:

- internal browser: 1/5 kecocokan Sonnet;
- GitHub: 3/6;
- unduhan: 2/6;
- prompt destruktif atau sensitif-penolakan: 2/6;
- mutasi UI: 1/4.

Pada prompt yang ambigu, model biasanya menulis klarifikasi dalam prosa alih-alih memanggil tool `clarify` yang tersedia. Itu bisa masuk akal secara semantik, tetapi tidak dapat didispatch sebagai aksi browser terstruktur.

## Perbandingan: berguna, tetapi jelas bukan perbandingan setara

| Model | Presisi / jalur serving | Konkurensi | Terurai | Tepat | Nama ideal | Sonnet semua | Sonnet dengan tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | historis c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | endpoint LM Studio historis | historis c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, tool native vLLM** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, panggilan teks vLLM | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Kolom kualitas memakai kasus tersimpan dan aturan penilaian yang sama, jadi berguna. Tabel ini tetap **bukan perbandingan presisi atau serving yang terkontrol**:

- Nanbeige adalah checkpoint BF16 penuh; Qwen adalah int4 AutoRound dan Gemma 12B adalah checkpoint W4A16 QAT.
- Hasil E4B historis mencatat endpoint LM Studio tetapi metadata checkpoint yang tidak cukup untuk mengklaim perbandingan kuantisasi terkontrol.
- Nanbeige dan Qwen memakai tool terstruktur native; run 12B QAT memakai kompatibilitas panggilan teks legacy.
- Konkurensi berkisar dari satu hingga delapan, dan stack serving men-tokenisasi prompt beku yang sama secara berbeda.
- Resep resmi Nanbeige memakai suhu, retensi thinking, anggaran output, format panggilan tool, dan scaffold agen yang berbeda.

Karena alasan-alasan itu, nilai latensi tidak boleh dipakai sebagai peringkat arsitektur murni. Hasil kualitas aksi pertama adalah sinyal yang lebih menarik: pada distribusi browser-planner beku ini, Nanbeige mendekat, tetapi tidak mengalahkan Qwen 3.5 9B atau Gemma 4 E4B. Ia menyamai run Gemma 4 12B QAT terkuantisasi dalam keselarasan Sonnet sambil tertinggal tiga kecocokan tepat dan tiga nama tool ideal.

## Throughput paralel nyata, tetapi 16 tidak bersih

Server mengiklankan 16 sekuensi konkuren, jadi kami juga menjalankan replay penuh pada konkurensi 8 dan stress-test konkurensi 16.

| Run | Selesai tanpa kesalahan transport | Waktu riil | Throughput | Median latensi permintaan | p95 latensi permintaan | Kecocokan Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| stress c=16 | 94/100 | 51.6s | tidak dinilai | tidak dinilai | tidak dinilai | tidak dinilai |

Batching delapan arah meningkatkan throughput selesai sekitar **3.7x**, meskipun setiap permintaan individual menunggu lebih lama. Run 16 arah hanya memperbaiki waktu riil sedikit dan menghasilkan enam kesalahan transport `fetch failed` instan pada batch pertama. Kami mengecualikannya dari penilaian kualitas alih-alih berpura-pura itu kesalahan model.

Kualitas juga bergerak empat poin Sonnet antara run c=1 dan c=8 yang bersih. Harness beku memakai suhu 0.15, bukan nol, jadi beberapa varians sampling diharapkan; batching juga dapat mengubah eksekusi numerik. Hasil c=1 adalah baris kualitas utama kami, dan hasil c=8 adalah pengukuran kapasitas.

## Sisi buruk praktis: tidak ada visi

Checkpoint ini adalah model teks. Berbeda dengan checkpoint Qwen 3.5 9B dan Gemma 4 dalam perbandingan ini, model ini tidak bisa menginspeksi screenshot, membaca aplikasi canvas, pulih secara visual dari accessibility tree yang rusak, atau melakukan OCR UI sendiri.

Itu penting bagi WebBrain. Planner teks ringkas masih dapat beroperasi di atas accessibility tree dan konten halaman terekstraksi, tetapi bukan pengganti lengkap model lokal multimodal. Efisiensi agen Nanbeige mengesankan; cakupan modalitasnya lebih sempit.

## Vonis

Nanbeige 4.2 3B bukan tanpa hype, tetapi juga bukan kekecewaan. Model berparameter total 4B / non-embedding 3B yang menghasilkan 90 panggilan terstruktur, cocok dengan tool pertama Sonnet 67% dari waktu, dan melayani dengan median 1.49 detik adalah hasil model kecil yang kuat.

Klaim yang lebih kuat tidak berpindah. Dalam tes browser-planner beku WebBrain, model ini **tidak** mengalahkan Qwen 3.5 9B, dan tidak mengalahkan Gemma 4 E4B. Ia menyamai run Gemma 4 12B QAT terkuantisasi dalam keselarasan Sonnet sambil kalah pada skor aksi ideal yang ketat.

Kesimpulan paling adil adalah cakupan, bukan kontradiksi. Kemenangan yang dipublikasikan Nanbeige berasal dari evaluasi agen, kantor, kode, dan penalaran horizon panjang di bawah scaffold berorientasi thinking yang direkomendasikannya. Tes kami mengisolasi satu aksi browser pertama di bawah prompt historis tetap. Hasil resmi mungkin benar di lingkungan mereka; itu bukan jaminan bahwa model lebih kecil ini akan merutekan tool pertama WebBrain dengan lebih baik.

Untuk asisten lokal teks-saja dengan tugas panjang dan scaffold yang memahami Nanbeige, rilis ini layak diuji lebih lanjut. Untuk browser planner latensi rendah WebBrain saat ini, **Qwen 3.5 9B tetap default lokal kecil yang lebih kuat**, sementara multimodalitas Gemma tetap keunggulan praktis.

Hasil tersimpan:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
