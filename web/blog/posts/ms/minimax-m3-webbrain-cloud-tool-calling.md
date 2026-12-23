---
title: >
  MiniMax M3 dan WebBrain Compass 1.0 memasuki penanda aras perancang WebBrain yang dibekukan
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Kami menjalankan MiniMax M3 melalui OpenRouter dan WebBrain Compass 1.0 melalui api.webbrain.one berbanding penanda aras alat pertama ejen pelayar 100 kes yang dibekukan oleh WebBrain, kemudian mengemas kini jadual perbandingan Sonnet 4.6.
excerpt: >
  MiniMax M3 berada pada 75% penjajaran alat pertama dengan Sonnet, di bawah larian MiniMax M2.7 yang lebih lama. WebBrain Compass 1.0 mencapai penjajaran 73% dengan kos larian yang jauh lebih rendah, tetapi latensi lebih tinggi dalam laluan ujian ini.
titleTag: >
  MiniMax M3 dan WebBrain Compass 1.0 memasuki penanda aras perancang WebBrain yang dibekukan - Blog WebBrain
ogTitle: >
  MiniMax M3 dan WebBrain Compass 1.0 dalam penanda aras perancang dibekukan WebBrain
ogDescription: >
  Dua larian hos serasi OpenAI baharu menyertai penanda aras alat pertama WebBrain: MiniMax M3 melalui OpenRouter dan WebBrain Compass 1.0 melalui api.webbrain.one.
twitterTitle: >
  Penanda aras perancang MiniMax M3 dan WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: penjajaran Sonnet 75%. WebBrain Compass 1.0: 73%. Harness WebBrain 41 alat yang sama, dibekukan.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Kami menambah dua larian perancang hos serasi OpenAI ke penanda aras alat pertama dibekukan WebBrain: **minimax/minimax-m3** melalui OpenRouter dan **webbrain-cloud 1.0** melalui `https://api.webbrain.one/v1`. Yang mengejutkan ialah MiniMax M3 tidak mengatasi keputusan MiniMax M2.7 yang lebih lama dalam harness ini. WebBrain Compass mendarat rapat di belakang M3 dari segi penjajaran Sonnet, menelan kos jauh lebih rendah untuk main semula, tetapi jauh lebih perlahan pada laluan endpoint ini.
---

## Apa yang kami jalankan

Kedua-dua larian menggunakan 100 prompt ejen pelayar satu pusingan yang sama dan garis dasar dibekukan yang sama yang kami gunakan untuk keputusan perancang yang boleh dibandingkan:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Sauh keserasian ialah prompt WebBrain Sonnet 4.6 dan skema 41 alat yang dibekukan pada 23 Mei 2026, dengan hash sistem `5c4fac1387025050`. Kedua-dua endpoint hos ini menyokong alat terstruktur OpenAI secara asli, jadi larian yang diterbitkan menggunakan set alat lama yang dibekukan sebagai `tools` asli, bukan fallback panggilan teks yang digunakan untuk eksperimen keserasian templat sembang tempatan.

Fail hasil:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Keputusan utama

| Metrik | MiniMax M3 melalui OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Kes selesai | 100/100 | 100/100 |
| Ralat pengangkutan | 0 | 0 |
| Panggilan alat dihurai | 85/100 | 90/100 |
| Padanan panggilan pertama tepat ketat | 17/100 | 16/100 |
| Padanan nama alat berbanding ideal | 32/100 | 35/100 |
| Padanan Sonnet, semua kes | 75.0% | 73.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 73.9% | 72.8% |
| Latensi median | 3.1s | 8.8s |
| Latensi p95 | 8.2s | 47.1s |
| Jumlah masa dinding | 214s pada kekonkurenan 2 | 1,388s pada kekonkurenan 1 |
| Kos larian dilaporkan | $1.06 | $0.12 |

Bacaan bersih: MiniMax M3 ialah perancang hos yang kukuh, tetapi ia bukan peningkatan berbanding keputusan MiniMax M2.7 yang kami simpan untuk penanda aras alat pertama yang khusus ini. WebBrain Compass 1.0 sedikit lebih lemah dari segi penjajaran Sonnet, tetapi lebih murah dalam medan penggunaan yang dilaporkan dan menghasilkan lebih banyak panggilan alat yang dihurai.

Latensi memerlukan satu amaran. MiniMax M3 berjalan dengan kekonkurenan 2, sepadan dengan larian gaya OpenRouter yang lebih lama. WebBrain Compass perlu berjalan dengan kekonkurenan 1; percubaan kekonkurenan 2 menghasilkan kegagalan pengangkutan daripada persekitaran ini. Jadi bandingkan latensi median setiap kes secara langsung, tetapi anggap masa dinding sebagai khusus kepada laluan endpoint.

## MiniMax M3 vs MiniMax M2.7

Inilah perbandingan yang paling saya pedulikan.

| Model | Panggilan dihurai | Tepat | Nama | Sonnet semua | Sonnet dengan alat | Median | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 tidak mundur secara katastrofik. Ia masih mengikut Sonnet dengan lebih baik daripada kebanyakan larian tempatan. Tetapi keputusan M2.7 yang lebih lama kekal lebih kuat pada setiap metrik kualiti yang kami terbitkan di sini: lebih banyak panggilan alat dihurai, lebih banyak tindakan pertama tepat, persetujuan nama alat lebih tinggi, dan penjajaran Sonnet lebih baik. M3 juga melaporkan kos jauh lebih tinggi untuk main semula ini.

Itu tidak bermakna M3 ialah model yang lebih lemah secara umum. Ini ialah harness penghalaan ejen pelayar alat pertama yang sempit, dibekukan pada skema WebBrain yang lebih lama. Ia bermakna kita tidak patut menggantikan M2.7 dengan M3 secara senyap dalam jadual perancang hanya kerana nama model lebih baharu.

## WebBrain Compass 1.0

WebBrain Compass 1.0 datang tepat di bawah MiniMax M3 dari segi penjajaran Sonnet:

| Model | Panggilan dihurai | Tepat | Nama | Sonnet semua | Sonnet dengan alat | Median | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Profilnya berbeza. WebBrain Compass menghasilkan lebih banyak panggilan alat dan skor nama alat ideal yang sedikit lebih baik daripada M3, tetapi ia kurang sejajar dengan pilihan alat pertama Sonnet dan mempunyai latensi jauh lebih tinggi dalam larian ini. Ia juga melaporkan kos jauh lebih rendah untuk main semula 100 kes.

Untuk penggunaan produk, ini profil awan lalai yang munasabah: murah, serasi OpenAI, mampu alat asli, dan cukup dekat dengan tier perancang hos terbaik untuk berguna. Untuk papan pendahulu penanda aras, ia berada di bawah MiniMax M3 dan di atas baris Qwen 3.5 4B pada skor Sonnet semua kes.

## Perbandingan Sonnet 4.6 yang dikemas kini

Jadual ini menggunakan larian Claude Sonnet 4.6 yang disimpan sebagai rujukan alat pertama. "Padanan semua" mengira semua 100 prompt. "Padanan apabila Sonnet menggunakan alat" mengira hanya 92 prompt di mana Sonnet mengeluarkan panggilan alat. "Tepat" dan "Nama" ialah main semula yang lebih ketat terhadap `expected/NNN.json`, bukan rujukan Sonnet.

| # | Model | Padanan semua | Padanan apabila Sonnet menggunakan alat | Kadar panggilan alat | Kadar nama sah | Tepat | Nama | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Bahagian atas jadual semakin sesak, tetapi kesimpulannya tidak berubah. Keputusan penjajaran Sonnet terbaik yang disimpan masih kluster Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 menyertai tepat di bawah kluster itu. Oleh kerana M3 lebih kurang dua kali saiz M2.7, keputusan itu sukar dibenarkan untuk kerja ini: lebih besar, lebih mahal, dan lebih lemah pada larian perancang dibekukan bukan pertukaran yang berbaloi.

WebBrain Compass 1.0 berada satu baris lebih rendah, tetapi ia cerita produk yang lebih berguna di sini. Ia peserta yang baik dengan tier percuma, dan ia memberi orang laluan WebBrain yang berfungsi apabila mereka tidak mempunyai LLM tempatan yang bersedia. Ia juga patut terus bertambah baik semasa kami menala pengoptimuman sisi pelayar di sekitar laluan hos.

## Apa yang berubah

Untuk penghalaan perancang hos, saya akan mengekalkan MiniMax M2.7 dalam jadual di hadapan MiniMax M3 sehingga M3 menang larian semula dengan prompt lebih baharu atau format alat yang berbeza. M3 bagus, tetapi keputusan WebBrain dibekukan tidak membenarkan perubahan model lalai, terutamanya apabila model yang lebih baharu itu lebih kurang dua kali saiznya.

Untuk WebBrain Compass, keputusannya lebih berorientasikan produk daripada papan pendahulu. Ia melepasi antara muka alat terstruktur lama dengan bersih, menyelesaikan semua 100 kes tanpa ralat pengangkutan dalam larian akhir, dan kekal dekat dengan tier MiniMax hos dari segi penjajaran Sonnet. Latensi memerlukan kerja endpoint, tetapi bentuk kos/kualiti boleh digunakan, dan tier percuma menjadikannya lalai praktikal untuk sesiapa yang ingin mencuba WebBrain sebelum menyiapkan model tempatan.

Ujian adil seterusnya ialah prompt produksi semasa dan skema alat, bukan yang dibekukan pada 23 Mei. Larian dibekukan menjawab "bagaimana ia dibandingkan dengan baris sejarah kami?" Larian skema langsung menjawab "kepada apa WebBrain patut menghala hari ini?"

Tag: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark
