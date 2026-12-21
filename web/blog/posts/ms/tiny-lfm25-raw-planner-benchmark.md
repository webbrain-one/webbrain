---
title: >
  LFM 2.5 mentah bersaiz kecil dalam benchmark planner beku WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Kami menjalankan dua checkpoint Liquid LFM 2.5 mentah bersaiz kecil, 230M dan 350M, melalui benchmark alat pertama ejen pelayar beku 100 kes WebBrain pada hujung titik OpenAI-compatible tempatan.
excerpt: >
  LFM 2.5 230M dan 350M kedua-duanya melengkapkan run planner beku WebBrain tanpa ralat penghantaran. Checkpoint mentah bersaiz kecil ini belum planner pelayar yang baik, tetapi bentuk kegagalan mereka ialah data fine-tuning yang berguna.
titleTag: >
  Benchmark planner LFM 2.5 mentah bersaiz kecil - Blog WebBrain
ogTitle: >
  LFM 2.5 mentah bersaiz kecil dalam benchmark planner WebBrain
ogDescription: >
  LFM 2.5 230M dan 350M pada harness alat pertama ejen pelayar beku WebBrain: run API bersih, pengaliran planner lemah, isyarat fine-tuning yang berguna.
twitterTitle: >
  Benchmark planner LFM 2.5 mentah bersaiz kecil
twitterDescription: >
  Dua checkpoint LFM 2.5 mentah bersaiz kecil melengkapkan run panggilan alat beku 100 kes WebBrain. Nombornya kecil, dan itulah kebanyakan intinya.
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
  Kami menjalankan dua checkpoint Liquid LFM 2.5 mentah bersaiz kecil melalui benchmark alat pertama ejen pelayar beku WebBrain: **lfm2.5-230m** dan **lfm2.5-350m** yang dihidangkan secara tempatan dari `http://localhost:8000`. Kedua-dua run melengkapkan semua 100 kes tanpa ralat penghantaran. Nombor kualitinya rendah, tetapi itu bukan kejutan: ini ialah checkpoint mentah bersaiz kecil, bukan planner pelayar yang ditala WebBrain. Hasil yang berguna ialah bentuk kesilapannya.
---

## Apa yang kami jalankan

Kedua-dua run menggunakan baseline WebBrain beku 23 Mei 2026 yang sama seperti dalam jadual planner yang diterbitkan: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`. Hujung titiknya ialah pelayan OpenAI-compatible tempatan di `http://localhost:8000`.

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

Fail keputusan:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Keputusan utama

| Metrik | LFM 2.5 230M mentah | LFM 2.5 350M mentah |
| --- | ---: | ---: |
| Kes diselesaikan | 100/100 | 100/100 |
| Ralat penghantaran | 0 | 0 |
| Panggilan alat dihurai | 100/100 | 86/100 |
| Nama alat sah mengikut skema beku | 90/100 | 75/100 |
| Padanan tepat panggilan pertama | 0/100 | 0/100 |
| Padanan nama alat ideal | 4/100 | 4/100 |
| Padanan Sonnet, semua kes | 19.0% | 25.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 20.7% | 22.8% |
| Latensi median | 1.0s | 1.1s |
| Latensi p95 | 65.5s | 5.3s |
| Jumlah masa dinding pada kekonkurenan 16 | 71s | 12s |

Isyarat positif yang bersih: kedua-dua model boleh digunakan melalui laluan API OpenAI-compatible. Tiada kegagalan permintaan, dan run 230M mengeluarkan panggilan alat yang dihurai pada setiap kes.

Isyarat planner jauh lebih lemah. Tiada model menghasilkan padanan tepat dengan panggilan pertama ideal benchmark. Kedua-duanya hanya padan nama alat ideal sebanyak empat kali. Berbanding rujukan alat pertama Sonnet 4.6, checkpoint 350M berprestasi lebih baik daripada checkpoint 230M, tetapi kedua-duanya jauh di bawah model kecil yang ditala dan mengikut arahan yang sudah ada dalam jadual.

## Cara mereka gagal

Checkpoint 230M ghairah dari segi sintaksis tetapi sempit dari segi strategi. Ia sentiasa memanggil alat, tetapi condong ke arah inspeksi:

| Alat | Panggilan LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| semua alat pertama lain | 12 |

Itulah sebabnya ia mempunyai 100 panggilan alat dihurai tetapi hanya 19% penjajaran alat pertama dengan Sonnet. Ia sering tahu bahawa ejen pelayar patut menggunakan alat, tetapi belum tahu tindakan pertama mana yang sepadan dengan niat pengguna. Arahan navigasi terus, halaman dalaman pelayar, dan tugas carian kerap menjadi inspeksi halaman generik.

Checkpoint 350M lebih bervariasi dan lebih dekat dengan Sonnet, tetapi kurang disiplin skema:

| Alat atau output | Panggilan LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| tiada panggilan alat | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| semua alat pertama lain | 18 |

Variasi itu membantunya mencapai 25% penjajaran alat pertama dengan Sonnet, tetapi ia juga menghasilkan lebih banyak nama alat tidak sah atau bukan beku: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, dan `delete_all_emails` bukan sebahagian daripada skema 41 alat beku. Bagi planner ejen pelayar, itu ialah masalah fine-tuning sebelum ia menjadi masalah penaakulan.

## Konteks berbanding baris LFM lama dan Qwen kecil

Perbandingan paling berguna bukan dengan puncak papan pendahulu. Ia dengan model kecil atau berorientasikan kecekapan yang lain.

| Model | Panggilan dihurai | Nama sah | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M mentah | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M mentah | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Run LFM 2.5-8B-A1B yang lebih awal masih titik perbandingan Liquid yang lebih baik untuk penggunaan planner sebenar. Ia sepadan dengan Sonnet pada 40% daripada semua kes dan mempunyai 23 padanan nama alat ideal. Checkpoint mentah bersaiz kecil tidak mencapai tahap itu.

Qwen 3.5 0.8B ialah garis dasar kecil yang lebih tajam. Walaupun dengan kurang daripada satu bilion parameter, ia mengekalkan disiplin alat sah yang lebih tinggi dan penjajaran Sonnet yang jauh lebih baik daripada mana-mana run LFM kecil mentah. Itu tidak menjadikan LFM kecil tidak menarik. Ia menunjukkan bahawa skala mentah pada 230M atau 350M tidak cukup untuk perancangan pelayar tanpa pasca-latihan khusus tugas.

## Apa maksudnya

Run ini tidak patut dibaca sebagai "LFM lemah dalam alat". Ia lebih kepada diagnostik pra-fine-tuning. Benchmark WebBrain mengajukan soalan perancangan giliran pertama yang sangat khusus: diberikan keadaan pelayar, arahan pengguna, dan 41 alat yang ada, pilih alat pertama dan argumennya. Model mentah bersaiz kecil tidak dijangka mempunyai polisi itu terbina dalam.

Apa yang ditunjukkanya menggalakkan dalam erti kata yang lebih sempit:

- Laluan perkhidmatan tempatan berfungsi dengan bersih bersama runner OpenAI-compatible WebBrain.
- Model 230M belajar dengan kuat kelakuan "keluarkan panggilan alat", walaupun ia terlalu menggunakan inspeksi.
- Model 350M mempunyai kosa kata tindakan yang lebih luas dan penjajaran Sonnet yang lebih baik, tetapi memerlukan kawalan skema.
- Kedua-dua run cukup kecil supaya eksperimen fine-tuning sepatutnya murah dan cepat.

Bagi WebBrain, eksperimen menarik seterusnya bukan terus membenchmark checkpoint mentah ini apa adanya. Ia menala mereka pada jejak planner pelayar dan menjalankan semula harness beku yang sama. Jika model 230M atau 350M boleh dilatih keluar daripada lalai `get_accessibility_tree` dan menjadi pengikut skema yang boleh dipercayai, ia menjadi calon planner peranti setempat yang jauh lebih menarik.

Kesimpulannya: LFM mentah bersaiz kecil belum planner pelayar yang bersedia. Itu tidak mengapa. Mereka ialah jenis model yang anda fine-tune menjadi planner, dan run ini memberi kami gambaran sebelum yang ringkas. [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) baharu Liquid menguatkan hujah itu: jika model 230M boleh berprestasi sama seperti checkpoint 350M sambil kira-kira 33% lebih kecil, ia patut menjadi sasaran LFM kecil lalai untuk eksperimen fine-tuning. Bagi penggunaan model kecil mentah tanpa fine-tuning pula, Qwen 3.5 0.8B kekal sebagai standard de facto yang perlu dikalahkan.

Tags: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain
