---
title: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka untuk model kecil di perangkat
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai adalah kerangka kerja sumber terbuka berlisensi Apache-2.0 untuk kuantisasi terner, yang memampatkan model 9B seperti Qwen3.5-9B dari 18 GB menjadi ~2 GB pada satu RTX 5090.
excerpt: >
  Prism ML menunjukkan bahwa model 9B bisa dimuat ke dalam 2 GB dengan bobot terner, tetapi pipeline pemampatannya tetap tertutup. OpenBonsai adalah resep Apache-2.0 untuk menernerisasi model dan fine-tune Anda sendiri.
titleTag: >
  Memperkenalkan OpenBonsai: Kuantisasi Terner Sumber Terbuka - Blog WebBrain
ogTitle: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka untuk model di perangkat
ogDescription: >
  OpenBonsai menghadirkan kuantisasi terner terbuka untuk AI lokal: mampatkan Qwen3.5-9B dari ~18 GB menjadi ~2 GB dalam 5 jam pada satu RTX 5090.
twitterTitle: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka
twitterDescription: >
  Mampatkan model 9B menjadi ~2 GB dengan kuantisasi terner terbuka. OpenBonsai memungkinkan Anda menernerisasi model dan fine-tune Anda sendiri dengan kompatibilitas Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Target jangka panjang kami untuk WebBrain adalah model WebGPU di perangkat yang berjalan di inti agen browser.** Eksperimen terbaru dengan model gabungan visi-bahasa dan pengambilan keputusan — termasuk [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) dan [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — menunjukkan bahwa arsitektur ringkas semakin mendekati. Tetapi melatih model kecil dari awal bukan satu-satunya jalan: mengecilkan model fondasi yang mumpuni melalui kuantisasi terner membuka rute yang sepenuhnya berbeda.
---

## Bagian yang hilang dari resep terner

Prism ML telah mendemonstrasikan apa yang bisa dicapai kuantisasi terner melalui rilis-rilis Ternary Bonsai-nya: mengemas model 9B ke dalam sekitar 2 GB memori dengan membatasi bobot pada nilai terner `{-1, 0, +1}`.

Bobotnya dirilis secara terbuka, tetapi pipeline pemampatannya tetap di balik pintu tertutup. Anda bisa melakukan fine-tune pada checkpoint terner yang sudah ada, tetapi jika Anda melatih model BF16 atau fine-tune khusus Anda sendiri, tidak ada alat publik untuk memampatkannya ke format yang sama. Perjalanan dari presisi penuh turun ke bobot terner tetap menjadi kotak hitam proprietary.

Itulah celah yang kami bertekad untuk tutup.

## Kalibrasi terhadap jejak penalaran

Makalah terbaru dari Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) memberikan wawasan kunci.

Kuantisasi pasca-pelatihan tradisional mengevaluasi pentingnya bobot di seluruh korpus teks generik. Tetapi ketika sebuah model dimampatkan hingga presisi terner, kalibrasi generik melarutkan jalur aktivasi halus yang mengatur penalaran langkah demi langkah. Wang et al. mengusulkan pendekatan berbeda: kalibrasi pemampatan menggunakan jejak penalaran model itu sendiri.

Dengan mengkondisikan kuantizer pada aktivasi internal yang dihasilkan selama pemecahan masalah yang sesungguhnya, pipeline tersebut melindungi bobot yang menggerakkan pengambilan keputusan dan perencanaan.

Kami menerapkan dan mengiterasi pendekatan ini di lab kami, menggunakan alur kerja agen otonom untuk mempercepat loop eksperimental.

## Apa yang ditawarkan OpenBonsai

Hasilnya adalah **OpenBonsai**, kerangka kerja Apache-2.0 yang memampatkan model BF16 dan fine-tune apa pun menjadi bobot terner yang kompatibel dengan runtime Prism ML.

Hasil awal pada perangkat keras konsumen:

- **Qwen3.5-9B:** ~18 GB (BF16) dimampatkan menjadi ~2 GB dalam format terner.
- **Runtime:** Kompatibilitas drop-in langsung dengan fork `llama.cpp` Prism ML.
- **Jejak perangkat keras:** Pemampatan end-to-end membutuhkan ~5 jam pada satu NVIDIA GeForce RTX 5090.
- **Portabilitas:** Pipeline yang sama persis memampatkan Qwen3-8B tanpa penyesuaian kode khusus arsitektur.

## Pratinjau riset

Ini adalah pratinjau riset, bukan produk jadi. Sementara model-model yang dimampatkan menghasilkan keluaran yang koheren dengan hanya sebagian kecil dari jejak memorinya, selisih kualitas yang terukur tetap ada ketika dibandingkan dengan model dasar yang tidak dimampatkan dan rilis-rilis proprietary Prism ML.

Alih-alih menjaga pipeline tetap privat sampai setiap benchmark terpecahkan, kami menerbitkan kode, checkpoint pertama, dan log kegagalan kami. Repositori ini mendokumentasikan benchmark, mode kegagalan yang diketahui, dan eksperimen kalibrasi yang tidak berhasil, memberi komunitas baseline konkret untuk dibangun.

## Sumber daya dan checkpoint

Kerangka kerja dan checkpoint awal tersedia hari ini:

- 🤗 **Checkpoint model:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Kode & pipeline:** [esokullu/openbonsai di GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Dokumentasi proyek:** [openbonsai.org](https://openbonsai.org)

Jika Anda sedang menjelajahi kuantisasi ekstrem atau menjalankan agen di perangkat edge, coba gunakan. Pull request dan laporan replikasi disambut.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
