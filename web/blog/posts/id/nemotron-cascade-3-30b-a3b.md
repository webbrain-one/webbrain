---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE open agentic-coding dari NVIDIA akhirnya memiliki quant GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA merilis Nemotron-Labs Cascade-3 30B-A3B pada 18 Desember 2026: MoE Mamba-hybrid 30B dengan 3B parameter aktif, dilatih pasca-pelatihan untuk agentic coding dengan Cascade RL, dan kini tersedia sebagai quant GGUF mulai dari ~16,7 GiB. SWE-bench Verified 75,7 dan Terminal-Bench 2.1 85,3, seluruhnya masih dilaporkan oleh vendor untuk saat ini.
excerpt: >
  Cascade-3 adalah model open agentic-coding generasi ketiga NVIDIA: hibrida Nemotron-H 31,6B (23 Mamba, 23 MoE, 6 layer atensi) dengan 3B parameter aktif, dilatih pada hampir 1 juta lingkungan pengkodean dan terminal. Ia menyamai Qwen4-35B-A3B pada Terminal-Bench 2.1 dengan 3B aktif, mencatat 75,7 pada SWE-bench Verified, dan 97 repo kuantisasi berarti ia akhirnya berjalan secara lokal — Q4_K_M pada ~24,7 GB muat pada kartu 32 GB atau susunan 2x16 GB.
titleTag: >
  Liputan arsitektur Nemotron-Labs Cascade-3 30B-A3B - Blog WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: MoE open agentic-coding dari NVIDIA
ogDescription: >
  Arsitektur, pelatihan Cascade RL, benchmark vendor, ukuran quant GGUF, dan kecocokan perangkat keras lokal untuk model coding hibrida Nemotron-H 30B-A3B milik NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE agentic-coding, quant GGUF kini tersedia
twitterDescription: >
  MoE Mamba-hybrid 31,6B NVIDIA dengan 3B parameter aktif: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (dilaporkan vendor). 97 repo quant, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA merilis [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) pada 18 Desember 2026, dan ini adalah model agentic-coding yang kami tandai dalam pemindaian 21 Desember lalu namun terpaksa kami lewati: saat itu belum ada kuantisasi GGUF-nya. Hal tersebut berubah minggu ini — model ini sekarang memiliki 97 repo kuantisasi, dari Q2_K pada ~16,7 GiB hingga Q8_0, dan build llama.cpp terbaru membawa dukungan MoE `nemotron_h` yang diperlukan untuk menjalankannya. Untuk model pengkodean berparameter aktif 3B di bawah lisensi terbuka, ini adalah kandidat inferensi lokal yang layak diliput karena keunggulannya sendiri.

## Apa sebenarnya Cascade-3

[Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) menggambarkan model Mixture-of-Experts terbuka 30B dengan sekitar 3B parameter aktif, yang dilatih pasca-pelatihan dari [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — basis yang sama dengan Nemotron-Cascade 2. Resep pasca-pelatihannya adalah Cascade RL ditambah multi-domain on-policy distillation (MOPD), yang diterapkan pada hampir 1 juta lingkungan dan tugas yang mencakup rekayasa perangkat lunak, penggunaan terminal, pengkodean front-end, keamanan siber, dan pembuatan 3D. Lisensinya adalah [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permisif, tetapi bukan Apache/MIT; anggap sebagai "bobot terbuka dengan ketentuan NVIDIA", keluarga yang sama dengan model Nemotron 3.5 Decision yang kami bahas sebelumnya.

## Arsitektur: MoE Mamba-hybrid

String arsitekturnya adalah `NemotronHForCausalLM` (`nemotron_h`), dan angka dari model card-nya sangat spesifik:

| Properti | Nilai |
| --- | --- |
| Total parameter | 31.577.937.344 (~31,6B) |
| Parameter aktif | ~3B (sebutan A3B) |
| Layer | 52: 23 Mamba, 23 MoE, 6 atensi |
| Ukuran tersembunyi | 2.688 |
| Pakar yang dirutekan (routed experts) | 128, 6 dipilih per token; 1 pakar bersama |
| Attention head / KV head | 32 / 2 (GQA) |
| Kosakata | 131.072 |
| Batas konteks konfigurasi | 1.048.576 token |

Dua detail struktural penting untuk penggunaan lokal. Pertama, komposisi layer — 23 layer Mamba-2, 23 layer MoE, dan hanya 6 layer atensi — adalah pola hibrida Nemotron-H: konteks panjang tetap murah karena sebagian besar layer tidak membawa KV cache, dan 6 layer atensi hanya menggunakan 2 KV head. Kedua, dengan 128 routed expert dan 6 yang aktif per token ditambah satu shared expert, komputasi per token tetap berada di wilayah A3B meskipun bobotnya 31,6B — Anda membayar di memori, bukan di FLOP.

Template obrolannya adalah ChatML dengan mode thinking bawaan (`enable_thinking=True`) dan mode instruct yang membuka giliran asisten dengan blok penalaran kosong; untuk percakapan multi-turn, ia mempertahankan penalaran sebelumnya kecuali Anda meneruskan `truncate_history_thinking=True`. Pemanggilan tool menggunakan format XML Qwen3-Coder, sehingga `--tool-call-parser qwen3_coder` milik vLLM dan parser penalaran `nano_v3` yang dibundel menangani keduanya.

## Benchmark: kuat, tetapi seluruhnya dilaporkan vendor

Tabel utama model card, dijalankan dalam harness mini-swe-agent (temperature 1.0, top_p 0.95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75,7 | — | 76,0 | 79,2 |
| SWE Multilingual | 73,1 | — | 66,9 | 73,7 |
| SWE Pro V1 | 59,4 | 61,7 | 51,2 | — |
| SWE Pro V2 | 95,3 | — | — | — |
| DeepSWE v1.1 | 55,4 | 61,8 | — | 48,2 |
| Terminal-Bench 2.1 | 85,3 | 85,7 | 51,7 | 71,6 |
| Terminal-Bench 4.0 | 19,1 | 19,9 | — | 5,6 |
| NL2Repo | 55,6 | 51,7 | — | — |
| CyberGym | 74,5 | 38,5 | — | — |
| BrowseComp | 70,5 | 66,0 | — | — |
| Tau3 | 72,9 | 67,2 | — | — |
| AIME26 | 93,8 | 92,7 | 94,7 | — |
| GPQA-Diamond | 84,8 | 86,0 | 83,5 | — |
| HLE (no tool) | 15,4 | 21,4 | 22,0 | — |

Pembacaan yang jujur: Cascade-3 menyamai atau mengungguli Qwen4-35B-A3B di sebagian besar baris agen (Terminal-Bench 2.1 sebesar 85,3 vs 85,7 adalah seri, NL2Repo dan CyberGym menang telak, DeepSWE dan HLE kalah) sambil hanya mengaktifkan 3B parameter. BrowseComp 70,5 dan Tau3 72,9 adalah baris yang paling perlu diperhatikan oleh pembuat agen peramban — keduanya adalah benchmark penggunaan web/tool secara umum, bukan hanya kode.

**Belum ada pengukuran independen.** Setiap skor di atas berasal dari harness NVIDIA sendiri, dan [analisis Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) mengonfirmasi bahwa Artificial Analysis juga belum mencantumkan skornya. Laporan teknisnya masih menunggu terbit, jadi perlakukan tabel ini sebagai klaim vendor sampai ada pihak lain yang menjalankannya ulang — yang merupakan hal persis yang akan kami benchmark di harness WebBrain kami sendiri sebelum memercayainya sebagai planner.

## Kuantisasi: 97 repo, dan ukurannya muat di 32 GB

Alasan penolakan dari pemindaian terakhir kami — tidak ada GGUF — sudah hilang. [Pohon model](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) mencantumkan 97 kuantisasi; dua yang paling banyak digunakan adalah milik [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) dan [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Ukuran representatif (bartowski, GB desimal):

| Quant | Ukuran |
| --- | ---: |
| IQ2_XXS | 18,1 GB |
| Q3_K_S | 18,2 GB |
| Q4_0 | 18,3 GB |
| Q4_K_M | 24,7 GB |
| Q5_K_M | 26,2 GB |
| Q6_K | 33,6 GB |
| Q8_0 | 33,6 GB |

Perhatikan batas bawahnya: bahkan IQ2_XXS berukuran ~18 GB karena jumlah total parameter 31,6B itu nyata — ini adalah model yang berat di memori dan ringan di komputasi. Pada perangkat keras acuan kami, artinya:

- **RTX 5060 Ti / 4060 Ti 16 GB (kartu tunggal):** tidak ada yang muat sepenuhnya di kartu; Q2_K/Q3_K_S pada ~16,7–18,2 GiB memerlukan offload tensor pakar ke CPU. Dengan 3B parameter aktif, inferensi MoE yang di-offload sebenarnya layak dijalankan — pakar adalah bagian terbesar dari bobot dan jalur panasnya kecil.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) muat dengan menyisakan ruang untuk konteks. Ini adalah rumah kartu-tunggal alaminya.
- **Susunan 2x 16 GB (total 32 GB):** Q4_K_M terbagi rapi di kedua kartu.

**OpenRouter:** tidak terdaftar — memeriksa [API model](https://openrouter.ai/api/v1/models) pada 23 Desember 2026; tidak ada entri Cascade-3, jadi vLLM lokal atau hosting mandiri adalah satu-satunya cara untuk menjalankannya.

Untuk llama.cpp, Anda memerlukan build yang mengenali `nemotron_h` MoE — repo quant diuji terhadap build dari pertengahan Desember 2026 (misalnya repo Jpluethe mengutip llama.cpp `59b7165`; build bawaan yang lebih lama di aplikasi seperti LM Studio atau Ollama mungkin belum memilikinya). Dukungan vLLM resmi tersedia mulai `vllm>=0.25.1` dengan plugin parser penalaran `nano_v3`.

## Konteks WebBrain

Cascade-3 menyasar tepat pada ceruk agen pengkodean dan agen terminal, tetapi baris BrowseComp/Tau3 menjadikannya **kandidat planner umum** yang masuk akal juga: pelatihan penggunaan tool agen, mode thinking/instruct, serta jalur dekode 3B-aktif yang menjaga latensi tetap wajar pada perangkat keras konsumen. Desain Mamba-hybrid adalah taruhan yang menarik — jika klaim NVIDIA bahwa layer-layer ini dapat menskalakan hingga konteks 1M terbukti dalam praktik, planner lokal dapat membawa riwayat penelusuran yang panjang tanpa terbentur dinding KV-cache yang menghentikan model padat 30B.

Catatannya sama seperti setiap rilis terbuka NVIDIA akhir-akhir ini: OpenMDW-1.1 bukan lisensi permisif standar, setiap benchmark dilaporkan oleh vendor, dan komunitas verifikasi independen belum menyusul. Pantau laporan teknis dan pengujian ulang SWE-bench pihak ketiga; jika harness independen mereproduksi angka yang mendekati 75,7 pada SWE-bench Verified dengan 3B aktif, ini menjadi model agentic-coding lokal bawaan. Sampai saat itu ia berstatus "klaim vendor kuat, akhirnya bisa dijalankan secara lokal" — layak diunduh quant-nya di kartu 32 GB, belum layak untuk migrasi planner.

**Tautan:** [Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog riset NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [GGUF bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Analisis Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)