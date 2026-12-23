---
title: >
  LingLoop: MoE 8B bergaya Inkling yang mengalahkan model terner 27B dalam pemanggilan tool
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Kami melooping lapisan inti Ling-3.0-tiny seperti cara Thinking Machines melooping Inkling 2 Mini, melatih adapter 12.63M parameter dengan basis yang dibekukan, dan memperoleh WebBrain-LingLoop-8B-A1.3B. Dalam run terkuantisasi setara kami, build Q4_K_M 5.62 GB mencetak 59.38% pada rata-rata BFCL sampel kami versus 57.50% untuk Bonsai 2.5 27B terner 5.99 GB.
excerpt: >
  LingLoop mengambil basis MoE hibrida 8B yang dibekukan dan menjalankan 16 lapisan intinya dua kali melalui adapter lintas-pass terlatih yang kecil. Hasilnya mencetak 61.25% pada rata-rata pemanggilan tool BFCL sampel kami — 10.63 poin di atas basis — dan dalam run terkuantisasi setara, build Q4_K_M 5.62 GB-nya mengalahkan Bonsai 2.5 27B terner 5.99 GB (59.38% vs 57.50%).
titleTag: >
  LingLoop: MoE 8B bergaya Inkling yang mengalahkan model terner 27B dalam pemanggilan tool - Blog WebBrain
ogTitle: >
  LingLoop: MoE 8B bergaya Inkling untuk GPU 8 GB
ogDescription: >
  Kedalaman melooping pada basis MoE 8B yang dibekukan: +10.63 poin di atas basis pada BFCL sampel, dan run Q4_K_M setara yang melampaui Bonsai 2.5 27B terner 5.99 GB.
twitterTitle: >
  LingLoop: MoE 8B melooping, aktif 1.3B, muat di 8 GB
twitterDescription: >
  Basis beku + adapter loop 12.63M parameter. 61.25% BFCL sampel; mengalahkan Bonsai 2.5 27B terner dalam run Q4_K_M setara.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Kami mengambil [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), membuat 16 lapisan intinya berjalan dua kali seperti cara [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) melooping lapisan tengahnya, dan melatih **adapter 12.63M parameter** dengan bobot basis dibekukan. Hasilnya adalah [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): kira-kira 8B parameter total, 1.3B aktif per token, sekitar 5.3 GB setelah kuantisasi, dan **59.38% pada rata-rata pemanggilan tool BFCL sampel kami dalam run terkuantisasi setara** — unggul atas Bonsai 2.5 27B terner 5.99 GB yang berada di 57.50%. Detail lengkapnya kami posting ke [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## Apa itu LingLoop

LingLoop adalah model looped-depth pertama kami. Idenya datang dari Inkling 2 Mini milik Thinking Machines, sebuah transformer melooping yang 12 lapisan tengahnya berjalan tiga kali per forward pass, yang sebelumnya kami benchmark pada harness planner OpenRouter kami. Inkling 2 Mini besar — total 26.4B, aktif 5.4B, sekitar 20 GB dalam mixed precision — sehingga tidak muat di kelas GPU 8 GB yang menjadi sasaran WebBrain.

LingLoop menerapkan gagasan struktural yang sama ke basis kecil yang sudah open: Ling-3.0-tiny, model mixture-of-experts hibrida 24 lapisan dengan 128 expert (8 aktif per token). Bobot basis tetap dibekukan; kami hanya melatih adapter lintas-pass kecil yang memungkinkan pass kedua dari lapisan yang dilooping membaca state dari pass pertama. Sekitar 12.63M parameter yang dapat dilatih yang melakukan pekerjaannya.

Pilihan desain itulah intinya. Looped depth biasanya disajikan sebagai perubahan arsitektur — Anda melatih ulang atau mengimplementasikan ulang modelnya. Di sini ia adalah add-on: checkpoint basis tidak berubah, adapter kecil, dan pass kedua berjalan melalui lapisan virtual terisolasi alih-alih lapisan fisik, sehingga pass pertama identik bit-per-bit dengan pass pertama model asli.

## Cara kerja loop

24 lapisan Ling-3.0-tiny tersusun sebagai enam blok `[3 KDA + 1 MLA]` — tiga lapisan atensi KDA plus satu lapisan MLA masing-masing. Tata letak LingLoop adalah:

- **Prelude, lapisan 0..3:** berjalan sekali
- **Core, lapisan 4..19:** berjalan dua kali
- **Coda, lapisan 20..23:** berjalan sekali

Pass 0 memakai slot fisik `4..19`. Pass 1 menjalankan 16 lapisan logis yang sama sekali lagi, tetapi melalui **slot virtual terisolasi `24..39`** — set bobot terpisah untuk state rekuren, sehingga pass kedua tidak bisa menimpa yang pertama.

Di antara kedua pass, state dipertukarkan melalui adapter terlatih:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

12.63M parameter yang ditambahkan adalah depth-attention reader dan gerbang zero-init rank-64 dalam pertukaran itu. Zero-init berarti bahwa pada awal pelatihan adapter mendekati pass identitas, yang menjaga perilaku basis beku tetap utuh sementara loop belajar melakukan sesuatu yang berguna dengan penelusuran kedua.

Modelnya masih mesin 8B parameter dengan sekitar 1.3B aktif per token. Pass 2x pada lapisan inti berbiaya komputasi, bukan kapasitas — yang persis merupakan trade-off yang mampu dibeli oleh build terkuantisasi 5.3 GB pada GPU 8 GB.

Kami menjalankan gagasan yang sama pada basis yang lebih besar lebih dulu: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) melooping lapisan 5..14 dari Ring-mini-2.0 dengan 10.5M parameter tambahan. LingLoop adalah saudaranya yang lebih kecil, diterapkan pada basis KDA/MLA hibrida:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Basis | Ring-mini-2.0 | Ling-3.0-tiny |
| Total / aktif | 16.4B / 1.4B | ~8B / 1.3B |
| Lapisan fisik | 20 | 24 |
| Lapisan loop | `5..14` | `4..19` |
| Pass | 2 | 2 |
| Slot virtual | `20..29` | `24..39` |
| Parameter tambahan | 10.5M | 12.63M |
| Arsitektur GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Pemanggilan tool: +10.63 poin di atas basis

Benchmark adalah evaluasi pemanggilan tool BFCL sampel kami: 80 kasus Python AST single-turn dan 20 kasus simulator multi-turn. Keenam model di bawah menjalankan kasus yang sama. Kami mengevaluasi LingLoop dari checkpoint safetensors-nya, Inkling-2-Mini sebagai GGUF IQ4_NL, dan baseline lainnya sebagai GGUF Q4_K_M; rata-rata memberi bobot sama pada kedua suite.

| Model | Rata-rata dua suite BFCL |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Model loop itu mengalahkan MoE Qwen3.6 dengan 35B aktif dan Inkling 2 Mini dengan margin jauh, dan berada dalam jarak 6.25 poin dari Qwen3.8 dense 27B dengan sekitar sepertiga parameter aktif per token.

Pembagiannya adalah bagian yang menarik. Terhadap basis Ling-3.0-tiny:

- Single-turn: **73/80 → 74/80** — basis sudah mendekati plafonnya pada tool call sekali jadi, sehingga loop nyaris tidak membeli apa pun di sana.
- Multi-turn: **2/20 → 6/20** — loop melipatgandakan penyelesaian multi-turn menjadi tiga kali.

Pola itulah argumen untuk looped depth di pengaturan agen: tool call sekali jadi adalah masalah yang sudah terpecahkan untuk model MoE kecil, tetapi penggunaan tool multi-turn adalah tempat model kelas 8 GB buyar, dan pass kedua pada lapisan inti adalah cara murah memberi model kesempatan kedua untuk menjaga benang percakapan tool multi-langkah.

## Run 8 GB setara: LingLoop Q4_K_M vs Bonsai 2.5 27B

Untuk pemanggilan tool pada ukuran bobot ini, kami memasangkan LingLoop dengan opsi terner terkuantisasi terbaik saat ini: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), yang kami liput ketika open-sourcing terjadi. Kedua build GGUF menjalankan kasus yang sama dengan prompt, batas token, dan penskoran yang setara. Ukuran file dalam GB desimal.

| Benchmark setara | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL single-turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop mengambil margin single-turn dan IFEval dan membagi dua multi-turn. Pada rata-rata sampel kami: **59.38% vs 57.50%** — model 8B dengan 1.3B parameter aktif melampaui model terner 27B yang 0.37 GB lebih besar, pada beban kerja pemanggilan tool yang menjadi hidup-matinya agen browser.

Dua catatan jujur. Multi-turn masih 25% untuk kedua model, yang rendah secara absolut; loop menggandakannya untuk LingLoop relatif terhadap basisnya, tetapi seluruh kelas model ini belum bagus dalam percakapan tool yang berkesinambungan. Dan kedua angka itu berasal dari subset sampel kami, bukan suite BFCL penuh.

## Apa yang bukan LingLoop

Beberapa batasan yang layak dinyatakan di depan, karena kami juga menyatakannya di model card:

- **Hanya teks.** LingLoop adalah model teks. Jika Anda ingin model lokal yang juga bisa melihat halaman, itu posting yang berbeda.
- **Butuh build llama.cpp tertentu.** Arsitektur GGUF-nya `bailingmoe3_loop`, yang belum ada di llama.cpp standar. Pakai build dengan dukungan keluarga `bailingmoe_loop` — validasi kami menjalankan `test-llama-archs -a loop` hijau pada `bailingmoe2_loop`, `bailingmoe3_loop`, dan `inkling2_loop`.
- **Build terkuantisasi bersifat eksperimental.** Checkpoint BF16 dan terkuantisasi mereproduksi model single-pass dengan sangat dekat — PPL pada prompt parity 58-token adalah 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — tetapi evaluasi independen direkomendasikan sebelum Anda membangun jalur produksi di atasnya.

Meski begitu, muat di 8 GB adalah judul beritanya: build Q4_K_M berjalan pada satu GPU 8 GB dengan offload penuh.

## Mulai

Unduhan (ukuran dalam GB desimal, dari [halaman model](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| File | Jenis | Ukuran |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Quickstart dengan build llama.cpp yang mampu `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Jalur completion itulah yang menghasilkan jawaban validasi kami (`391` untuk 17 × 23). Gunakan `--single-turn` alih-alih `--no-conversation` untuk menerapkan template chat Ling basis; pada jalur chat model mungkin mengeluarkan chain-of-thought pendek sebelum jawaban akhir.

## Diskusi komunitas, dan yang kami perhatikan

[Thread r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) adalah tempat detail dan pertanyaannya berada. Dua hal yang paling kami perhatikan:

1. **Mengupstream arsitektur loop.** `bailingmoe3_loop` berfungsi di build llama.cpp kami, tetapi model tidak mudah dijalankan sampai arsitektur MoE melooping mendarat di build standar atau yang banyak dipakai. Setiap build ekosistem tambahan yang mendukungnya membuat rilis jadi nyata bagi lebih banyak orang.
2. **Multi-turn adalah frontier sesungguhnya.** 25% multi-turn pada run 8 GB setara adalah angka terbaik yang kami punya di ukuran ini, tetapi masih buruk secara absolut. Loop membuatnya tiga kali lebih tinggi terhadap basis, yang bilang arahnya benar; besarnya sisa gap bilang masih banyak pekerjaan tersisa dalam pelatihan agen model kecil.

Dan jika cerita 8 GB itu bertahan, tindak lanjut yang jelas adalah RingLoop di 16B untuk kelas 12–16 GB — loop yang sama, basis lebih besar, sudah ada di Hugging Face.

## Intinya

LingLoop adalah taruhan kecil pada gagasan besar: bahwa looped depth adalah upgrade yang murah dan aditif untuk basis MoE open kecil, alih-alih penulisan ulang arsitektur penuh. Model 8B beku ditambah 12.63M parameter yang dapat dilatih memperoleh 10.63 poin BFCL sampel di atas basisnya, mengalahkan MoE 35B aktif dan model terner 27B dalam run terkuantisasi setara, dan muat di satu GPU 8 GB.

Ia hanya teks, membutuhkan build llama.cpp tertentu, dan skor multi-turnnya rendah secara absolut. Tetapi pada 5.3 GB, ia saat ini model pemanggilan tool terkuat yang dapat kami tuju untuk instalasi WebBrain GPU kecil — dan ini milik kami, sehingga kami bisa terus memperbaikinya.
