---
title: >
  Hanya 2.45B aktif: LFM 2.5 24B lwn Gemma 4, Qwen 3.5, dan Ternary Bonsai 2 untuk GPU 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Kami menguji LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B, dan Ternary Bonsai 2 27B pada 100 kes perancang pelayar beku, membandingkan pilihan alat, pemikiran, dan visi.
excerpt: >
  Laluan aktif kecil Liquid hampir menyamai para perancang mapan, tetapi Ternary Bonsai 2 mengubah saranan kami: 77% persetujuan Sonnet dan 17 tindakan tepat daripada model bahasa sekitar 6 GB.
cardTitle: >
  GPU 16 GB: LFM 2.5, Gemma, Qwen, dan Bonsai 2
titleTag: >
  Hanya 2.45B aktif: LFM 2.5 24B lwn Gemma 4, Qwen 3.5, dan Ternary Bonsai 2 untuk GPU 16 GB - Blog WebBrain
ogTitle: >
  LFM 2.5 24B lwn Gemma, Qwen, dan Ternary Bonsai 2 untuk GPU 16 GB
ogDescription: >
  Permintaan beku yang sama, 100 kes setiap model. Bonsai memimpin persetujuan Sonnet dan tindakan tepat; Qwen 3.5 memimpin pemilihan alat yang dijangka dengan satu kes. Pemikiran, visi, dan memori dipertimbangkan secara berasingan.
twitterTitle: >
  LFM 2.5 lwn Gemma, Qwen, dan Ternary Bonsai 2 untuk GPU 16 GB
twitterDescription: >
  Kami memainkan semula 100 permintaan beku setiap model. Ternary Bonsai 2 mencapai 77% persetujuan Sonnet dan 17 tindakan tepat, mengubah saranan GPU 16 GB kami.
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

Liquid AI terus memberi kami sebab menarik untuk meninjau semula model setempat. Model LFM 3 kecilnya telah menunjukkan keupayaan mengagumkan untuk saiznya: dalam [perbandingan hari pelancaran](/blog/lfm3-vl-2b-vs-webbrain-compass-vld) kami, LFM3-VL-2B menang enam daripada sembilan suit visi dan teks umum menentang model Compass berasaskan MiniCPM kami.

Tetapi bagaimana dengan model terbesar Liquid, yang dikeluarkan sedikit lebih awal?

**LFM 2.5 24B-A2B menyimpan 24 bilion parameter sambil mengaktifkan kira-kira 2.45 bilion setiap token.** Itu menjadikannya pencabar menarik untuk perkakasan pengguna. Kami mengujinya menentang dua calon WebBrain mapan—**Gemma 4 26B-A4B dan Qwen 3.5 9B**—menggunakan penanda aras perancang pelayar beku asal kami.

Bagi seseorang dengan GPU 16 GB, adakah model terbaharu ini layak menggantikan kegemaran lama itu? Mari lihat bagaimana prestasinya.

Kami juga menambah calon keempat: **Ternary Bonsai 2 27B oleh Prism ML**, versi terkuantisasi berat bagi **Qwen3.8-27B**, salah satu model berbuka bobot terkuat yang telah kami nilai untuk kerja pelayar. Qwen3.8 telah menetapkan [rujukan visi pelayar setempat](/blog/tiny-vision-models-qwen38-reference) yang kukuh; Bonsai bertanya berapa banyak kegunaan model itu yang terselamat daripada pemampatan bobot yang jauh lebih agresif.

Pemampatan terner juga menjadi subjek [kerja OpenBonsai](/blog/openbonsai-open-source-ternary-quantization) kami, yang membangunkan saluran terbuka untuk memampatkan model dan fine-tune khusus. Checkpoint yang diuji di sini ialah model Bonsai 2 keluaran Prism ML.

## GPU 16 GB yang mana?

Ini termasuk **RTX 4060 Ti 16 GB** dan **RTX 5060 Ti 16 GB**, bersama **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti, dan RTX 5080**.

Periksa konfigurasi tepat: RTX 4060 dan RTX 5060 biasa mempunyai 8 GB, dan kedua-dua model Ti juga mempunyai versi 8 GB. [Spesifikasi NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Perbandingan kami berkenaan pemilihan model untuk belanjawan memori itu. Kami tidak mengukur model-model ini merentas semua kad tersebut.

## Empat model, dua laluan ke penggelaran yang lebih kecil

| Model | Seni bina | Parameter aktif setiap token | Input tangkapan skrin |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Kira-kira 9B | Ya |
| Gemma 4 26B-A4B | MoE | Kira-kira 3.8B | Ya |
| LFM 2.5 24B-A2B | MoE | Kira-kira 2.45B | **Tidak—teks sahaja** |
| Ternary Bonsai 2 27B | **Dense, bobot terner** | Kira-kira 27B | Ya, dengan projektor visi |

Qwen 3.5 9B dan Bonsai 2 27B ialah **model tumpat**. Gemma dan Liquid mengaktifkan subset parameter tersimpannya untuk setiap token. Bilangan aktif yang lebih kecil mengurangkan pengiraan, manakala jejak bobot penuh masih penting untuk penggelaran. Lihat kad model rasmi [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B), dan [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Dua laluan aktif yang lebih kecil dan pemampatan agresif Bonsai menangani kos yang berbeza. Bonsai masih mengira melalui model bahasa tumpat kelas 27B; bobot terner mengurangkan jejak tersimpannya. **Fail model bahasa PTQ1_0-nya adalah kira-kira 5.95 GB**, dengan **projektor visi Q8 0.63 GB** sebagai pilihan. Itu saiz komponen, bukan ukuran VRAM jumlah. [Butiran model dan pembungkusan Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 dan Gemma ialah titik rujukan yang lebih lama di sini. Liquid dan Bonsai ialah pencabar baharu, tetapi tarikh keluaran sahaja tidak banyak memberitahu kami tentang kebolehpercayaan alat pelayar.

## Ujian beku yang sama

Kami menggunakan semula keputusan 23 Mei Qwen dan Gemma yang terarkib dan menjalankan Liquid serta Bonsai melalui **100 permintaan tersimpan yang sama persis**:

- Prompt sistem yang sama dan **41 definisi alat**.
- Mesej pengguna setiap kes dan konteks halaman yang sama.
- Suhu **0.15** dan belanjawan output **4,096 token**.
- Hanya model yang diminta berubah.

Kami mengesahkan semua 200 badan permintaan Qwen/Gemma sejarah terhadap rujukan terarkib sebelum menjalankan calon baharu. Memainkan semula permintaan tersimpan itu juga mengelak perubahan yang diperkenalkan oleh pembina mesej hari ini.

Liquid berjalan setempat melalui llama.cpp menggunakan **UD-Q4_K_XL**, dengan pemikiran diaktifkan. Semua 100 permintaan berjaya. Setiap respons mengandungi bukti penalaran, dan tiada yang mencapai had output.

Bonsai berjalan setempat menggunakan **PTQ1_0**, dengan **konteks 32,768 setiap slot** dan mod pemikiran normalnya diaktifkan. Kami mengekalkan 22 kes berjaya pertama apabila beralih kepada **empat permintaan serentak** untuk 78 selebihnya. Dua percubaan pengangkutan gagal—satu terganggu oleh permulaan semula pelayan, satu mencapai had menunggu HTTP—diarkibkan dan diulang dengan permintaan yang sama. Set bernilai akhir mengandungi **100 respons berjaya**, semuanya dengan bukti penalaran dan tiada yang terpotong oleh belanjawan output. Percubaan semula tidak mengubah prompt, definisi alat, suhu, atau had token.

Model sejarah mengekalkan keadaan penyajian asal mereka. Backend, kuantisasi, templat, dan perkakasan berbeza, dan tetapan pemikiran mereka tidak direkodkan sepenuhnya. Oleh itu, kami mengecualikan masa respons daripada perbandingan ini.

## Keputusan

Semua kiraan di bawah adalah daripada 100.

| Model | Panggilan alat yang dikeluarkan | Persetujuan dengan Sonnet | Alat yang dijangka dipilih | Padanan tepat alat + argumen |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai mengeluarkan panggilan pertama paling banyak: **96 panggilan native, kesemuanya 96 sah mengikut skema**. Liquid mengeluarkan **95 panggilan pertama native**, yang mana **94 memenuhi skema yang diiklankan**. Tiada model baharu memerlukan fallback penghuraian kandungan.

Persetujuan Sonnet keseluruhan Liquid kekal hampir dengan model mapan: **69 berbanding 70 untuk Qwen dan 71 untuk Gemma**. Bonsai mencapai **77**, yang tertinggi dalam larian empat model ini. Ini larian tunggal, jadi jurang kecil tidak boleh dianggap sebagai ranking umum yang boleh dipercayai.

Ada butiran yang sangat berguna di sebalik skor itu. Pada **92 kes di mana Sonnet benar-benar memanggil alat**, Bonsai sepadan dengan pilihan alatnya **73 kali**, berbanding **65** untuk kedua-dua Liquid dan Gemma dan **64** untuk Qwen. Kelebihan Bonsai maka juga muncul apabila jawapan tanpa alat yang dikongsi dikecualikan. Kelebihan dua mata keseluruhan Gemma ke atas Liquid berasal daripada respons tanpa alat yang dikongsi secara tambahan.

**Liquid kompetitif dengan rujukan lama dalam pemilihan alat secara umum.** Berbanding tindakan ideal yang ditulis secara berasingan, **Qwen memimpin pemilihan alat yang dijangka, 35 berbanding 34 Bonsai**, manakala **Bonsai memimpin padanan tepat alat-dan-argumen, 17 berbanding 15 Qwen**. Tiada model menang setiap lajur.

Ini ukuran tindakan pembukaan. Tiada alat pelayar dilaksanakan, jadi jadual tidak mengukur tugas yang selesai.

## Kenapa enam padanan tepat memerlukan konteks

**Skor tindakan tepat 6/100 Liquid** ialah keputusan terlemahnya, tetapi padanan tepat disengajakan secara literal.

Sebagai contoh, pada kes navigasi YouTube, Liquid mengembalikan:

```text
https://www.youtube.com
```

Rujukan mengharapkan:

```text
https://www.youtube.com/
```

Itu dikira sebagai ketidakpadanan ketat walaupun kedua-dua alamat biasanya akan sampai ke halaman yang sama.

Perbezaan lain adalah substantif. Pada kes pengurusan sambungan Firefox, Liquid menjana **`https://about:addons`** dan bukannya **`about:addons`**. Satu pelanggaran skemanya ialah `press_keys({key: "m"})`, di luar enum key yang diiklankan.

Skor tepat itu maka menggabungkan perbezaan ejaan tidak berbahaya dengan kecacatan argumen yang sebenar. Kami mengekalkan kedua-duanya dalam keputusan dan tidak menganggap setiap ketidakpadanan sama penting.

Liquid juga memilih `get_accessibility_tree` **51 kali**, sepadan tepat dengan kiraan Gemma; Bonsai memilihnya **47 kali** dan Qwen **39 kali**. Keutamaan pemeriksaan-dahulu itu membantu menjelaskan mengapa mengeluarkan lebih banyak panggilan alat tidak secara automatik menghasilkan lebih banyak padanan tindakan ideal.

## Bonsai mengubah saranan

Checkpoint terner memimpin dua ukuran berguna serentak: **77/100 persetujuan Sonnet dan 17/100 tindakan tepat**. **34 padanan alat yang dijangka**nya juga hanya satu di bawah Qwen 3.5 9B. Keputusan itu menjadikannya calon perancang keseluruhan terkuat dalam larian empat model ini, manakala jurang tindakan tepat yang sempit masih memerlukan berhati-hati.

Sesetengah kemenangannya konkrit. Pada kes pengurusan sambungan Firefox, Bonsai memilih **`about:addons`** yang dijangka. Pada kes carian kedai kopi, ia membina URL carian Google yang dijangka dengan pertanyaan sudah disertakan; Qwen dan Gemma pertama kali menavigasi ke halaman utama Google.

Itu keputusan yang menggalakkan bagi model tumpat 27B terkuantisasi berat. Mengukur kehilangan pemampatan itu sendiri memerlukan garis dasar Qwen3.8-27B tak termampat yang berasingan dengan protokol yang sama. Kami menguji perancangan teks di sini; kualiti tangkapan skrin yang terselamat juga memerlukan penilaiannya sendiri.

Keserasian masa jalan penting. Larian **PTQ1_0** kami menggunakan binaan llama.cpp terner yang sepadan. Ikuti [arahan pembungkusan dan masa jalan Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) apabila memilih fail dan pelayan.

## Pemikiran adalah wajib—dan WebBrain tetap mengesyorkannya

LFM 2.5 24B-A2B ialah **model penalaran sahaja**. Templatnya memulakan penjanaan dengan `<think>`; pemikiran sebahagian daripada operasi normalnya. [Kad model Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Bilangan parameter aktif yang kecil tidak menghilangkan kerja menjana token penalaran. MoE mengurangkan pengiraan setiap token, manakala pemikiran menambah token sebelum tindakan akhir.

WebBrain mengesyorkan mod pemikiran untuk automasi pelayar walau bagaimanapun, jadi tingkah laku Liquid sepadan dengan penggunaan disyorkan kami. Perbezaannya ialah pemikiran adalah wajib untuk checkpoint ini.

Dalam larian ini, belanjawan 4,096 token menampung penalaran dan jawapannya tanpa pemotongan.

Bonsai juga berfikir secara lalai, dan semua 100 respons bernilainya mengandungi bukti penalaran. Jawapannya muat dalam belanjawan token output yang sama selepas dua kegagalan pengangkutan dicuba semula.

## Kekurangan terbesar: Liquid tidak dapat melihat

**LFM 2.5 24B-A2B adalah teks sahaja.**

Ia boleh menggunakan teks halaman, pokok kebolehaksesan, dan hasil alat pelayar. Itu merangkumi sebahagian besar automasi pelayar. Tetapi ia tidak dapat memeriksa secara langsung tangkapan skrin apabila bukti berguna ialah ikon tidak berlabel, kanvas, carta, atau keadaan visual yang tiada dalam pokok kebolehaksesan.

Qwen dan Gemma mengekalkan keupayaan itu. Bonsai juga menyokong input imej melalui projektor visi pilihannya, walaupun larian perancang beku ini tidak mengandungi tangkapan skrin.

Anda boleh menggandingkan Liquid dengan model visi berasingan, tetapi itu menambah komponen lain dan keperluan memori lain. Bagi seseorang yang mahu satu model setempat merangkumi perancangan dan tangkapan skrin, ini kekurangan yang ketara.

## Apa yang kami akan jalankan pada kad 16 GB

**Ternary Bonsai 2 27B kini calon perancang pertama kami apabila masa jalan terner yang serasi tersedia.** Ia memimpin persetujuan Sonnet dan tindakan tepat dalam perbandingan ini, dengan fail model bahasa kira-kira 5.95 GB. Komponen visi pilihannya juga menjadikan setup satu model mungkin, tertakluk kepada penilaian larian itu pada backend yang dipilih.

**Qwen 3.5 9B kekal sebagai garis dasar konvensional yang berguna.** Ia memimpin pemilihan alat yang dijangka dengan satu kes, menyokong tangkapan skrin, dan hampir dengan Bonsai dalam tindakan tepat. Ia masih titik permulaan yang munasabah jika larian penyajian terner khusus menambah kerja setup yang tidak diingini.

**Gemma 4 26B-A4B kekal sebagai alternatif rapat**, terutamanya jika ia sudah berfungsi baik dengan kuantisasi dan konteks yang anda pilih. Periksa keperluan memori penuh: sesetengah pakej 4-bit ditambah projektor visi melebihi belanjawan tersedia sebelum peruntukan konteks. [Fail kuantisasi Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B layak dipertimbangkan untuk aliran kerja pelayar berasaskan teks.** Ia sepadan dengan persetujuan nama alat Gemma pada kes beralat Sonnet dan menghasilkan panggilan native secara konsisten. Laluan aktifnya yang sangat kecil menarik, tetapi keputusan tindakan tepat yang lebih lemah dan visi yang tiada menghalangnya menjadi pengganti lalai kami.

LFM 2.5 terbesar Liquid hampir dengan pemain mapan dalam pemilihan alat secara umum. Tambah yang paling mengubah senarai pendek kami ialah Bonsai: versi terkuantisasi berat bagi model berbuka bobot yang kuat, dengan keputusan perancang keseluruhan terbaik di sini dan jejak bobot yang sesuai untuk ujian lanjut pada GPU 16 GB.

Muat turun [data perbandingan empat model](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). [Direktori bukti penanda aras](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) mengandungi laporan, hash permintaan, rujukan rubrik terarkib, dan arahan reproduksi.
