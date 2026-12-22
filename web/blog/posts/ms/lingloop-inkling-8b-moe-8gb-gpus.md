---
title: >
  LingLoop: MoE 8B terinspirasi Inkling yang mengalahkan model terner 27B dalam pemanggilan alat
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Kami menjalankan lapisan inti Ling-3.0-tiny dalam loop seperti cara Thinking Machines melooping Inkling 2 Mini, melatih adapter 12.63M parameter dengan base yang dibekukan, dan menghasilkan WebBrain-LingLoop-8B-A1.3B. Dalam perlarian terkuantisasi yang dipadankan, build Q4_K_M 5.62 GB mencatat 59.38% pada purata BFCL bersampel kami berbanding 57.50% untuk Bonsai 2.5 27B terner 5.99 GB.
excerpt: >
  LingLoop mengambil base MoE hibrid 8B yang dibekukan dan menjalankan 16 lapisan intinya dua kali melalui adapter rentas-laluan terlatih yang kecil. Hasilnya mencatat 61.25% pada purata pemanggilan alat BFCL bersampel kami — 10.63 mata melebihi base — dan dalam perlarian terkuantisasi yang dipadankan, build Q4_K_M 5.62 GB mengalahkan Bonsai 2.5 27B terner 5.99 GB (59.38% lwn 57.50%).
titleTag: >
  LingLoop: MoE 8B terinspirasi Inkling yang mengalahkan model terner 27B dalam pemanggilan alat - Blog WebBrain
ogTitle: >
  LingLoop: MoE 8B terinspirasi Inkling untuk GPU 8 GB
ogDescription: >
  Kedalaman berloop pada base MoE 8B yang dibekukan: +10.63 mata melebihi base pada BFCL bersampel, dan perlarian Q4_K_M yang dipadankan mengatasi Bonsai 2.5 27B terner 5.99 GB.
twitterTitle: >
  LingLoop: MoE 8B berloop, 1.3B aktif, muat dalam 8 GB
twitterDescription: >
  Base beku + adapter loop 12.63M parameter. 61.25% BFCL bersampel; mengalahkan Bonsai 2.5 27B terner dalam perlarian Q4_K_M yang dipadankan.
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
  Kami mengambil [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), menjadikan 16 lapisan intinya berjalan dua kali seperti cara [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) melooping lapisan tengahnya, dan melatih **adapter 12.63 juta parameter** dengan berat base dibekukan. Hasilnya ialah [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): kira-kira 8B parameter jumlah, 1.3B aktif setiap token, sekitar 5.3 GB terkuantisasi, dan **59.38% pada purata pemanggilan alat BFCL bersampel kami dalam perlarian terkuantisasi yang dipadankan** — mendahului Bonsai 2.5 27B terner 5.99 GB pada 57.50%. Kami menyiarkan butiran penuh ke [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## Apa itu LingLoop

LingLoop ialah model kedalaman berloop pertama kami. Idea ini datang daripada Inkling 2 Mini keluaran Thinking Machines, iaitu transformer berloop yang 12 lapisan tengahnya berjalan tiga kali setiap laluan ke hadapan, yang kami tolok ukur sebelumnya pada harness perancang OpenRouter kami. Inkling 2 Mini adalah besar — 26.4B jumlah, 5.4B aktif, sekitar 20 GB dalam kepersisan campuran — jadi ia tidak muat dalam kelas GPU 8 GB yang menjadi sasaran WebBrain.

LingLoop mengaplikasikan idea struktur yang sama pada base kecil yang sudah terbuka: Ling-3.0-tiny, model mixture-of-experts hibrid 24 lapisan dengan 128 pakar (8 aktif setiap token). Berat base kekal dibekukan; kami hanya melatih adapter rentas-laluan kecil yang membolehkan laluan kedua lapisan berloop membaca keadaan daripada laluan pertama. Kira-kira 12.63M parameter boleh latih melakukan kerja itu.

Pilihan reka bentuk inilah intinya. Kedalaman berloop biasanya dipersembahkan sebagai perubahan arkitektur — anda melatih semula atau melaksanakan semula model. Di sini ia adalah tambahan: checkpoint base tidak berubah, adapter kecil, dan laluan kedua berjalan melalui lapisan maya terasing dan bukan lapisan fizikal, jadi laluan pertama adalah bit-demi-bit sama seperti laluan pertama model asal.

## Cara loop berfungsi

24 lapisan Ling-3.0-tiny disusun sebagai enam blok `[3 KDA + 1 MLA]` — tiga lapisan perhatian KDA plus satu lapisan MLA setiap blok. Susun atur LingLoop ialah:

- **Prelude, lapisan 0..3:** dijalankan sekali
- **Core, lapisan 4..19:** dijalankan dua kali
- **Coda, lapisan 20..23:** dijalankan sekali

Laluan 0 menggunakan slot fizikal `4..19`. Laluan 1 menjalankan 16 lapisan logik yang sama sekali lagi, tetapi melalui **slot maya terasing `24..39`** — set berat berasingan untuk keadaan berulangan, jadi laluan kedua tidak boleh menulis ganti laluan pertama.

Antara dua laluan, keadaan dipertukarkan melalui adapter terlatih:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

12.63M parameter yang ditambah ialah pembaca perhatian kedalaman dan gerbang rank-64 zero-init dalam pertukaran itu. Zero-init bermaksud pada permulaan latihan adapter hampir seperti laluan identiti, yang mengekalkan tingkah laku base beku tidak terjejas sementara loop belajar melakukan sesuatu yang berguna dengan laluan kedua.

Model ini masih mesin 8B parameter dengan kira-kira 1.3B aktif setiap token. Laluan 2x ke atas lapisan inti menelan kos pengiraan, bukan kapasiti — yang merupakan tepat pertukaran yang mampu ditanggung oleh build terkuantisasi 5.3 GB pada GPU 8 GB.

Kami menjalankan idea yang sama pada base yang lebih besar dahulu: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) melooping lapisan 5..14 Ring-mini-2.0 dengan 10.5M parameter ditambah. LingLoop ialah adik yang lebih kecil, diaplikasikan pada base hibrid KDA/MLA:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Jumlah / aktif | 16.4B / 1.4B | ~8B / 1.3B |
| Lapisan fizikal | 20 | 24 |
| Lapisan berloop | `5..14` | `4..19` |
| Laluan | 2 | 2 |
| Slot maya | `20..29` | `24..39` |
| Parameter ditambah | 10.5M | 12.63M |
| Ark GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Pemanggilan alat: +10.63 mata melebihi base

Tolok ukur ini ialah penilaian pemanggilan alat BFCL bersampel kami: 80 kes Python AST satu pusingan dan 20 kes simulator berbilang pusingan. Keenam-enam model di bawah menjalankan kes yang sama. Kami menilai LingLoop daripada checkpoint safetensors-nya, Inkling-2-Mini sebagai GGUF IQ4_NL, dan baseline lain sebagai GGUF Q4_K_M; purata memberi pemberat sama kepada kedua-dua set ujian.

| Model | Purata dua-set BFCL |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Model berloop itu mengalahkan MoE Qwen3.6 dengan 35B aktif dan Inkling 2 Mini dengan margin besar, dan berada dalam 6.25 mata daripada Qwen3.8 tumpat 27B dengan kira-kira sepertiga parameter aktif setiap token.

Pecahan inilah bahagian yang menarik. Berbanding base Ling-3.0-tiny:

- Satu pusingan: **73/80 → 74/80** — base sudah hampir ke silingnya pada pemanggilan alat satu-sentakan, jadi loop hampir tidak menambah apa-apa di situ.
- Berbilang pusingan: **2/20 → 6/20** — loop meningkatkan penyelesaian berbilang pusingan tiga kali ganda.

Corak itu adalah hujah untuk kedalaman berloop dalam tetapan agen: pemanggilan alat satu-sentakan ialah masalah yang diselesaikan untuk model MoE kecil, tetapi penggunaan alat berbilang pusingan ialah tempat model kelas 8B gagal, dan laluan kedua ke atas lapisan inti ialah cara murah untuk memberi model peluang kedua mengekalkan benang perbualan alat berbilang langkah.

## Perlarian 8 GB dipadankan: LingLoop Q4_K_M lwn Bonsai 2.5 27B

Untuk pemanggilan alat pada saiz berat ini, kami memadankan LingLoop dengan pilihan terner terkuantisasi terbaik semasa: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), yang kami liputi ketika sumber terbukanya dikeluarkan. Kedua-dua build GGUF menjalankan kes yang sama dengan prompt, had token, dan pemarkahan yang dipadankan. Saiz fail dalam GB perpuluhan.

| Perlarian dipadankan | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL satu pusingan | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL berbilang pusingan | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval ketat | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop mengambil margin satu pusingan dan IFEval dan seri pada berbilang pusingan. Pada purata bersampel kami: **59.38% lwn 57.50%** — model 8B dengan 1.3B parameter aktif mengatasi model terner 27B yang 0.37 GB lebih besar, pada beban kerja pemanggilan alat yang menentukan hidup mati agen pelayar.

Dua amaran jujur. Berbilang pusingan masih 25% untuk kedua-dua model, yang rendah secara mutlak; loop menggandakannya untuk LingLoop berbanding base-nya, tetapi keseluruhan kelas model ini belum bagus dalam perbualan alat berterusan. Dan kedua-dua angka datang daripada subset bersampel kami, bukan set BFCL penuh.

## Apa yang LingLoop bukan

Beberapa batasan yang wajar dinyatakan awal, kerana kami nyatakannya juga dalam kad model:

- **Teks sahaja.** LingLoop ialah model teks. Jika anda mahu model lokal yang juga boleh melihat halaman, itu perkongsian berbeza.
- **Ia memerlukan build llama.cpp tertentu.** Ark GGUF ialah `bailingmoe3_loop`, yang belum ada dalam llama.cpp stok. Gunakan build dengan sokongan keluarga `bailingmoe_loop` — pengesahan kami menjalankan `test-llama-archs -a loop` hijau pada `bailingmoe2_loop`, `bailingmoe3_loop`, dan `inkling2_loop`.
- **Build terkuantisasi adalah eksperimen.** Checkpoint BF16 dan terkuantisasi menghasilkan semula model satu-laluan dengan rapat — PPL pada prompt pariti 58 token ialah 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — tetapi penilaian bebas disyorkan sebelum anda membina jalur produksi atasnya.

Kecocokan 8 GB ialah berita utamanya, walau bagaimanapun: build Q4_K_M berjalan pada satu GPU 8 GB dengan offload penuh.

## Cara memulakan

Muat turun (saiz dalam GB perpuluhan, daripada [halaman model](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Fail | Jenis | Saiz |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Panduan cepat dengan build llama.cpp yang menyokong `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Laluan pelengkapan itulah yang menghasilkan jawapan pengesahan kami (`391` untuk 17 × 23). Gunakan `--single-turn` dan bukan `--no-conversation` untuk menerapkan templat chat Ling base; pada laluan chat model mungkin mengeluarkan chain-of-thought pendek sebelum jawapan akhir.

## Perbincangan komuniti, dan apa yang kami perhatikan

[Thread r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) ialah tempat butiran dan soalan berada. Dua perkara yang paling kami perhatikan:

1. **Menghulurkan ark berloop ke hulu.** `bailingmoe3_loop` berfungsi dalam build llama.cpp kami, tetapi model tidak mudah dijalankan sehingga ark MoE berloop mendarat dalam build stok atau yang digunakan secara meluas. Setiap build ekosistem tambahan yang menyokongnya menjadikan rilis ini nyata untuk lebih ramai orang.
2. **Berbilang pusingan ialah sempadan sebenar.** 25% berbilang pusingan pada perlarian 8 GB dipadankan ialah angka terbaik yang kami ada pada saiz ini, tetapi masih teruk secara mutlak. Loop meningkatkan tiga kali ganda berbanding base, yang menunjukkan arah itu betul; besarnya jurang yang tinggal menunjukkan banyak kerja tertinggal dalam latihan agen model kecil.

Dan jika cerita 8 GB itu kekal, kesinambungan yang jelas ialah RingLoop pada 16B untuk kelas 12–16 GB — loop yang sama, base lebih besar, sudah ada di Hugging Face.

## Kesimpulan

LingLoop ialah pertaruhan kecil pada idea besar: bahawa kedalaman berloop ialah peningkatan tambahan yang murah untuk base MoE terbuka kecil dan bukan penulisan semula arkitektur penuh. Model 8B beku plus 12.63M parameter boleh latih memperoleh 10.63 mata BFCL bersampel melebihi base-nya, mengalahkan MoE 35B aktif dan model terner 27B dalam perlarian terkuantisasi yang dipadankan, dan muat pada satu GPU 8 GB.

Ia teks sahaja, memerlukan build llama.cpp tertentu, dan skor berbilang pusingannya rendah secara mutlak. Tetapi pada 5.3 GB, ia kini model pemanggilan alat paling kuat yang boleh kami tunjuk untuk pemasangan WebBrain GPU kecil — dan ia milik kami, jadi kami boleh terus memperbaikinya.
