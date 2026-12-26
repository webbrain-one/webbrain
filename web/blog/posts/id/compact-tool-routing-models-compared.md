---
title: >
  Perbandingan routing tool compact: 10 model, dari 2B hingga 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Tabel benchmark WebBrain Compact terbaru yang membandingkan Compass Tiny dengan Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige, dan model dasar LFM2.5.
excerpt: >
  Enam run lokal baru memperluas perbandingan Compact. Qwen3.8-27B memimpin akurasi aksi-exak ketat, sementara metrik longgar yang hanya mencakup nama menghasilkan urutan berbeda.
titleTag: >
  Perbandingan Routing Tool Compact: 10 Model - Blog WebBrain
ogTitle: >
  Perbandingan routing tool compact: 10 model
ogDescription: >
  Hasil routing WebBrain Compact terbaru untuk Compass Tiny, Gemma 4, Qwen, Nanbeige, dan LFM2.5.
twitterTitle: >
  Perbandingan routing tool compact: tabel WebBrain terbaru
twitterDescription: >
  Sepuluh model dari 2B hingga 35B, diukur pada rangkaian browser-tool Compact yang sama.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Kami menambahkan enam model lokal ke benchmark routing WebBrain Compact.** Tabel terbaru kini mencakup 10 model dari 2B hingga 35B. Qwen3.8-27B memimpin akurasi aksi-exak ketat dan cakupan structured-call giliran pertama. Ukuran terpisah yang lebih longgar pada keluarga tool menghasilkan urutan berbeda, tetapi tidak boleh dibaca sebagai keberhasilan skenario end-to-end.
------

## Hasil terbaru

Rangkaian ini berisi 100 prompt giliran pertama dan 100 skenario berstate. Sebelas skenario sengaja berada di luar mode Compact, menyisakan 89 skenario yang dinilai. **Aksi exak ketat** menuntut nama tool referensi dan argumennya cocok. **Cocok keluarga tool longgar** juga memberi kredit untuk kecocokan hanya-nama dan prosa terminal yang dipetakan ke keluarga tool yang diharapkan; ini diagnostik, bukan skor keberhasilan tugas.

| Model | Parameter | Structured-call giliran pertama | **Aksi exak ketat (/89)** | Cocok keluarga tool longgar (/89) | Laju cocok longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B dilaporkan | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Yang menonjol

- Qwen3.8-27B memiliki hasil aksi-exak ketat terkuat dan laju structured-call giliran pertama tertinggi.
- Gemma 4 E2B hanya memimpin di ukuran longgar: 8 dari 45 hasilnya yang diberi kredit bersifat exak, sementara 37 adalah kredit hanya-nama atau prosa ekuivalen. Qwen3.8 mencatat 17 hasil exak dan 22 kecocokan longgar tambahan.
- Ukuran model saja bukan ceritanya, tetapi peringkat longgar juga bukan. Kolom ketat dan longgar mengukur perilaku berbeda dan harus dibaca bersama.

## Catatan

Enam baris baru—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B, dan Qwen3.5-2B—dijalankan secara lokal sebagai model 4-bit melalui LM Studio. Concurrency bervariasi dari satu hingga empat, jadi ini tabel kualitas, bukan perbandingan kecepatan. Baris E4B yang ditampilkan adalah run concurrency-2 keduanya; yang pertama menghasilkan 13 exak dan 42 cocok longgar, menunjukkan variansi antar-run yang sederhana.

Runner mencatat respons model berikutnya tanpa menjalankan aksi browser. Ini adalah hasil routing, bukan laju penyelesaian tugas end-to-end. Aksi referensi buatan Sonnet adalah target regresi, bukan oracle: model yang berhati-hati dapat dengan wajar memeriksa sebelum bertindak. Dalam perbandingan berpasangan E2B/Qwen3.8, semua 19 skenario yang hanya diberi kredit ke E2B adalah hasil `ideal_name` longgar, bukan kecocokan aksi-dan-argumen exak.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
