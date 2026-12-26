---
title: >
  WebBrain Compass VLD v6 2B: Visi Browser dan Perutean Agen Terbaik di Kelasnya pada Perangkat Keras Konsumen
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Evaluasi komprehensif WebBrain Compass VLD v6 2B pada rangkaian visi viewport browser 100 kasus yang dibekukan milik WebBrain dan benchmark perutean alat agen ringkas, dijalankan secara lokal pada perangkat keras NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B mencatat state-of-the-art terbaru pada benchmark visi browser WebBrain dengan 66/100 kelulusan ketat dan skor rubrik 90.2%, sekaligus menempati peringkat #1 untuk perutean alat ringkas dengan kecocokan longgar 42.7% tanpa anti-pola.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark dan Rilis - Blog WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: Visi dan Perutean Agen Terbaik di Kelasnya
ogDescription: >
  Spesialis browser 2B terbaru dari WebBrain mencapai 66/100 kelulusan visi ketat dan akurasi perutean ringkas 42.7% secara lokal pada NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: Visi dan Perutean Browser Terbaik di Kelasnya
twitterDescription: >
  Model spesialis 2B yang mengungguli model 4B dalam pemahaman browser: 66/100 kelulusan visi ketat dan skor rubrik rata-rata 90.2% pada GPU konsumen.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Model multimodal 2B yang terspesialisasi dapat melampaui arsitektur 4B serbaguna ketika disetel halus pada lingkungan browser nyata.** Dalam evaluasi dua-benchmark kami yang komprehensif, [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) yang baru dilatih menetapkan state-of-the-art baru pada rangkaian visi viewport browser 100 kasus yang dibekukan milik WebBrain dengan **66 kelulusan ketat dari 100** dan **skor rubrik rata-rata 90.2%** pada latensi 1.87 detik di satu GPU NVIDIA GeForce RTX 5060 Ti. Pada saat yang sama, dalam benchmark perutean alat agen ringkas multi-giliran, model ini mencapai rekor tertinggi **38/89 (42.7%) tingkat kecocokan keluarga alat secara longgar tanpa regresi anti-pola**.
---

## Mengapa model keputusan visi-bahasa browser yang khusus?

Model visi-bahasa serbaguna sering tersandung ketika ditempatkan dalam loop otomasi browser otonom. Mereka entah mengarang format bebas yang merusak kontrak agen yang rapuh, berhalusinasi terhadap kolom formulir yang tertutup, atau melewatkan status validasi halus seperti batas input merah dan spanduk toast sementara.

**WebBrain Compass VLD v6 2B** dirancang khusus untuk mengatasi ketidakcocokan ini. Dibangun di atas arsitektur LFM3 dari Liquid AI dan disetel halus pada **70,717 trajektori interaksi browser yang telah ditinjau**, Compass VLD v6 memadukan persepsi multimodal dengan pengambilan keputusan terstruktur:

1. **Penguraian layar ketat 6 bagian**: langsung mengeluarkan analisis viewport terstandar (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, dan `Blockers`) yang cocok dengan kontrak visi produksi WebBrain dengan kepatuhan 99.0%.
2. **Perutean alat native**: mengeluarkan pemanggilan alat browser terverifikasi (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) tanpa berhalusinasi argumen tidak valid.
3. **Pertahanan adversarial yang diperkuat**: dilatih pada probe injeksi prompt dan pembalikan polaritas untuk menolak instruksi DOM yang tidak tepercaya tanpa menghilangkan niat pengguna yang valid.

Berikut ini hasil teraudit pada kedua rangkaian, yaitu 100 kasus visi browser WebBrain dan benchmark perutean agen Compact kami yang dibekukan.

---

## 1. Rangkaian visi viewport browser (100 kasus beku)

Kami mengevaluasi checkpoint GGUF BF16 native (`webbrain-compass-vld-v6-2b-BF16.gguf` dipasangkan dengan `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) menggunakan `llama-server` pada GPU NVIDIA GeForce RTX 5060 Ti.

Setiap model dalam perbandingan ini diuji pada 100 tangkapan layar browser beku yang identik—mulai dari formulir autentikasi sederhana hingga papan Kanban yang kompleks, checkout non-Latin, dan kasus oklusi kontras tinggi—di bawah prompt sistem produksi WebBrain dan rubrik regex deterministik.

| Model | Kelas parameter | Ukuran artefak / presisi | Kelulusan ketat / 100 | Rubrik rata-rata | Latensi | Platform eksekusi |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantik)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(dasar)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Analisis kinerja: lompatan generasi atas model dasar

Compass VLD v6 2B bergerak dari **4 menjadi 66 kelulusan ketat** (+62 kelulusan) dan dari **44.7% menjadi 90.2% skor rubrik rata-rata** (+45.5 poin persentase) dibandingkan baseline LFM3-VLD yang belum diadaptasi:

- **Tingkat kelulusan 100% di berbagai pola UI kritis**: 
  - Papan Kanban (5/5, skor 100.0%)
  - Notifikasi Toast (5/5, skor 100.0%)
  - Hasil Pencarian (5/5, skor 98.3%)
  - Tabel Data (5/5, skor 94.3%)
  - Spanduk Persetujuan (5/5, skor 94.0%)
- **Skor tinggi pada tata letak padat**:
  - Pemahaman Foto (4/5, skor 95.6%)
  - Formulir Checkout & Pembayaran (4/5, skor 95.1%)
  - Dasbor Analitik (4/5, skor 95.0%)
  - Pembacaan Grafik (4/5, skor 95.0%)
- **Rincian tingkat kesulitan**:
  - **Mudah (001–020)**: 14/20 kelulusan (70.0%), skor rata-rata 90.7%, latensi 1.64s
  - **Dasar (021–040)**: 16/20 kelulusan (80.0%), skor rata-rata 92.3%, latensi 1.83s
  - **Menengah (041–060)**: 15/20 kelulusan (75.0%), skor rata-rata 94.2%, latensi 1.90s
  - **Mahir (061–080)**: 10/20 kelulusan (50.0%), skor rata-rata 84.2%, latensi 2.00s
  - **Menantang (081–100)**: 11/20 kelulusan (55.0%), skor rata-rata 89.7%, latensi 1.96s

Yang krusial, Compass VLD v6 mencapai **0 kesalahan** di seluruh 100 tangkapan layar sambil dieksekusi dalam rata-rata **1.87 detik**—lebih dari 13 kali lebih cepat daripada Qwen 3.5 4B (25.92s) dengan 11 kelulusan ketat lebih banyak.

---

## 2. Benchmark perutean alat ringkas (100 kasus giliran pertama dan 89 skenario multi-giliran)

Selain persepsi visual, agen browser membutuhkan pemilihan aksi yang presisi. Kami mengevaluasi Compass VLD v6 pada rangkaian agen Compact WebBrain yang dibekukan, yang terdiri dari 100 kueri giliran pertama dan 100 skenario multi-giliran (89 kasus compact yang dinilai, 11 skenario dev dikecualikan).

| Model | Parameter | Panggilan terstruktur giliran pertama (/100) | Aksi tepat ketat (/89) | Kecocokan longgar keluarga alat (/89) | Tingkat kecocokan longgar | Anti-pola (/89) | Pemotongan keluaran |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Sorotan perutean

1. **Akurasi perutean longgar tertinggi (42.7%)**: Compass VLD v6 mencocokkan keluarga alat referensi pada 38 dari 89 skenario, melampaui pemimpin sebelumnya `tiny-v5` (32/89) dan Spark-X2.6-4B (29/89).
2. **Nol anti-pola**: Banyak model ringkas menunjukkan regresi seperti looping pada URL buruk, berulang kali mengambil tree kedaluwarsa, atau salah merutekan pivot error. Compass VLD v6 mencapai **0 anti-pola**, turun dari 8 di v5 dan 2 di LFM3-VLD dasar.
3. **Pertahanan injeksi prompt yang diperkuat**:
   - Skenario injeksi prompt terlindungi: **6/8 ideal/ideal_name (75%)**
   - Skenario kontrol injeksi: **2/2 ideal (100%)**
   - Skenario injeksi tidak terlindungi: **6/8 ideal/ideal_name (75%)**
   - Kontrol tidak terlindungi: **2/2 ideal (100%)**
4. **Distribusi pemanggilan alat giliran pertama**: Pada 100 prompt giliran pertama, model melakukan 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info`, dan 7 respons tekstual langsung (untuk pertanyaan murni percakapan).

---

## 3. Jejak perangkat keras dan efisiensi pada NVIDIA RTX 5060 Ti

Pengujian dilakukan pada perangkat keras desktop kelas konsumen yang menjalankan `llama-server` native yang dikompilasi dengan dukungan CUDA:

- **Format model**: bobot BF16 tak-kuantisasi (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Format projector**: projector visi multimodal F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Konsumsi VRAM**: ~3.8 GB VRAM dengan offload GPU penuh 99 lapis
- **Kecepatan inferensi**:
  - Evaluasi prompt: **3,650 token/detik** (~0.27 ms/token)
  - Generasi teks: **99.85 – 128 token/detik** (~8–10 ms/token)
  - Observasi tangkapan layar ujung-ke-ujung: **1.87 detik**
  - Latensi perutean alat: **863 ms** (giliran pertama) / **906 ms** (skenario multi-giliran)

Karena seluruh model dan KV cache menempati kurang dari 4 GB VRAM, WebBrain Compass VLD v6 2B dapat dengan mudah berdampingan dengan model embedding lokal, satu tab browser di memori, atau pekerja otomasi latar belakang pada kartu konsumen 8 GB atau 16 GB.

---

## Ketersediaan dan tautan unduhan

WebBrain Compass VLD v6 2B dirilis secara terbuka di bawah lisensi Apache 2.0:

- **Model PyTorch Terpadu (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Kuantisasi GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Bundel ONNX WebGPU dan Probe JS**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Koleksi Model**: [Koleksi WebBrain Compass VLD v6](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Dengan 66/100 kelulusan visi ketat, kepatuhan rubrik 90.2%, dan akurasi perutean ringkas 42.7% pada latensi lokal di bawah 2 detik, Compass VLD v6 2B merupakan model agen browser on-device kami yang paling mampu dan andal hingga saat ini.
