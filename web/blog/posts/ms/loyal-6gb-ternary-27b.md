---
title: >
  Loyal 6GB: model ternari 27B dalam 6.16 GB untuk perancang setempat
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI melancarkan Loyal 6GB pada 16 Disember 2026: model ternari 26.90B yang dibina di atas Qwen3.8-27B dan dimuatkan dalam satu fail GGUF 6.16 GB. Konteks penuh 262K, pemikiran, dan panggilan alat — dengan penanda aras vendor yang mengatasi kedua-dua model asas 16-bit dan Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB memadatkan model berasaskan Qwen3.8 27B ke dalam satu fail 6.16 GB dengan pemberat ternari, mengekalkan tetingkap konteks penuh 262K serta pemikiran dan panggilan alat. Skor yang dilaporkan vendor mendahului Ternary Bonsai 2.5 dalam pematuhan arahan dan panggilan alat. Kekurangannya: ia memerlukan binaan llama.cpp yang ditampal, dan belum ada penanda aras bebas setakat ini.
titleTag: >
  Loyal 6GB: model ternari 27B dalam 6.16 GB - Blog WebBrain
ogTitle: >
  Loyal 6GB: model ternari 27B dalam 6.16 GB untuk perancang setempat
ogDescription: >
  Titik semak pertama Loyal AI menukar Qwen3.8-27B kepada ternari dalam GGUF 6.16 GB dengan konteks penuh 262K, pemikiran, dan panggilan alat yang kekal utuh. Penanda aras vendor mengatasi Bonsai 2.5; pengesahan bebas masih belum tersedia.
twitterTitle: >
  Loyal 6GB: model ternari 27B dalam 6.16 GB
twitterDescription: >
  Loyal AI menukarkan Qwen3.8-27B kepada ternari dalam GGUF 6.16 GB — konteks 262K, pemikiran, panggilan alat. Skor vendor mendahului Bonsai 2.5; belum ada penanda aras bebas.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI melancarkan [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) di Hugging Face pada 16 Disember 2026, dan sejak itu ia terus mendaki carta sohor kini — kira-kira 265,000 muat turun dan 650 tanda suka dalam masa lima hari. Ringkasnya: model berparameter 26.90B yang dibina di atas Qwen3.8-27B, dengan hampir setiap pemberat disimpan sebagai `-1`, `0`, atau `+1`, dipadatkan ke dalam satu fail GGUF 6.16 GB — 8.7 kali lebih kecil daripada model yang sama pada 16 bit (53.8 GB). Ia mengekalkan tetingkap konteks penuh 262K, berfikir sebelum menjawab, dan memanggil alat, serta penanda aras yang dilaporkan vendor mengatasi kedua-dua model asas 16-bit dan Ternary Bonsai 2.5 27B daripada Prism ML dalam pematuhan arahan dan panggilan alat. Bagi sesiapa yang menjalankan perancang setempat pada GPU 16 GB, ini ialah pencabar terbaharu dalam niche ternari 27B yang telah kami pantau.

## Apa itu Loyal 6GB

Loyal 6GB ialah titik semak pertama daripada [Loyal AI](https://loyal.ai/) (gambaran keseluruhan model di loyal.ai/6gb), dan kad modelnya menyatakan dengan jelas bahawa ia masih dalam proses pembangunan: "Ini ialah titik semak pertama Loyal 6GB. Kami masih melatihnya." Kedudukannya ialah AI setempat pembantu peribadi — mematuhi arahan, memanggil alat yang tepat, menyelesaikan tugas hingga tamat — dengan hujah privasi dinyatakan secara terus terang: apa yang anda tanya kekal pada mesin anda.

Tiga keupayaan penting untuk kerja ejen semuanya hadir dalam satu titik semak ini:

- **Konteks penuh 262,144 token** — pemampatan ternari tidak memendekkan tetingkap konteks.
- **Pemikiran diaktifkan secara lalai** — output penaakulan boleh dinyahaktifkan bagi setiap permintaan dengan `chat_template_kwargs: {"enable_thinking": false}`.
- **Panggilan alat** — panggilan fungsi serasi OpenAI melalui llama-server, dengan presence penalty yang disyorkan sebanyak 1.5 untuk perbualan yang banyak menggunakan alat.

## Seni bina: Qwen3.8-27B ternari

[Kad model](https://huggingface.co/LoyalAI/loyal-6gb) menerangkan model ini sebagai Transformer kelas 27B padat yang dibina di atas [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), menggunakan "perhatian linear dan penuh hibrid". Skim ternari mengehadkan pemberat penyahkod kepada `{-1, 0, +1}`; jadual fail pada kad tersebut memberikan susun atur tepatnya:

| Komponen | Format | Saiz |
| --- | --- | --- |
| Pemberat penyahkod | ternary (TQ1_0) | 5.13 GB |
| Kepala output | Q3_K | 0.55 GB |
| Pembenaman token | Q2_K | 0.42 GB |
| **Jumlah fail** | `loyal-6gb.gguf` | **6.16 GB** (6,163,839,520 bait) |

Keseluruhan model — pemberat, penoken, dan templat sembang — ialah satu fail GGUF dengan SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (diterbitkan dalam `SHA256SUMS`). Memandangkan pemberatnya sendiri mengambil 6.16 GB, kad 16 GB mengekalkan kira-kira 9 GB ruang lebihan untuk cache KV — mencukupi untuk menjalankan konteks panjang tanpa membahagikan model. Kad tersebut menyatakan anda juga boleh menjalankannya menggunakan CPU sahaja dengan `--gpu-layers 0`.

## Masa jalan: llama.cpp yang ditampal diperlukan

Ini ialah kaveat penggunaan yang utama. Pemberat ternari disimpan dalam **asas berputar (rotated basis)**, jadi fail ini tidak berjalan pada llama.cpp asal. Anda mesti membina llama.cpp pada komit yang disemat `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` dan menggunakan `runtime/llama-cpp-explicit-post.patch` daripada repo model, kemudian jalankan dengan:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Itu memberikan API serasi OpenAI pada `http://127.0.0.1:8080/v1`. Resipi pensampelan datang terus daripada kad model; presence penalty menghalang model daripada mengubah nama atau kod yang mesti diulangnya dengan tepat, dan boleh diturunkan ke arah 0 apabila hal itu berlaku.

## Penanda aras: dilaporkan vendor, dan sangat kukuh

Semua nombor di bawah ialah angka Loyal AI sendiri daripada kad model, bersebelahan dua titik rujukan: Qwen3.8-27B pada 16-bit penuh dan Ternary Bonsai 2.5 27B daripada Prism ML (model ternari 27B lain yang dibina pada asas yang sama):

| Keupayaan | Penanda aras | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Pematuhan arahan | IFEval | 91.3 | 90.8 | **91.8** |
| Pematuhan arahan (peraturan baharu) | IFBench | 71.0 | 71.0 | **75.9** |
| Menyelesaikan masalah pengguna | τ²-bench | 80.6 | 82.0 | **82.4** |
| Panggilan alat | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Alat dan memori | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Menyiapkan tugasan | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB mendahului kesemua enam baris dalam angka yang dilaporkan sendiri ini, termasuk lonjakan 10.3 mata mengatasi Bonsai 2.5 dalam penyiapan tugasan τ³-bench. Pecahan BFCL v4: AST bukan langsung 84.4, langsung 78.2, pengesanan ketakrelevanan 77.9, memori 69.3, dan berbilang giliran 53.0 — skor berbilang giliran merupakan sel paling lemah dan perkara wajar untuk diuji sebelum mempercayainya pada sesi ejen yang panjang.

## Penanda aras bebas: belum ada lagi

Model ini baru berusia lima hari, jadi **belum ada penanda aras pihak ketiga lagi** — setiap skor di atas dilaporkan oleh vendor. Kami akan menjalankannya melalui abah-abah perancang pelayar terbeku kami apabila masa jalan yang ditampal itu disahkan hujung ke hujung, dan mengemas kini catatan ini dengan keputusan setara terhadap Bonsai 2.5 27B (yang sudah kami ukur dalam perbandingan GPU 16 GB kami) dan binaan LingLoop kami.

## OpenRouter: tidak disenaraikan

Disemak terhadap API model OpenRouter pada 21 Disember 2026: Loyal 6GB **tidak disenaraikan di OpenRouter**. Ini ialah keluaran setempat-didahulukan — fail muat turun itu sendiri ialah produknya, dan fail 6.16 GB tersebut dimaksudkan untuk berada pada mesin anda sendiri di sebelah aplikasi lain anda.

## Konteks WebBrain: niche ternari 27B mendapat nama ketiga

Liputan kami telah menjejaki niche ini dengan rapat: Ternary Bonsai 2/2.5 27B daripada Prism ML (~6 GB, asas Qwen3.8-27B yang sama) menjadi cadangan perancang pertama kami untuk GPU 16 GB dalam [perbandingan LFM 2.5 / Gemma 4 / Qwen 3.5](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), dan [OpenBonsai](/blog/openbonsai-open-source-ternary-quantization) menyumberterbuka resipi penukaran ternari tersebut. Loyal 6GB ialah peserta serius ketiga pada model asas yang sama, dengan dua perbezaan yang penting untuk WebBrain:

1. **Ia mendakwa skor panggilan alat yang lebih baik daripada Bonsai 2.5** (BFCL v3/v4, τ-bench) — jika ujian bebas mengesahkan walaupun separuh daripada margin itu, ia mengatasi calon perancang pertama semasa di atas kertas.
2. **Masa jalan menjadi halangan.** Bonsai berjalan pada masa jalan Prism ML; Loyal memerlukan komit llama.cpp yang disemat serta tampalan. Pasaran model luar talian WebBrain perlu menyertakan binaan tersuai itu sebelum model ini menjadi calon pasang terus — sehingga itu ia ialah model untuk "dipantau dan diuji tanda aras", bukan cadangan.

Di sisi positifnya: pemberat 6.16 GB meninggalkan ruang cache KV yang selesa pada kedua-dua RTX 5060 Ti 16 GB dan RTX 4060 Ti 16 GB, pemikiran dan panggilan alat dibina dari awal dan bukannya ditala halus kemudian, serta Apache 2.0 memastikan rantaian pelesenan bersih (model asas Qwen3.8-27B juga menggunakan Apache 2.0).

Makmal tersebut juga bergerak pantas: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), talaan halus Qwen4-35B-A3B di bawah Apache 2.0, mendarat sehari selepas Loyal 6GB dan sudah pun sohor kini. Berbaloi untuk diperhatikan — tetapi Loyal 6GB ialah model yang mengubah perbincangan perancang GPU 16 GB.

## Kaveat

- **Titik semak pertama, masih dilatih** — kad model menyatakan demikian secara eksplisit; jangkakan angka tersebut berubah.
- **Penanda aras vendor sahaja** — belum ada apa-apa yang bebas lagi; anggap jadual tersebut sebagai dakwaan vendor sehingga kami mengukurnya.
- **llama.cpp bertampal diperlukan** — belum ada sokongan masa jalan asal lagi; ini menghalang penggunaan terus dalam kebanyakan tindanan setempat.
- **Panggilan alat berbilang giliran (53.0 pada BFCL v4)** ialah titik paling lemah dalam angka kad model itu sendiri.
