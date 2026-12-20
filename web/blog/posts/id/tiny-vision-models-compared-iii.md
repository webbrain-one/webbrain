---
title: >
  Perbandingan Model Vision Kecil III: LFM3-VLD dan MiniCPM-V 4.7 di bawah Rubrik Browser Ketat WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark browser-vision resmi 100 kasus yang mengevaluasi LFM3-VLD-2B dan MiniCPM-V 4.7 1B secara lokal pada dua GPU NVIDIA RTX 5060 Ti. Kepatuhan format, pemahaman visual ber-ground-truth, dan latensi lokal kelas sub-2B.
excerpt: >
  Pengujian LFM3-VLD-2B dan MiniCPM-V 4.7 1B pada suite visi viewport browser 100 kasus yang dibekukan WebBrain mengungkap kisah dua model: disiplin format ketat versus persepsi visual mentah.
titleTag: >
  Perbandingan Model Vision Kecil III: LFM3-VLD dan MiniCPM-V 4.7 - Blog WebBrain
ogTitle: >
  Perbandingan Model Vision Kecil III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Bagaimana kinerja model vision kompak terbaru di bawah benchmark screenshot 100 kasus WebBrain? LFM3-VLD-2B dan MiniCPM-V 4.7 dievaluasi secara lokal pada GPU RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 diuji pada suite visi browser WebBrain
twitterDescription: >
  Duel visi browser 100 kasus: kepatuhan format, akurasi OCR, dan latensi lokal di dua GPU NVIDIA RTX 5060 Ti.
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
  **Model multimodal kecil bisa memiliki persepsi visual tajam namun tetap gagal pada kontrak agen yang rapuh.** Dalam duel viewport browser 100 kasus terbaru kami, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) dan [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) berhadapan langsung di dua GPU NVIDIA RTX 5060 Ti. LFM3-VLD-2B terbukti disiplin, mematuhi kontrak enam bagian secara ketat dengan 4 kelulusan penuh dan rata-rata skor rubrik 44.7%. MiniCPM-V 4.7 mencetak 0 kelulusan ketat menurut regex bernomor kami yang persis karena menghilangkan digit pembuka `1)` hingga `6)` demi label markdown; namun saat dinilai berdasarkan konten bagian yang sebenarnya, MiniCPM melesat ke **37 kelulusan ketat dan rata-rata skor 68.2%** dengan latensi 1.3 detik yang super cepat.
---

## Tabel visi kompak yang diperluas

Menindaklanjuti laporan [Perbandingan Model Vision Kecil II](/blog/tiny-vision-models-compared-ii) kami sebelumnya, kami mengevaluasi generasi terbaru model multimodal kompak yang dirilis akhir 2026.

Kedua model baru dijalankan sepenuhnya offline dengan kuantisasi 4-bit (Q4_K_M GGUF) menggunakan `llama-server` pada GPU NVIDIA GeForce RTX 5060 Ti khusus. Setiap model dalam benchmark ini menghadapi 100 screenshot browser hold-out yang identik (dari landing page bersih hingga dashboard analitik padat, checkout multibahasa, dan modal tertutup), system prompt produksi yang persis sama, dan rubrik penilaian deterministik.

| Model | Kelas parameter | Ukuran artefak | Kelulusan ketat / 100 | Rata-rata rubrik | Latensi inferensi | Platform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(penguraian semantik)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(kontrak resmi)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(kontrak ketat)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Semua 100 kasus dinilai tanpa error HTTP atau timeout. Kelulusan ketat memerlukan kepatuhan penuh pada skema observasi enam bagian WebBrain tanpa halusinasi kritis.*

---

## Anomali MiniCPM: mengapa model 1B mencetak 0% dan 68% sekaligus

Ketika MiniCPM-V 4.7 menyelesaikan 100 kasus, laporan skor awal terlihat buruk: 0 kelulusan ketat, rata-rata rubrik 9.4%.

Namun ketika kami memeriksa file output mentah, deskripsinya luar biasa hidup. Perhatikan kasus `001.png` (layar masuk akun standar):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM mengidentifikasi setiap elemen UI yang terlihat, mengekstrak teks tombol secara verbatim, mengenali placeholder kata sandi, dan dengan benar memverifikasi bahwa tidak ada modal atau spanduk error yang menghalangi viewport.

Mengapa benchmark memberinya 0%?

Prompt visi produksi WebBrain meminta enam bagian bernomor:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Untuk mencegah halusinasi lintas bagian (misalnya menghitung pesan error yang ditemukan di latar foto sebagai blocker UI), grader produksi WebBrain memisahkan setiap bagian dengan regex ketat:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 menyediakan keenam bagian, dengan nama heading yang persis, dalam urutan yang persis — tetapi menghilangkan prefiks angka `1)` hingga `6)`. Akibatnya, parser tidak menemukan bagian bernomor, pemeriksaan per bagian bernilai string kosong, dan pemeriksaan kritis gagal.

Ketika kami menormalisasi header bagian agar mengenali `Page purpose:`, `Visible text:`, dan `Inputs:` terlepas dari ada tidaknya digit pembuka, skor MiniCPM berubah total:
- **Kelulusan ketat:** 0/100 &rarr; **37/100**
- **Rata-rata rubrik:** 9.4% &rarr; **68.2%**
- **Kecepatan:** rata-rata **1,299 ms** pada RTX 5060 Ti

Dengan bobot terkuantisasi 641 MB, MiniCPM-V 4.7 menunjukkan ketajaman visual mendekati Qwen 3.5 2B (39 kelulusan) dengan separuh parameter dan inferensi lima kali lebih cepat. Namun bagi agen otonom yang mengandalkan scraper terstruktur, ini menyoroti pelajaran penting: **kepatuhan format sama kritisnya dengan persepsi.**

---

## LFM3-VLD-2B: struktur disiplin dari spesialis keputusan

Arsitektur LFM3 dari Liquid AI membawa fondasi komputasi linear hibrida untuk tugas multimodal kompak. Kami menguji [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), checkpoint 2B yang dipasangkan dengan proyektor visi multimodalnya (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Tidak seperti pendahulunya LFM2.5-VL-3B—yang sepenuhnya kolaps pada struktur prompt bernomor—LFM3-VLD-2B mengikuti format enam bagian dengan setia di seluruh 100 kueri uji.

- **Kelulusan ketat:** 4/100 (pada spanduk persetujuan, tabel data, peta navigasi, dan pemahaman foto)
- **Rata-rata skor rubrik:** 44.7%
- **Latensi rata-rata:** 2,199 ms pada RTX 5060 Ti
- **Error:** 0

Memeriksa respons LFM3-VLD lintas tingkatan kesulitan menunjukkan keandalan yang stabil:

| Tingkatan kesulitan | Kasus | Kelulusan ketat | Rata-rata rubrik | Latensi rata-rata |
| --- | ---: | ---: | ---: | ---: |
| **Mudah** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Dasar** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Menengah** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Lanjutan** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Menantang** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD disetel terutama sebagai model **Vision-Language Decision (VLD)**—ditujukan untuk perutean alat kompak, pemilihan aksi berikutnya, dan ground-truthing aksi di loop browser WebBrain (di mana ia mencetak posisi #1 bersama dengan kecocokan perutean longgar 36.0% di benchmark perutean alat paralel kami).

Ketika dialihfungsikan sebagai pendeskripsi layar end-to-end, model ini dengan andal mengidentifikasi input form utama, tab aktif, dan blocker primer, meski melewatkan snippet latar minor yang dihargai rubrik 100 kasus kami.

---

## Rincian per kategori

Benchmark 100 kasus kami mencakup dua puluh kategori UI dunia nyata:

![Rincian kategori untuk LFM3-VLD dan MiniCPM-V 4.7 di 20 kategori UI browser](/assets/browser-vision-benchmark-strict-passes.png)

| Kategori | LFM3-VLD-2B (Ketat) | MiniCPM-V 4.7 (Semantik) | Yang diuji |
| --- | ---: | ---: | --- |
| **Pemahaman foto** | **62.2%** | 22.2% | Konteks adegan alami, label gambar |
| **Overlay modal** | **61.8%** | 71.4% | Mengidentifikasi latar pemblokir dan tombol tutup |
| **Kalibrasi ketidakpastian** | **59.3%** | 50.0% | Menolak berhalusinasi pada data tertutup sebagian |
| **Peta dan perjalanan** | **58.2%** | 42.9% | Pin, arah rute, kontrol zoom |
| **Tabel data** | **53.3%** | 68.6% | Mengasosiasikan kolom dengan header baris |
| **Membaca grafik** | 47.5% | **65.0%** | Membaca sumbu, tinggi batang, garis tren |
| **Hasil pencarian** | 45.8% | **73.3%** | Jumlah hasil, snippet, kueri pencarian |
| **Menulis email** | 44.2% | **62.5%** | Kolom To/CC, lampiran, toolbar rich-text |
| **Notifikasi toast** | 41.8% | **58.3%** | Popup sesaat, spanduk auto-dismiss |
| **OCR multibahasa** | 32.7% | **54.5%** | Skrip non-Latin (Jepang, Sirilik, Arab) |
| **Validasi form** | 26.0% | **64.0%** | Border error merah, caption error inline |
| **Checkout & pembayaran** | 28.4% | **61.5%** | Form kartu, toggle alamat penagihan, total |

Pada kategori yang didominasi pembacaan teks UI halus (Checkout, Validasi form, Hasil pencarian, dan Grafik), encoder visi MiniCPM-V 4.7 menunjukkan fidelitas teks lebih tinggi, menangkap error validasi dan jumlah mata uang dengan benar.

Pada penalaran kontekstual dan kehati-hatian (Kalibrasi ketidakpastian, Deteksi modal, dan Adegan foto), LFM3-VLD lebih waspada, menolak menebak field yang tidak terbaca dan menandai status overlay dengan akurat.

---

## Jejak perangkat keras pada NVIDIA RTX 5060 Ti

Kedua evaluasi dilakukan pada dua kartu grafis konsumen **NVIDIA GeForce RTX 5060 Ti (16 GB)** yang menjalankan biner `llama-server` native dengan offload lapisan penuh (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Model dasar: 641 MB (Q4_K_M)
  - Proyektor multimodal: 1.11 GB (F16)
  - Total VRAM teralokasi: ~2.4 GB
  - Evaluasi prompt: ~32 ms/token (proyeksi multimodal ~700 ms)
  - Kecepatan generasi: ~28 tokens/sec
  - Total latensi per screenshot: **1.30s**
- **LFM3-VLD-2B:**
  - Model dasar: 1.25 GB (Q4_K_M)
  - Proyektor multimodal: 379 MB (F16)
  - Total VRAM teralokasi: ~2.8 GB
  - Evaluasi prompt: ~35 ms/token (proyeksi multimodal ~1.2s)
  - Kecepatan generasi: ~128 tokens/sec
  - Total latensi per screenshot: **2.20s**

Kedua model beroperasi jauh dalam batas memori GPU desktop konsumen dan dapat hidup berdampingan dengan nyaman bersama model bahasa lokal atau instans otomasi browser latar belakang.

---

## Poin praktis untuk pembangun agen

1. **Waspadai kerapuhan format pada model visi kecil:** Model di bawah 2B parameter sering menjatuhkan konvensi struktural (seperti penomoran daftar atau prefiks tertentu) ketika perhatiannya terpecah antara encoding visual dan generasi tekstual. Kerangka agen sebaiknya mengutamakan parser regex yang cocok baik dengan header bagian bernomor maupun bernama.
2. **Trade-off terspesialisasi vs generalis:** LFM3-VLD-2B dioptimalkan sebagai perute aksi—peran di mana ia unggul menentukan target klik/ketik. MiniCPM-V 4.7 adalah pembaca visual serbaguna yang kuat, dengan OCR dan visual grounding yang jauh di atas kelas bobot 1B-nya.
3. **Visi lokal layak untuk perangkat keras konsumen:** Kedua model mencapai observasi screenshot di bawah 2.5 detik secara lokal pada RTX 5060 Ti dengan kurang dari 3 GB VRAM, membuat API visi cloud tidak diperlukan untuk agen browser lokal.
