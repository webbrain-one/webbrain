---
title: >
  WebBrain kini mempunyai handoff pelancaran Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Satu handoff pelancaran Ollama baharu boleh mengkonfigurasi WebBrain untuk model Ollama setempat daripada satu arahan terminal. Integrasi ini belum terdapat dalam Ollama upstream, tetapi tersedia hari ini daripada cabang esokullu/ollama sementara kami menuju integrasi rasmi.
excerpt: >
  WebBrain kini boleh dikonfigurasi daripada arahan pelancaran Ollama: pilih model setempat, buka halaman handoff WebBrain, sahkan geseran pelayar, dan sambungan akan beralih ke Ollama secara automatik. Ia belum ada dalam Ollama upstream, tetapi anda boleh mencubanya daripada cabang hari ini.
titleTag: >
  Pengumuman handoff pelancaran Ollama WebBrain - Blog WebBrain
ogTitle: >
  WebBrain kini mempunyai handoff pelancaran Ollama
ogDescription: >
  Cuba handoff WebBrain baharu daripada cabang fork Ollama sementara kami menuju integrasi Ollama upstream.
twitterTitle: >
  WebBrain kini mempunyai handoff pelancaran Ollama
twitterDescription: >
  Satu arahan boleh menyerahkan model Ollama setempat kepada WebBrain dan menjadikannya aktif dalam sambungan pelayar.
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
  Kami mempunyai handoff WebBrain pertama yang berfungsi untuk **Ollama launch**. Daripada binaan Ollama setempat, anda boleh menjalankan satu arahan, memilih model, meluluskan geseran pelayar WebBrain, dan WebBrain akan menukar penyedia setempatnya kepada model Ollama itu. Ini belum disepadukan dalam Ollama upstream. Buat masa ini, anda boleh memasangnya daripada [cabang codex/ollama-webbrain-launch-handoff esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Kami berharap Ollama akan menyepadukannya secara upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Logo WebBrain, sebuah hati, dan logo Ollama untuk pengumuman handoff pelancaran">
  <figcaption>WebBrain kini boleh menerima butiran persediaan Ollama setempat daripada arahan pelancaran Ollama.</figcaption>
</figure>

## Apa yang dilakukan handoff ini

WebBrain sudah menyokong Ollama sebagai penyedia serasi OpenAI setempat. Handoff baharu ini menghilangkan geserkan halaman tetapan dalam persediaan tersebut.

Daripada membuka tetapan WebBrain, menaip URL asas setempat, memilih model dan memeriksa tetingkap konteks secara manual, Ollama boleh membuka URL pelancaran WebBrain dengan nilai yang betul sudah dilampirkan:

- model Ollama yang dipilih
- URL asas serasi OpenAI setempat, seperti `http://127.0.0.1:11434/v1`
- tetingkap konteks yang dikesan
- penanda sumber supaya WebBrain tahu ini datang daripada Ollama

WebBrain kemudian meminta satu pengesahan pelayar sebelum mengemas kini penyedia Ollama setempat dan menjadikannya aktif.

## Cuba daripada cabang

Integrasi ini bukan sebahagian daripada binaan Ollama upstream rasmi pada masa siaran ini ditulis. Untuk mencubanya sekarang, bina daripada cabang:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Mulakan Ollama dengan origin sambungan pelayar dibenarkan. Ini diperlukan kerana WebBrain berjalan daripada origin `chrome-extension://` atau `moz-extension://`, dan Ollama melindungi API HTTP setempatnya dengan senarai putih origin:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Kemudian, dalam terminal lain:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Anda sepatutnya melihat output seperti ini:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Rupanya

URL pelancaran membuka WebBrain dan bertanya sama ada untuk mengkonfigurasi sambungan bagi model Ollama yang dipilih.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Dialog pengesahan WebBrain untuk mengkonfigurasi model Ollama qwen3.5:9b">
  <figcaption>WebBrain menerima model, URL penyedia, dan tetingkap konteks daripada handoff pelancaran Ollama.</figcaption>
</figure>

Selepas pengesahan, WebBrain menunjukkan mesej kejayaan pada halaman.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Mesej kejayaan konfigurasi WebBrain selepas menerima handoff Ollama">
  <figcaption>Sambungan mengesahkan bahawa model Ollama telah dikonfigurasi dan bersedia.</figcaption>
</figure>

Buka panel WebBrain dan penyedia aktif kini `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Panel sisi WebBrain menggunakan penyedia setempat Ollama semasa menjawab">
  <figcaption>WebBrain menggunakan penyedia Ollama setempat daripada panel sisi.</figcaption>
</figure>

Kemudian model itu menjawab daripada pelayan Ollama setempat anda.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Panel sisi WebBrain menunjukkan jawapan daripada model Ollama qwen3.5:9b setempat">
  <figcaption>Model Ollama setempat menjawab di dalam WebBrain selepas handoff.</figcaption>
</figure>

## Kenapa ini penting

Ejen pelayar setempat perlu terasa setempat sepenuhnya. Jika anda sudah memasang model Ollama, WebBrain tidak seharusnya memaksa anda menyalin URL penyedia atau memadankan nama model secara manual. Handoff ini menjadikan Ollama tempat anda memilih model dan WebBrain tempat anda menggunakannya dalam pelayar.

Ini juga kitaran sumber terbuka yang lebih baik: Ollama menyediakan model, WebBrain mengawal pelayar, dan pengguna mengekalkan kedua-dua bahagian boleh diperiksa dan boleh dihoskan sendiri.

Pelaksanaan semasa berada pada [cabang codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Kami berharap ia dapat menuju ke Ollama sebenar supaya persediaan WebBrain menjadi laluan biasa `ollama launch webbrain --model ...` untuk semua orang.
