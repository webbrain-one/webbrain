---
title: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B menetapkan rujukan kukuh 74/100 dalam penanda aras visi pelayar 100 kes WebBrain. Kami membandingkannya dengan Qwen 3.5 0.8B serta VLM setempat 450M dan 1.6B daripada Liquid AI—dan menjelaskan mengapa skor penanda aras yang lemah masih boleh menggambarkan sandaran yang berguna.
excerpt: >
  Qwen 3.8 27B jelas lebih baik. Kejutannya ialah Qwen 3.5 0.8B dan model LFM2.5-VL kecil masih boleh memulihkan keadaan pelayar yang berguna, terutamanya apabila visi menjadi sandaran setempat dan bukan keseluruhan agen.
titleTag: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B - Blog WebBrain
ogTitle: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Penanda aras visi WebBrain 100 kes yang ketat meletakkan Qwen 3.8 27B jauh di hadapan, sambil menunjukkan di mana model setempat sub-2B masih boleh mendapat tempat dalam agen pelayar.
twitterTitle: >
  Perbandingan Model Visi Kecil: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B mencatat 74/100. Qwen 3.5 0.8B mencatat 20. Model LFM2.5-VL kecil mencatat lebih rendah—tetapi visi sandaran ialah masalah produk yang berbeza.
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
  **Model visi kecil bukan pengganti API frontier atau model setempat yang kukuh seperti Qwen 3.8 27B.** Penanda aras 100 kes baharu kami menjadikan hal itu jelas. Ia juga menunjukkan sesuatu yang lebih berguna: model kecil masih boleh menjadi cukup baik apabila visi ialah sandaran setempat sekali-sekala, bukan otak yang bertanggungjawab untuk keseluruhan sesi pelayar.
---

## Keputusan secara ringkas

Kami membina satu suite 100 kes baharu sekitar panggilan huraian tangkapan skrin tepat yang digunakan WebBrain untuk `inspect_viewport`, alat tangkapan skrin, dan penghalaan tangkapan skrin automatik. [Penanda aras lengkap—imej, rubrik, pengesahan, dan pelari—tersedia di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Kes-kes bergerak daripada kawalan besar dan jelas kepada jadual padat, carta, OCR pelbagai bahasa, tindanan, isyarat bercanggah, oklusi, dan teks yang memang tidak boleh dibaca.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) ialah rujukan utama. Ia keputusan yang menjadi pembanding bagi model-model kecil, bukan dakwaan bahawa setiap penggunaan 27B atau setiap API akan menghasilkan nombor yang sama.

| Model | Parameter | Lulus | Skor rubrik purata | Bacaan |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Rujukan setempat yang kukuh |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Calon kecil yang mampu di luar jangkaan |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Liputan separa lebih baik, kadar lulus ketat lebih rendah |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Sandaran sangat kecil, bukan pengganti VLM umum |

Kami sengaja tidak membandingkan latensi di sini. Qwen 3.8 27B berjalan sebagai NVFP4 melalui vLLM pada GPU jarak jauh; Qwen 3.5 0.8B berjalan melalui LM Studio; baris-baris LFM menggunakan MLX. Itu adalah mesin, kuantisasi, dan timbunan inferens yang berbeza. Perbandingan kualiti tetap berguna kerana setiap baris menerima 100 imej yang sama, prompt produksi yang sama, dan penggred deterministik yang sama. Nombor kelajuan tidak akan menjadi perbandingan model terkawal.

## Maksud "lulus"

Ini bukan papan pendahulu kapsyen imej umum. Ia menguji satu kontrak agen pelayar yang sempit tetapi penting.

Untuk setiap viewport 1280×720, model mesti mengembalikan enam bahagian berstruktur: tujuan halaman, teks kelihatan yang tepat, input, isyarat keadaan, penyekat, dan perkara tidak diketahui. Penggred menyemak fakta berwajaran dan menanda kesilapan kritikal. Jawapan yang lancar tidak lulus jika ia terlepas modal penyekat, mengubah label butang yang tepat, mengaitkan status dengan baris jadual yang salah, atau meneka dengan yakin teks yang memang tidak boleh dibaca.

Kekakuan itu menjelaskan mengapa skor rubrik purata penting di sebelah kadar lulus binari. LFM2.5-VL-450M hanya lulus satu kes, tetapi skor purata 21.6%-nya menunjukkan ia masih mengekstrak beberapa cebisan bukti berguna. LFM2.5-VL-1.6B mempunyai skor purata sedikit lebih tinggi daripada Qwen 3.5 0.8B, namun Qwen melepasi ambang kejayaan penuh dengan lebih kerap. Fakta berguna Qwen lebih tertumpu dalam jawapan lengkap; LFM 1.6B menyebarkan lebih banyak kredit separa merentas suite.

## Qwen 3.8 27B ialah rujukan yang jelas

Qwen 3.8 27B lulus 74 kes dan mengekalkan skor rubrik purata 93.2%. Yang lebih penting, ia kekal berguna apabila suite menjadi lebih sukar: 85% pada kes mudah, 80% pada kedua-dua kes asas dan pertengahan, 70% pada kes lanjutan, dan 55% pada satu perlima akhir yang mencabar.

Ia menyapu beberapa kategori berkaitan pelayar: papan pemuka, carta, jadual data, papan kanban, pemberitahuan toast, sepanduk persetujuan, foto biasa, dan kandungan berkontras rendah atau teroklusi. Keluasan itulah rupa yang sepatutnya ada pada model visi setempat utama. Ia bukan sekadar membaca teks besar; ia mengekalkan hubungan dan keadaan merentas pelbagai jenis antara muka.

Jika anda boleh menjalankan Qwen 3.8 27B secara setempat, ia pilihan yang jelas antara keempat-empat ini. API visi frontier yang kukuh juga pilihan munasabah apabila perkakasan setempat, masa penyediaan, atau stor model lebih penting daripada mengekalkan tangkapan skrin pada peranti.

## Qwen 3.5 0.8B ialah kejutan

Keputusan model kecil yang menarik ialah Qwen 3.5 0.8B. Dua puluh lulus daripada 100 jauh daripada rujukan 27B, tetapi ia luar biasa untuk model di bawah satu bilion parameter.

Keupayaannya tidak diagihkan sama rata. Ia lulus kelima-lima kes jadual data, empat daripada lima kes pemahaman foto, dan tiga daripada lima kes peta dan pelancongan. Ia jauh lebih tidak boleh dipercayai dalam pengesahan, pemeriksaan keluar, modal, persetujuan, e-mel, kanban, OCR pelbagai bahasa, dan penentukuran ketidakpastian.

Profil itu menjadikannya calon untuk penghalaan bersasar, bukan backend visi sejagat. Jika WebBrain sudah mengetahui bahawa tugas semasa ialah ekstraksi baris, foto ringkas, atau peta, model 0.8B mungkin memberikan bukti yang agak baik. Jika tugas bergantung pada ralat sementara, penyekat, atau teks UI kecil yang tepat, penanda aras mengatakan jangan percayainya bersendirian.

Kami belum membungkus Qwen 3.5 0.8B dalam laluan WebGPU WebBrain. Menyajikannya melalui LM Studio atau vLLM adalah mudah, tetapi mengintegrasikan timbunan multimodal penuhnya ke dalam runtime pelayar ialah masalah kejuruteraan yang berbeza. Keputusannya cukup kuat sehingga kami fikir ia wajar diterokai.

## Keputusan LFM ialah garis dasar, bukan had atas

Nombor mentah LFM2.5-VL adalah sederhana. Model 1.6B lulus 12 kes; model 450M lulus satu. LFM yang lebih besar paling berguna dalam foto, jadual, papan kanban, dan peta. Checkpoint 450M sering memulihkan beberapa teks kelihatan atau keadaan halaman umum tetapi gagal kontrak penuh, terutamanya label tepat, penyekat, dan ketidakpastian.

Kami harus jujur tentang itu. LFM2.5-VL-450M tidak hampir dengan Qwen 3.8 27B, dan larian ini tidak mewajarkan melayaninya sebagai pengganti umum untuk VLM frontier.

Ia juga bukan pengakhiran cerita LFM. Liquid AI secara eksplisit mengesyorkan penyesuaian halus mengikut kes penggunaan untuk kedua-dua checkpoint 450M dan 1.6B dan menerbitkan laluan penyesuaian halus terselia. Kami menguji model sedia ada. Kami belum menyesuaikan halusnya pada format tangkapan skrin WebBrain, keadaan kawalan, disiplin label tepat, pengesanan penyekat, atau tingkah laku "jangan meneka".

Itu menjadikan keputusan ini gambaran sebelum yang berguna. Set latihan khusus WebBrain boleh menyasarkan secara langsung kegagalan yang didedahkan penanda aras ini. Penyesuaian halus bukan jaminan, dan sebarang penambahbaikan mesti melepasi suite terpegun yang sama, tetapi keluarga LFM sangat praktikal untuk eksperimen ini kerana checkpointnya kecil dan secara eksplisit bertujuan untuk penyesuaian.

## Mengapa WebBrain masih menyertakan sandaran 450M

WebBrain tidak meminta model visi menjalankan keseluruhan agen. Perancang utama masih memilih alat, berhujah merentas sejarah, dan memutuskan apa untuk dilakukan seterusnya. Kebanyakan keadaan pelayar selalunya boleh dipulihkan daripada URL, teks halaman, DOM, pokok kebolehaksesan, dan hasil alat. Visi masuk apabila sumber itu tidak lengkap: kanvas, carta, keadaan terpilih, penyekat visual, semantik rosak, atau tangkapan skrin selepas perubahan keadaan penting.

Itu bermakna model visi setempat digunakan agak jarang. Kerjanya ialah menambah bukti visual apabila laluan pembacaan pelayar biasa tidak mencukupi.

Untuk peranan itu, LFM2.5-VL-450M mempunyai tiga kelebihan produk walaupun skor penanda aras ketatnya lemah:

- **Ia cukup kecil untuk sandaran dalam pelayar.** Pakej ONNX WebBrain ialah sekitar 770 MB dan berjalan melalui WebGPU pada sistem Chromium yang disokong.
- **Tangkapan skrin boleh kekal pada peranti.** Pemerhatian visual menjadi konteks teks untuk perancang terpilih dan bukan memerlukan muat naik imej jarak jauh.
- **Ia berkongsi keluarga dengan timbunan teks luar talian WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) menggunakan LFM2.5 2.6B untuk penjanaan teks setempat dan boleh melengkapkannya dengan pengambilan luar talian daripada indeks Wikipedia dan dokumen yang dipasang. Sidecar visi 450M memberikan timbunan setempat yang tahan itu sekumpulan mata yang ringkas.

Dalam senario luar talian atau rangkaian terjejas, perbandingan bukan sentiasa "450M versus API terbaik". Ia mungkin "450M versus tiada model visi langsung". Penanda aras memberitahu kami untuk mengekalkan dakwaannya sempit dan outputnya disokong; ia tidak memberitahu kami bahawa sandaran itu tiada nilai.

## Stack berpecah yang praktikal

Seni bina pilihan kami kekal modular:

1. Guna **Qwen 3.8 27B secara setempat** jika anda mempunyai perkakasan dan mahu rujukan multimodal persendirian yang kukuh.
2. Guna **API visi frontier** jika anda mengutamakan kualiti terurus dan menerima laluan data imej penyedia.
3. Atau pasangkan perancang teks sahaja yang murah—seperti [Laguna S 2.1 melalui OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark)—dengan sandaran LFM2.5-VL-450M setempat WebBrain.

Pilihan ketiga mudah dipandang rendah. Agen pelayar tidak perlu membeli panggilan berkemampuan imej untuk setiap pusingan perancangan apabila hanya segelintir keadaan memerlukan pemeriksaan piksel. Model teks murah boleh menjalankan gelung utama; sidecar setempat boleh mengisi jurang visual hanya apabila perlu.

WebBrain juga sedang mengusahakan laluan visi khusus model yang lebih besar. Checkpoint eksperimen untuk [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) dan [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) tersedia di halaman Hugging Face kami. Projek-projek itu bertujuan menjadikan model teks-dahuluan yang kukuh berguna secara natif pada tangkapan skrin dan bukan bergantung selamanya pada kapsyen kecil berasingan.

Pilihan Bonsai 27B semasa adalah berasingan daripada perbandingan ini. Ia laluan beta teks sahaja untuk timbunan setempat WebBrain, jadi ia tidak menggantikan sandaran visi dan tidak termasuk dalam jadual visi ini.

## Kesimpulan

Model kecil tidak menggantikan API frontier atau model setempat baharu seperti Qwen 3.8 27B. Memang bukan itu tugas mereka.

Qwen 3.8 27B ialah pilihan kualiti yang jelas dalam larian ini. Qwen 3.5 0.8B ialah model kecil paling mengejutkan dan wajar lebih banyak kerja, terutamanya jika kami boleh menjadikan integrasi pelayar/WebGPU-nya praktikal. LFM2.5-VL-1.6B ialah sasaran penyesuaian yang berguna. LFM2.5-VL-450M mempunyai kadar kejayaan ketat yang lemah hari ini, tetapi ia kekal kecil, persendirian, tersedia luar talian, dan mampu memulihkan bukti visual separa apabila alat pembacaan halaman biasa WebBrain tidak mencukupi.

Itulah maksud "ia berfungsi" di sini. Bukan bahawa model 450M menjadi model 27B, dan bukan bahawa satu kapsyen bertuah menjadikannya boleh dipercayai. Ia bermakna sistem boleh menyimpan visi mahal atau berat untuk kes yang memerlukannya, mengekalkan sandaran ringkas pada peranti, menyokong pemerhatiannya dengan bukti natif pelayar, dan meningkatkan checkpoint kecil melalui penyesuaian halus khusus tugas dari semasa ke semasa.

Tag: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
