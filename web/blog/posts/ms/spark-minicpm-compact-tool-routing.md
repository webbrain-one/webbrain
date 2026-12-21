---
title: Spark X2.5 vs MiniCPM5: tiga model alat penyemak imbas kompak diuji
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Ujian RTX 5090 terhadap Spark-X2.5-4B, MiniCPM5-2B, dan Spark-X2.5-1.7B, disusuli perbandingan Compact lengkap 15 model.
excerpt: Tiga larian Q4 GGUF rasmi baharu menggunakan input Compact tersimpan yang sama, dengan padanan tindakan ketat, skor keluarga alat yang longgar, dan jadual sejarah penuh.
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

Kami menjalankan **Spark-X2.5-4B, MiniCPM5-2B, dan Spark-X2.5-1.7B** secara tempatan pada sebuah RTX 5090 menggunakan fail Q4_K_M GGUF rasmi. Spark-X2.5-4B mendahului ketiga-tiganya dalam padanan tindakan seterusnya yang ketat dengan **11/89**. Spark-X2.5-1.7B mendahului ukuran keluarga alat yang lebih longgar pada **37/89 (41.6%)**.

## Perbandingan 1: tiga larian baharu

Suite ini mempunyai 100 prompt giliran pertama dan 100 senario berbenih. Sebelas senario Dev berada di luar mod Compact, maka tinggal **89 senario yang dinilai**. Ketat bermaksud nama alat rujukan **dan argumennya** sama. Longgar menambah padanan nama sahaja serta prosa terminal yang dikreditkan sebagai keluarga alat yang dijangka. Liputan panggilan berstruktur mengukur format output; tiada satu pun lajur ini mengukur tugas penyemak imbas yang diselesaikan.

| Model | Parameter | Panggilan berstruktur giliran pertama (/100) | Tindakan tepat ketat (/89) | Padanan keluarga alat longgar (/89) | Kadar longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (Q4 baharu)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (Q4 baharu)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (Q4 baharu)** | 1.7B | 99 | 9 | 37 | 41.6% |

Ketiganya menggunakan input tersimpan, backend, kuantisasi, saiz konteks, tetapan persampelan, dan satu permintaan pada satu masa yang sama. Tiga fail GGUF itu berjumlah **4.91 GiB**, dan hash SHA-256-nya sepadan dengan hash LFS penerbit. Larian smoke digunakan untuk memeriksa penyajian dan penghuraian; jadual ini hanya menggunakan suite penuh.

## Apa yang ditunjukkan oleh respons

Liputan panggilan alat yang tinggi menyembunyikan keutamaan yang kuat untuk memeriksa halaman. Spark 4B memanggil `get_accessibility_tree` pada 78/100 prompt giliran pertama, MiniCPM pada 84/100, dan Spark 1.7B pada 88/100. Skor rujukan tepat giliran pertama mereka ialah 5, 2, dan 1 daripada 100, masing-masing. Pemeriksaan boleh jadi munasabah, tetapi ia sering berbeza daripada tindakan seterusnya yang diminta oleh rujukan.

| Model | Rujukan tepat giliran pertama (/100) | Panggilan pokok giliran pertama (/100) | Corak anti senario (/89) | Ralat pengangkutan | Had panjang output |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Corak anti menandakan tindakan seterusnya yang buruk secara khusus dalam suite penuh, termasuk gelung cuba semula, penomboran halaman, dan kesilapan pengesahan. Ia bukan kegagalan suntikan prompt secara eksklusif. Skor longgar merangkumi 9, 18, dan 24 kredit prosa sahaja untuk Spark 4B, MiniCPM, dan Spark 1.7B. Kredit itu tidak membuktikan bahawa model akan menyelesaikan tugas atau menahan serangan dalam penyemak imbas langsung.

Dua respons mencapai had 4,096 token: senario cuaca Jerman MiniCPM (072) dinilai `no_tool`, manakala ringkasan Turki berulang Spark 1.7B (073) masih menerima `ideal_name` kerana tindakan yang dijangka ialah terminal. Kedua-dua output dikekalkan. Keunggulan longgar Spark 1.7B itu maka memerlukan penjagaan khusus: 24 daripada 37 kreditnya ialah prosa sahaja, dan pentaksir tidak menilai kualiti faktual prosa itu.

## Perbandingan penuh, termasuk larian sebelumnya

Jadual di bawah membandingkan **15 model**, diisih mengikut skor ketat, kemudian skor longgar. Ia termasuk model daripada perbandingan Compact terdahulu serta laporan Compass Tiny v1 dan v2. Qwen3.5-9B, yang dihilangkan daripada kemas kini sepuluh model, disertakan semula.

| Model | Parameter | Panggilan berstruktur giliran pertama (/100) | Tindakan tepat ketat (/89) | Padanan keluarga alat longgar (/89) | Kadar longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B dilaporkan | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (Q4 baharu)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (Q4 baharu)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (Q4 baharu)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Larian Qwen3.8-27B terdahulu kekal mendahului dalam padanan ketat pada 17/89; tiada satu pun daripada tiga larian baharu ini melampauinya. Larian Gemma 4 E2B terdahulu masih mempunyai skor longgar tertinggi pada 45/89. Ini adalah titik perbandingan sejarah: semakan model, masa berjalan, kepersisan, keserentakan, dan beberapa prosedur pemulihan pengangkutan berbeza. Skor lama dikekalkan seperti yang diterbitkan, tanpa menjalankan semula atau menilainya semula.

## Kaedah dan kebolehulangan

Prompt yang dihantar berubah selepas 7 September. Untuk memastikan pusingan ini selari dengan perbandingan terdahulu, kami memainkan semula mesej setiap kes 7 September yang tersimpan dan 24 skema alat Act. 15 skema Ask dipulihkan daripada sumber 7 September pada commit `5e12c0003`. Snapshot itu mengekalkan sejarah berbenih, tindakan rujukan senario, dan semua 11 kes yang dilangkau. Audit itu mengesahkan semua 600 rekod kes suite penuh, 567 permintaan yang benar-benar dihantar, payload mereka, identiti model respons, dan gred senario.

Penyajian menggunakan masa berjalan llama.cpp CUDA LM Studio **2.46.0**, dengan templat chat native terbenam dan pengurai alat serasi OpenAI-nya. Tetapan: **thinking dimatikan**, seed **3407**, suhu Act **0.15**, suhu Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, penalti pengulangan **1**, konteks **32,768**, dan paling banyak **4,096 token dijana**. Kami mengekalkan badan permintaan penuh dan respons API. Tindakan penyemak imbas tidak dilaksanakan. Ini menguji konfigurasi penghalaan penyemak imbas yang tetap; ia bukan reproduksi penanda aras mod berfikir atau pensampelan disyorkan dalam kad model.

Tindakan rujukan yang ditulis oleh Sonnet ialah sasaran regresi, bukan oracle untuk setiap strategi penyemak imbas yang munasabah. Ini ialah satu larian untuk setiap model baharu, dan baris sejarah bukan perbandingan kelajuan terkawal.

| Model | Repositori GGUF rasmi | Semakan terpin | SHA-256 GGUF |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

Kad model semasa MiniCPM melaporkan 2,516,756,480 jumlah parameter; jadual baharu ini membundarkannya kepada 2.52B. Label parameter sejarah dikekalkan seperti yang diterbitkan. Lihat kad model asal untuk [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B), dan [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Muat turun [data perbandingan](/blog/spark-minicpm-compact-tool-routing/comparison.json). Permintaan tersimpan, respons, hash setiap kes, tetapan larian, dan penjana laporan berada di bawah `test/llm`. Ulangi perbandingan yang disediakan dengan:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Pelari itu menjangkakan fail GGUF terpin dalam direktori model LM Studio; `GGUF_MODEL_ROOT` dan `LLAMA_SERVER` menggantikan direktori model dan masa berjalan. Ia enggan menulis ganti larian yang telah selesai; ulangi dalam salinan kerja berasingan dengan direktori hasil bertarikh pusingan ini dan fail metadata larian dialihkan ke tepi. Hasil terdahulu berasal daripada [perbandingan sepuluh model](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1), dan [Compass Tiny v2](/blog/webbrain-compass-v2).
