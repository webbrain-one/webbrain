---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7, dan Model VLD WebBrain: Penghalaan Ejen Padat pada NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Penanda aras ejen padat yang dibekukan membandingkan Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B secara setempat pada dua GPU NVIDIA RTX 5060 Ti.
excerpt: >
  Larian Q4 GGUF rasmi bagi Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada penanda aras pelayar beku WebBrain, menampilkan pelaksanaan selari merentas dua GPU RTX 5060 Ti dan papan pendahulu bersejarah 20 model yang diperluas.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Kami menilai **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B** secara setempat pada dua GPU NVIDIA GeForce RTX 5060 Ti menggunakan checkpoint GGUF Q4_K_M rasmi yang dipin pada revisi tertentu. Penanda aras melaksanakan kontrak Compact 7 September WebBrain yang dibekukan merentas 100 prompt penghalaan pusingan pertama dan 100 senario berbilang pusingan berbenih.

Spark-X2.6-4B mendahului model yang dinilai dalam padanan tindakan tepat yang ketat dengan **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 dan lfm3-vld-2b mendahului padanan keluarga alat yang lebih longgar dengan **32/89 (36.0%)**.

## Perbandingan: model baharu yang dinilai

Suite ini mengandungi 100 prompt pusingan pertama dan 100 senario berbenih. Sebelas senario Dev berada di luar mod Compact, meninggalkan **89 senario yang dinilai**. Ketat bermaksud panggilan alat seterusnya model sepadan dengan nama alat rujukan **dan argumennya**. Padanan longgar turut memberikan kredit kepada padanan nama alat dengan argumen yang menyimpang serta prosa terminal yang menjawab soalan pengguna tanpa memanggil alat yang berlebihan. Liputan panggilan berstruktur mengukur sama ada model mengeluarkan panggilan alat JSON yang sah.

| Model | Parameter | Panggilan berstruktur pusingan pertama (/100) | Tindakan tepat ketat (/89) | Padanan keluarga alat longgar (/89) | Kadar longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (Q4 baharu)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (Q4 baharu)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (Q4 baharu)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (Q4 baharu)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (Q4 baharu)** | 2B | 87 | 1 | 32 | 36.0% |

Semua model menggunakan input beku yang sama, kuantisasi (Q4_K_M), seed pensampelan deterministik (3407), dan concurrency=1 pada perkakasan RTX 5060 Ti khusus. MiniCPM-V-4.7-1B dan Liquid AI LFM3-1.7B dilaksanakan secara selari pada dua GPU RTX 5060 Ti yang tersedia, diikuti oleh Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada CUDA2. Digest SHA-256 disahkan sebelum inferens.

## Apa yang ditunjukkan oleh respons

### Panggilan alat dan keutamaan inspeksi

**Spark-X2.6-4B** dan **LFM3-1.7B** mencapai **100/100** kesahihan panggilan alat berstruktur dalam penghalaan pusingan pertama, menunjukkan pematuhan yang kuat kepada skema pemanggilan fungsi OpenAI. Kedua-dua **WebBrain-Compass-VLD-Tiny-v5** dan **MiniCPM-V-4.7-1B** mencapai **97/100**, menjawab terus tiga pertanyaan percakapan tanpa mengaktifkan alat yang tidak perlu, manakala **LFM3-VLD-2B** mencapai **87/100**, menyelesaikan 13 pertanyaan percakapan dengan teks terminal terus.

Seperti yang diperhatikan dalam ujian model padat terdahulu, model kecil menunjukkan bias yang berat terhadap inspeksi pokok apabila berhadapan dengan tugas navigasi web:

| Model | Rujukan tepat pusingan pertama (/100) | Panggilan pokok pusingan pertama (/100) | Anti-pola senario (/89) | Ralat pengangkutan / pelayan | Had panjang output |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** memanggil `get_accessibility_tree` pada 75/100 prompt pusingan pertama, turun daripada 78/100 pada Spark-X2.5-4B. Ia sepadan dengan 11/89 tindakan ketat dan 29/89 tindakan longgar, menyamai skor ketat pendahulunya sambil menunjukkan rintangan anti-pola yang kukuh (hanya 2 keputusan anti-pola).
- **LFM3-1.7B** menunjukkan peningkatan ketara berbanding generasi LFM 2.5: skor ketatnya melonjak kepada **10/89** (berbanding 4/89 untuk LFM2.5-2.6B), manakala panggilan navigasi pusingan pertamanya mencapai 27/100 dengan hanya 1 anti-pola merentas keseluruhan suite senario. Pada latensi purata 190ms setiap langkah pada RTX 5060 Ti, ia model terpantas dalam barisan ini.
- **MiniCPM-V-4.7-1B** menunjukkan kepelbagaian lebih tinggi dalam pemilihan alat awal (memanggil fetch_url, click, read_page, dan inspect_viewport) dan mencapai **27/89 (30.3%)** padanan keluarga alat longgar, tetapi hanya mencapai 2 padanan ketat disebabkan penyimpangan argumen, disertai 4 anti-pola dan 1 ralat panjang konteks.
- **WebBrain-Compass-VLD-Tiny-v5** mencapai **skor padanan longgar tertinggi 32/89 (36.0%)**, mengatasi Spark-X2.6-4B (29/89) dan MiniCPM-V-4.7-1B asas (27/89). Ia juga mendahului semua model dalam padanan rujukan tepat pusingan pertama dengan **8/100**, sambil menunjukkan kebergantungan pertanyaan pokok yang paling rendah (50/100). Di-tune halus secara khusus untuk penahanan GUI pelayar dan penghalaan keputusan, ia menghasilkan 7 padanan senario ketat (lebih tiga kali ganda daripada 2 pada MiniCPM-V asas) dan mengutamakan navigasi terus, input borang (`type_ax`), dan klik berbanding pertanyaan pokok pasif.
- **LFM3-VLD-2B** mencapai **skor padanan longgar tertinggi bersama 32/89 (36.0%)**, menyamai WebBrain-Compass-VLD-Tiny-v5. Di-tune halus dengan kaedah Pegasus VLD pada tulang belakang hibrid konvolusi/atenion Liquid AI, ia menunjukkan elakan anti-pola yang hampir sempurna (hanya 2/89 merentas keseluruhan suite senario) dan 0 ralat, menunjukkan bahawa penahanan keputusan khusus tugas meningkatkan secara ketara keupayaan penghalaan padat Liquid AI (naik daripada 19/89 kepada 32/89).

## Progresi generasi: Spark, LFM, MiniCPM, dan WebBrain VLD

Membandingkan rilis baharu dengan pendahulu langsungnya dalam penanda aras beku WebBrain mendedahkan penghalusan arkitektur yang ketara:

1. **Spark-X2.6 vs Spark-X2.5**: Spark-X2.6-4B mengekalkan pelaksanaan ketat kelas atasan (11/89) dan kesetiaan panggilan berstruktur 100% yang bersih, dengan bias inspeksi pokok yang dikurangkan dan throughput penilaian prompt yang lebih baik pada teras tensor Ada/Blackwell moden.
2. **Liquid AI LFM3 vs LFM2.5**: LFM3-1.7B menggandakan lebih daripada dua kali skor ketat LFM2.5-2.6B (10/89 vs 4/89) sambil memerlukan 35% kurang parameter dan berjalan pada hampir 500 token/saat jumlah throughput dalam llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 vs MiniCPM-V 4.7 asas**: Walaupun kedua-dua berkongsi arkitektur padat 1B yang sama dan pemberat Q4_K_M 672MB, fine-tune VLD selari tugas WebBrain meningkatkan ketepatan alat secara dramatik: padanan ketat meningkat daripada 2/89 kepada 7/89, dan padanan longgar mencapai 32/89.
4. **LFM3-VLD-2B vs LFM3-1.7B asas**: Penggunaan latihan keputusan VLD WebBrain pada arkitektur hibrid 2B Liquid AI meningkatkan padanan alat longgar sebanyak +14.7 mata peratusan (36.0% vs 21.3%), sambil mengekalkan profil eksekusi yang sangat bersih (2 anti-pola, 0 ralat). Kedua-dua fine-tune WebBrain VLD kini seri tempat pertama antara semua model padat yang dinilai dalam penghalaan keluarga alat.

## Perbandingan lengkap dengan model padat bersejarah

Jadual di bawah menghimpunkan semua model yang dinilai pada kontrak Compact beku WebBrain, disusun mengikut skor ketat, kemudian skor longgar:

| Model | Parameter | Panggilan berstruktur pusingan pertama (/100) | Tindakan tepat ketat (/89) | Padanan keluarga alat longgar (/89) | Kadar longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B dilaporkan | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (Q4 baharu)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (Q4 baharu)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (Q4 baharu)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (Q4 baharu)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (Q4 baharu)** | 2B | 87 | 1 | 32 | 36.0% |

## Persediaan perkakasan dan metodologi

Larian dijalankan secara setempat pada Ubuntu 24.04 dengan dua GPU **NVIDIA GeForce RTX 5060 Ti** (16GB VRAM setiap satu). MiniCPM-V-4.7-1B berjalan pada CUDA2 (port 18080) dan LFM3-1.7B berjalan pada CUDA1 (port 18081) secara serentak, diikuti oleh Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada CUDA2.

Backend serving ialah `llama.cpp` build b11960 dengan pecutan CUDA, Flash Attention diaktifkan, seed pensampelan 3407, Act temperature 0.15, Ask temperature 0.3, top-p 1, top-k 0, min-p 0, dan penalti pengulangan 1. Templat sembang Jinja asli digunakan dengan penalaran/pemikiran dilumpuhkan untuk menanda aras penghalaan ejen teras.

| Model | Repositori GGUF rasmi | Revisi dipin | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Muat turun [data perbandingan](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json) lengkap. Jejak setiap kes, log, dan audit bukti mentah disimpan di bawah `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
