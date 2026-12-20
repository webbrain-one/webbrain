---
title: >
  Hanya 2.45B aktif: LFM 2.5 24B vs Gemma 4, Qwen 3.5, dan Ternary Bonsai 2 untuk GPU 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Kami menguji LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B, dan Ternary Bonsai 2 27B pada 100 kasus browser-planner beku, membandingkan pilihan alat, thinking, dan visi.
excerpt: >
  Jalur aktif kecil Liquid mendekati para planner mapan, tetapi Ternary Bonsai 2 mengubah rekomendasi kami: kesepakatan 77% dengan Sonnet dan 17 tindakan tepat dari model bahasa sekitar 6 GB.
cardTitle: >
  GPU 16 GB: LFM 2.5, Gemma, Qwen, dan Bonsai 2
titleTag: >
  LFM 2.5 vs Gemma, Qwen, dan Bonsai 2: benchmark GPU 16 GB - Blog WebBrain
ogTitle: >
  LFM 2.5 24B vs Gemma, Qwen, dan Ternary Bonsai 2 untuk GPU 16 GB
ogDescription: >
  Permintaan beku yang identik, 100 kasus per model. Bonsai memimpin kesepakatan Sonnet dan tindakan tepat; Qwen 3.5 memimpin pemilihan alat yang diharapkan selisih satu kasus. Thinking, visi, dan memori dipertimbangkan terpisah.
twitterTitle: >
  LFM 2.5 vs Gemma, Qwen, dan Ternary Bonsai 2 untuk GPU 16 GB
twitterDescription: >
  Kami memutar ulang 100 permintaan beku per model. Ternary Bonsai 2 mencapai kesepakatan 77% dengan Sonnet dan 17 tindakan tepat, mengubah rekomendasi GPU 16 GB kami.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI terus memberi kita alasan menarik untuk meninjau ulang model lokal. Model-model LFM 3 kecilnya menunjukkan kemampuan yang mengagumkan untuk ukurannya: dalam [perbandingan hari peluncuran](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), LFM3-VL-2B menang enam dari sembilan rangkaian visi dan teks umum melawan model Compass berbasis MiniCPM kami.

Tapi bagaimana dengan model terbesar Liquid, yang dirilis sedikit lebih awal?

**LFM 2.5 24B-A2B menyimpan 24 miliar parameter sambil mengaktifkan sekitar 2.45 miliar per token.** Itu membuatnya menjadi penantang menarik untuk perangkat keras konsumen. Kami mengujinya melawan dua kandidat WebBrain yang mapan—**Gemma 4 26B-A4B dan Qwen 3.5 9B**—menggunakan benchmark browser-planner beku asli kami.

Bagi seseorang dengan GPU 16 GB, apakah model terbaru layak menggantikan favorit-favorit lama itu? Mari kita lihat bagaimana hasilnya.

Kami juga menambahkan kandidat keempat: **Ternary Bonsai 2 27B dari Prism ML**, versi terkuantisasi berat dari **Qwen3.8-27B**, salah satu model berbobot terbuka terkuat yang telah kami evaluasi untuk pekerjaan browser. Qwen3.8 sudah menetapkan [referensi browser-vision lokal yang kuat](/blog/tiny-vision-models-qwen38-reference); Bonsai bertanya seberapa besar kegunaan model itu bertahan dari kompresi bobot yang jauh lebih agresif.

Kompresi ternari juga menjadi subjek [pekerjaan OpenBonsai kami](/blog/openbonsai-open-source-ternary-quantization), yang mengembangkan pipeline terbuka untuk mengompresi model dan fine-tune terspesialisasi. Checkpoint yang diuji di sini adalah model Bonsai 2 rilis Prism ML.

## GPU 16 GB yang mana?

Ini mencakup **RTX 4060 Ti 16 GB** dan **RTX 5060 Ti 16 GB**, bersama **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti, dan RTX 5080**.

Periksa konfigurasi yang tepat: RTX 4060 dan RTX 5060 biasa memiliki 8 GB, dan kedua model Ti juga punya versi 8 GB. [Spesifikasi NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Perbandingan kami menyangkut pemilihan model untuk anggaran memori tersebut. Kami tidak mengukur model-model ini di semua kartu itu.

## Empat model, dua jalur ke deployment yang lebih kecil

| Model | Arsitektur | Parameter aktif per token | Input screenshot |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Sekitar 9B | Ya |
| Gemma 4 26B-A4B | MoE | Sekitar 3.8B | Ya |
| LFM 2.5 24B-A2B | MoE | Sekitar 2.45B | **Tidak—hanya teks** |
| Ternary Bonsai 2 27B | **Dense, bobot ternari** | Sekitar 27B | Ya, dengan vision projector |

Qwen 3.5 9B dan Bonsai 2 27B adalah **model dense**. Gemma dan Liquid mengaktifkan subset dari parameter tersimpan mereka untuk setiap token. Jumlah aktif yang lebih kecil mengurangi komputasi, sementara jejak bobot penuh tetap penting untuk deployment. Lihat kartu model resmi [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B), dan [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Dua jalur aktif yang lebih kecil dan kompresi agresif Bonsai menyasar biaya yang berbeda. Bonsai tetap menghitung melalui model bahasa dense kelas 27B; bobot ternari mengurangi jejak tersimpannya. **File model bahasanya PTQ1_0 berukuran sekitar 5.95 GB**, dengan **vision projector Q8 0.63 GB** yang opsional. Itu ukuran komponen, bukan pengukuran VRAM total. [Detail model dan packing Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 dan Gemma adalah titik referensi lama di sini. Liquid dan Bonsai adalah penantang baru, tetapi tanggal rilis saja hanya sedikit memberi tahu tentang keandalan alat browser.

## Tes beku yang sama

Kami memakai ulang hasil Qwen dan Gemma yang diarsipkan pada 23 Mei dan menjalankan Liquid dan Bonsai melalui **100 permintaan tersimpan yang sama persis**:

- System prompt yang sama dan **41 definisi alat**.
- Pesan pengguna dan konteks halaman yang sama per kasus.
- Temperatur **0.15** dan anggaran output **4,096 token**.
- Hanya model yang diminta yang berubah.

Kami memverifikasi semua 200 body permintaan Qwen/Gemma historis terhadap referensi terarsip sebelum menjalankan kandidat baru. Memutar ulang permintaan tersimpan itu juga menghindari perubahan yang diperkenalkan oleh message builder hari ini.

Liquid berjalan lokal melalui llama.cpp menggunakan **UD-Q4_K_XL**, dengan thinking diaktifkan. Semua 100 permintaan berhasil. Setiap respons memuat bukti penalaran, dan tidak ada yang mencapai batas output.

Bonsai berjalan lokal menggunakan **PTQ1_0**, dengan **konteks 32,768 per slot** dan mode thinking normalnya diaktifkan. Kami mempertahankan 22 kasus sukses pertama saat beralih ke **empat permintaan konkuren** untuk 78 sisanya. Dua percobaan transport yang gagal—satu terputus oleh restart server, satu mencapai batas menunggu HTTP—diarsipkan dan diulang dengan permintaan identik. Set akhir yang dinilai memuat **100 respons sukses**, semuanya dengan bukti penalaran dan tidak ada yang terpotong oleh anggaran token. Retry tidak mengubah prompt, definisi alat, temperatur, atau batas token apa pun.

Model-model historis mempertahankan kondisi serving aslinya. Backend, kuantisasi, template, dan perangkat keras berbeda, dan pengaturan thinking mereka tidak sepenuhnya terekam. Karena itu kami meninggalkan waktu respons dari perbandingan ini.

## Hasilnya

Semua hitungan di bawah adalah dari 100.

| Model | Panggilan alat yang dikeluarkan | Kesepakatan dengan Sonnet | Alat yang diharapkan dipilih | Alat + argumen tepat |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai mengeluarkan panggilan pertama terbanyak: **96 panggilan native, semuanya sah secara skema**. Liquid mengeluarkan **95 panggilan native pertama**, yang **94 di antaranya memenuhi skema yang diiklankan**. Kedua model baru tidak memerlukan fallback parsing konten.

Kesepakatan keseluruhan Liquid dengan Sonnet tetap mendekati model mapan: **69 versus 70 untuk Qwen dan 71 untuk Gemma**. Bonsai mencapai **77**, tertinggi dalam run empat model ini. Ini adalah run tunggal, sehingga selisih kecil tidak boleh diperlakukan sebagai peringkat umum yang dapat diandalkan.

Ada detail yang sangat berguna di balik skor-skor itu. Pada **92 kasus ketika Sonnet benar-benar memanggil alat**, Bonsai cocok dengan pilihan alatnya **73 kali**, dibandingkan **65** untuk Liquid dan Gemma serta **64** untuk Qwen. Keunggulan Bonsai karena itu juga tampak ketika jawaban tanpa-alat yang sama dikeluarkan. Keunggulan dua poin Gemma atas Liquid secara keseluruhan datang dari tambahan jawaban tanpa-alat yang sama.

**Liquid kompetitif dengan referensi lama dalam pemilihan alat secara luas.** Terhadap tindakan ideal yang dibuat terpisah, **Qwen memimpin pemilihan alat yang diharapkan, 35 berbanding 34 untuk Bonsai**, sementara **Bonsai memimpin kecocokan alat-dan-argumen tepat, 17 berbanding 15 untuk Qwen**. Tidak ada model yang menang di setiap kolom.

Ini adalah pengukuran tindakan pembuka. Tidak ada alat browser yang dieksekusi, jadi tabel ini tidak mengukur tugas yang selesai.

## Mengapa enam kecocokan tepat butuh konteks

Skor **6/100 tindakan tepat** Liquid adalah hasil terlemahnya, tetapi pencocokan tepat memang disengaja secara literal.

Misalnya, pada kasus navigasi YouTube, Liquid mengembalikan:

```text
https://www.youtube.com
```

Referensi mengharapkan:

```text
https://www.youtube.com/
```

Itu dihitung sebagai mismatch ketat meskipun kedua alamat biasanya akan mencapai halaman yang sama.

Perbedaan lain bersifat substansial. Pada kasus manajemen ekstensi Firefox, Liquid menghasilkan **`https://about:addons`** alih-alih **`about:addons`**. Satu pelanggaran skemanya adalah `press_keys({key: "m"})`, di luar enum tombol yang diiklankan.

Skor tepat karena itu menggabungkan perbedaan ejaan yang tidak berbahaya dengan cacat argumen nyata. Kami mempertahankan keduanya dalam hasil alih-alih memperlakukan setiap mismatch sama beratnya.

Liquid juga memilih `get_accessibility_tree` **51 kali**, persis sama dengan hitungan Gemma; Bonsai memilihnya **47 kali** dan Qwen **39 kali**. Preferensi inspeksi-dahuluan ini membantu menjelaskan mengapa mengeluarkan lebih banyak panggilan alat tidak otomatis menghasilkan lebih banyak kecocokan tindakan ideal.

## Bonsai mengubah rekomendasi

Checkpoint ternari memimpin dua pengukuran berguna sekaligus: **77/100 kesepakatan dengan Sonnet dan 17/100 tindakan tepat**. **34 kecocokan alat yang diharapkan**nya juga hanya satu di bawah Qwen 3.5 9B. Hasil-hasil itu menjadikannya kandidat planner terkuat secara keseluruhan dalam run empat model ini, sementara selisih tindakan tepat yang sempit tetap memerlukan kehati-hatian.

Beberapa kemenangannya konkret. Pada kasus manajemen ekstensi Firefox, Bonsai memilih **`about:addons`** yang diharapkan. Pada kasus pencarian kedai kopi, ia menyusun URL pencarian Google yang diharapkan dengan query sudah termasuk di dalamnya; Qwen dan Gemma pertama kali menavigasi ke beranda Google.

Itu hasil yang menggembirakan untuk model dense 27B yang terkuantisasi berat. Mengukur sendiri kehilangan akibat kompresi memerlukan baseline Qwen3.8-27B tak-terkompresi dengan protokol sama dalam pengujian terpisah. Kami menguji perencanaan teks di sini; kualitas screenshot yang dipertahankan juga memerlukan evaluasinya sendiri.

Kompatibilitas runtime penting. Run **PTQ1_0** kami memakai build llama.cpp berkemampuan ternari yang cocok. Ikuti [instruksi packing dan runtime](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) Prism ML saat memilih berkas dan server.

## Thinking wajib—dan WebBrain tetap merekomendasikannya

LFM 2.5 24B-A2B adalah **model reasoning-only**. Templatnya memulai generasi dengan `<think>`; thinking adalah bagian dari operasi normalnya. [Kartu model Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Jumlah parameter aktif yang kecil tidak menghilangkan pekerjaan menghasilkan token penalaran. MoE mengurangi komputasi per token, sementara thinking menambah token sebelum tindakan akhir.

WebBrain tetap merekomendasikan mode thinking untuk otomasi browser, sehingga perilaku Liquid cocok dengan penggunaan yang kami anjurkan. Yang membedakan adalah bahwa thinking wajib untuk checkpoint ini.

Dalam run ini, anggaran 4,096 token mengakomodasi penalaran dan jawabannya tanpa pemotongan.

Bonsai juga berpikir secara default, dan semua 100 responsnya yang dinilai memuat bukti penalaran. Jawabannya pas dalam anggaran token output yang sama setelah dua kegagalan transport diulang.

## Kelemahan terbesar: Liquid tidak bisa melihat

**LFM 2.5 24B-A2B hanya teks.**

Ia dapat memakai teks halaman, accessibility tree, dan hasil alat browser. Itu mencakup sebagian besar otomasi browser. Tetapi ia tidak dapat memeriksa screenshot secara langsung ketika bukti yang berguna adalah ikon tanpa label, canvas, grafik, atau keadaan visual yang tidak ada di accessibility tree.

Qwen dan Gemma mempertahankan kemampuan itu. Bonsai juga mendukung input gambar melalui vision projector opsionalnya, meskipun run planner beku ini tidak memuat screenshot.

Anda bisa memasangkan Liquid dengan model visi terpisah, tetapi itu menambah satu komponen lagi dan satu kebutuhan memori lagi. Bagi seseorang yang ingin satu model lokal untuk mencakup perencanaan dan screenshot, ini kelemahan yang besar.

## Yang akan kami jalankan di kartu 16 GB

**Ternary Bonsai 2 27B kini menjadi kandidat planner pertama kami ketika runtime ternari yang kompatibel tersedia.** Ia memimpin kesepakatan Sonnet dan tindakan tepat dalam perbandingan ini, dengan file model bahasa sekitar 5.95 GB. Komponen visi opsionalnya juga menjaga setup satu model tetap mungkin, dengan syarat jalur itu dievaluasi pada backend yang dipilih.

**Qwen 3.5 9B tetap baseline konvensional yang berguna.** Ia memimpin pemilihan alat yang diharapkan selisih satu kasus, mendukung screenshot, dan mendekati Bonsai pada tindakan tepat. Ia tetap titik awal yang wajar jika jalur serving ternari terspesialisasi menambah pekerjaan setup yang tidak diinginkan.

**Gemma 4 26B-A4B tetap alternatif yang ketat**, terutama jika ia sudah bekerja baik dengan kuantisasi dan konteks pilihan Anda. Periksa kebutuhan memori lengkap: beberapa paket 4-bit plus vision projector melampaui anggaran yang tersedia sebelum alokasi konteks. [Berkas kuantisasi Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B layak dipertimbangkan untuk alur kerja browser berbasis teks.** Ia menyamai kesepakatan nama alat Gemma terhadap Sonnet pada kasus-kasus yang memakai alat dan menghasilkan panggilan native secara konsisten. Jalur aktifnya yang sangat kecil menarik, tetapi hasil tindakan tepat yang lebih lemah dan absennya visi mencegahnya menjadi pengganti default kami.

LFM 2.5 terbesar Liquid mendekati para pemain mapan dalam pemilihan alat secara luas. Tambahan yang paling mengubah shortlist kami adalah Bonsai: versi terkuantisasi berat dari model berbobot terbuka yang kuat, dengan hasil planner terbaik secara keseluruhan di sini dan jejak bobot yang cocok untuk pengujian lanjutan pada GPU 16 GB.

Unduh [data perbandingan empat model](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). [Direktori bukti benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) memuat laporan, hash permintaan, referensi rubrik terarsip, dan perintah reproduksi.
