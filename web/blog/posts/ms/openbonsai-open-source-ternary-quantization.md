---
title: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka untuk model kecil pada peranti
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai ialah rangka kerja sumber terbuka Apache-2.0 untuk kuantisasi terner, memampatkan model 9B seperti Qwen3.5-9B daripada 18 GB kepada ~2 GB pada satu RTX 5090.
excerpt: >
  Prism ML telah menunjukkan bahawa model 9B boleh dimuatkan dalam 2 GB dengan pemberat terner, tetapi saluran pemampatan tetap tertutup. OpenBonsai ialah resipi Apache-2.0 untuk menternerkan model dan fine-tune anda sendiri.
titleTag: >
  Memperkenalkan OpenBonsai: Kuantisasi Terner Sumber Terbuka - Blog WebBrain
ogTitle: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka untuk model pada peranti
ogDescription: >
  OpenBonsai membawa kuantisasi terner terbuka kepada AI setempat: mampatkan Qwen3.5-9B daripada ~18 GB kepada ~2 GB dalam 5 jam pada satu RTX 5090.
twitterTitle: >
  Memperkenalkan OpenBonsai: kuantisasi terner sumber terbuka
twitterDescription: >
  Mampatkan model 9B kepada ~2 GB dengan kuantisasi terner terbuka. OpenBonsai membolehkan anda menternerkan model dan fine-tune anda sendiri dengan keserasian Prism ML.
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
  **Matlamat jangka panjang kami untuk WebBrain ialah model WebGPU pada peranti yang berjalan di teras agen pelayar.** Eksperimen terkini dengan model gabungan visi-bahasa dan pembuatan keputusan — termasuk [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) dan [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — menunjukkan bahawa arkitektur ringkas semakin menghampiri. Tetapi melatih model kecil dari awal bukan satu-satunya jalan: mengecilkan model asas yang berkemampuan melalui kuantisasi terner membuka satu lagi laluan yang sama sekali berbeza.
---

## Separuh resipi terner yang hilang

Prism ML telah mendemonstrasikan apa yang mampu dicapai oleh kuantisasi terner melalui keluaran Ternary Bonsai-nya: membungkus model 9B ke dalam kira-kira 2 GB memori dengan mengehadkan pemberat kepada nilai terner `{-1, 0, +1}`.

Pemberat tersebut dikeluarkan secara terbuka, tetapi saluran pemampatan tetap di sebalik pintu tertutup. Anda boleh melakukan fine-tune pada checkpoint terner sedia ada, tetapi jika anda melatih model BF16 atau fine-tune khusus anda sendiri, tiada alat awam untuk memampatkannya kepada format yang sama. Perjalanan daripada kepersisan penuh kepada pemberat terner kekal sebagai kotak hitam propritari.

Itulah jurang yang kami berusaha untuk tutup.

## Mengalibrasi mengikut jejak penaakulan

Makalah terkini daripada Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) memberikan wawasan kunci.

Kuantisasi pasca-latihan tradisional menilai kepentingan pemberat merentasi korpus teks generik. Tetapi apabila model dimampatkan sehingga kepersisan terner, kalibrasi generik melarutkan laluan pengaktifan halus yang mengawal penaakulan langkah demi langkah. Wang et al. mencadangkan pendekatan berbeza: kalibrasi pemampatan menggunakan jejak penaakulan model itu sendiri.

Dengan menyaratkan kuantizer kepada pengaktifan dalaman yang dijana semasa penyelesaian masalah yang tulen, saluran tersebut melindungi pemberat yang menggerakkan pembuatan keputusan dan perancangan.

Kami melaksanakan dan mengulati pendekatan ini di makmal kami, menggunakan alir kerja agen autonomi untuk mempercepat gelung eksperimen.

## Apa yang diberikan oleh OpenBonsai

Hasilnya ialah **OpenBonsai**, rangka kerja Apache-2.0 yang memampatkan model BF16 dan fine-tune arbitari kepada pemberat terner yang serasi dengan runtime Prism ML.

Hasil awal pada perkakasan pengguna:

- **Qwen3.5-9B:** ~18 GB (BF16) dimampatkan kepada ~2 GB dalam format terner.
- **Runtime:** Keserasian drop-in terus dengan fork `llama.cpp` Prism ML.
- **Jejak perkakasan:** Pemampatan hujung-ke-hujung mengambil ~5 jam pada satu NVIDIA GeForce RTX 5090.
- **Kebolehalihan:** Saluran yang sama tepat memampatkan Qwen3-8B tanpa penyesuaian kod khusus arkitektur.

## Pratonton penyelidikan

Ini ialah pratonton penyelidikan, bukan produk siap. Walaupun model termampat menjana keluaran yang koheren pada sebahagian kecil daripada jejak memorinya, jurang kualiti yang boleh diukur kekal berbanding model asas tidak termampat dan keluaran propritari Prism ML.

Berbanding menyimpan saluran ini secara persendirian sehingga setiap penanda aras diselesaikan, kami menerbitkan kod, checkpoint pertama, dan log kegagalan kami. Repositori ini mendokumentasikan penanda aras, mod kegagalan yang diketahui, dan eksperimen kalibrasi yang tidak menjadi, memberikan komuniti garis asas konkrit untuk dibina.

## Sumber dan checkpoint

Rangka kerja dan checkpoint awal tersedia hari ini:

- 🤗 **Checkpoint model:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Kod & saluran:** [esokullu/openbonsai di GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Dokumentasi projek:** [openbonsai.org](https://openbonsai.org)

Jika anda meneroka kuantisasi ekstrem atau menjalankan agen pada perkakasan pinggir, cubalah ia. Pull request dan laporan replikasi dialu-alukan.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain
