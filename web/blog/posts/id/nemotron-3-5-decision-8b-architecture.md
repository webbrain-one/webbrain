---
title: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka NVIDIA untuk gating agen
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA merilis Nemotron 3.5 Decision 8B pada 15 Desember 2026: model keputusan padat 8,49B dengan atensi dua arah yang mengembalikan pilihan JSON, probabilitas, dan skor alih-alih teks. GGUF resmi ggml-org mulai dari 5,77 GB, dan skor Decision Index independen menempatkannya dalam persaingan untuk routing agen lokal.
excerpt: >
  Nemotron 3.5 Decision 8B bukanlah model obrolan. Ia membaca state dan pertanyaan lalu mengembalikan keputusan JSON terstruktur dalam satu forward pass — keluaran pilihan, boolean, dan skor dengan vektor probabilitas. Dibangun di atas Ministral 3 dengan atensi dua arah, ia dirilis di bawah OpenMDW-1.1 dengan kuantisasi GGUF resmi mulai dari 5,77 GB, menjadikannya kandidat gerbang lokal untuk routing tool dan peninjauan aksi bergaya WebBrain.
titleTag: >
  Liputan arsitektur Nemotron 3.5 Decision 8B - Blog WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka untuk gating agen
ogDescription: >
  Arsitektur, tata letak atensi, ukuran kuantisasi, dan skor Decision Index independen untuk model keputusan berbobot terbuka 8,49B dari NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: model keputusan terbuka, GGUF 5,77 GB
twitterDescription: >
  Basis Ministral 3 padat 8,49B, atensi dua arah, keputusan JSON alih-alih teks. GGUF resmi, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA merilis [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) di Hugging Face pada 15 Desember 2026, dan model ini terus menanjak di tangga tren sejak saat itu. Ringkasnya: ini bukan model obrolan. Ini adalah **model keputusan (decision model)** berbobot terbuka — Anda memberinya sebuah `state` beserta sekumpulan pertanyaan bernama, lalu ia menjawab dengan JSON terstruktur (pilihan, probabilitas, skor) dalam satu forward pass, tanpa generasi teks dan tanpa streaming. Hal itu menjadikannya jenis perkakas yang berbeda dari LLM planner yang biasanya kami benchmark, dan pendamping yang berpotensi berguna untuk gating agen, routing model, dan pemilihan tool pada sistem seperti WebBrain.

## Apa yang sebenarnya dilakukan oleh model keputusan

[Model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) menjelaskan format permintaannya secara presisi: payload JSON dengan `state` (bukti) dan satu atau lebih `questions` bernama. Tiga tipe pertanyaan didukung:

- **`choice`** — memilih satu opsi dari hingga 256 kandidat; mengembalikan opsi yang dipilih, vektor probabilitas opsi satu dimensi, dan nilai kepercayaan.
- **`noul`** (boolean) — mengembalikan probabilitas skalar untuk nilai benar (true).
- **`score`** — skala berurutan; mengembalikan indeks tingkat yang diharapkan, probabilitas tingkat, dan legenda.

Penerapan yang dituju NVIDIA adalah "system of models": model keputusan menangani keputusan yang sering dan terbatas dalam alur kerja agen — triase, routing, persetujuan — dan menyerahkan kasus yang kompleks ke model yang lebih besar atau manusia. Model card mencantumkan tiga penggunaan konkret: **routing model** (mengklasifikasikan permintaan dan memilih di antara model yang disediakan, dapat dipasangkan dengan [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) sebagai pengklasifikasi routing), **pemilihan tool dan skill** (memilih tool atau aksi berikutnya dari opsi yang ditentukan aplikasi), dan **pemeriksaan keamanan/kebijakan** (memindai prompt yang masuk untuk upaya injeksi dan meninjau usulan pemanggilan tool sebelum dijalankan).

Satu catatan yang dinyatakan lugas oleh model card: nilai kepercayaan yang dikembalikannya **bukan probabilitas kebenaran yang terkalibrasi**. Perlakukan nilainya sebagai sinyal routing, bukan jaminan.

## Arsitektur: Ministral 3, padat, dua arah

Dari [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) dan model card:

| Properti | Nilai |
| --- | --- |
| Total parameter | 8,49B (padat, bukan MoE) |
| Arsitektur | `NemotronForDecision`, `model_type: ministral3` — Transformer padat Ministral 3 |
| Layer / ukuran tersembunyi | 34 layer, 4096 tersembunyi, 14336 perantara (SwiGLU) |
| Atensi | 32 query head, 8 KV head (GQA), head_dim 128 |
| Kausalitas | `is_causal: false` — atensi sepenuhnya **dua arah** di dalam setiap pembacaan |
| KV cache | `use_cache: false` — satu forward pass per pembacaan, tanpa decoding autoregresif |
| Pengodean posisi | YaRN RoPE (`rope_theta` 5.000.000, faktor 16, diskalakan dari posisi maks asli 16K) |
| Panjang baca maksimum | 131.072 token (128K) per pembacaan model — state, instruksi, opsi, dan token template semuanya dihitung |
| Kosakata | 131.072 token |
| Checkpoint dasar | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), dikembangkan dari Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Dua detail arsitektur layak disimak. Pertama, atensi dua arah (`is_causal: false`) adalah hal yang memisahkan model ini dari LM kausal standar: setiap token dalam sebuah pembacaan memperhatikan setiap token lainnya, yang cocok untuk tugas pemberian skor satu-lintasan tetapi menyingkirkannya sebagai model obrolan generatif. Kedua, `use_cache: false` berarti tidak ada KV cache yang menumpuk — setiap pertanyaan dievaluasi dalam forward pass-nya sendiri (atau lintasan bersama pada mode throughput), sehingga memori tidak membengkak sebagaimana pada konteks percakapan panjang.

Checkpoint ini mendukung **dua tata letak atensi**, yang dikonfigurasi per permintaan:

- **Mode akurasi** (bawaan, `state_sees_own_question`): setiap pembacaan memasangkan state bersama dengan tepat satu pertanyaan. Semantik paling bersih, satu pembacaan per pertanyaan.
- **Mode throughput** (`state_sees_no_questions`): state dan beberapa blok pertanyaan berbagi satu pembacaan; state hanya memperhatikan dirinya sendiri, setiap pertanyaan memperhatikan state dan bloknya sendiri. Ini mengamortisasi pemrosesan state di seluruh pertanyaan pada masukan yang panjang, tetapi NVIDIA mencatat bahwa prediksi dapat berubah dan akurasi bisa turun — bandingkan keduanya pada beban kerja Anda.

Batas keras dari konfigurasi checkpoint: hingga 256 opsi kandidat per pertanyaan `choice`/`score`, 1.024 total opsi lintas pertanyaan dalam pembacaan shared-state, dan 512 pertanyaan per permintaan. Runtime penyajian dapat menerapkan batas lebih rendah — server HTTP Transformers membatasi pertanyaan choice/score hingga 26 opsi dan 64 pertanyaan per permintaan, dan contoh vLLM/SGLang berjalan pada konteks 32K.

## Lisensi: OpenMDW-1.1, penggunaan komersial diizinkan

Bobot dirilis di bawah [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), dan model card menyatakan bahwa model ini "siap untuk penggunaan komersial maupun non-komersial". Checkpoint Ministral-3-8B-Instruct hulu yang menjadi turunannya berlisensi Apache 2.0, sehingga rantai lisensinya bersih. Ini perbedaan bermakna dari banyak rilis NVIDIA yang membawa ketentuan riset yang lebih ketat.

## Ukuran kuantisasi: GGUF resmi mulai 5,77 GB

[Repositori GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) mengirimkan empat presisi (ukuran berkas diverifikasi terhadap pohon repositori):

| Kuantisasi | Ukuran |
| --- | --- |
| BF16 | 16,99 GB |
| Q8_0 | 9,03 GB |
| NVFP4 | 6,60 GB |
| Q4_K_M | 5,77 GB |

[Checkpoint safetensors NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) berukuran 7,09 GB. Kuantisasi komunitas juga tersedia: build MLX 4-bit/8-bit, varian FP8, dan beberapa konversi GGUF komunitas.

Untuk anggaran VRAM 16 GB — kelas RTX 5060 Ti / 4060 Ti — GGUF Q4_K_M sebesar 5,77 GB menyisakan ruang yang nyaman bahkan dengan jendela konteks yang panjang, dan Q8_0 pada 9,03 GB masih muat. Bobot BF16 membutuhkan sekitar 17 GB ditambah overhead, yang hanya muat pada kartu 24 GB+ atau perangkat 32 GB seperti Intel Arc Pro B70. Runtime resmi (Transformers 5.23.0+, SGLang, vLLM) menargetkan GPU NVIDIA Ampere dan yang lebih baru (compute capability 8.0+); untuk perangkat keras non-NVIDIA, GGUF resmi ggml-org berarti jalur llama.cpp adalah rute yang praktis.

## Benchmark independen: skor Decision Index sudah ada

Tidak seperti banyak rilis baru, model ini sudah dievaluasi oleh pihak ketiga. Kedua indeks mengukur **checkpoint NVFP4 dalam mode throughput**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** keseluruhan (endpoint yang dihosting DeepInfra). Skor komponen: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (pengelola papan peringkat Hugging Face, dievaluasi pada 1× RTX PRO 6000): skor penuh **56,53**, **70,61** pada indeks publik.

Dari indeks publik 37-benchmark (seperti yang dilaporkan di model card), hasil terkait tool yang menonjol: akurasi case-exact BFCL 98,05, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — sementara tugas pengetahuan lebih moderat (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Profil tersebut cocok dengan tujuan desainnya: kuat pada keputusan terstruktur yang terbatas; lemah pada pengetahuan terbuka. Kami belum menjalankan benchmark planner WebBrain kami sendiri terhadapnya, jadi perlakukan angka-angka ini sebagai angka yang dilaporkan vendor dan papan peringkat.

## Kecocokan untuk WebBrain: gerbang, bukan planner

Untuk stack agen peramban WebBrain, peran alaminya **bukan** menggantikan LLM planner — ia tidak menghasilkan teks, sehingga tidak dapat menyusun urutan pemanggilan tool. Kecocokannya adalah sebagai lapisan pendamping lokal yang cepat:

1. **Gating tool/aksi** — sebelum usulan aksi planner dieksekusi, model keputusan Q4_K_M pada GPU lokal dapat memberinya skor (izinkan / blokir / tinjau) terhadap kriteria yang ditentukan aplikasi. Skor BFCL dan API-Bank di atas menunjukkan inilah jenis penilaian terbatas yang dilatih pasca-pelatihan padanya.
2. **Routing model** — mengklasifikasikan tugas yang masuk dan meneruskan tugas sederhana ke model lokal kecil sambil menyimpan planner besar untuk langkah yang kompleks. Ini adalah pola yang didokumentasikan sendiri oleh NVIDIA dengan NeMo Switchyard, dan memetakan ke perbandingan routing yang sudah kami terbitkan (lihat [tabel perbandingan model routing tool compact](/blog/compact-tool-routing-models-compared/) kami).
3. **Triase dan eskalasi** — keluaran probabilitas (tipe `noul`) menyediakan ambang batas yang dapat disetel untuk kapan harus melakukan eskalasi ke model yang lebih besar atau ke manusia.

Penyajiannya tercakup oleh buku resep resmi: [integrasi SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) mengekspos endpoint `/v1/systemone` dan `/v1/decisions`, vLLM didukung, dan NVIDIA menerbitkan [resep fine-tuning NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) untuk pasca-pelatihan pada contoh keputusan Anda sendiri — bahkan ada [postingan blog NVIDIA tentang fine-tuning model ini untuk handoff model pada agen](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Status OpenRouter:** belum terdaftar. Kami memeriksa [API model OpenRouter](https://openrouter.ai/api/v1/models) secara langsung — varian Nemotron 3.5 lainnya (Lightning, Super VL) dihosting di sana, tetapi Decision 8B tidak ada, sehingga saat ini hanya untuk hosting mandiri.

## Kesimpulan

Nemotron 3.5 Decision 8B adalah model keputusan yang terdefinisi dengan baik, berlisensi bersih (OpenMDW-1.1), dapat digunakan secara komersial, dengan atensi dua arah pada basis padat Ministral 3, pembacaan 128K, GGUF resmi hingga 5,77 GB, dan evaluasi Decision Index pihak ketiga yang sudah tercatat. Model ini tidak akan menggantikan planner WebBrain, tetapi sebagai gerbang lokal untuk peninjauan tool-call dan routing model, ia adalah salah satu komponen "system of models" paling konkret yang dirilis NVIDIA tahun ini. Jika Anda menjalankan kartu 16 GB, build Q4_K_M adalah eksperimen pertama yang paling jelas.

*Sumber: [Model card HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [repo NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [repo GGUF ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [API model OpenRouter](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Semua ukuran berkas dan nilai konfigurasi diverifikasi 20 Desember 2026. Dihasilkan oleh cron pemantau model.*