---
title: >
  WebBrain Compass sudah aktif, dan inilah model lokal yang akan kami benchmark selanjutnya
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass kini sudah aktif di branch main terbaru, sehingga Anda bisa mencoba WebBrain tanpa menjalankan LLM lokal atau menggunakan API key sendiri. Rute hosted dibatasi jumlah permintaan, tetapi cukup untuk merasakan bagaimana browser agent bekerja. Selanjutnya: benchmark untuk VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B, dan Cohere North-Mini-Code 30B di berbagai kelas VRAM lokal yang praktis.
excerpt: >
  WebBrain Compass sudah aktif di branch main terbaru, yang berarti Anda bisa mencoba WebBrain tanpa LLM lokal atau akses API. Jumlah permintaannya terbatas, tetapi berguna untuk pandangan pertama. Kami juga menyiapkan set benchmark model lokal berikutnya berdasarkan kelas perangkat keras: VRAM 4-12GB, 12-24GB, dan 24-64GB.
titleTag: >
  WebBrain Compass sudah aktif, plus daftar benchmark model lokal berikutnya - Blog WebBrain
ogTitle: >
  WebBrain Compass sudah aktif, plus daftar benchmark model lokal berikutnya
ogDescription: >
  Coba WebBrain dari branch main terbaru tanpa LLM lokal atau API key, lalu ikuti benchmark kami berikutnya untuk model lokal praktis berdasarkan tingkat VRAM.
twitterTitle: >
  WebBrain Compass sudah aktif
twitterDescription: >
  Tidak perlu LLM lokal atau API key untuk pandangan pertama yang terbatas. Berikutnya: benchmark model lokal berdasarkan tingkat VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Dua pembaruan. Pertama: **WebBrain Compass kini sudah aktif** di branch `main` terbaru, sehingga Anda bisa mulai menggunakan WebBrain tanpa LLM lokal dan tanpa membawa akses API sendiri. Terbatas pada sejumlah kecil permintaan hosted, tetapi itu cukup untuk melihat loop produk, menguji alur browser-agent, dan memutuskan apakah Anda ingin menyambungkan model lokal atau berbasis API milik sendiri. Kedua: pass benchmark kami berikutnya akan berfokus pada model lokal terbaik untuk perangkat keras yang benar-benar dimiliki orang, dikelompokkan berdasarkan VRAM.
---

## WebBrain Compass sudah aktif

Selama ini, mencoba WebBrain secara serius berarti menyiapkan salah satu dari dua hal: server model lokal, atau API key untuk penyedia model hosted. Itu tetap setup terbaik untuk penggunaan berkelanjutan, tetapi terlalu banyak friksi untuk pandangan pertama.

Jalur cloud baru menghapus penghalang jalankan-pertama itu. Unduh dan pasang branch `main` terbaru dari [repo WebBrain GitHub](https://github.com/webbrain-one/webbrain), lalu jalankan WebBrain seperti biasa. Anda bisa menggunakan jalur WebBrain Compass bawaan untuk sejumlah terbatas permintaan tanpa mengonfigurasi LLM lokal atau penyedia API eksternal.

Ini tidak dimaksudkan sebagai tier hosted tanpa batas. Intinya lebih sederhana: Anda harus bisa memasang WebBrain, mencoba browser agent, dan melihat apakah alur kerjanya masuk akal sebelum menghabiskan waktu untuk setup model.

<div class="callout">
<strong>Jalur yang direkomendasikan:</strong> pasang dari branch <code>main</code> terbaru, coba permintaan WebBrain Compass yang terbatas terlebih dahulu, lalu beralih ke model lokal atau berbasis API ketika Anda siap untuk penggunaan yang lebih berat.
</div>

## Apa yang akan kami benchmark berikutnya

Set benchmark berikutnya berkaitan dengan deployment lokal yang praktis. "Model terbaik" bukan satu kategori. Model yang unggul di kartu 48GB mungkin tidak relevan bagi seseorang dengan GPU laptop, dan model mungil yang cukup cepat untuk terasa menyenangkan bisa jadi terlalu lemah untuk perencanaan browser-agent yang lebih sulit.

Jadi kami mengelompokkan kandidat berikutnya berdasarkan perkiraan kelas VRAM.

## VRAM 4GB hingga 12GB

| Model | Mengapa ada di daftar |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Ini adalah kandidat model kecil yang paling mungkin tampil melampaui kelasnya. Klaim dari komunitas sederhana: model ini mengalahkan model di sekitar kelas ukurannya dan menantang model yang jauh lebih besar, dengan versi sebelumnya sudah menunjukkan performa benchmark matematika yang kuat. Untuk WebBrain, pertanyaannya adalah apakah penalaran itu terbawa ke pemilihan tool dan kontrol browser. |

Hal berguna dari model 3B bukan hanya bahwa model itu muat. Model ini bisa cukup cepat untuk menjaga loop browser-agent terasa interaktif pada perangkat keras yang akan membuat model 12B+ menjengkelkan. Jika VibeThinker-3B bertahan dalam pemanggilan tool, model ini menjadi kandidat default yang serius untuk penggunaan lokal entry-level.

## VRAM 12GB hingga 24GB

| Model | Mengapa ada di daftar |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Dibangun di atas basis yang sudah kuat, disetel ke arah coding, refusal yang dikurangi, dan diterbitkan dengan target jendela konteks 262k. Jejak Fable membuatnya sangat menarik untuk kerja bergaya agent di mana model harus menyimpan state tugas yang panjang dan niat edit di memori. |

Ini mungkin tier paling penting bagi pengguna WebBrain dengan satu GPU konsumen. Coder 12B yang bagus bisa cukup besar untuk menalar halaman yang berantakan dan cukup kecil untuk dijalankan secara lokal tanpa mengubah setiap aksi menjadi waktu tunggu.

## VRAM 24GB hingga 64GB

| Model | Mengapa ada di daftar |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B sudah menjadi salah satu keluarga model lokal open yang paling fungsional untuk use case kami. Varian diffusion menarik karena orang melaporkan throughput yang sangat tinggi pada perangkat keras konsumen. Jika kecepatan itu bertahan sambil menjaga kualitas tool, hal itu bisa mengubah tradeoff agent lokal. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Model coding 30B baru dari lab yang secara konsisten serius soal kode dan retrieval. Ini adalah kandidat "dorong langit-langit coding lokal": bukan untuk setup terkecil, tetapi sangat layak diuji bagi pengguna yang menginginkan perencanaan lokal dan perilaku edit kode yang lebih kuat. |

Tier ini adalah tempat lokal mulai bersaing dengan rute model hosted kecil dalam hal kualitas sambil menjaga profil privasi dan latensi perangkat keras Anda sendiri. Pertanyaan benchmark bukan hanya "model mana yang mencetak skor tertinggi?" Tetapi juga "model mana yang memberi kualitas aksi terbaik per detik?"

## Apa yang tidak kami uji terlebih dahulu

Daftar rekomendasi 0xSero yang lebih luas juga menyebutkan GLM-5.2-REAP untuk setup multi-GPU yang sangat besar. Kami dengan sengaja mengecualikannya dari pass benchmark lokal WebBrain yang pertama ini.

Itu bukan penilaian terhadap modelnya. Itu keputusan cakupan. Ketika sebuah setup membutuhkan sesuatu seperti beberapa GPU workstation atau sistem kecil yang di-cluster, setup itu berhenti menjawab pertanyaan yang paling banyak ditanyakan pengguna WebBrain: apa yang harus saya jalankan secara lokal pada perangkat keras yang sudah saya miliki?

## Bagaimana kami akan memberi skor

Pass pertama akan menggunakan standar dasar yang sama seperti postingan browser-agent kami baru-baru ini: prompt dan skema tool yang dibekukan, pemilihan tool untuk aksi pertama, parseability, latensi, dan mode kegagalan. Kami peduli pada perilaku model yang bertahan saat bertemu loop browser yang sebenarnya, bukan sekadar klaim leaderboard.

Untuk setiap model, pertanyaan utamanya adalah:

- Apakah ia memanggil tool secara andal, atau kembali ke prosa asisten chat?
- Apakah ia memilih aksi browser pertama yang tepat?
- Apakah ia menghasilkan argumen yang bisa di-parse setiap saat?
- Apakah ia tetap cukup cepat sehingga agent masih terasa bisa digunakan?
- Apakah ia menolak kerja browser normal lebih sering dari yang seharusnya?

Jalur cloud memberi semua orang cara rendah friksi untuk mencoba WebBrain hari ini. Pass benchmark lokal seharusnya membuat keputusan berikutnya lebih jelas: ketika Anda siap melampaui permintaan hosted yang terbatas, model mana yang harus Anda jalankan pada perangkat keras Anda sendiri?
