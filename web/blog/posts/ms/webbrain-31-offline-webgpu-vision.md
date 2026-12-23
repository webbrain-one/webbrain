---
title: >
  WebBrain 31 membawa visi WebGPU luar talian kepada model teks sahaja
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 menambah visi luar talian pilihan yang dikuasakan oleh WebGPU dan LFM2.5-VL-450M bawah 1GB daripada Liquid AI, memberikan model teks sahaja yang kukuh satu lapisan visual setempat.
excerpt: >
  WebBrain 31.0.0 boleh menjalankan model visi ringan secara setempat melalui WebGPU, kemudian menghantar pemerhatian visualnya kepada perancang teks sahaja yang asal. Itu menjadikan model murah seperti DeepSeek V4 Flash dan Laguna S 2.1 lebih berkemampuan tanpa menukarnya kepada checkpoint multimodal yang lebih besar.
titleTag: >
  Visi WebGPU luar talian WebBrain 31 untuk model teks sahaja - Blog WebBrain
ogTitle: >
  WebBrain 31 membawa visi WebGPU luar talian kepada model teks sahaja
ogDescription: >
  LFM2.5-VL-450M bawah 1GB daripada Liquid AI memberikan WebBrain satu lapisan visual setempat pilihan, manakala model teks asal pengguna kekal sebagai perancang.
twitterTitle: >
  WebBrain 31: visi WebGPU luar talian untuk model teks sahaja
twitterDescription: >
  Lapisan visual setempat yang ringan bermakna perancang teks sahaja yang murah boleh memahami keadaan pelayar secara visual tanpa bertukar kepada checkpoint multimodal yang lebih besar.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 menambah visi luar talian pilihan yang dikuasakan oleh WebGPU.** Ia menggunakan [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) daripada Liquid AI, model bahasa-visi 450M parameter yang pemberatnya bawah satu gigabyte. Ia cukup kecil untuk dijalankan sebagai lapisan visual setempat dalam pelayar, namun cukup berkemampuan untuk pemahaman tangkapan layar dan penanjaran visual yang diperlukan oleh agen pelayar.
---

## Visi daripada WebBrain, perancangan daripada model anda

Bahagian penting reka bentuk ini ialah model visi setempat tidak menggantikan model utama anda.

WebBrain menggunakan LFM2.5-VL-450M untuk memeriksa keadaan pelayar yang bersifat visual—tangkapan layar, kawalan yang kelihatan, hubungan susun atur, elemen terpilih, dialog, carta, kanvas, dan butiran lain yang mungkin tidak muncul dalam teks halaman atau pokok kebolehcapaian. Ia kemudian menukar pemerhatian itu kepada teks untuk difikirkan oleh model utama.

Itu mewujudkan pembahagian kerja yang kemas:

1. **LFM2.5-VL-450M melihat halaman secara setempat.** Langkah visi dijalankan melalui WebGPU pada peranti pengguna.
2. **WebBrain menukar keadaan visual yang berguna kepada konteks.** Perancang memperoleh maklumat yang diperlukan tanpa memerlukan input imej natif.
3. **Model asal pengguna memutuskan apa yang perlu dilakukan.** Checkpoint, persediaan perkhidmatan, dan antara muka teks sahajanya boleh kekal tidak berubah.

Dengan kata lain, WebBrain membekalkan mata manakala model yang anda pilih kekal sebagai otak.

## Apa yang terlihat dalam WebBrain 31

Dalam versi semasa, tetapan ini berada di bawah **Tetapan → Model → Visi**. Tab itu dinamakan Multimodal dalam WebBrain 31.0.0. Dayakan **fallback setempat LFM2.5-VL** untuk menjalankan model ONNX pada GPU anda. Pembekal aktif terus mengendalikan perancangan dan panggilan alat; fallback dalam pelayar membaca tangkapan layar secara setempat.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Tetapan Visi Multimodal WebBrain 31.0.0 dengan fallback setempat LFM2.5-VL didayakan" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 dengan fallback setempat LFM2.5-VL didayakan. Tangkapan layar kekal pada peranti, manakala pembekal aktif asal kekal bertanggungjawab untuk perancangan dan panggilan alat.</figcaption>
</figure>

## Mengapa model visi sekecil ini memadai

LFM2.5-VL-450M menggunakan tulang belakang bahasa 350M dengan pengekod visi SigLIP2 86M parameter. Kad model Liquid AI melaporkan prestasi visi dunia sebenar yang lebih kukuh berbanding generasi LFM2-VL-450M sebelumnya, bersama peningkatan dalam mengikut arahan, pemahaman visual berbilang bahasa, pengesanan objek, dan ramalan kotak sempadan.

Ia tidak bertujuan menggantikan perancang barisan hadapan, dan itulah sebabnya ia sesuai dengan seni bina ini. WebBrain memerlukan model setempat untuk mengekstrak bukti visual yang berguna: teks apa yang kelihatan, kawalan mana yang kelihatan terpilih, di mana dialog menyekat halaman, sama ada keadaan ralat muncul, atau apa yang ditunjukkan oleh carta dan kanvas. Model teks yang lebih besar boleh mengendalikan perancangan jangka lebih panjang, pemilihan alat, dan penalaran.

Pakej ONNX yang digunakan WebBrain memuat turun kira-kira 770 MB daripada Hugging Face pada penggunaan pertama, kemudian menyimpannya dalam cache setempat. Muat turun itu berjalan di latar belakang, jadi anda boleh menukar tab atau menutup Tetapan sementara ia berterusan—cuma biarkan Chrome terbuka. Sebaik sahaja disimpan dalam cache, ia menyediakan visi tanpa menghantar tangkapan layar ke API visi jarak jauh. Jika perancang utama setempat juga, keseluruhan aliran kerja WebBrain boleh kekal pada peranti.

## Ini menjadikan model teks sahaja yang kukuh jauh lebih berguna

Penanda aras kami terkini terus menunjukkan peluang yang sama: sebahagian hasil harga-prestasi terbaik datang daripada model yang had utamanya bukan kualiti perancangan, tetapi ketiadaan input imej.

Dalam [penanda aras perancang tiga belas model terkini kami](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash menduduki tempat pertama berdasarkan konsensus rakan sebaya untuk tindakan tepat**. Replay penuh 100 kes menelan kos kira-kira lima sen. Ia pantas, murah, dan sangat kompetitif—tetapi teks sahaja.

**[Poolside Laguna S 2.1 menunjukkan pertukaran serupa dalam kelasnya.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Ia mencapai penjajaran Sonnet 71% dalam larian perancang penalaran tinggi yang kami minta, kembali pada median 1.52 detik, dan replay 100 kes menelan kos kurang daripada tiga sen. MiniMax M3 memperoleh empat mata lebih tinggi dalam ujian beku itu, tetapi replay tersimpanya berharga $1.06. Laluan OpenRouter Laguna juga teks sahaja.

Ini ialah pandangan penanda aras yang berbeza, jadi peratusan tidak boleh digabungkan menjadi satu kedudukan. Isyarat produk yang konsisten ialah yang penting: DeepSeek V4 Flash dan Laguna S 2.1 kedua-duanya berprestasi baik untuk kelas dan harga masing-masing, sambil menelan kos jauh lebih rendah daripada rakan sebaya yang kukuh. Bagi kedua-duanya, visi ialah keupayaan yang ketiadaannya mencolok.

Kekurangan visi itu penting. Agen pelayar sering boleh bertindak daripada URL, teks halaman, DOM, dan data kebolehcapaian, tetapi sebahagian maklumat menentukan wujud secara visual sahaja: antara muka yang digambar pada kanvas, pokok kebolehcapaian rosak, tab terpilih, butang dilumpuhkan, sasaran seret, carta, atau keadaan akhir selepas satu tindakan.

WebBrain 31 mengubah persamaan pemilihan model. Daripada beralih daripada model teks yang kukuh dan murah kepada varian multimodal yang lebih besar atau lebih mahal, pengguna boleh mengekalkan DeepSeek V4 Flash, Laguna S 2.1, atau model teks sahaja lain yang asal, dan membiarkan WebBrain membekalkan konteks visual yang hilang secara setempat.

## Lebih murah, lebih privasi, dan lebih fleksibel

Memisahkan visi daripada perancangan ada tiga kelebihan praktikal:

- **Kos lebih rendah.** Pemahaman visual tidak memerlukan panggilan imej berbayar pada setiap tangkapan layar, dan pengguna boleh mengekalkan laluan teks sahaja yang murah untuk gelung agen utama.
- **Lebih privasi.** Apabila visi luar talian didayakan, tangkapan layar diproses pada peranti dan bukannya dimuat naik ke pembekal visi. Jika perancang itu jarak jauh, konteks teks biasa masih mengikuti laluan data pembekal itu; imej itu sendiri tidak perlu.
- **Lebih banyak pilihan.** Pengguna tidak perlu menunggu fine-tune visi khas atau beralih daripada model yang sudah berprestasi baik untuk tugas mereka. Checkpoint teks asal yang tidak diubah boleh kekal di tempatnya.

Ini juga cara yang lebih mapan untuk menambah baik WebBrain. Lapisan visual yang ringan boleh berkhidmat kepada banyak perancang berbeza, jadi setiap rilis teks sahaja yang kukuh menjadi pilihan agen pelayar yang lebih lengkap tanpa memerlukan cantuman multimodal baharu untuk setiap model.

## Tersedia sekarang dalam WebBrain 31.0.0

Visi WebGPU luar talian adalah pilihan dalam WebBrain 31.0.0. Pengguna dengan sokongan pelayar dan peranti yang serasi boleh mendayakan model setempat di bawah **Tetapan → Model → Visi**, manakala konfigurasi visi setempat dan hosting yang sedia ada kekal tersedia untuk orang yang lebih menyukainya atau memerlukan profil keupayaan yang berbeza.

Kami akan terus berkongsi nota keserasian dan hasil visi WebBrain sebenar apabila lebih ramai orang menggunakan fallback setempat.

Paling utama, terima kasih kepada **Liquid AI** kerana menjadikan LFM2.5-VL-450M sumber terbuka dan tersedia secara terbuka. Model visi berkemampuan di bawah satu gigabyte ialah yang menjadikan seni bina berpecah ini praktikal, dan merilisnya di bawah LFM Open License memberikan projek seperti WebBrain satu asas untuk dibina.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
