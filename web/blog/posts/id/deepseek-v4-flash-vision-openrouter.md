---
title: >
  DeepSeek V4 Flash Vision Exp diuji: perencana hebat dengan mata eksperimental
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Kami menguji DeepSeek V4 Flash Vision Exp pada 200 kasus agen browser WebBrain. Perencanaan teksnya mengalahkan Qwen3.8 Flash dan GLM-5.3 Flash, tetapi jalur vision eksperimentalnya tertinggal dari keduanya.
excerpt: >
  DeepSeek V4 Flash Vision Exp memberikan routing aksi terbaik pertama dari tiga model Flash baru kami dan median perencana 2,60 detik. Sisi vision-nya cepat, tetapi hanya 68 dari 100 tangkapan layar lolos rubrik ketat.
titleTag: >
  Benchmark DeepSeek V4 Flash Vision Exp di OpenRouter - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 tes agen browser
ogDescription: >
  MoE dengan total 284B dan 13B aktif menang dalam perbandingan perencanaan teks kami tetapi tertinggal dari Qwen dan GLM pada vision browser. Arsitektur, harga dinamis, latensi, biaya, dan hasil mentah.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: perencana cepat, mata eksperimental
twitterDescription: >
  45 hasil perencana kanonik atau terminal, 16 route persis, dan median 2,60 detik. Vision cepat dengan median 5,13 detik tetapi hanya mencapai 68/100 kelulusan ketat.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Jalur multimodal eksperimental DeepSeek adalah perencana browser yang lebih baik daripada namanya menyiratkan—dan model vision yang lebih lemah daripada namanya mungkin mengimplikasikan.** Kami mengirimkan `deepseek/deepseek-v4-flash-vision-exp` melalui korpus perencanaan Chrome 100 kasus WebBrain dan 100 tangkapan layar prompt produksi di OpenRouter. Semua 200 permintaan selesai. DeepSeek menghasilkan lebih banyak aksi pertama kanonik daripada Qwen3.8 Flash atau GLM-5.3 Flash, menyamai latensi perencana Qwen yang sangat baik, dan memberikan p95 terbaik. Pada tangkapan layar ia tercepat di antara ketiganya, namun kualitas ketat turun ke **68/100**, sebelas kelulusan di belakang Qwen. Ini adalah model teks agentik yang kuat dengan mata eksperimental yang berguna—belum menjadi default multimodal serbaguna terbaik.
--------

## Putusan singkat

DeepSeek V4 Flash Vision Exp terbelah bersih menjadi dua kepribadian:

| Peran | Hasil DeepSeek | Posisi di antara tiga model Flash |
| --- | ---: | --- |
| Perencanaan teks | **45** hasil nama ideal atau terminal; **16** ideal persis | **Kepatuhan routing terbaik** |
| Latensi perencana | median 2,60 s; **p95 8,55 s** | Hampir seri dengan Qwen di median; latensi ekor terbaik |
| Vision browser | 68 kelulusan ketat; rubrik rata-rata 89,5% | Ketiga, di belakang Qwen dengan 79 dan GLM dengan 76 |
| Latensi vision | **median 5,13 s; p95 7,60 s** | **Tercepat** |
| Biaya teramati | $0,0942 untuk semua 200 panggilan | Sedikit di bawah Qwen pada run kami; di atas promo GLM |

Jalur ini masuk akal ketika teks, coding, penalaran, atau penggunaan tool mendominasi dan tangkapan layar bersifat insidental. Jika vision browser adalah beban kerja kelas satu, Qwen3.8 Flash tetap default satu-model yang lebih kuat. Jika peran dapat dipisah, DeepSeek adalah perencana menarik yang dipasangkan dengan spesialis vision yang lebih baik.

## Apa yang sebenarnya ada di balik jalur vision?

[OpenRouter menggambarkan DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) sebagai versi eksperimental dengan dukungan gambar dari [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Model menerima teks dan gambar, mengembalikan teks, membuka jendela konteks 1.048.576 token, dan mendukung pemanggilan tool serta upaya penalaran `low`, `high`, dan `max`.

Bagian yang terdokumentasi dengan baik adalah backbone teksnya. Lampiran vision yang persis belum didokumentasikan secara publik. OpenRouter mengatakan jalur ini menambahkan pemahaman gambar sambil mempertahankan kapabilitas teks model dasar, tetapi baik listing-nya maupun model card 0731 publik DeepSeek tidak menentukan encoder visual, projector, anggaran token gambar, atau resep pelatihan multimodal. Detail-detail itu tidak boleh direkayasa mundur dari salinan pemasaran, jadi artikel ini memperlakukan stack vision sebagai black box yang diukur.

### Model 284B dengan jalur panas 13B

[Arsitektur DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) yang mendasari adalah mixture of experts yang sparse dengan **284 miliar parameter inti dan 13 miliar aktif per token**. Sangat besar dalam kapasitas tersimpan tetapi seukuran Flash dalam komputasi langsung. Checkpoint instruct menyimpan bobot expert MoE dalam FP4 sementara sebagian besar parameter attention, normalisasi, dan router tetap FP8.

DeepSeek menggabungkan dua mekanisme konteks panjang:

- **Compressed Sparse Attention (CSA)** mengambil sekumpulan kecil posisi relevan alih-alih memperhatikan secara padat di seluruh sekuens.
- **Heavily Compressed Attention (HCA)** mempertahankan representasi riwayat yang lebih luas jauh lebih kecil.

Laporan resmi mengatakan keluarga V4 mencapai konteks satu juta token sementara model Pro-nya menggunakan 27% FLOPs inferensi satu-token DeepSeek V3.2 dan 10% KV cache-nya pada panjang itu. Manifold-Constrained Hyper-Connections memperkuat aliran sinyal lintas lapisan, dan stack pelatihan beralih ke optimizer Muon. DeepSeek pra-latih V4 pada lebih dari 32 triliun token, menumbuhkan expert domain-spesifik dengan fine-tuning tersupervisi dan GRPO, lalu mengonsolidasikannya melalui distilasi on-policy.

Revisi 0731 menambahkan **decoding spekulatif DSpark** ke checkpoint. Model card DeepSeek mengatakan komponen target dan draft dikirim bersama dan dapat mengajukan tujuh token spekulatif per langkah di vLLM. Ini juga menjelaskan sepasang angka yang membingungkan: OpenRouter menggambarkan core sebagai 284B/13B, sementara metadata Hugging Face untuk repositori 0731 melaporkan sekitar 304B parameter tersimpan setelah modul spekulatif yang menempel. Penjelasan itu adalah inferensi dari struktur checkpoint yang dipublikasikan, bukan klaim parameter terpisah dari DeepSeek.

Ini poin arsitektural yang penting: DeepSeek V4 Flash bukan model kecil. Ia model sparse yang sangat besar, dirancang untuk hanya menjaga sebagian kecil kapasitasnya tetap panas, mengompresi memori konteks panjang secara agresif, dan berspekulasi ke depan selama decoding.

## Harga OpenRouter punya jam menempel

Pada 27 Agustus 2026, API models OpenRouter mencantumkan tarif standar ini:

| Model | Input / 1M | Output / 1M | Baca cache / 1M | Konteks |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0,22 | $0,66 | **$0,007** | 1.048.576 |
| `qwen/qwen3.8-flash` | $0,15 | $0,47 | $0,016 | 1.000.000 |
| `z-ai/glm-5.3-flash` | **$0,075 promo** | **$0,25 promo** | $0,015 | 1.310.720 |

DeepSeek bukan jalur termurah dalam grup ini. Pada tarif standar, input non-cachenya 47% lebih mahal dari Qwen dan outputnya 40% lebih mahal. Promosi peluncuran sementara GLM membuat selisihnya jauh lebih besar.

Ada juga override waktu-jam yang tidak biasa. Record model OpenRouter langsung melipatduakan DeepSeek Vision Exp menjadi **input $0,44, output $1,32, dan baca cache $0,014 per juta token** pada hari kerja dari **01:00–04:00 UTC** dan **06:00–10:00 UTC**. Akhir pekan dan sisa jam hari kerja memakai tarif standar. Karena itu model biaya produksi harus menyertakan penjadwalan UTC, bukan hanya harga headline.

Tes kami berjalan di luar jendela puncak itu. OpenRouter melaporkan:

| Beban kerja | Token prompt | Token completion | Biaya teramati |
| --- | ---: | ---: | ---: |
| 100 panggilan perencana teks | 2,587M | 25,2K | $0,0495 |
| 100 panggilan vision produksi | 75,1K | 50,7K | $0,0447 |
| **Total** | **2,662M** | **76,0K** | **$0,0942** |

Total itu sekitar empat persen lebih rendah dari run Qwen kami meskipun tarif daftar DeepSeek lebih tinggi, sebagian besar karena provider men-tokenisasi dan menghitung meteran gambar secara berbeda. Total itu 43% di atas tagihan promo GLM. Perlakukan total teramati tersebut sebagai pengukuran jalur-dan-beban-kerja, bukan pengganti harga token.

## Apa yang kami jalankan

**Benchmark LLM reguler** memakai korpus aksi pertama Chrome 100 kasus WebBrain di tier Full. Setiap kasus membawa prompt sistem saat ini, konteks halaman, dan skema tool kompatibel-OpenAI produksi. Runner menangkap satu respons dan tidak mengeksekusi aksinya. Kami memakai suhu yang sama dan tanpa override upaya penalaran seperti pada perbandingan Qwen3.8 Flash dan GLM-5.3 Flash.

`idealFirstToolCall` kanonik sengaja berupa petunjuk routing, bukan nilai tugas yang lengkap. Model yang berhati-hati dapat memeriksa accessibility tree di tempat fixture mengharapkan klik langsung dan tetap berperilaku baik dalam loop langsung. Kecocokan persis berguna untuk pengujian regresi, tetapi tidak setara dengan keberhasilan browser end-to-end.

**Benchmark vision** mengirim 100 tangkapan layar browser melalui kontrak vision produksi persis WebBrain: prompt sistem tetap enam bagian, suhu 0, maksimum 800 token, pemeriksaan fakta berbobot, dan gating fakta kritis. Kelulusan ketat membutuhkan ambang skor dan setiap fakta kritis sekaligus.

DeepSeek merekomendasikan suhu 1,0 dan anggaran penalaran lebih besar untuk tugas agen tersulitnya. Kami sengaja tidak mengadopsi pengaturan itu: run ini mengukur model di bawah jalur perencana cepat dan tangkapan layar normal WebBrain, apples-to-apples dengan dua model lainnya—bukan langit-langit penalaran maksimum DeepSeek.

Semua 200 permintaan kembali dengan sukses. Tidak ada API key maupun header otorisasi di hasil tersimpan.

## Perencanaan teks: DeepSeek mengambil lead

| Model | Panggilan tool | Nama ideal atau jawaban terminal | Ideal persis | Tree dulu | Median | p95 | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 respons prosa | **45** | **16** | **43** | 2,60 s | **8,55 s** | $0,0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7,24 s | 16,49 s | **$0,0446 promo** |
| Qwen3.8 Flash | 97 + 3 respons prosa | 36 | 12 | 54 | **2,55 s** | 11,54 s | $0,0572 |

DeepSeek menang di kedua kolom kepatuhan. Ia memilih nama tool yang diharapkan pada 39 kasus dan memberikan jawaban prosa terminal yang benar pada enam kasus `done`, menghasilkan 45 hasil nama-ideal-atau-terminal. Enam belas panggilan juga mencocokkan argumen kanonik secara persis. Total panggilan terstruktur yang lebih rendah tidak sekuat yang tampak pertama kali: enam dari tujuh respons prosa adalah jawaban terminal yang benar, sementara yang ketujuh meminta klarifikasi yang diharapkan dalam teks biasa alih-alih memanggil tool `clarify`.

Ia juga membaca accessibility tree kurang refleksif. DeepSeek memilih `get_accessibility_tree` terlebih dahulu 43 kali, versus 48 untuk GLM dan 54 untuk Qwen. Itu membantu kepatuhan kanonik ketika navigasi langsung atau tool khusus sudah terjustifikasi, meskipun membaca dulu tetap bisa bijaksana di sesi browser nyata.

Latensi adalah kemenangan yang lebih menentukan. Qwen tetap 43 milidetik lebih cepat di median—secara fungsional seri—tetapi DeepSeek memangkas p95 Qwen tiga detik dan p95 GLM hampir delapan. Di seluruh set, DeepSeek rata-rata 3,46 detik per respons.

Hasil ini cocok dengan positioning rilis 0731. DeepSeek secara khusus mem-post-train ulang Flash untuk kerja agentik dan mengirim skema tool native plus modul decoding spekulatif. Di harness kami, perbaikan itu muncul sebagai disiplin rute pertama yang lebih baik sekaligus ekor latensi yang lebih rapat.

## Vision: tercepat, tetapi sebelas kelulusan di belakang Qwen

| Model | Kelulusan ketat | Rubrik rata-rata | Median | p95 | Token output | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89,5% | **5,13 s** | **7,60 s** | 50,7K | $0,0447 |
| GLM-5.3 Flash | 76 / 100 | 93,8% | 5,49 s | 8,92 s | 45,1K | **$0,0211 promo** / ~$0,042 standar |
| Qwen3.8 Flash | **79 / 100** | **94,8%** | 8,42 s | 13,43 s | 45,3K | $0,0411 |

DeepSeek jelas cepat. Ia mengungguli GLM di median maupun p95 dan jauh lebih cepat dari Qwen. Tetapi kesenjangan kualitas terlalu besar untuk ditepis sebagai noise ambang: DeepSeek kehilangan delapan kelulusan ketat dari GLM dan sebelas dari Qwen, sementara rubrik rata-ratanya turun lebih dari empat poin di bawah Qwen.

Kurva kesulitan membuat polanya terlihat:

| Kesulitan | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Easy | 70% | **80%** | 70% |
| Basic | 75% | 70% | **85%** |
| Intermediate | 75% | **85%** | **85%** |
| Advanced | 65% | **80%** | **80%** |
| Challenging | 55% | 65% | **75%** |

Jalur eksperimental bertahan pada formulir, tabel, dan dashboard biasa, lalu terdegradasi lebih cepat saat tangkapan layar menjadi padat, multibahasa, teroklusi, atau kaya kalibrasi. Ia lulus semua lima kasus pada notifikasi toast, banner persetujuan, pembacaan grafik, tabel data, dan papan kanban. Ia hanya mencapai 2/5 untuk autentikasi, kalender, dan OCR multibahasa, 1/5 untuk validasi formulir, dan 0/5 untuk modal overlay.

Seberapa dari kegagalan itu bersifat bersama. Qwen dan GLM juga mencetak 0/5 pada modal overlay dan 1/5 pada validasi formulir di run yang sama. Jalur vision tidak rusak secara unik di sana. Kekhawatiran yang lebih tajam adalah band challenging, tempat Qwen mempertahankan 15 kelulusan, GLM 13, dan DeepSeek 11.

Dengan 68 kelulusan ketat, DeepSeek mendarat tepat sejajar dengan hasil Qwen3-VL-30B-A3B yang lebih lama dan satu di belakang Qwen3-VL-32B dari [perbandingan vision budget](/blog/qwen-budget-vision-openrouter) kami. Itu patut diacungi jempol untuk kapabilitas eksperimental yang baru menempel, tetapi tidak mereset tier vision budget seperti yang dilakukan Qwen3.8 Flash dan GLM-5.3 Flash.

## Cara yang tepat untuk men-deploy-nya

- **Alasan terbaik memilih DeepSeek:** agen browser yang kaya teks. Ia memimpin routing kanonik, hampir menyamai median Qwen, dan punya p95 terbaik.
- **Default multimodal satu-model terbaik:** Qwen3.8 Flash. Perencananya sama responsifnya di median dan kualitas vision-nya secara material lebih kuat.
- **Nilai terbaik saat ini untuk tangkapan layar yang sering:** GLM-5.3 Flash selama diskon peluncuran berlaku. Ia mempertahankan sebagian besar kualitas Qwen, mendekati kecepatan vision DeepSeek, dan hari ini jauh lebih murah.
- **Konfigurasi split terbaik:** DeepSeek sebagai perencana utama, dengan Qwen atau GLM menangani deskripsi tangkapan layar. WebBrain dapat mengonfigurasi kedua peran secara terpisah.

DeepSeek V4 Flash Vision Exp tetap berguna sebagai endpoint satu-model ketika gambar bersifat insidental dan berpindah provider tidak diinginkan. Ia menerima gambar, menghasilkan deskripsi terstruktur dengan cepat, dan menjaga backbone agen V4 Flash yang sangat baik tetap tersedia untuk sisa loopnya. Sufiks `exp` pada model ID sebaiknya benar-benar dianggap serius: stack vision terukur dan fungsional, tetapi belum sematang sisi teks.

## Hasil mentah

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Harness benchmark, tangkapan layar, rubrik, dan berkas hasil lengkap ada di [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) dan [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Analisis Qwen3.8 Flash dan GLM-5.3 Flash yang dapat dibandingkan langsung ada di [posting kami sebelumnya](/blog/qwen38-flash-vs-glm53-flash).

Tags: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
