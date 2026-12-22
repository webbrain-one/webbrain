---
title: >
  Perbandingan Model Visi Kecil III: LFM3-VLD dan MiniCPM-V 4.7 Di Bawah Rubrik Pelayar Ketat WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Penanda aras visi pelayar rasmi 100 kes yang menilai LFM3-VLD-2B dan MiniCPM-V 4.7 1B secara setempat pada dua GPU NVIDIA RTX 5060 Ti. Pematuhan format, pemahaman visual berasaskan kebenaran, dan latensi setempat bawah 2B.
excerpt: >
  Ujian LFM3-VLD-2B dan MiniCPM-V 4.7 1B pada set visi viewport pelayar 100 kes beku WebBrain mendedahkan kisah dua model: disiplin pemformatan yang ketat berbanding persepsi visual mentah.
titleTag: >
  Perbandingan Model Visi Kecil III: LFM3-VLD dan MiniCPM-V 4.7 - Blog WebBrain
ogTitle: >
  Perbandingan Model Visi Kecil III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Bagaimanakah prestasi model visi kompak terbaharu di bawah penanda aras tangkapan skrin 100 kes WebBrain? LFM3-VLD-2B dan MiniCPM-V 4.7 dinilai secara setempat pada GPU RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 diuji pada set visi pelayar WebBrain
twitterDescription: >
  Pertembungan visi pelayar 100 kes: pematuhan format, ketepatan OCR, dan latensi setempat merentas dua GPU NVIDIA RTX 5060 Ti.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Model multimodal yang kecil boleh memiliki persepsi visual yang tajam namun tetap gagal dalam kontrak agen yang rapuh.** Dalam pertembungan viewport pelayar 100 kes terbaharu kami, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) dan [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) berdepan secara terus pada dua GPU NVIDIA RTX 5060 Ti. LFM3-VLD-2B membuktikan disiplin, mematuhi kontrak enam bahagian secara ketat dengan 4 laluan penuh dan skor rubrik min 44.7%. MiniCPM-V 4.7 memperoleh 0 laluan ketat di bawah regex bernombor tepat kami kerana ia menjatuhkan digit pendahuluan `1)` hingga `6)` demi label markdown; namun apabila dinilai berdasarkan kandungan bahagian yang sebenar, skor MiniCPM melonjak kepada **37 laluan ketat dan skor min 68.2%** pada latensi pantas 1.3 detik.
---

## Jadual visi kompak yang diperluas

Mengikut laporan terdahulu kami [Perbandingan Model Visi Kecil II](/blog/tiny-vision-models-compared-ii), kami menilai generasi terbaharu model multimodal kompak yang dikeluarkan pada akhir 2026.

Kedua-dua model baharu dijalankan sepenuhnya secara luar talian dalam kuantisasi 4-bit (Q4_K_M GGUF) menggunakan `llama-server` pada GPU NVIDIA GeForce RTX 5060 Ti khusus. Setiap model yang dinilai dalam penanda aras ini menghadapi 100 tangkapan skrin pelayar simpanan yang sama (dari halaman pendaratan bersih hingga papan pemuka analitik padat, pembayaran berbilang bahasa, dan modal terhalang), prompt sistem produksi yang tepat, dan rubrik pemarkahan deterministik.

| Model | Kelas parameter | Saiz artifak | Laluan ketat / 100 | Rubrik min | Latensi inferens | Platform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(penghuraian semantik)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(kontrak rasmi)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(kontrak ketat)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Semua 100 kes dinilai dengan sifar ralat HTTP atau tamat masa. Laluan ketat memerlukan pematuhan penuh kepada skema pemerhatian enam bahagian WebBrain tanpa halusinasi kritikal.*

---

## Keanehan MiniCPM: mengapa model 1B memperoleh 0% dan 68% pada masa yang sama

Apabila MiniCPM-V 4.7 selesai 100 kesnya, laporan skor awal kelihatan buruk: 0 laluan ketat, skor rubrik min 9.4%.

Namun apabila kami memeriksa fail output mentah, penerangannya sungguh hidup. Pertimbangkan kes `001.png` (skrin log masuk akaun standard):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM mengenal pasti setiap elemen UI yang kelihatan, mengekstrak teks butang secara verbatim, mengenali placeholder kata laluan, dan mengesahkan dengan betul bahawa tiada modal atau banner ralat menghalang viewport.

Mengapa penanda aras memberikannya 0%?

Prompt visi produksi WebBrain meminta enam bahagian bernombor:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Untuk menghalang halusinasi rentas bahagian (cth. mengira mesej ralat yang ditemui dalam latar belakang foto sebagai penghalang UI), pengurai produksi WebBrain mengasingkan setiap bahagian menggunakan regex ketat:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 menyediakan keenam-enam bahagian, dengan nama tajuk yang tepat, dalam urutan yang tepat—namun menghilangkan awalan nombor `1)` hingga `6)`. Akibatnya, pengurai menemui sifar bahagian bernombor, pemeriksaan berskop dinilai menjadi rentetan kosong, dan pemeriksaan kritikal gagal.

Apabila kami menormalkan tajuk bahagian untuk mengenali `Page purpose:`, `Visible text:`, dan `Inputs:` tanpa mengira sama ada digit pendahuluan wujud, skor MiniCPM berubah:
- **Laluan ketat:** 0/100 &rarr; **37/100**
- **Rubrik min:** 9.4% &rarr; **68.2%**
- **Kelajuan:** purata **1,299 ms** pada RTX 5060 Ti

Pada 641 MB untuk pemberat terkuantum, MiniCPM-V 4.7 menunjukkan ketajaman visual yang hampir dengan Qwen 3.5 2B (39 laluan) dengan separuh parameter dan inferens lima kali lebih pantas. Tetapi bagi agen autonomi yang bergantung pada pengikis terstruktur, ia menyerlahkan pengajaran penting: **pematuhan format sama kritikalnya dengan persepsi.**

---

## LFM3-VLD-2B: struktur berdisiplin daripada pakar keputusan

Seni bina LFM3 daripada Liquid AI membawa asas pengiraan linear hibrid kepada tugas multimodal kompak. Kami menguji [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), checkpoint 2B yang digandingkan dengan projektor visi multimodalnya (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Berbeza dengan pendahulunya LFM2.5-VL-3B—yang runtuh sepenuhnya pada struktur prompt bernombor—LFM3-VLD-2B mengikuti format enam bahagian dengan setia merentas semua 100 pertanyaan ujian.

- **Laluan ketat:** 4/100 (dalam banner persetujuan, jadual data, peta navigasi, dan pemahaman foto)
- **Skor rubrik min:** 44.7%
- **Latensi purata:** 2,199 ms pada RTX 5060 Ti
- **Ralat:** 0

Pemeriksaan respons LFM3-VLD merentas tahap kesukaran menunjukkan kebolehpercayaan yang stabil:

| Tahap kesukaran | Kes | Laluan ketat | Rubrik min | Latensi purata |
| --- | ---: | ---: | ---: | ---: |
| **Mudah** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Asas** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Pertengahan** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Lanjutan** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Mencabar** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD disetel halus terutamanya sebagai model **Vision-Language Decision (VLD)**—bertujuan untuk pemprosesan alat kompak, pemilihan tindakan seterusnya, dan pengesahan kebenaran tindakan dalam gelung pelayar WebBrain (di mana ia memperoleh padanan penghalaan longgar 36.0% bersama di tempat #1 dalam penanda aras pemprosesan alat selari kami).

Apabila digunakan semula sebagai penerang skrin hujung ke hujung, ia mengenal pasti input form utama, tab aktif, dan penghalang primer dengan boleh dipercayai, walaupun ia terlepas petikan latar belakang kecil yang diganjakan oleh rubrik 100 kes kami.

---

## Pecahan kategori

Penanda aras 100 kes kami merangkumi dua puluh kategori UI dunia sebenar:

![Pecahan kategori untuk LFM3-VLD dan MiniCPM-V 4.7 merentas 20 kategori UI pelayar](/assets/browser-vision-benchmark-strict-passes.png)

| Kategori | LFM3-VLD-2B (Ketat) | MiniCPM-V 4.7 (Semantik) | Apa yang diuji oleh kes ini |
| --- | ---: | ---: | --- |
| **Pemahaman foto** | **62.2%** | 22.2% | Konteks pemandangan semula jadi, label imej |
| **Lapisan modal** | **61.8%** | 71.4% | Mengenal pasti latar penghalang dan butang tutup |
| **Kalibrasi ketidakpastian** | **59.3%** | 50.0% | Enggan berhalusinasi data yang terhalang separa |
| **Peta dan perjalanan** | **58.2%** | 42.9% | Pin, arah laluan, kawalan zum |
| **Jadual data** | **53.3%** | 68.6% | Mengaitkan lajur dengan pengepala baris |
| **Pembacaan carta** | 47.5% | **65.0%** | Membaca paksi, ketinggian bar, garisan trend |
| **Keputusan carian** | 45.8% | **73.3%** | Bilangan keputusan, petikan, pertanyaan carian |
| **Tulis e-mel** | 44.2% | **62.5%** | Medan To/CC, lampiran, bar alat teks kaya |
| **Pemberitahuan toast** | 41.8% | **58.3%** | Popup sementara, banner lenyap automatik |
| **OCR berbilang bahasa** | 32.7% | **54.5%** | Skrip bukan Latin (Jepun, Cyrillic, Arab) |
| **Pengesahan borang** | 26.0% | **64.0%** | Sempadan ralat merah, kapsyen ralat sebaris |
| **Pembayaran & keluar** | 28.4% | **61.5%** | Borang kad, togol alamat pengebilan, jumlah |

Dalam kategori yang didominasi pembacaan teks UI halus (Checkout, Pengesahan borang, Keputusan carian, dan Carta), pengekodan visual MiniCPM-V 4.7 menunjukkan kesetiaan teks yang lebih tinggi, menangkap ralat pengesahan dan jumlah mata wang dengan betul.

Dalam penaakulan kontekstual dan kekangan (Kalibrasi ketidakpastian, Pengesanan modal, dan Pemandangan foto), LFM3-VLD lebih berwaspada, enggan meneka medan yang tidak boleh dibaca dan menandakan keadaan lapisan dengan tepat.

---

## Jejak perkakasan pada NVIDIA RTX 5060 Ti

Kedua-dua penilaian dijalankan pada dua kad grafik **NVIDIA GeForce RTX 5060 Ti (16 GB)** konsumen yang menjalankan binari `llama-server` natif dengan pemindahan semua lapisan (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Model asas: 641 MB (Q4_K_M)
  - Projektor multimodal: 1.11 GB (F16)
  - Jumlah VRAM diperuntukkan: ~2.4 GB
  - Penilaian prompt: ~32 ms/token (projeksi multimodal ~700 ms)
  - Kelajuan penjanaan: ~28 token/saat
  - Jumlah latensi setiap tangkapan skrin: **1.30s**
- **LFM3-VLD-2B:**
  - Model asas: 1.25 GB (Q4_K_M)
  - Projektor multimodal: 379 MB (F16)
  - Jumlah VRAM diperuntukkan: ~2.8 GB
  - Penilaian prompt: ~35 ms/token (projeksi multimodal ~1.2s)
  - Kelajuan penjanaan: ~128 token/saat
  - Jumlah latensi setiap tangkapan skrin: **2.20s**

Kedua-dua model beroperasi jauh dalam margin memori GPU desktop konsumen dan boleh wujud selesa bersama model bahasa setempat atau instans automasi pelayar latar belakang.

---

## Pengajaran praktikal untuk pembina agen

1. **Waspada terhadap kerapuhan format dalam model visi kecil:** Model kecil di bawah 2B parameter sering menjatuhkan konvensyen struktur (seperti penomboran senarai atau awalan tertentu) apabila perhatiannya terbahagi antara pengekodan visual dan penjanaan teks. Rangka kerja agen harus mengutamakan pengurai regex yang sepadan dengan tajuk bahagian bernombor mahupun bernama.
2. **Pertukaran khusus versus generalis:** LFM3-VLD-2B dioptimumkan sebagai penghala tindakan—peranan di mana ia unggul dalam menentukan sasaran klik/taip. MiniCPM-V 4.7 ialah pembaca visual serbaguna yang kuat dengan OCR dan pengekodan visual yang jauh melebihi kelas berat 1B-nya.
3. **Visi setempat layak untuk perkakasan konsumen:** Kedua-dua model mencapai pemerhatian tangkapan skrin bawah 2.5 saat secara setempat pada RTX 5060 Ti dengan bawah 3 GB VRAM, menjadikan API visi awan tidak diperlukan untuk agen pelayar setempat.
