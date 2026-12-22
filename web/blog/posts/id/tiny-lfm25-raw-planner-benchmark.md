---
title: >
  Checkpoint LFM 2.5 mentah yang sangat kecil dalam benchmark planner beku WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Kami menjalankan dua checkpoint Liquid LFM 2.5 mentah yang sangat kecil, 230M dan 350M, melalui benchmark tool pertama agen browser beku WebBrain berisi 100 kasus pada endpoint OpenAI-compatible lokal.
excerpt: >
  LFM 2.5 230M dan 350M sama-sama menuntaskan run planner beku WebBrain tanpa error transport. Checkpoint mentah yang sangat kecil ini belum menjadi perencana browser yang bagus, tetapi bentuk kegagalannya adalah data fine-tuning yang berguna.
titleTag: >
  Checkpoint LFM 2.5 mentah yang sangat kecil dalam benchmark planner beku WebBrain - Blog WebBrain
ogTitle: >
  Checkpoint LFM 2.5 mentah yang sangat kecil dalam benchmark planner WebBrain
ogDescription: >
  LFM 2.5 230M dan 350M pada harness tool pertama agen browser beku WebBrain: run API bersih, routing planner lemah, sinyal fine-tuning yang berguna.
twitterTitle: >
  Benchmark planner LFM 2.5 mentah yang sangat kecil
twitterDescription: >
  Dua checkpoint mentah LFM 2.5 yang sangat kecil menuntaskan run tool-calling beku WebBrain berisi 100 kasus. Angkanya kecil, dan memang itu intinya.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Kami menjalankan dua checkpoint Liquid LFM 2.5 mentah yang sangat kecil melalui benchmark tool pertama agen browser beku WebBrain: **lfm2.5-230m** dan **lfm2.5-350m** yang disajikan secara lokal dari `http://localhost:8000`. Kedua run menuntaskan seluruh 100 kasus tanpa error transport. Angka kualitasnya rendah, tetapi itu bukan kejutan: ini checkpoint mentah yang sangat kecil, bukan perencana browser hasil tuning WebBrain. Hasil yang berguna adalah bentuk kesalahannya.
---

## Yang kami jalankan

Kedua run memakai baseline WebBrain beku 23 Mei 2026 yang sama dengan tabel planner yang telah dipublikasikan: system prompt Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`. Endpoint-nya adalah server OpenAI-compatible lokal di `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Satu catatan penamaan: server lokal kedua mengiklankan `lfm2.5-350m` dengan root `LiquidAI/LFM2.5-350M`, jadi label itulah yang dipakai di sini.

File hasil:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Hasil utama

| Metrik | LFM 2.5 230M mentah | LFM 2.5 350M mentah |
| --- | ---: | ---: |
| Kasus selesai | 100/100 | 100/100 |
| Error transport | 0 | 0 |
| Panggilan tool terurai | 100/100 | 86/100 |
| Nama tool valid sesuai skema beku | 90/100 | 75/100 |
| Kecocokan persis ketat pada panggilan pertama | 0/100 | 0/100 |
| Kecocokan nama tool ideal | 4/100 | 4/100 |
| Kecocokan dengan Sonnet, semua kasus | 19.0% | 25.0% |
| Kecocokan dengan Sonnet, saat Sonnet memakai tool | 20.7% | 22.8% |
| Latensi median | 1.0s | 1.1s |
| Latensi p95 | 65.5s | 5.3s |
| Total waktu riil pada konkurensi 16 | 71s | 12s |

Sinyal positif yang bersih: kedua model bisa dipakai melalui jalur API OpenAI-compatible. Tidak ada permintaan yang gagal, dan run 230M mengeluarkan panggilan tool terurai pada setiap kasus.

Sinyal planner-nya jauh lebih lemah. Tidak ada model yang menghasilkan kecocokan persis dengan panggilan pertama ideal benchmark. Keduanya hanya cocok dengan nama tool ideal sebanyak empat kali. Terhadap referensi tool pertama Sonnet 4.6, checkpoint 350M lebih baik daripada checkpoint 230M, tetapi keduanya jauh di bawah model kecil hasil tuning dan pengikut instruksi yang sudah ada di tabel.

## Cara mereka gagal

Checkpoint 230M secara sintaksis sangat bersemangat tetapi secara strategis sempit. Model ini terus memanggil tool, tetapi jatuh ke arah inspeksi:

| Tool | Panggilan LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| semua tool pertama lainnya | 12 |

Itulah sebabnya ia punya 100 panggilan tool terurai tetapi hanya 19% keselarasan tool pertama dengan Sonnet. Model ini sering tahu bahwa agen browser harus memakai tool, tetapi belum tahu tindakan pertama mana yang sesuai niat pengguna. Perintah navigasi langsung, halaman internal browser, dan tugas pencarian kerap berubah menjadi inspeksi halaman generik.

Checkpoint 350M lebih bervariasi dan lebih dekat ke Sonnet, tetapi lebih kurang disiplin terhadap skema:

| Tool atau keluaran | Panggilan LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| tanpa panggilan tool | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| semua tool pertama lainnya | 18 |

Variasi itu membantunya mencapai 25% keselarasan tool pertama dengan Sonnet, tetapi juga menghasilkan lebih banyak nama tool yang tidak valid atau tidak beku: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, dan `delete_all_emails` bukan bagian dari skema beku 41 tool. Bagi planner agen browser, itu masalah fine-tuning sebelum menjadi masalah penalaran.

## Konteks dibanding baris LFM lama dan Qwen kecil

Perbandingan yang paling berguna bukan dengan puncak papan peringkat, melainkan dengan model kecil atau berorientasi efisiensi lainnya.

| Model | Panggilan terurai | Nama valid | Nama ideal | Sonnet semua | Sonnet memakai tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M mentah | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M mentah | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Run LFM 2.5-8B-A1B sebelumnya tetap titik pembanding Liquid yang lebih baik untuk pemakaian planner sungguhan. Model itu cocok dengan Sonnet pada 40% dari semua kasus dan punya 23 kecocokan nama tool ideal. Checkpoint mentah yang sangat kecil tidak mencapai tingkat itu.

Qwen 3.5 0.8B adalah baseline kecil yang lebih tajam. Meski dengan parameter kurang dari satu miliar, ia menjaga disiplin tool valid yang lebih tinggi dan keselarasan dengan Sonnet yang jauh lebih baik daripada run LFM kecil mentah mana pun. Itu tidak membuat LFM kecil menjadi tidak menarik. Itu justru menunjukkan bahwa skala mentah di 230M atau 350M tidak cukup untuk perencanaan browser tanpa pelatihan ulang khusus tugas.

## Apa artinya ini

Run ini tidak boleh dibaca sebagai "LFM buruk dalam memakai tool." Keduanya lebih dekat ke diagnostik pra-fine-tuning. Benchmark WebBrain mengajukan pertanyaan perencanaan giliran pertama yang sangat spesifik: diberikan kondisi browser, instruksi pengguna, dan 41 tool yang tersedia, pilih tool pertama beserta argumennya. Model mentah yang sangat kecil memang tidak diharapkan sudah punya kebijakan itu tertanam.

Yang mereka tunjukkan justru menggembirakan dalam arti yang lebih sempit:

- Jalur serving lokal bekerja bersih dengan runner OpenAI-compatible WebBrain.
- Model 230M sangat kuat mempelajari perilaku "keluarkan panggilan tool", meski berlebihan memakai inspeksi.
- Model 350M punya kosakata tindakan yang lebih luas dan keselarasan dengan Sonnet yang lebih baik, tetapi perlu kontrol skema.
- Kedua run cukup kecil sehingga eksperimen fine-tuning seharusnya murah dan cepat.

Bagi WebBrain, eksperimen menarik berikutnya bukan terus me-benchmark checkpoint mentah ini apa adanya. Eksperimennya adalah menyetelnya pada jejak planner browser lalu menjalankan ulang harness beku yang sama. Jika model 230M atau 350M bisa dilatih keluar dari default `get_accessibility_tree` menuju kepatuhan skema yang andal, model itu menjadi kandidat planner on-device yang jauh lebih menarik.

Kesimpulannya: LFM mentah yang sangat kecil bukan perencana browser yang siap pakai. Itu tidak masalah. Model-model inilah yang Anda fine-tuning menjadi perencana, dan run ini memberi kita potret "sebelum" yang ringkas. [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) terbaru dari Liquid memperkuat argumen itu: jika model 230M bisa berkinerja sama bagusnya dengan checkpoint 350M sambil sekitar 33% lebih kecil, ia seharusnya menjadi target LFM kecil default untuk eksperimen fine-tuning. Namun untuk pemakaian model kecil mentah tanpa fine-tuning, Qwen 3.5 0.8B tetap menjadi standar de facto yang harus dikalahkan.

Tag: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
