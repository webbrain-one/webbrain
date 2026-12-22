---
title: >
  Perbandingan penghalaan alat Compact: 10 model, daripada 2B hingga 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Jadual penanda aras WebBrain Compact yang dikemas kini membandingkan Compass Tiny dengan Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige, dan model asas LFM2.5.
excerpt: >
  Enam larian setempat baharu memperluas perbandingan Compact. Qwen3.8-27B mendahului ketepatan tindakan-tepat ketat, manakala metrik longgar yang hanya memasukkan nama menghasilkan susunan berbeza.
titleTag: >
  Penghalaan Alat Compact: 10 Model Diperbandingkan - Blog WebBrain
ogTitle: >
  Penghalaan alat Compact: 10 model diperbandingkan
ogDescription: >
  Keputusan penghalaan WebBrain Compact terkini untuk Compass Tiny, Gemma 4, Qwen, Nanbeige, dan LFM2.5.
twitterTitle: >
  Penghalaan alat Compact: jadual WebBrain yang dikemas kini
twitterDescription: >
  Sepuluh model daripada 2B hingga 35B, diukur pada suite alat pelayar Compact yang sama.
lede: >
  **Kami menambah enam model setempat ke penanda aras penghalaan WebBrain Compact.** Jadual yang dikemas kini kini merangkumi 10 model daripada 2B hingga 35B. Qwen3.8-27B mendahului ketepatan tindakan-tepat ketat dan liputan panggilan berstruktur giliran pertama. Ukuran berasingan yang lebih longgar pada keluarga alat menghasilkan susunan berbeza, tetapi tidak boleh dibaca sebagai kejayaan senario hujung-ke-hujung.
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
----------

## Keputusan dikemas kini

Suite ini mengandungi 100 prompt giliran pertama dan 100 senario berperihalan. Sebelas senario sengaja berada di luar mod Compact, meninggalkan 89 senario yang dinilai. **Tindakan tepat ketat** memerlukan kedua-dua nama alat rujukan dan hujahnya sepadan. **Padanan keluarga alat longgar** juga memberi kredit untuk padanan hanya-nama dan prosa terminal yang dipetakan ke keluarga alat yang dijangka; ia diagnostik, bukan skor kejayaan tugas.

| Model | Parameter | Panggilan berstruktur giliran pertama | **Tindakan tepat ketat (/89)** | Padanan keluarga alat longgar (/89) | Kadar padanan longgar |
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

## Yang menyerlah

- Qwen3.8-27B mempunyai hasil tindakan-tepat ketat paling kukuh dan kadar panggilan berstruktur giliran pertama tertinggi.
- Gemma 4 E2B mendahului hanya ukuran longgar: 8 daripada 45 hasilnya yang dikreditkan adalah tepat, manakala 37 ialah kredit hanya-nama atau prosa setara. Qwen3.8 merekodkan 17 hasil tepat dan 22 padanan longgar tambahan.
- Saiz model sahaja bukan ceritanya, tetapi kedudukan longgar juga bukan. Lajur ketat dan longgar mengukur tingkah laku berbeza dan perlu dibaca bersama.

## Nota

Enam baris baharu—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B, dan Qwen3.5-2B—dijalankan secara setempat sebagai model 4-bit melalui LM Studio. Keserentakan berbeza daripada satu hingga empat, jadi ini jadual kualiti, bukan perbandingan kelajuan. Baris E4B yang dipaparkan ialah larian concurrency-2 keduanya; yang pertama menghasilkan 13 tepat dan 42 padanan longgar, menunjukkan varians antara larian yang bersederhana.

Pelari merekodkan respons seterusnya model tanpa melaksanakan tindakan pelayar. Ini keputusan penghalaan, bukan kadar penyelesaian tugas hujung-ke-hujung. Tindakan rujukan karya Sonnet ialah sasaran regresi dan bukan oracle: model yang berwaspada boleh memeriksa sebelum bertindak secara munasabah. Dalam perbandingan berpasangan E2B/Qwen3.8, kesemua 19 senario yang dikreditkan hanya kepada E2B ialah hasil `ideal_name` longgar, bukan padanan tindakan-dan-hujah tepat.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny
