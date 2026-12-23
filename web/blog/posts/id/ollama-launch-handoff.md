---
title: >
  WebBrain kini memiliki handoff peluncuran Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Handoff peluncuran Ollama yang baru dapat mengonfigurasi WebBrain untuk model Ollama lokal dari satu perintah terminal. Integrasi ini belum ada di Ollama upstream, tetapi sudah tersedia hari ini dari cabang esokullu/ollama sambil kami menuju integrasi resmi.
excerpt: >
  WebBrain kini dapat dikonfigurasi dari perintah peluncuran Ollama: pilih model lokal, buka halaman handoff WebBrain, konfirmasi prompt browser, dan ekstensi beralih ke Ollama secara otomatis. Ini belum ada di Ollama upstream, tetapi Anda bisa mencobanya dari cabang hari ini.
titleTag: >
  Pengumuman handoff peluncuran Ollama WebBrain - Blog WebBrain
ogTitle: >
  WebBrain kini memiliki handoff peluncuran Ollama
ogDescription: >
  Coba handoff WebBrain yang baru dari cabang fork Ollama sambil kami menuju integrasi Ollama upstream.
twitterTitle: >
  WebBrain kini memiliki handoff peluncuran Ollama
twitterDescription: >
  Satu perintah dapat menyerahkan model Ollama lokal ke WebBrain dan mengaktifkannya di ekstensi browser.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  Kami memiliki handoff WebBrain pertama yang berfungsi untuk **Ollama launch**. Dari build Ollama lokal, Anda dapat menjalankan satu perintah, memilih model, menyetujui prompt browser WebBrain, dan WebBrain akan mengalihkan penyedia lokalnya ke model Ollama tersebut. Ini belum terintegrasi ke Ollama upstream. Untuk saat ini, Anda dapat menginstalnya dari [cabang codex/ollama-webbrain-launch-handoff dari esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Kami berharap Ollama akan mengintegrasikannya secara upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Logo WebBrain, sebuah hati, dan logo Ollama untuk pengumuman handoff peluncuran">
  <figcaption>WebBrain kini dapat menerima detail penyiapan Ollama lokal dari perintah peluncuran Ollama.</figcaption>
</figure>

## Apa yang dilakukan handoff ini

WebBrain sudah mendukung Ollama sebagai penyedia OpenAI-compatible lokal. Handoff baru ini menghilangkan friksi halaman pengaturan di sekitar penyiapan tersebut.

Alih-alih membuka pengaturan WebBrain, mengetik base URL lokal, memilih model, dan memeriksa context window secara manual, Ollama dapat membuka URL peluncuran WebBrain dengan nilai-nilai yang tepat sudah terlampir:

- model Ollama yang dipilih
- base URL OpenAI-compatible lokal, seperti `http://127.0.0.1:11434/v1`
- context window yang terdeteksi
- penanda sumber agar WebBrain tahu bahwa ini berasal dari Ollama

WebBrain kemudian meminta satu konfirmasi browser sebelum memperbarui penyedia Ollama lokal dan mengaktifkannya.

## Coba dari branch

Integrasi ini bukan bagian dari build Ollama upstream resmi pada saat postingan ini dibuat. Untuk mencobanya sekarang, build dari branch:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Jalankan Ollama dengan origins ekstensi browser diizinkan. Ini diperlukan karena WebBrain berjalan dari origin `chrome-extension://` atau `moz-extension://`, dan Ollama melindungi HTTP API lokalnya dengan allowlist origin:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Kemudian, di terminal lain:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Anda akan melihat output seperti ini:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Seperti apa tampilannya

URL peluncuran membuka WebBrain dan bertanya apakah akan mengonfigurasi ekstensi untuk model Ollama yang dipilih.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Dialog konfirmasi WebBrain untuk mengonfigurasi model Ollama qwen3.5:9b">
  <figcaption>WebBrain menerima model, URL penyedia, dan context window dari handoff peluncuran Ollama.</figcaption>
</figure>

Setelah konfirmasi, WebBrain menampilkan pesan keberhasilan di halaman.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Pesan keberhasilan konfigurasi WebBrain setelah menerima handoff Ollama">
  <figcaption>Ekstensi mengonfirmasi bahwa model Ollama telah terkonfigurasi dan siap.</figcaption>
</figure>

Buka panel WebBrain dan penyedia aktif kini `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Panel samping WebBrain menggunakan penyedia lokal Ollama saat merespons">
  <figcaption>WebBrain menggunakan penyedia Ollama lokal dari panel samping.</figcaption>
</figure>

Lalu model merespons dari server Ollama lokal Anda.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Panel samping WebBrain yang menampilkan respons dari model Ollama qwen3.5:9b lokal">
  <figcaption>Model Ollama lokal menjawab di dalam WebBrain setelah handoff.</figcaption>
</figure>

## Mengapa ini penting

Agen browser lokal harus terasa lokal sampai ke akar-akarnya. Jika Anda sudah memasang model Ollama, WebBrain tidak seharusnya membuat Anda menyalin URL penyedia atau mencocokkan nama model secara manual. Handoff ini menjadikan Ollama tempat Anda memilih model dan WebBrain tempat Anda menggunakannya di browser.

Ini juga loop open-source yang lebih baik: Ollama menyajikan model, WebBrain mengendalikan browser, dan pengguna tetap dapat memeriksa serta meng-host kedua bagian tersebut sendiri.

Implementasi saat ini berada di [branch codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Kami berharap ini dapat masuk ke Ollama resmi sehingga penyiapan WebBrain menjadi jalur normal `ollama launch webbrain --model ...` bagi semua orang.
