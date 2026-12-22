---
title: >
  WebBrain 31 menghadirkan visi WebGPU offline ke model text-only
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 menambahkan visi offline opsional yang ditenagai WebGPU dan LFM2.5-VL-450M dari Liquid AI yang berukuran di bawah 1GB, memberi model text-only yang kuat sebuah lapisan visual lokal.
excerpt: >
  WebBrain 31.0.0 dapat menjalankan model visi ringan secara lokal melalui WebGPU, lalu meneruskan pengamatan visualnya ke perencana text-only asli. Ini membuat model murah seperti DeepSeek V4 Flash dan Laguna S 2.1 lebih mampu tanpa mengubahnya menjadi checkpoint multimodal yang lebih besar.
titleTag: >
  Visi WebGPU offline WebBrain 31 untuk model text-only - Blog WebBrain
ogTitle: >
  WebBrain 31 menghadirkan visi WebGPU offline ke model text-only
ogDescription: >
  LFM2.5-VL-450M dari Liquid AI yang berukuran di bawah 1GB memberi WebBrain lapisan visual lokal opsional sementara model teks asli pengguna tetap menjadi perencana.
twitterTitle: >
  WebBrain 31: visi WebGPU offline untuk model text-only
twitterDescription: >
  Lapisan visi lokal yang ringan berarti perencana text-only yang murah dapat memahami keadaan visual browser tanpa beralih ke checkpoint multimodal yang lebih besar.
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
  **WebBrain 31.0.0 menambahkan visi offline opsional yang ditenagai WebGPU.** Model ini menggunakan [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) dari Liquid AI, model visi-bahasa 450M parameter yang bobotnya di bawah satu gigabyte. Cukup kecil untuk dijalankan sebagai lapisan visual lokal di browser, namun cukup mampu untuk pemahaman tangkapan layar dan visual grounding yang dibutuhkan agen browser.
---

## Visi dari WebBrain, perencanaan dari model Anda

Bagian penting dari rancangan ini adalah bahwa model visi lokal tidak menggantikan model utama Anda.

WebBrain menggunakan LFM2.5-VL-450M untuk memeriksa keadaan visual browser—tangkapan layar, kontrol yang terlihat, hubungan tata letak, elemen yang terpilih, dialog, grafik, canvas, dan detail lain yang mungkin tidak muncul dalam teks halaman atau pohon aksesibilitas. Kemudian model itu mengubah pengamatan tersebut menjadi teks agar model utama dapat menalarnya.

Hal ini menciptakan pembagian kerja yang bersih:

1. **LFM2.5-VL-450M melihat halaman secara lokal.** Langkah visi berjalan melalui WebGPU di perangkat pengguna.
2. **WebBrain mengubah keadaan visual yang berguna menjadi konteks.** Perencana mendapatkan informasi yang dibutuhkannya tanpa memerlukan input gambar native.
3. **Model asli pengguna yang memutuskan apa yang harus dilakukan.** Checkpoint, setup penyajian, dan antarmuka text-only-nya dapat tetap tidak berubah.

Dengan kata lain, WebBrain menyediakan mata sementara model yang Anda pilih tetap menjadi otak.

## Seperti apa tampilannya di WebBrain 31

Di versi saat ini, pengaturannya ada di **Settings → Models → Vision**. Tab tersebut bernama Multimodal di WebBrain 31.0.0. Aktifkan **LFM2.5-VL local fallback** untuk menjalankan model ONNX di GPU Anda. Provider aktif terus menangani perencanaan dan pemanggilan tool; fallback di dalam browser membaca tangkapan layar secara lokal.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Pengaturan Multimodal Vision WebBrain 31.0.0 dengan LFM2.5-VL local fallback aktif" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 dengan LFM2.5-VL local fallback aktif. Tangkapan layar tetap di perangkat, sementara provider aktif asli tetap bertanggung jawab atas perencanaan dan pemanggilan tool.</figcaption>
</figure>

## Mengapa model visi sekecil ini sudah cukup

LFM2.5-VL-450M menggunakan tulang punggung bahasa 350M dengan encoder visi SigLIP2 berukuran 86M parameter. Model card dari Liquid AI melaporkan performa visi dunia nyata yang lebih kuat dibanding generasi LFM2-VL-450M sebelumnya, disertai peningkatan kepatuhan pada instruksi, pemahaman visual multibahasa, deteksi objek, dan prediksi bounding box.

Model ini memang tidak dimaksudkan untuk menggantikan perencana frontier, dan justru karena itu ia cocok dengan arsitektur ini. WebBrain membutuhkan model lokal untuk mengekstrak bukti visual yang berguna: teks apa yang terlihat, kontrol mana yang tampak terpilih, di mana dialog menghalangi halaman, apakah muncul status error, atau apa yang ditunjukkan grafik dan canvas. Model teks yang lebih besar dapat menangani perencanaan horizon yang lebih panjang, pemilihan tool, dan penalaran.

Paket ONNX yang digunakan WebBrain mengunduh sekitar 770 MB dari Hugging Face pada penggunaan pertama, lalu menyimpannya di cache lokal. Unduhan berjalan di latar belakang, jadi Anda dapat berpindah tab atau menutup Settings sementara unduhan berlanjut—cukup biarkan Chrome tetap terbuka. Setelah di-cache, model ini menyediakan visi tanpa mengirim tangkapan layar ke API visi jarak jauh. Jika perencana utama juga lokal, seluruh alur kerja WebBrain dapat tetap berada di perangkat.

## Ini membuat model text-only yang kuat jauh lebih berguna

Benchmark kami belakangan ini terus menunjuk pada peluang yang sama: beberapa hasil harga-performa terbaik datang dari model yang keterbatasan utamanya bukan kualitas perencanaan, melainkan tidak adanya input gambar.

Dalam [benchmark perencana tiga belas model terbaru kami](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash menempati peringkat pertama berdasarkan konsensus sesama atas aksi yang tepat**. Replay penuh 100 kasus berharga sekitar lima sen. Model ini cepat, murah, dan sangat kompetitif—tetapi text-only.

**[Poolside Laguna S 2.1 menunjukkan trade-off serupa di kelasnya.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Model ini mencapai 71% keselarasan dengan Sonnet dalam run perencana bernalar-tinggi yang kami minta, kembali dengan median 1,52 detik, dan replay 100 kasus berharga kurang dari tiga sen. MiniMax M3 mencetak skor empat poin lebih tinggi dalam uji beku itu, tetapi replay tersimpannya berharga $1.06. Rute Laguna melalui OpenRouter juga text-only.

Ini adalah sudut pandang benchmark yang berbeda, jadi persentasenya tidak boleh digabungkan menjadi satu peringkat. Yang penting adalah sinyal produk yang konsisten: DeepSeek V4 Flash dan Laguna S 2.1 sama-sama berperforma baik untuk kelas dan harganya masing-masing, sementara harganya jauh lebih murah dibanding sesama yang kuat. Bagi keduanya, visi adalah kemampuan yang jelas-jelas hilang.

Ketiadaan visi itu penting. Agen browser sering dapat bertindak dari URL, teks halaman, DOM, dan data aksesibilitas, tetapi beberapa informasi penentu hanya ada secara visual: antarmuka yang dirender di canvas, pohon aksesibilitas yang rusak, tab terpilih, tombol yang dinonaktifkan, target seret, grafik, atau keadaan akhir setelah sebuah aksi.

WebBrain 31 mengubah persamaan pemilihan model. Alih-alih berpindah dari model teks yang kuat dan murah ke varian multimodal yang lebih besar atau lebih mahal, pengguna dapat mempertahankan DeepSeek V4 Flash, Laguna S 2.1, atau model text-only lainnya yang asli, dan membiarkan WebBrain menyediakan konteks visual yang hilang secara lokal.

## Lebih murah, lebih privat, dan lebih fleksibel

Memisahkan visi dari perencanaan memiliki tiga keuntungan praktis:

- **Biaya lebih rendah.** Pemahaman visual tidak memerlukan pemanggilan gambar berbayar pada setiap tangkapan layar, dan pengguna dapat mempertahankan rute text-only yang murah untuk loop agen utama.
- **Lebih privat.** Ketika visi offline diaktifkan, tangkapan layar diproses di perangkat alih-alih diunggah ke provider visi. Jika perencananya jarak jauh, konteks teks normalnya tetap mengikuti jalur data provider tersebut; gambarnya sendiri tidak perlu.
- **Lebih banyak pilihan.** Pengguna tidak perlu menunggu fine-tune visi khusus atau berpindah dari model yang sudah berperforma baik untuk tugas mereka. Checkpoint teks asli yang tidak dimodifikasi dapat tetap dipakai.

Ini juga cara yang lebih berkelanjutan untuk meningkatkan WebBrain. Lapisan visual yang ringan dapat melayani banyak perencana berbeda, sehingga setiap rilis text-only yang kuat menjadi opsi agen browser yang lebih lengkap tanpa memerlukan tempelan multimodal baru untuk setiap model.

## Tersedia sekarang di WebBrain 31.0.0

Visi WebGPU offline bersifat opsional di WebBrain 31.0.0. Pengguna dengan dukungan browser dan perangkat yang kompatibel dapat mengaktifkan model lokal di **Settings → Models → Vision**, sementara konfigurasi visi lokal dan hosted yang ada tetap tersedia bagi mereka yang lebih menyukainya atau membutuhkan profil kemampuan yang berbeda.

Kami akan terus membagikan catatan kompatibilitas dan hasil visi WebBrain yang sesungguhnya seiring semakin banyaknya orang yang menggunakan fallback lokal.

Yang terpenting, terima kasih kepada **Liquid AI** yang telah membuat LFM2.5-VL-450M open source dan tersedia secara terbuka. Model visi yang mampu di bawah satu gigabyte itulah yang membuat arsitektur terpisah ini praktis, dan merilisnya di bawah LFM Open License memberi proyek seperti WebBrain fondasi untuk dibangun.

Tag: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
