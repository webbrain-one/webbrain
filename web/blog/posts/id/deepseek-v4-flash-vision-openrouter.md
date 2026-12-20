---
title: >
  DeepSeek V4 Flash Vision Exp diuji: perencana hebat dengan mata eksperimental
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Kami menguji DeepSeek V4 Flash Vision Exp pada 200 kasus agen peramban WebBrain. Perencanaan teksnya mengalahkan Qwen3.8 Flash dan GLM-5.3 Flash, tetapi jalur visinya yang eksperimental tertinggal dari keduanya.
excerpt: >
  DeepSeek V4 Flash Vision Exp memberikan perutean aksi pertama terbaik di antara tiga model Flash baru kami dan median perencana 2.60s. Sisi visinya cepat, tetapi hanya 68 dari 100 tangkapan layar lolos rubrik ketat.
titleTag: >
  Benchmark DeepSeek V4 Flash Vision Exp di OpenRouter - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 uji agen peramban
ogDescription: >
  MoE total 284B dengan 13B aktif memenangkan perbandingan perencanaan teks kami tetapi tertinggal dari Qwen dan GLM pada visi peramban. Arsitektur, harga dinamis, latensi, biaya, dan hasil mentah.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: perencana cepat, mata eksperimental
twitterDescription: >
  45 hasil perencana kanonik-atau-terminal, 16 rute persis, dan median 2.60s. Visi cepat dengan median 5.13s tetapi hanya mencapai 68/100 lulus ketat.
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
  **Jalur multimodal eksperimental DeepSeek adalah perencana peramban yang lebih baik daripada namanya mengisyaratkan—dan model visi yang lebih lemah daripada yang namanya mungkin menyiratkan.** Kami mengirim `deepseek/deepseek-v4-flash-vision-exp` melalui korpus perencanaan Chrome 100 kasus WebBrain dan 100 tangkapan layar prompt produksi di OpenRouter. Semua 200 permintaan selesai. DeepSeek menghasilkan lebih banyak aksi pertama kanonik daripada Qwen3.8 Flash atau GLM-5.3 Flash, menyamai latensi perencana Qwen yang sangat baik, dan memberikan p95 terbaik. Pada tangkapan layar ia tercepat di antara ketiganya, namun kualitas ketat turun ke **68/100**, sebelas lulus di belakang Qwen. Ini model teks agentik yang kuat dengan mata eksperimental yang berguna—belum default multimodal serbaguna terbaik.
---

## Putusan singkat

DeepSeek V4 Flash Vision Exp terbagi bersih menjadi dua kepribadian:

| Peran | Hasil DeepSeek | Posisi di antara tiga model Flash |
| --- | ---: | --- |
| Perencanaan teks | **45** hasil nama-ideal-atau-terminal; **16** ideal persis | **Kepatuhan perutean terbaik** |
| Latensi perencana | median 2.60s; **p95 8.55s** | Hampang seri dengan Qwen di median; latensi ekor terbaik |
| Visi peramban | 68 lulus ketat; rubrik rata-rata 89.5% | Ketiga, di belakang Qwen 79 dan GLM 76 |
| Latensi visi | **median 5.13s; p95 7.60s** | **Tercepat** |
| Biaya teramati | $0.0942 untuk semua 200 panggilan | Sedikit di bawah Qwen dalam run kami; di atas GLM promo |

Jalur ini masuk akal ketika teks, coding, penalaran, atau penggunaan alat mendominasi dan tangkapan layar sesekali. Jika visi peramban adalah beban kerja kelas satu, Qwen3.8 Flash tetap default satu-model yang lebih kuat. Jika peran bisa dipisah, DeepSeek adalah perencana menarik yang dipasangkan dengan spesialis visi yang lebih baik.

## Apa yang sebenarnya ada di balik jalur visi?

[OpenRouter mendeskripsikan DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) sebagai versi eksperimental dengan dukungan gambar dari [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Ia menerima teks dan gambar, mengembalikan teks, membuka jendela konteks 1,048,576 token, dan mendukung pemanggilan alat serta upaya penalaran `low`, `high`, dan `max`.

Bagian yang terdokumentasi dengan baik adalah tulang punggung teks. Lampiran visi yang tepat belum didokumentasikan secara publik. OpenRouter mengatakan jalur ini menambahkan pemahaman gambar sambil mempertahankan kemampuan teks model dasar, tetapi baik daftarnya maupun model card 0731 publik DeepSeek tidak menentukan encoder visual, proyektor, anggaran token gambar, atau resep pelatihan multimodal. Detail ini tidak boleh dibalik-rekayasa dari salinan pemasaran, jadi artikel ini memperlakukan tumpukan visi sebagai kotak hitam terukur.

### Model 284B dengan jalur panas 13B

[Arsitektur DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) yang mendasari adalah campuran pakar jarang dengan **284 miliar parameter inti dan 13 miliar diaktifkan per token**. Ia sangat besar dalam kapasitas tersimpan tetapi seukuran Flash dalam komputasi langsung. Checkpoint instruct menyimpan bobot pakar MoE dalam FP4 sementara sebagian besar parameter atensi, normalisasi, dan router tetap FP8.

DeepSeek menggabungkan dua mekanisme konteks panjang:

- **Compressed Sparse Attention (CSA)** mengambil sekumpulan kecil posisi relevan alih-alih mengatensi secara rapat di seluruh urutan.
- **Heavily Compressed Attention (HCA)** mempertahankan representasi yang jauh lebih kecil dari riwayat yang lebih luas.

Laporan resmi mengatakan keluarga V4 mencapai konteks satu juta token sementara model Pro-nya menggunakan 27% FLOPs inferensi satu-token DeepSeek V3.2 dan 10% KV cache-nya pada panjang itu. Manifold-Constrained Hyper-Connections memperkuat aliran sinyal lintas lapisan, dan tumpukan pelatihan beralih ke optimizer Muon. DeepSeek mempralatih V4 pada lebih dari 32 triliun token, membina pakar domain-spesifik dengan penyempurnaan tersupervisi dan GRPO, lalu mengonsolidasikannya melalui distilasi on-policy.

Revisi 0731 menambahkan **dekoding spekulatif DSpark** ke checkpoint. Model card DeepSeek mengatakan komponen target dan draf dikirim bersama dan dapat mengusulkan tujuh token spekulatif per langkah di vLLM. Ini juga menjelaskan sepasang angka yang membingungkan: OpenRouter mendeskripsikan inti sebagai 284B/13B, sementara metadata Hugging Face untuk repositori 0731 melaporkan sekitar 304B parameter tersimpan setelah modul spekulatif terpasang. Penjelasan itu adalah inferensi dari struktur checkpoint yang dipublikasikan, bukan klaim parameter terpisah dari DeepSeek.

Ini poin arsitektural yang penting: DeepSeek V4 Flash bukan model kecil. Ia model jarang yang sangat besar, dirancang untuk menjaga hanya sebagian kecil kapasitasnya tetap panas, mengompresi memori konteks panjang secara agresif, dan ber-spekulasi ke depan selama dekoding.

## Harga OpenRouter memiliki jam yang melekat

Pada 27 Agustus 2026, API model OpenRouter mencantumkan tarif standar ini:

| Model | Input / 1M | Output / 1M | Baca cache / 1M | Konteks |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

DeepSeek bukan jalur termurah di kelompok ini. Pada tarif standar, input tanpa cache-nya 47% lebih mahal dari Qwen dan outputnya 40% lebih mahal. Promo peluncuran sementara GLM membuat selisih jauh lebih besar.

Ada juga override waktu-hari yang tidak biasa. Catatan model OpenRouter langsung menggandakan DeepSeek Vision Exp menjadi **$0.44 input, $1.32 output, dan $0.014 baca cache per juta token** pada hari kerja dari **01:00–04:00 UTC** dan **06:00–10:00 UTC**. Akhir pekan dan sisa jam hari kerja memakai tarif standar. Maka model biaya produksi harus menyertakan penjadwalan UTC, bukan hanya harga utama.

Uji kami berjalan di luar jendela puncak itu. OpenRouter melaporkan:

| Beban kerja | Token prompt | Token penyelesaian | Biaya teramati |
| --- | ---: | ---: | ---: |
| 100 panggilan perencana teks | 2.587M | 25.2K | $0.0495 |
| 100 panggilan visi produksi | 75.1K | 50.7K | $0.0447 |
| **Total** | **2.662M** | **76.0K** | **$0.0942** |

Total itu sekitar empat persen lebih rendah dari run Qwen kami meski tarif daftar DeepSeek lebih tinggi, sebagian besar karena penyedia men-tokenisasi dan mengukur gambar secara berbeda. Ia 43% di atas tagihan promo GLM. Perlakukan total teramati itu sebagai pengukuran jalur-dan-beban-kerja, bukan pengganti harga token.

## Apa yang kami jalankan

**Benchmark LLM reguler** memakai korpus aksi pertama Chrome 100 kasus WebBrain di tier Full. Setiap kasus membawa prompt sistem saat ini, konteks halaman, dan skema alat kompatibel-OpenAI produksi. Runner menangkap satu respons dan tidak mengeksekusi aksi. Kami memakai suhu yang sama dan tanpa override upaya penalaran seperti perbandingan Qwen3.8 Flash dan GLM-5.3 Flash.

`idealFirstToolCall` kanonik sengaja berupa petunjuk perutean, bukan nilai tugas lengkap. Model berhati-hati dapat memeriksa pohon aksesibilitas di tempat fixture mengharapkan klik langsung dan tetap berperilaku baik dalam loop langsung. Kecocokan persis berguna untuk pengujian regresi, tetapi tidak setara dengan keberhasilan peramban ujung-ke-ujung.

**Benchmark visi** mengirim 100 tangkapan layar peramban melalui kontrak visi produksi persis WebBrain: prompt sistem tetap enam bagian, suhu 0, maksimum 800 token, pemeriksaan fakta berbobot, dan gerbang fakta kritis. Lulus ketat memerlukan ambang skor dan setiap fakta kritis.

DeepSeek merekomendasikan suhu 1.0 dan anggaran penalaran lebih besar untuk tugas agentik tersulitnya. Kami sengaja tidak memakai pengaturan itu: run ini mengukur model di bawah perencana cepat dan jalur tangkapan layar normal WebBrain, apel-ke-apel dengan dua model lain—bukan langit-langit penalaran maksimum DeepSeek.

Semua 200 permintaan kembali berhasil. Tidak ada kunci API atau header otorisasi di hasil tersimpan.

## Perencanaan teks: DeepSeek mengambil alih

| Model | Panggilan alat | Nama ideal atau jawaban terminal | Ideal persis | Pohon dulu | Median | p95 | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 respons prosa | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 respons prosa | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek menang di kedua kolom kepatuhan. Ia memilih nama alat yang diharapkan pada 39 kasus dan memberi jawaban prosa terminal yang benar pada enam kasus `done`, menghasilkan 45 hasil nama-ideal-atau-terminal. Enam belas panggilan juga cocok dengan argumen kanonik secara persis. Total panggilan terstruktur yang lebih rendah tidak sekuat yang tampak: enam dari tujuh respons prosa adalah jawaban terminal yang benar, sementara yang ketujuh menanyakan klarifikasi yang diharapkan dalam teks biasa alih-alih memanggil alat `clarify`.

Ia juga membaca pohon aksesibilitas kurang refleksif. DeepSeek memilih `get_accessibility_tree` terlebih dahulu 43 kali, versus 48 untuk GLM dan 54 untuk Qwen. Itu membantu kepatuhan kanonik ketika navigasi langsung atau alat terspesialisasi sudah terjustifikasi, meskipun membaca dulu masih bisa bijaksana dalam sesi peramban nyata.

Latensi adalah kemenangan yang lebih menentukan. Qwen tetap 43 milidetik lebih cepat di median—secara fungsional seri—tetapi DeepSeek memangkas p95 Qwen tiga detik dan GLM hampir delapan. Di seluruh set, DeepSeek rata-rata 3.46 detik per respons.

Hasil ini cocok dengan positioning rilis 0731. DeepSeek secara khusus melatih ulang Flash untuk kerja agentik dan mengirim skema alat native plus modul dekoding spekulatif. Di harness kami, perbaikan itu muncul sebagai disiplin rute pertama yang lebih baik dan ekor latensi yang lebih ketat.

## Visi: tercepat, tetapi sebelas lulus di belakang Qwen

| Model | Lulus ketat | Rubrik rata-rata | Median | p95 | Token output | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 daftar |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek jelas cepat. Ia mengungguli GLM di median dan p95 dan jauh lebih cepat dari Qwen. Tetapi kesenjangan kualitas terlalu besar untuk ditepis sebagai kebisingan ambang: DeepSeek kalah delapan lulus ketat dari GLM dan sebelas dari Qwen, sementara rubrik rata-ratanya jatuh lebih dari empat poin di bawah Qwen.

Kurva kesulitan membuat pola terlihat:

| Kesulitan | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Mudah | 70% | **80%** | 70% |
| Dasar | 75% | 70% | **85%** |
| Menengah | 75% | **85%** | **85%** |
| Lanjut | 65% | **80%** | **80%** |
| Menantang | 55% | 65% | **75%** |

Jalur eksperimental itu bertahan melalui formulir, tabel, dan dasbor biasa, lalu menurun lebih cepat ketika tangkapan layar menjadi padat, multibahasa, teroklusi, atau kaya kalibrasi. Ia lulus semua lima kasus pada notifikasi toast, spanduk persetujuan, pembacaan grafik, tabel data, dan papan kanban. Ia hanya mencapai 2/5 untuk autentikasi, kalender, dan OCR multibahasa, 1/5 untuk validasi formulir, dan 0/5 untuk overlay modal.

Sebagian kegagalan itu bersama. Qwen dan GLM juga mencetak 0/5 pada overlay modal dan 1/5 pada validasi formulir dalam run yang sama. Jalur visi tidak unik rusak di sana. Kekhawatiran yang lebih tajam adalah band menantang, di mana Qwen mempertahankan 15 lulus, GLM 13, dan DeepSeek 11.

Pada 68 lulus ketat, DeepSeek mendarat tepat sejajar dengan hasil Qwen3-VL-30B-A3B yang lebih lama dan satu di belakang Qwen3-VL-32B dari [perbandingan visi hemat kami](/blog/qwen-budget-vision-openrouter). Itu layak untuk kapabilitas eksperimental yang baru terpasang, tetapi tidak menyetel ulang tier visi hemat seperti yang dilakukan Qwen3.8 Flash dan GLM-5.3 Flash.

## Cara yang tepat untuk menerapkannya

- **Alasan terbaik memilih DeepSeek:** agen peramban kaya teks. Ia memimpin perutean kanonik, hampir menyamai median Qwen, dan punya p95 terbaik.
- **Default multimodal satu-model terbaik:** Qwen3.8 Flash. Perencananya sama responsifnya di median dan kualitas visinya secara materi lebih kuat.
- **Nilai terbaik saat ini untuk tangkapan layar sering:** GLM-5.3 Flash selama diskon peluncuran berlaku. Ia mempertahankan sebagian besar kualitas Qwen, mendekati kecepatan visi DeepSeek, dan jauh lebih murah hari ini.
- **Konfigurasi terpisah terbaik:** DeepSeek sebagai perencana utama, dengan Qwen atau GLM menangani deskripsi tangkapan layar. WebBrain dapat mengonfigurasi kedua peran secara terpisah.

DeepSeek V4 Flash Vision Exp masih berguna sebagai endpoint satu-model ketika gambar sesekali dan beralih penyedia tidak diinginkan. Ia menerima gambar, menghasilkan deskripsi terstruktur dengan cepat, dan menjaga tulang punggung agen V4 Flash yang sangat baik tetap tersedia untuk sisa loop. Sufiks `exp` pada ID model sebaiknya benar-benar dianggap serius: tumpukan visi terukur dan fungsional, tetapi belum sematang sisi teks.

## Hasil mentah

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Harness benchmark, tangkapan layar, rubrik, dan berkas hasil lengkap ada di [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) dan [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Analisis Qwen3.8 Flash dan GLM-5.3 Flash yang dapat dibandingkan langsung ada di [posting kami sebelumnya](/blog/qwen38-flash-vs-glm53-flash).

Tag: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
