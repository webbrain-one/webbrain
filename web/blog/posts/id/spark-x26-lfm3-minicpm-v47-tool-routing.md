---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7, dan Model VLD WebBrain: Perutean Agen Kompak di NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark agen kompak beku yang membandingkan Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B secara lokal pada dua GPU NVIDIA RTX 5060 Ti.
excerpt: >
  Eksekusi resmi Q4 GGUF untuk Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada benchmark browser beku WebBrain, dengan eksekusi paralel di dua GPU RTX 5060 Ti dan papan peringkat historis yang diperluas hingga 20 model.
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

Kami mengevaluasi **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B** secara lokal pada dua GPU NVIDIA GeForce RTX 5060 Ti menggunakan checkpoint Q4_K_M GGUF resmi dengan revisi yang dikunci. Benchmark menjalankan kontrak Compact beku WebBrain tertanggal 7 September pada 100 prompt perutean giliran pertama dan 100 skenario multi-giliran dengan seed tetap.

Spark-X2.6-4B memimpin di antara model yang dievaluasi pada pencocokan aksi eksak ketat dengan **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 dan lfm3-vld-2b memimpin pencocokan keluarga tool yang lebih longgar dengan **32/89 (36.0%)**.

## Perbandingan: model yang baru dievaluasi

Rangkaian ini berisi 100 prompt giliran pertama dan 100 skenario dengan seed tetap. Sebelas skenario Dev berada di luar mode Compact, sehingga **89 skenario yang dinilai**. Ketat berarti panggilan tool berikutnya dari model cocok dengan nama tool referensi **dan argumennya**. Pencocokan longgar juga memberi kredit pada kecocokan nama tool dengan argumen berbeda serta prosa terminal yang menjawab pertanyaan pengguna tanpa memanggil tool berlebih. Cakupan panggilan terstruktur mengukur apakah model mengeluarkan panggilan tool JSON yang valid.

| Model | Parameter | Panggilan terstruktur giliran pertama (/100) | Aksi eksak ketat (/89) | Pencocokan keluarga tool longgar (/89) | Tingkat longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (Q4 baru)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (Q4 baru)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (Q4 baru)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (Q4 baru)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (Q4 baru)** | 2B | 87 | 1 | 32 | 36.0% |

Semua model menggunakan input beku yang sama, kuantisasi (Q4_K_M), seed sampling deterministik (3407), dan concurrency=1 pada perangkat keras RTX 5060 Ti khusus. MiniCPM-V-4.7-1B dan Liquid AI LFM3-1.7B dijalankan paralel pada dua GPU RTX 5060 Ti yang tersedia, diikuti Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada CUDA2. Digest SHA-256 diverifikasi sebelum inferensi.

## Apa yang ditunjukkan respons

### Preferensi pemanggilan tool dan inspeksi

**Spark-X2.6-4B** dan **LFM3-1.7B** mencapai validitas panggilan tool terstruktur **100/100** pada perutean giliran pertama, menunjukkan kepatuhan kuat pada skema function calling OpenAI. **WebBrain-Compass-VLD-Tiny-v5** dan **MiniCPM-V-4.7-1B** sama-sama mencapai **97/100**, dengan menjawab tiga kueri percakapan secara langsung tanpa memanggil tool yang tidak perlu, sementara **LFM3-VLD-2B** mencapai **87/100** dengan menyelesaikan 13 kueri percakapan melalui teks terminal langsung.

Seperti yang diamati pada pengujian model kompak sebelumnya, model kecil menunjukkan bias kuat ke inspeksi pohon saat menghadapi tugas navigasi web:

| Model | Referensi eksak giliran pertama (/100) | Panggilan pohon giliran pertama (/100) | Anti-pola skenario (/89) | Galat transport / server | Batas panjang keluaran |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** memanggil `get_accessibility_tree` pada 75/100 prompt giliran pertama, turun dari 78/100 pada Spark-X2.5-4B. Model ini mencocokkan 11/89 aksi ketat dan 29/89 aksi longgar, menyamai skor ketat pendahulunya sambil menunjukkan ketahanan anti-pola yang solid (hanya 2 putusan anti-pola).
- **LFM3-1.7B** menunjukkan peningkatan nyata dibanding generasi LFM 2.5: skor ketatnya melonjak ke **10/89** (dibanding 4/89 pada LFM2.5-2.6B), sementara panggilan navigasi giliran pertama mencapai 27/100 dengan hanya 1 anti-pola di seluruh rangkaian skenario. Dengan latensi rata-rata 190ms per langkah pada RTX 5060 Ti, model ini tercepat dalam jajaran tersebut.
- **MiniCPM-V-4.7-1B** menunjukkan keragaman lebih tinggi dalam pemilihan tool awal (memanggil fetch_url, click, read_page, dan inspect_viewport) dan mencapai **27/89 (30.3%)** pencocokan keluarga tool longgar, tetapi hanya meraih 2 kecocokan ketat karena perbedaan argumen, disertai 4 anti-pola dan 1 galat panjang konteks.
- **WebBrain-Compass-VLD-Tiny-v5** mencapai **skor pencocokan longgar tertinggi 32/89 (36.0%)**, mengungguli Spark-X2.6-4B (29/89) dan MiniCPM-V-4.7-1B basis (27/89). Model ini juga memimpin semua model pada kecocokan referensi eksak giliran pertama dengan **8/100**, sekaligus menunjukkan ketergantungan terendah pada kueri pohon (50/100). Di-fine-tune khusus untuk grounding GUI browser dan perutean keputusan, model ini menghasilkan 7 kecocokan ketat skenario (lebih dari tiga kali lipat 2 pada MiniCPM-V basis) dan lebih memilih navigasi langsung, input formulir (`type_ax`), serta klik dibanding kueri pohon pasif.
- **LFM3-VLD-2B** mencapai **skor pencocokan longgar tertinggi bersama 32/89 (36.0%)**, menyamai WebBrain-Compass-VLD-Tiny-v5. Di-fine-tune dengan metode Pegasus VLD pada backbone hibrida konvolusi/atensi Liquid AI, model ini menunjukkan penghindaran anti-pola yang nyaris sempurna (hanya 2/89 di seluruh rangkaian skenario) dan 0 galat, membuktikan bahwa grounding keputusan khusus tugas secara signifikan mengangkat kemampuan perutean kompak Liquid AI (dari 19/89 menjadi 32/89).

## Progresi antar-generasi: Spark, LFM, MiniCPM, dan WebBrain VLD

Membandingkan rilis baru dengan pendahulunya langsung pada benchmark beku WebBrain mengungkap penyempurnaan arsitektur yang berarti:

1. **Spark-X2.6 vs Spark-X2.5**: Spark-X2.6-4B mempertahankan eksekusi ketat kelas atas (11/89) dan fidelitas panggilan terstruktur 100% yang bersih, dengan bias inspeksi pohon yang berkurang dan throughput evaluasi prompt yang lebih baik pada tensor core Ada/Blackwell modern.
2. **Liquid AI LFM3 vs LFM2.5**: LFM3-1.7B lebih dari menggandakan skor ketat LFM2.5-2.6B (10/89 vs 4/89) sambil membutuhkan 35% lebih sedikit parameter dan berjalan pada throughput total mendekati 500 token/detik di llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 vs MiniCPM-V 4.7 basis**: Meski keduanya berbagi arsitektur kompak 1B yang sama dan bobot Q4_K_M 672MB, fine-tune VLD selaras tugas dari WebBrain meningkatkan presisi tool secara dramatis: pencocokan ketat naik dari 2/89 menjadi 7/89, dan pencocokan longgar mencapai 32/89.
4. **LFM3-VLD-2B vs LFM3-1.7B basis**: Menerapkan pelatihan keputusan VLD WebBrain pada arsitektur hibrida 2B Liquid AI meningkatkan pencocokan tool longgar sebesar +14,7 poin persentase (36,0% vs 21,3%), sambil mempertahankan profil eksekusi yang sangat bersih (2 anti-pola, 0 galat). Kedua fine-tune WebBrain VLD kini menempati peringkat pertama bersama di antara semua model kompak yang dievaluasi dalam perutean keluarga tool.

## Perbandingan lengkap dengan model kompak historis

Tabel berikut menghimpun semua model yang dievaluasi pada kontrak Compact beku WebBrain, diurutkan berdasarkan skor ketat, lalu skor longgar:

| Model | Parameter | Panggilan terstruktur giliran pertama (/100) | Aksi eksak ketat (/89) | Pencocokan keluarga tool longgar (/89) | Tingkat longgar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B dilaporkan | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (Q4 baru)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (Q4 baru)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (Q4 baru)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (Q4 baru)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (Q4 baru)** | 2B | 87 | 1 | 32 | 36.0% |

## Perangkat keras dan metodologi

Pengujian dijalankan secara lokal pada Ubuntu 24.04 dengan dua GPU **NVIDIA GeForce RTX 5060 Ti** (masing-masing 16GB VRAM). MiniCPM-V-4.7-1B berjalan pada CUDA2 (port 18080) dan LFM3-1.7B pada CUDA1 (port 18081) secara bersamaan, diikuti Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, dan LFM3-VLD-2B pada CUDA2.

Backend penyaji adalah `llama.cpp` build b11960 dengan akselerasi CUDA, Flash Attention aktif, seed sampling 3407, temperatur Act 0.15, temperatur Ask 0.3, top-p 1, top-k 0, min-p 0, dan penalti pengulangan 1. Template chat Jinja native digunakan dengan reasoning/thinking dinonaktifkan untuk membenchmark perutean agen inti.

| Model | Repositori GGUF resmi | Revisi terkunci | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Unduh [data perbandingan lengkap](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Trace per kasus mentah, log, dan audit bukti disimpan di `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.
