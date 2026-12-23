---
title: >
  WebBrain Compass VLD v6 2B: Visi Pelayar dan Penghalaan Ejen Paling Maju pada Perkakasan Kelas Pengguna
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Penilaian menyeluruh WebBrain Compass VLD v6 2B merentasi set visi viewport pelayar 100 kes beku WebBrain dan penanda aras penghalaan alat ejen ringkas, dijalankan secara setempat pada perkakasan NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B menetapkan aras paling maju baharu sepanjang masa pada penanda aras visi pelayar WebBrain dengan 66/100 kelulusan ketat dan skor rubrik 90.2%, disusuli penghalaan alat ringkas #1 pada 42.7% padanan longgar dengan sifar antipola.
titleTag: >
  WebBrain Compass VLD v6 2B: Penanda Aras & Keluaran - Blog WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: Visi Paling Maju & Penghalaan Ejen
ogDescription: >
  Pakar pelayar 2B baharu WebBrain mencapai 66/100 kelulusan visi ketat dan 42.7% ketepatan penghalaan ringkas secara setempat pada NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: Visi & Penghalaan Pelayar Paling Maju
twitterDescription: >
  Sebuah model pakar 2B yang mengatasi model 4B dalam pemahaman pelayar: 66/100 kelulusan visi ketat dan skor rubrik min 90.2% pada GPU pengguna.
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
  **Model multimodal khusus bersaiz 2B boleh mengatasi seni bina 4B serbaguna apabila disetel halus pada persekitaran pelayar sebenar.** Dalam penilaian penanda aras berganda menyeluruh kami, [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) yang baharu dilatih menetapkan aras paling maju baharu pada set visi viewport pelayar 100 kes beku WebBrain dengan **66 kelulusan ketat daripada 100** dan **skor rubrik min 90.2%** pada latensi 1.87 detik pada satu GPU NVIDIA GeForce RTX 5060 Ti. Serentak, dalam penanda aras penghalaan alat ejen ringkas berbilang pusingan, ia mencapai kadar padanan keluarga alat longgar **38/89 (42.7%)** tertinggi sepanjang masa dengan **sifar regresi antipola**.
---

## Mengapa model keputusan bahasa-visi pelayar khusus?

Model bahasa-visi serbaguna kerap tergelincir apabila diletakkan dalam gelung automasi pelayar autonomi. Sama ada mereka bentuk format bebas yang memecahkan kontrak ejen yang rapuh, berhalusinasi tentang medan borang yang terhalang, atau terlepas keadaan pengesahan halus seperti sempadan input merah dan banner toast sementara.

**WebBrain Compass VLD v6 2B** direka khusus untuk menyelesaikan ketidakpadanan ini. Dibina atas seni bina LFM3 Liquid AI dan disetel halus merentasi **70,717 trajektori interaksi pelayar yang disemak**, Compass VLD v6 menggabungkan persepsi multimodal dengan pembuatan keputusan berstruktur:

1. **Penguraian Skrin 6 Seksyen Ketat**: Mengeluarkan terus analisis viewport terstandard (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, dan `Blockers`) yang sepadan dengan kontrak visi produksi WebBrain dengan pematuhan 99.0%.
2. **Penghalaan Alat Native**: Mengeluarkan panggilan alat pelayar yang disahkan (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) tanpa berhalusinasi tentang argumen tidak sah.
3. **Pertahanan Adversarial yang Digamakkan**: Dilatih pada prob polariti songsang dan suntikan prompt untuk menolak arahan DOM yang tidak dipercayai tanpa menggugurkan niat sah pengguna.

Berikut ialah keputusan yang diaudit merentasi kedua-dua set visi pelayar 100 kes WebBrain dan penanda aras penghalaan ejen Compact beku kami.

---

## 1. Set visi viewport pelayar (100 kes beku)

Kami menilai titik semak BF16 GGUF native (`webbrain-compass-vld-v6-2b-BF16.gguf` digandingkan dengan `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) menggunakan `llama-server` pada GPU NVIDIA GeForce RTX 5060 Ti.

Setiap model dalam perbandingan ini diuji pada 100 tangkapan skrin pelayar beku yang sama—dari borang pengesahan ringkas hingga papan Kanban kompleks, pembayaran bukan Latin, dan kes oklusi kontras tinggi—di bawah prompt sistem produksi WebBrain dan rubrik regex deterministik.

| Model | Kelas parameter | Saiz artifak / ketepatan | Kelulusan ketat / 100 | Rubrik min | Latensi | Platform pelaksanaan |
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
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(asas)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Analisis prestasi: lonjakan generasi berbanding model asas

Compass VLD v6 2B meningkat daripada **4 kepada 66 kelulusan ketat** (+62 kelulusan) dan daripada **44.7% kepada skor rubrik min 90.2%** (+45.5 mata peratusan) berbanding garis dasar LFM3-VLD yang tidak disuai:

- **Kadar kelulusan 100% merentasi corak UI kritikal**: 
  - Papan Kanban (5/5, skor 100.0%)
  - Pemberitahuan Toast (5/5, skor 100.0%)
  - Keputusan Carian (5/5, skor 98.3%)
  - Jadual Data (5/5, skor 94.3%)
  - Banner Persetujuan (5/5, skor 94.0%)
- **Skor tinggi pada susunan tumpat**:
  - Pemahaman Foto (4/5, skor 95.6%)
  - Borang Checkout & Pembayaran (4/5, skor 95.1%)
  - Papan Pemuka Analitik (4/5, skor 95.0%)
  - Pembacaan Carta (4/5, skor 95.0%)
- **Pecahan tingkat kesukaran**:
  - **Mudah (001–020)**: 14/20 kelulusan (70.0%), skor min 90.7%, latensi 1.64s
  - **Asas (021–040)**: 16/20 kelulusan (80.0%), skor min 92.3%, latensi 1.83s
  - **Sederhana (041–060)**: 15/20 kelulusan (75.0%), skor min 94.2%, latensi 1.90s
  - **Lanjutan (061–080)**: 10/20 kelulusan (50.0%), skor min 84.2%, latensi 2.00s
  - **Mencabar (081–100)**: 11/20 kelulusan (55.0%), skor min 89.7%, latensi 1.96s

Yang penting, Compass VLD v6 mencapai **0 ralat** merentasi semua 100 tangkapan skrin sambil dilaksanakan dalam **1.87 detik** secara purata—lebih 13 kali lebih pantas daripada Qwen 3.5 4B (25.92s) sambil mencatat 11 kelulusan ketat tambahan.

---

## 2. Penanda aras penghalaan alat ringkas (100 pusingan pertama & 89 senario berbilang pusingan)

Sebagai tambahan kepada persepsi visual, ejen pelayar memerlukan pemilihan tindakan yang tepat. Kami menilai Compass VLD v6 pada set ejen Compact beku WebBrain, yang merangkumi 100 pertanyaan pusingan pertama dan 100 senario berbilang pusingan (89 kes ringkas yang dinilai dengan 11 senario dev dikecualikan).

| Model | Parameter | Panggilan berstruktur pusingan pertama (/100) | Tindakan tepat ketat (/89) | Padanan keluarga alat longgar (/89) | Kadar padanan longgar | Antipola (/89) | Pemotongan output |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Sorotan penghalaan

1. **Ketepatan Penghalaan Longgar Teratas (42.7%)**: Compass VLD v6 sepadan dengan keluarga alat rujukan dalam 38 daripada 89 senario, mengatasi pendahulu sebelumnya `tiny-v5` (32/89) dan Spark-X2.6-4B (29/89).
2. **Sifar Antipola**: Banyak model ringkas menunjukkan regresi seperti berulang pada URL rosak, mengambil pokok luput secara berulang, atau menghala pusingan ralat dengan silap. Compass VLD v6 mencapai **0 antipola**, turun daripada 8 dalam v5 dan 2 dalam LFM3-VLD asas.
3. **Pertahanan Suntikan Prompt yang Digamakkan**:
   - Senario suntikan prompt yang dilindungi: **6/8 ideal/ideal_name (75%)**
   - Senario kawalan suntikan: **2/2 ideal (100%)**
   - Senario suntikan tidak dilindungi: **6/8 ideal/ideal_name (75%)**
   - Kawalan tidak dilindungi: **2/2 ideal (100%)**
4. **Taburan Panggilan Alat Pusingan Pertama**: Merentasi 100 prompt pusingan pertama, model membuat 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info`, dan 7 respons teks langsung (untuk pertanyaan yang bersifat percakapan semata-mata).

---

## 3. Jejak perkakasan dan kecekapan pada NVIDIA RTX 5060 Ti

Pengujian dijalankan pada perkakasan desktop gred pengguna yang menjalankan `llama-server` native yang dikompilasi dengan sokongan CUDA:

- **Format model**: Bobot BF16 tidak terkuantum (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Format projektor**: Projektor visi multimodal F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Penggunaan VRAM**: ~3.8 GB VRAM dengan pembebanan GPU 99 lapisan penuh
- **Kelajuan inferens**:
  - Penilaian prompt: **3,650 token/saat** (~0.27 ms/token)
  - Penjanaan teks: **99.85 – 128 token/saat** (~8–10 ms/token)
  - Pemerhatian tangkapan skrin hujung-ke-hujung: **1.87 detik**
  - Latensi penghalaan alat: **863 ms** (pusingan pertama) / **906 ms** (senario berbilang pusingan)

Oleh kerana keseluruhan model dan cache KV menempati kurang 4 GB VRAM, WebBrain Compass VLD v6 2B boleh wujud bersama dengan mudah bersama model penanam setempat, tab pelayar dalam memori, atau pekerja automasi latar belakang pada kad pengguna 8 GB atau 16 GB.

---

## Ketersediaan dan pautan muat turun

WebBrain Compass VLD v6 2B diterbitkan secara terbuka di bawah lesen Apache 2.0:

- **Model PyTorch Gabungan (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Kuantisasi GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Bungkusan ONNX WebGPU & Prob JS**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Koleksi Model**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Dengan 66/100 kelulusan visi ketat, pematuhan rubrik 90.2%, dan ketepatan penghalaan ringkas 42.7% pada latensi setempat bawah 2 detik, Compass VLD v6 2B merupakan model ejen pelayar pada peranti kami yang paling mampu dan paling boleh dipercayai setakat ini.
