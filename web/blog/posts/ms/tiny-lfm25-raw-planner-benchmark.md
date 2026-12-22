---
title: >
  Checkpoint mentah LFM 2.5 bersaiz kecil dalam penanda aras perancang beku WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Kami menjalankan dua checkpoint mentah Liquid LFM 2.5 bersaiz kecil, 230M dan 350M, melalui penanda aras alat pertama ejen pelayar beku 100 kes WebBrain pada endpoint serasi OpenAI tempatan.
excerpt: >
  LFM 2.5 230M dan 350M kedua-duanya melengkapkan run perancang beku WebBrain tanpa ralat pengangkutan. Checkpoint mentah kecil ini belum menjadi perancang pelayar yang baik, tetapi bentuk kegagalan mereka berguna sebagai data fine-tuning.
titleTag: >
  Checkpoint mentah LFM 2.5 bersaiz kecil dalam penanda aras perancang beku WebBrain - Blog WebBrain
ogTitle: >
  Checkpoint mentah LFM 2.5 dalam penanda aras perancang WebBrain
ogDescription: >
  LFM 2.5 230M dan 350M pada harness alat pertama ejen pelayar beku WebBrain: run API bersih, penghalaan perancang lemah, isyarat fine-tuning berguna.
twitterTitle: >
  Penanda aras perancang LFM 2.5 mentah kecil
twitterDescription: >
  Dua checkpoint mentah kecil LFM 2.5 melengkapkan run pemanggilan alat beku 100 kes WebBrain. Nombornya kecil, dan itulah sebenarnya intinya.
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
  Kami menjalankan dua checkpoint mentah Liquid LFM 2.5 bersaiz kecil melalui penanda aras alat pertama ejen pelayar beku WebBrain: **lfm2.5-230m** dan **lfm2.5-350m** yang dihidangkan secara tempatan dari `http://localhost:8000`. Kedua-dua run melengkapkan semua 100 kes tanpa ralat pengangkutan. Nombor kualitinya rendah, tetapi itu bukan kejutan: ini adalah checkpoint mentah kecil, bukan perancang pelayar yang disetel oleh WebBrain. Hasil yang berguna ialah bentuk kesilapannya.
---

## Apa yang kami jalankan

Kedua-dua run menggunakan asas WebBrain beku 23 Mei 2026 yang sama seperti dalam jadual perancang yang diterbitkan: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`. Endpointnya ialah pelayan serasi OpenAI tempatan di `http://localhost:8000`.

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

Satu nota penamaan: pelayan tempatan kedua mengiklankan `lfm2.5-350m` dengan root `LiquidAI/LFM2.5-350M`, jadi itulah label yang digunakan di sini.

Fail hasil:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Keputusan utama

| Metrik | LFM 2.5 230M mentah | LFM 2.5 350M mentah |
| --- | ---: | ---: |
| Kes diselesaikan | 100/100 | 100/100 |
| Ralat pengangkutan | 0 | 0 |
| Pemanggilan alat dihurai | 100/100 | 86/100 |
| Nama alat sah mengikut skema beku | 90/100 | 75/100 |
| Padanan tepat panggilan pertama | 0/100 | 0/100 |
| Padanan nama alat ideal | 4/100 | 4/100 |
| Padanan Sonnet, semua kes | 19.0% | 25.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 20.7% | 22.8% |
| Latensi median | 1.0s | 1.1s |
| Latensi p95 | 65.5s | 5.3s |
| Jumlah masa dinding pada kekonkuranan 16 | 71s | 12s |

Isyarat positif yang bersih: kedua-dua model boleh digunakan melalui laluan API serasi OpenAI. Tiada kegagalan permintaan, dan run 230M mengeluarkan pemanggilan alat yang dihurai pada setiap kes.

Isyarat perancangnya jauh lebih lemah. Tiada model menghasilkan padanan tepat terhadap panggilan pertama ideal penanda aras. Kedua-duanya hanya memadan nama alat ideal sebanyak empat kali. Berbanding rujukan alat pertama Sonnet 4.6, checkpoint 350M lebih baik daripada checkpoint 230M, tetapi kedua-duanya jauh di bawah model kecil yang disetel dan mengikut arahan yang sudah ada dalam jadual.

## Cara mereka gagal

Checkpoint 230M secara sintaksis ghairah dan sempit dari segi strategi. Ia sentiasa memanggil alat, tetapi cenderung ke arah inspeksi:

| Alat | Pemanggilan LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| semua alat pertama lain | 12 |

Itulah sebabnya ia mempunyai 100 pemanggilan alat dihurai tetapi hanya 19% penjajaran alat pertama dengan Sonnet. Ia sering tahu bahawa ejen pelayar harus menggunakan alat, tetapi belum tahu tindakan pertama mana yang sepadan dengan niat pengguna. Arahan navigasi langsung, halaman dalaman pelayar, dan tugas carian kerap menjadi inspeksi halaman generik.

Checkpoint 350M lebih bervariasi dan lebih dekat dengan Sonnet, tetapi kurang disiplin skema:

| Alat atau output | Pemanggilan LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| tiada pemanggilan alat | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| semua alat pertama lain | 18 |

Variasi itu membantunya mencapai penjajaran alat pertama Sonnet 25%, tetapi juga menghasilkan lebih banyak nama alat tidak sah atau bukan beku: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, dan `delete_all_emails` bukan sebahagian daripada skema 41 alat beku. Bagi perancang ejen pelayar, itu masalah fine-tuning sebelum ia masalah penaakulan.

## Konteks berbanding baris LFM lama dan Qwen kecil

Perbandingan paling berguna bukan dengan bahagian atas papan pendahulu. Ia dengan model kecil atau berorientasi kecekapan yang lain.

| Model | Pemanggilan dihurai | Nama sah | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M mentah | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M mentah | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Run LFM 2.5-8B-A1B yang lebih awal masih titik perbandingan Liquid yang lebih baik untuk penggunaan perancang sebenar. Ia memadan Sonnet pada 40% daripada semua kes dan mempunyai 23 padanan nama alat ideal. Checkpoint mentah kecil tidak mencapai tahap itu.

Qwen 3.5 0.8B ialah asas kecil yang lebih tajam. Walaupun dengan kurang daripada satu bilion parameter, ia mengekalkan disiplin alat sah yang lebih tinggi dan penjajaran Sonnet yang lebih baik secara ketara berbanding mana-mana run LFM mentah kecil. Itu tidak menjadikan LFM kecil tidak menarik. Ia menunjukkan bahawa skala mentah pada 230M atau 350M tidak mencukupi untuk perancangan pelayar tanpa post-training khusus tugas.

## Apa ini bermakna

Run ini tidak boleh dibaca sebagai "LFM lemah dalam alat." Ia lebih kepada diagnostik pra-fine-tuning. Penanda aras WebBrain bertanya soalan perancangan giliran pertama yang sangat khusus: diberikan keadaan pelayar, arahan pengguna, dan 41 alat yang tersedia, pilih alat pertama dan argumennya. Model mentah kecil tidak dijangka mempunyai polisi itu terbina dalam.

Apa yang ditunjukkannya menggalakkan dalam cara yang lebih sempit:

- Laluan perkhidmatan tempatan berfungsi dengan bersih bersama pelari serasi OpenAI WebBrain.
- Model 230M sangat mempelajari kelakuan "keluarkan pemanggilan alat", walaupun ia terlalu menggunakan inspeksi.
- Model 350M mempunyai kosa kata tindakan yang lebih luas dan penjajaran Sonnet yang lebih baik, tetapi memerlukan kawalan skema.
- Kedua-dua run cukup kecil supaya eksperimen fine-tuning harus murah dan cepat.

Bagi WebBrain, eksperimen menarik seterusnya bukan terus menanda aras checkpoint mentah ini apa adanya. Ia menyetelnya pada jejak perancang pelayar dan menjalankan semula harness beku yang sama. Jika model 230M atau 350M boleh dilatih keluar daripada lalai `get_accessibility_tree` kepada pengikutan skema yang boleh dipercayai, ia menjadi calon perancang peranti yang jauh lebih menarik.

Baris bawah: LFM mentah kecil belum menjadi perancang pelayar yang siap. Itu tidak masalah. Ia jenis model yang anda fine-tune menjadi perancang, dan run ini memberi kami gambaran sebelum yang ringkas. [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) baharu daripada Liquid menguatkan hujah itu: jika model 230M boleh berprestasi sebaik checkpoint 350M sambil lebih kecil sekitar 33%, ia harus menjadi sasaran LFM kecil lalai untuk eksperimen fine-tuning. Namun, untuk penggunaan model kecil mentah tanpa fine-tuning, Qwen 3.5 0.8B kekal sebagai piawai de facto yang perlu ditewaskan.

Tag: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
