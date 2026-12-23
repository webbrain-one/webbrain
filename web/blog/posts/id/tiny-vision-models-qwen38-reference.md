---
title: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B menetapkan acuan kuat 74/100 dalam benchmark visi browser 100-kasus WebBrain. Kami membandingkannya dengan Qwen 3.5 0.8B dan VLM lokal 450M serta 1.6B dari Liquid AI—dan menjelaskan mengapa skor benchmark yang lemah tetap bisa menggambarkan fallback yang berguna.
excerpt: >
  Qwen 3.8 27B jelas lebih baik. Kejutannya adalah Qwen 3.5 0.8B dan model LFM2.5-VL mungil masih bisa memulihkan keadaan browser yang berguna, terutama ketika visi adalah fallback lokal, bukan seluruh agen.
titleTag: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B - Blog WebBrain
ogTitle: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Benchmark visi WebBrain yang ketat dengan 100 kasus menempatkan Qwen 3.8 27B jauh di depan, sekaligus menunjukkan di mana model lokal di bawah 2B masih bisa mendapatkan tempat dalam agen browser.
twitterTitle: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B mencetak 74/100. Qwen 3.5 0.8B mencetak 20. Model LFM2.5-VL mungil mencetak lebih rendah—tetapi visi fallback adalah masalah produk yang berbeda.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Model visi kecil bukan pengganti API frontier atau model lokal kuat seperti Qwen 3.8 27B.** Benchmark 100-kasus kami yang baru membuat itu jelas. Ia juga menunjukkan sesuatu yang lebih berguna: model mungil masih bisa cukup baik ketika visi adalah fallback lokal sesekali, bukan otak yang bertanggung jawab atas seluruh sesi browser.
---

## Hasil sekilas

Kami membangun rangkaian 100 kasus baru di sekitar panggilan deskripsi tangkapan layar persis yang digunakan WebBrain untuk `inspect_viewport`, alat tangkapan layar, dan perutean tangkapan layar otomatis. [Benchmark lengkap—gambar, rubrik, validasi, dan runner—tersedia di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Kasusnya berprogres dari kontrol besar dan jelas ke tabel padat, grafik, OCR multibahasa, overlay, sinyal yang bertentangan, oklusi, dan teks yang sengaja tidak terbaca.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) adalah acuan utama. Ini adalah hasil untuk membandingkan model-model kecil, bukan klaim bahwa setiap deployment 27B atau setiap API akan menghasilkan angka yang sama.

| Model | Parameter | Lulus | Skor rubrik rata-rata | Pembacaan |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Acuan lokal kuat |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Kandidat mungil yang mampu di luar dugaan |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Cakupan parsial lebih baik, tingkat kelulusan ketat lebih rendah |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Fallback sangat kecil, bukan pengganti VLM umum |

Kami sengaja tidak membandingkan latensi di sini. Qwen 3.8 27B berjalan sebagai NVFP4 melalui vLLM di GPU jarak jauh; Qwen 3.5 0.8B berjalan melalui LM Studio; baris-baris LFM menggunakan MLX. Itu adalah mesin, kuantisasi, dan stack inferensi yang berbeda. Perbandingan kualitas tetap berguna karena setiap baris menerima 100 gambar yang sama, prompt produksi yang sama, dan penilai deterministik yang sama. Angka kecepatan tidak akan menjadi perbandingan model yang terkontrol.

## Apa arti "lulus"

Ini bukan papan peringkat captioning gambar secara umum. Ini menguji satu kontrak agen browser yang sempit tetapi penting.

Untuk setiap viewport 1280×720, model harus mengembalikan enam bagian terstruktur: tujuan halaman, teks terlihat yang persis, input, sinyal keadaan, penghambat, dan hal yang tidak diketahui. Penilai memeriksa fakta berbobot dan menandai kesalahan kritis. Jawaban yang lancar tidak lulus jika melewatkan modal penghambat, mengubah label tombol yang persis, mengaitkan status dengan baris tabel yang salah, atau dengan percaya diri menebak teks yang sengaja tidak terbaca.

Kekakuan itu menjelaskan mengapa skor rubrik rata-rata penting di samping tingkat kelulusan biner. LFM2.5-VL-450M hanya lulus satu kasus, tetapi skor rata-ratanya 21.6% menunjukkan bahwa ia masih mengekstrak potongan bukti yang berguna. LFM2.5-VL-1.6B memiliki skor rata-rata sedikit lebih tinggi daripada Qwen 3.5 0.8B, namun Qwen melampaui ambang keberhasilan penuh lebih sering. Fakta berguna Qwen lebih terkonsentrasi ke dalam jawaban lengkap; LFM 1.6B menyebarkan lebih banyak kredit parsial di seluruh rangkaian.

## Qwen 3.8 27B adalah acuan yang jelas

Qwen 3.8 27B lulus 74 kasus dan mempertahankan skor rubrik rata-rata 93.2%. Yang lebih penting, ia tetap berguna saat rangkaian menjadi lebih sulit: 85% pada kasus mudah, 80% pada kasus dasar maupun menengah, 70% pada kasus lanjutan, dan 55% pada seperlima terakhir yang menantang.

Ia menyapu beberapa kategori yang relevan dengan browser: dasbor, grafik, tabel data, papan kanban, notifikasi toast, spanduk persetujuan, foto biasa, dan konten berkontras rendah atau teroklusi. Keluasan itu adalah seperti apa model visi lokal utama seharusnya tampak. Ia tidak sekadar membaca teks besar; ia melestarikan hubungan dan keadaan di berbagai jenis antarmuka.

Jika Anda dapat menjalankan Qwen 3.8 27B secara lokal, itu pilihan yang jelas di antara keempatnya. API visi frontier yang kuat juga pilihan wajar ketika perangkat keras lokal, waktu penyiapan, atau penyimpanan model lebih penting daripada menjaga tangkapan layar tetap di perangkat.

## Qwen 3.5 0.8B adalah kejutan

Hasil model kecil yang menarik adalah Qwen 3.5 0.8B. Dua puluh kelulusan dari 100 jauh dari acuan 27B, tetapi itu luar biasa untuk model di bawah satu miliar parameter.

Kemampuannya tidak terdistribusi merata. Ia lulus kelima kasus tabel data, empat dari lima kasus pemahaman foto, dan tiga dari lima kasus peta dan perjalanan. Ia jauh lebih tidak andal pada autentikasi, checkout, modal, persetujuan, email, kanban, OCR multibahasa, dan kalibrasi ketidakpastian.

Profil itu menjadikannya kandidat untuk perutean tertarget, bukan backend visi universal. Jika WebBrain sudah tahu bahwa tugas saat ini adalah ekstraksi baris, foto sederhana, atau peta, model 0.8B dapat memberikan bukti yang mengejutkan baiknya. Jika tugas bergantung pada kesalahan sementara, penghambat, atau teks UI kecil yang persis, benchmark mengatakan untuk tidak mempercayainya sendirian.

Kami belum membundel Qwen 3.5 0.8B ke jalur WebGPU WebBrain. Menyajikannya melalui LM Studio atau vLLM mudah, tetapi mengintegrasikan stack multimodal lengkapnya ke runtime browser adalah masalah rekayasa yang berbeda. Hasilnya cukup kuat sehingga kami pikir layak untuk dieksplorasi.

## Hasil LFM adalah garis dasar, bukan langit-langit

Angka mentah LFM2.5-VL bersahaja. Model 1.6B lulus 12 kasus; model 450M lulus satu. LFM yang lebih besar paling berguna pada foto, tabel, papan kanban, dan peta. Checkpoint 450M sering memulihkan beberapa teks terlihat atau keadaan halaman secara luas tetapi gagal pada kontrak penuh, terutama label persis, penghambat, dan ketidakpastian.

Kami harus terus terang tentang itu. LFM2.5-VL-450M tidak mendekati Qwen 3.8 27B, dan run ini tidak membenarkan memperlakukannya sebagai pengganti umum untuk VLM frontier.

Itu juga bukan akhir dari kisah LFM. Liquid AI secara eksplisit merekomendasikan fine-tuning kasus penggunaan untuk kedua checkpoint 450M dan 1.6B dan menerbitkan jalur fine-tuning dengan pengawasan. Kami menguji model siap pakai. Kami belum melakukan fine-tuning pada format tangkapan layar WebBrain, keadaan kontrol, disiplin label persis, deteksi penghambat, atau perilaku "jangan menebak".

Itu membuat hasil-hasil ini menjadi gambaran "sebelum" yang berguna. Set pelatihan khusus WebBrain dapat secara langsung menargetkan kegagalan yang diungkapkan benchmark ini. Fine-tuning bukan jaminan, dan peningkatan apa pun harus bertahan melalui rangkaian held-out yang sama, tetapi keluarga LFM sangat praktis untuk eksperimen ini karena checkpoint-nya kecil dan secara eksplisit ditujukan untuk adaptasi.

## Mengapa WebBrain tetap merilis fallback 450M

WebBrain tidak meminta model visi menjalankan seluruh agen. Perencana utama masih memilih alat, menalar atas riwayat, dan memutuskan apa yang harus dilakukan selanjutnya. Sebagian besar keadaan browser sering dapat dipulihkan dari URL, teks halaman, DOM, pohon aksesibilitas, dan hasil alat. Visi masuk ketika sumber-sumber itu tidak lengkap: kanvas, grafik, keadaan terpilih, penghambat visual, semantik yang rusak, atau tangkapan layar setelah perubahan keadaan penting.

Itu berarti model visi lokal digunakan relatif jarang. Tugasnya adalah menambahkan bukti visual ketika jalur pembacaan browser biasa tidak cukup.

Untuk peran itu, LFM2.5-VL-450M memiliki tiga keunggulan produk bahkan ketika skor benchmark ketatnya lemah:

- **Cukup kecil untuk fallback di dalam browser.** Paket ONNX WebBrain berukuran sekitar 770 MB dan berjalan melalui WebGPU pada sistem Chromium yang didukung.
- **Tangkapan layar dapat tetap di perangkat.** Pengamatan visual menjadi konteks teks bagi perencana terpilih alih-alih memerlukan unggahan gambar jarak jauh.
- **Ia satu keluarga dengan stack teks offline WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) menggunakan LFM2.5 2.6B untuk generasi teks lokal dan dapat memperkayanya dengan pengambilan offline dari indeks Wikipedia dan dokumen yang terpasang. Sidecar visi 450M memberikan stack lokal yang tangguh itu sepasang mata yang ringkas.

Dalam skenario offline atau jaringan yang terdegradasi, perbandingannya tidak selalu "450M versus API terbaik." Ia bisa jadi "450M versus tanpa model visi sama sekali." Benchmark memberi tahu kami untuk menjaga klaimnya sempit dan keluarannya terkonfirmasi; ia tidak memberi tahu bahwa fallback tidak bernilai.

## Stack terpisah yang praktis

Arsitektur pilihan kami tetap modular:

1. Gunakan **Qwen 3.8 27B secara lokal** jika Anda memiliki perangkat kerasnya dan menginginkan acuan multimodal privat yang kuat.
2. Gunakan **API visi frontier** jika Anda lebih memilih kualitas terkelola dan menerima jalur data gambar penyedia.
3. Atau pasangkan perencana teks-saja yang murah—seperti [Laguna S 2.1 melalui OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark)—dengan fallback lokal LFM2.5-VL-450M WebBrain.

Opsi ketiga mudah diremehkan. Agen browser tidak perlu membeli panggilan berkemampuan gambar untuk setiap giliran perencanaan ketika hanya minoritas keadaan yang memerlukan inspeksi piksel. Model teks murah dapat menjalankan loop utama; sidecar lokal dapat mengisi celah visual hanya ketika perlu.

WebBrain juga sedang mengerjakan jalur visi khusus model yang lebih besar. Checkpoint eksperimental untuk [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) dan [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) tersedia di halaman Hugging Face kami. Proyek-proyek itu bertujuan membuat model teks-utama yang kuat berguna secara native pada tangkapan layar alih-alih selamanya mengandalkan captioner mungil yang terpisah.

Opsi Bonsai 27B saat ini terpisah dari perbandingan ini. Ia adalah jalur beta, teks-saja untuk stack lokal WebBrain, sehingga tidak menggantikan fallback visi dan tidak termasuk dalam tabel visi ini.

## Kesimpulan

Model kecil tidak menggantikan API frontier atau model lokal baru seperti Qwen 3.8 27B. Mereka memang tidak seharusnya.

Qwen 3.8 27B adalah pilihan kualitas yang jelas dalam run ini. Qwen 3.5 0.8B adalah model kecil paling mengejutkan dan layak mendapat lebih banyak kerja, terutama jika kami dapat membuat integrasi browser/WebGPU-nya praktis. LFM2.5-VL-1.6B adalah target adaptasi yang berguna. LFM2.5-VL-450M memiliki tingkat keberhasilan ketat yang buruk saat ini, tetapi ia tetap kecil, privat, tersedia offline, dan mampu memulihkan bukti visual parsial ketika alat pembacaan halaman normal WebBrain tidak cukup.

Itulah arti "berhasil" di sini. Bukan bahwa model 450M menjadi model 27B, dan bukan bahwa satu caption beruntung membuatnya dapat dipercaya. Artinya sistem dapat menyisihkan visi yang mahal atau berat untuk kasus-kasus yang membutuhkannya, menjaga fallback ringkas di perangkat, mengonfirmasi pengamatannya dengan bukti native browser, dan meningkatkan checkpoint kecil melalui fine-tuning khusus tugas seiring waktu.

Tag: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
