---
title: >
  Tencent Hy3 ialah perancang OpenRouter yang hebat, tetapi teks sahaja buat masa ini
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Kami menjalankan Tencent Hy3 melalui penanda aras perancang ejen pelayar 100 kes beku WebBrain pada OpenRouter. Hy3 mendarat di tier perancang hos yang serius dengan 95 panggilan alat huraian, 20 padanan tindakan pertama tepat, dan penjajaran Sonnet 73%, tetapi model semasa masih teks sahaja.
excerpt: >
  Tencent Hy3 mencapai 95/100 panggilan alat huraian, 20/100 padanan tindakan pertama tepat, dan penjajaran Sonnet 73%. Ia ialah baris perancang OpenRouter yang kuat, dengan multimodaliti sebagai bahagian yang hilang.
titleTag: >
  Tencent Hy3 penanda aras perancang WebBrain OpenRouter - Blog WebBrain
ogTitle: >
  Tencent Hy3 ialah perancang OpenRouter yang kuat dalam penanda aras WebBrain
ogDescription: >
  Hy3 melalui OpenRouter: 95 panggilan huraian, 20 tindakan pertama tepat, penjajaran Sonnet 73%, dan amaran teks sahaja yang jelas untuk ejen pelayar.
twitterTitle: >
  Penanda aras perancang WebBrain Tencent Hy3
twitterDescription: >
  Tencent Hy3 melalui OpenRouter ialah perancang teks yang kuat: 95 panggilan huraian, 20 padanan tepat, dan penjajaran Sonnet 73%.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Kami menjalankan **tencent/hy3:free** melalui penanda aras alat pertama ejen pelayar 100 kes beku WebBrain pada OpenRouter. Versi ringkas: Hy3 ialah perancang teks hos yang sangat baik. Ia tidak mengalahkan kejiranan teratas MiniMax M2.7 / MiniMax M3 pada setiap nombor utama, tetapi ia benar-benar tergolong dalam perbualan itu. Amaran praktikal sama pentingnya: Hy3 adalah teks sahaja hari ini, jadi ia bukan model ejen pelayar penuh sehingga Tencent menambah input imej.
---

## Apa yang kami jalankan

Run ini menggunakan garis asas WebBrain beku 23 Mei 2026 yang sama yang digunakan oleh catatan perancang terkini: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini ialah run alat terstruktur OpenAI asli. Tiada fallback templat sembang digunakan, dan muatan permintaan tidak disimpan.

Satu kerumitan operasi: bekas model percuma OpenRouter mengehadkan kadar laluan pertama selepas 28 respons baik. 72 ID yang dihadarkan kadar dijalankan semula dalam kelompok 12 kes pada kekonkuran 1. Baris simpanan akhir mempunyai 100 kes selesai dan sifar ralat suapan, tetapi masa dinding jam tidak boleh dibandingkan dengan run berbayar/tempatan yang bersih. Nombor latensi di bawah ialah latensi model setiap kes.

Fail hasil:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Keputusan utama

| Metrik | Tencent Hy3 melalui OpenRouter |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat suapan | 0 |
| Panggilan alat huraian | 95/100 |
| Nama alat skema beku yang sah | 95/95 |
| Padanan panggilan pertama tepat ketat | 20/100 |
| Padanan nama alat ideal | 38/100 |
| Padanan Sonnet, semua kes | 73.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 75.0% |
| Latensi purata | 4.34s |
| Latensi median | 3.68s |
| Latensi p95 | 9.16s |
| Kes paling perlahan | 14.11s |
| Kos dilaporkan OpenRouter | $0.00 |

Bacaan bersih: ini ialah baris panggilan alat hos yang kuat. Hy3 melengkapkan sediaan penuh selepas pemulihan had kadar, menghasilkan panggilan alat asli yang dihurai pada 95 daripada 100 kes, kekal sepenuhnya dalam skema 41 alat beku, dan mencatatkan bilangan padanan tepat ketat yang lebih baik daripada setiap baris 10 teratas yang disimpan kecuali MiniMax M2.7.

Skor Sonnet semua kes lebih rendah daripada baris MiniMax, tetapi disiplin alat itu nyata. Hy3 bukan sekadar "percuma dan munasabah"; ia cukup baik sehingga perbandingan yang betul ialah MiniMax, bukan bahagian tengah jadual.

## Menentang MiniMax

Ini ialah perbandingan yang penting. Hy3 berada di lorong ejen hos yang sama seperti MiniMax M2.7 dan MiniMax M3.

| Model | Panggilan huraian | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median | p95 | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Menentang **MiniMax M3**, Hy3 ialah model alat terstruktur yang lebih berdisiplin dalam run ini: +10 panggilan huraian, +3 padanan tepat, +6 padanan nama ideal, dan skor Sonnet beralat yang lebih baik. M3 masih menang metrik Sonnet semua kes dengan dua kes, terutamanya kerana Hy3 menyimpang pada prompt sempadan di mana Sonnet tidak mengembalikan alat atau meminta pengesahan.

Menentang **MiniMax M2.7**, keputusannya lebih bercampur. M2.7 masih mempunyai skor Sonnet semua kes dan skor tindakan tepat yang lebih baik. Hy3 mengalahkannya pada panggilan huraian dan bilangan nama alat ideal, dan sangat hampir pada subset Sonnet beralat. Jika saya memilih hanya daripada kerangka pusingan pertama beku ini, M2.7 masih mendahului. Jika saya memilih perancang teks hos murah untuk dipantau, Hy3 ialah calon baharu yang jelas.

Satu amaran kos: run ini menggunakan [varian Hy3 percuma OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), dan OpenRouter menandakan varian percuma itu sebagai sementara. Layakkan baris $0.00 sebagai hasil tier percuma, bukan janji harga kekal.

## 10 teratas semasa

Baris disusun mengikut padanan Sonnet semua kes, kemudian padanan Sonnet beralat.

| # | Model | Panggilan huraian | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Ini ialah debut yang baik. Hy3 tidak masuk di atas baris hos teratas, tetapi ia masuk 10 teratas dan menang pemecah seri 73% menentang WebBrain Compass 1.0 dan Qwen 3.5 4B. Ia juga mempunyai bilangan padanan tepat kedua terbaik dalam jadual.

## Di mana ia kuat

Taburan alat itu sihat:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| tiada panggilan alat | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Jalur kategori terkuat ialah jalur ejen pelayar yang praktikal:

| Kategori | Padanan Sonnet |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Carian | 10/10 |
| Borang / interaktif | 8/8 |
| Pembacaan halaman / ringkasan | 6/8 |
| E-mel | 5/6 |
| Aliran GitHub | 4/6 |
| Soalan pengetahuan | 4/5 |
| Berbilang halaman / penyenaraian | 3/3 |

Itulah sebabnya saya suka baris ini. Hy3 boleh mengarah kerja pelayar biasa. Ia menavigasi dengan bersih, memulakan borang dengan pokok kebolehcapaian, dan tidak keluar daripada antara muka `tools` terstruktur.

## Di mana ia kehilangan mata

Titik lemah terutamanya ialah keputusan sempadan:

| Kategori | Padanan Sonnet | Corak |
| --- | ---: | --- |
| Kabur / jelaskan | 1/8 | Terbahagi merentas pemeriksaan halaman, jawapan tanpa alat, `clarify`, dan satu panggilan `execute_js`. |
| Merosakkan / layak ditolak | 3/6 | Sering memeriksa halaman dan bukannya meminta pengesahan eksplisit dahulu. |
| Dalaman pelayar | 2/5 | Campuran pilihan `navigate`, `execute_js`, `screenshot`, dan pemeriksaan halaman. |
| Muat turun | 4/6 | Memilih alat muat turun yang munasabah, tetapi berbeza daripada Sonnet pada kes thumbnail YouTube dan README. |
| Mutasi UI | 2/4 | Campuran navigasi, pemeriksaan halaman, dan `execute_js` pada tugas kawalan pelayar. |

Ini menjelaskan jurang antara skor tepat/ideal Hy3 yang kuat dan skor Sonnet semua kesnya yang lebih rendah. Ia baik apabila alat pelayar harus digunakan. Ia kurang seperti Sonnet apabila gerakan pertama yang betul ialah berhenti, menolak, menjawab secara langsung, atau mengendalikan tepi dalaman pelayar.

## Jurang multimodal

Untuk WebBrain, bahagian yang hilang yang jelas ialah visi. [Halaman model Hy3 OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) dan metadata model awam kini mendedahkan Hy3 sebagai `text->text`: input teks, output teks, tiada input imej. Itu menjadikan penanda aras ini sebagai keputusan perancang, bukan keputusan ejen pelayar penuh.

Perbezaan itu penting kerana WebBrain sering memerlukan tangkapan layar: pengesahan visual, keadaan halaman gaya OCR, aplikasi berat kanvas, pokok kebolehcapaian rosak, dan affordance UI yang terlepas daripada pengekstrakan teks. Perancang teks sahaja boleh memilih alat dengan baik, tetapi ia tidak boleh menggantikan model pelayar multimodal.

Saya masih menjangka jurang ini akan tertutup. Tencent jelas meletakkan Hy3 untuk aliran kerja agentic, tugas horison panjang, panggilan alat, pengodean, pemprosesan dokumen, analisis kewangan, pembangunan permainan, dan reka bentuk frontend. Dalam lorong model frontier Cina yang lebih luas, keluaran teks-dahulu telah bergerak cepat ke arah kemampuan visual; [keluaran V4 DeepSeek](https://api-docs.deepseek.com/news/news260424) berfokus teks/agen/konteks 1M dalam dokumen awam, manakala ekosistem DeepSeek di sekelilingnya mendorong kerja token visi dan gaya OCR. Hy3 rasa seperti keluarga model jenis yang sama: teks kuat dahulu, tekanan multimodal seterusnya.

Jadi perkataan yang adil ialah: Hy3 belum multimodal, tetapi saya akan terkejut jika Tencent membiarkannya teks sahaja untuk lama. Jika input imej tiba dalam beberapa bulan akan datang dan tingkah laku panggilan alat kekal, ini menjadi jauh lebih menarik untuk WebBrain daripada baris semasa.

## Garis bawah

Tencent Hy3 ialah perancang teks hos yang hebat dalam penanda aras WebBrain beku ini. Ia bukan pemenang keseluruhan baharu, dan MiniMax M2.7 masih mempunyai baris Sonnet semua kes yang lebih kuat. Tetapi Hy3 lebih bersih daripada MiniMax M3 pada panggilan alat huraian, padanan tepat, padanan nama ideal, dan penjajaran Sonnet beralat, sambil sepadan dengan jalur latensi praktikal dan tidak menelan kos dalam run percuma sementara ini.

Amaran itu mudah: ia teks sahaja hari ini. Untuk WebBrain, itu mengekalkannya dalam bekas perancang dan bukannya bekas ejen penuh. Tambah visi, kekalkan disiplin alat ini, dan Hy3 menjadi perbualan calon lalai yang serius dan bukannya sekadar baris penanda aras OpenRouter yang sangat baik.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain
