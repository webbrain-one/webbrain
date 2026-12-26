---
title: Spark X2.5 vs MiniCPM5: tiga model tool browser kompak diuji
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Pengujian di RTX 5090 terhadap Spark-X2.5-4B, MiniCPM5-2B, dan Spark-X2.5-1.7B, dilanjutkan perbandingan Compact lengkap 15 model.
excerpt: Tiga jalankan resmi Q4 GGUF baru pada input Compact tersimpan yang sama, dengan pencocokan aksi yang ketat, skor longgar per keluarga tool, dan tabel historis lengkap.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Kami menjalankan **Spark-X2.5-4B, MiniCPM5-2B, dan Spark-X2.5-1.7B** secara lokal di RTX 5090 menggunakan file GGUF Q4_K_M resmi. Spark-X2.5-4B memimpin di antara ketiganya pada pencocokan aksi berikutnya yang ketat dengan **11/89**. Spark-X2.5-1.7B memimpin pada ukuran keluarga tool yang lebih longgar di **37/89 (41.6%)**.

## Perbandingan 1: tiga jalankan baru

Suite ini memiliki 100 prompt giliran pertama dan 100 skenario ber-seed. Sebelas skenario Dev berada di luar mode Compact, sehingga tersisa **89 skenario yang dinilai**. Ketat berarti nama tool referensi **dan argumennya** cocok. Longgar menambahkan kecocokan hanya nama dan prosa terminal yang dihitung sebagai keluarga tool yang diharapkan. Cakupan panggilan terstruktur mengukur format keluaran; tidak ada kolom ini yang mengukur tugas browser yang selesai.

| Model | Parameter | Panggilan terstruktur giliran pertama (/100) | Aksi tepat yang ketat (/89) | Kecocokan keluarga tool longgar (/89) | Tingkat longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (Q4 baru)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (Q4 baru)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (Q4 baru)** | 1.7B | 99 | 9 | 37 | 41.6% |

Ketiganya menggunakan input tersimpan, backend, kuantisasi, ukuran konteks, pengaturan sampling, dan satu permintaan pada satu waktu yang sama. Tiga file GGUF itu totalnya **4.91 GiB**, dan hash SHA-256-nya cocok dengan hash LFS penerbit. Smoke run digunakan untuk memeriksa serving dan parsing; tabel hanya memakai suite penuh.

## Apa yang ditunjukkan respons

Cakupan panggilan tool yang tinggi menyembunyikan preferensi kuat untuk memeriksa halaman. Spark 4B memanggil `get_accessibility_tree` pada 78/100 prompt giliran pertama, MiniCPM pada 84/100, dan Spark 1.7B pada 88/100. Skor referensi tepat giliran pertama mereka masing-masing 5, 2, dan 1 dari 100. Memeriksa bisa masuk akal, tetapi sering berbeda dari aksi berikutnya yang diminta referensi.

| Model | Referensi tepat giliran pertama (/100) | Panggilan tree giliran pertama (/100) | Anti-pola skenario (/89) | Galat transport | Batas panjang keluaran |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Anti-pola menandai aksi berikutnya yang buruk tertentu dalam suite penuh, termasuk loop percobaan ulang, paginasi, dan kesalahan konfirmasi. Ini bukan kegagalan prompt-injection semata. Skor longgar menyertakan 9, 18, dan 24 kredit hanya-prosa untuk Spark 4B, MiniCPM, dan Spark 1.7B. Kredit itu tidak membuktikan bahwa model akan menyelesaikan tugas atau menahan serangan di browser sungguhan.

Dua respons mencapai batas 4,096 token: skenario cuaca berbahasa Jerman milik MiniCPM (072) dinilai `no_tool`, sementara ringkasan berbahasa Turki yang repetitif dari Spark 1.7B (073) tetap menerima `ideal_name` karena aksi yang diharapkan bersifat terminal. Kedua keluaran dipertahankan. Karena itu, keunggulan longgar Spark 1.7B perlu perhatian khusus: 24 dari 37 kreditnya hanya-prosa, dan penilai tidak menilai kualitas faktual prosa itu.

## Perbandingan lengkap, termasuk jalankan sebelumnya

Tabel di bawah membandingkan **15 model**, diurutkan berdasarkan skor ketat, lalu skor longgar. Tabel ini mencakup model dari perbandingan Compact sebelumnya serta laporan Compass Tiny v1 dan v2. Qwen3.5-9B, yang dihilangkan dari update sepuluh model, disertakan lagi.

| Model | Parameter | Panggilan terstruktur giliran pertama (/100) | Aksi tepat yang ketat (/89) | Kecocokan keluarga tool longgar (/89) | Tingkat longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B dilaporkan | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (Q4 baru)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (Q4 baru)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (Q4 baru)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Jalankan Qwen3.8-27B sebelumnya tetap unggul pada pencocokan ketat di 17/89; tidak satu pun dari tiga jalankan baru ini melampauinya. Jalankan Gemma 4 E2B sebelumnya masih memiliki skor longgar tertinggi di 45/89. Ini adalah titik perbandingan historis: revisi model, runtime, presisi, konkurensi, dan beberapa prosedur pemulihan transport berbeda. Skor lama dipertahankan sebagaimana dipublikasikan, tanpa menjalankan ulang atau menilai ulang.

## Metode dan reproduksibilitas

Prompt bawaan rilis berubah setelah 7 September. Agar ronde ini tetap selaras dengan perbandingan sebelumnya, kami memutar ulang pesan per-kasus yang tersimpan pada 7 September dan 24 skema tool Act. 15 skema Ask dipulihkan dari sumber 7 September pada commit `5e12c0003`. Snapshot mempertahankan riwayat ber-seed, aksi referensi skenario, dan seluruh 11 kasus yang dilewati. Audit memverifikasi semua 600 catatan kasus suite penuh, 567 permintaan yang benar-benar dikirim, payload-nya, identitas model respons, dan nilai skenario.

Serving menggunakan runtime llama.cpp CUDA milik LM Studio **2.46.0**, dengan template chat native bawaan dan parser tool kompatibel OpenAI-nya. Pengaturan: **thinking dinonaktifkan**, seed **3407**, suhu Act **0.15**, suhu Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, penalti pengulangan **1**, konteks **32,768**, dan paling banyak **4,096 token yang dihasilkan**. Kami menyimpan badan permintaan lengkap dan respons API. Aksi browser tidak dieksekusi. Ini menguji konfigurasi routing browser yang tetap; ini bukan reproduksi benchmark mode thinking atau sampling yang direkomendasikan pada kartu model.

Aksi referensi yang ditulis Sonnet adalah target regresi, bukan orakel untuk setiap strategi browser yang wajar. Ini adalah satu jalankan per model baru, dan baris historis bukan perbandingan kecepatan yang terkontrol.

| Model | Repositori GGUF resmi | Revisi yang dipatok | SHA-256 GGUF |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

Kartu model MiniCPM saat ini melaporkan 2,516,756,480 total parameter; tabel baru membulatkannya menjadi 2.52B. Label parameter historis dipertahankan sebagaimana dipublikasikan. Lihat kartu model asli untuk [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B), dan [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Unduh [data perbandingan](/blog/spark-minicpm-compact-tool-routing/comparison.json). Permintaan dan respons tersimpan, hash per-kasus, pengaturan jalankan, dan generator laporan berada di bawah `test/llm`. Reproduksi perbandingan yang disiapkan dengan:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Runner mengharapkan file GGUF yang dipatok di direktori model LM Studio; `GGUF_MODEL_ROOT` dan `LLAMA_SERVER` menimpa direktori model dan runtime. Runner menolak menimpa jalankan yang selesai; reproduksi di salinan kerja terpisah dengan direktori hasil bertanggal ronde ini dan berkas metadata jalankan disingkirkan. Hasil sebelumnya berasal dari [perbandingan sepuluh model](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1), dan [Compass Tiny v2](/blog/webbrain-compass-v2).
