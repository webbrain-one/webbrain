---
title: >
  Loyal 6GB: model ternary 27B dalam 6,16 GB untuk planner lokal
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI merilis Loyal 6GB pada 16 Desember 2026: model ternary 26,90B yang dibangun di atas Qwen3.8-27B dan muat dalam satu berkas GGUF 6,16 GB. Konteks penuh 262K, thinking, dan tool call — dengan benchmark dari vendor yang mengungguli model dasar 16-bit maupun Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB mengemas model 27B berbasis Qwen3.8 ke dalam satu berkas 6,16 GB dengan bobot ternary, tetap mempertahankan jendela konteks penuh 262K serta thinking dan tool call. Skor yang dilaporkan vendor mengungguli Ternary Bonsai 2.5 pada kepatuhan instruksi dan pemanggilan tool. Catatannya: model ini memerlukan build llama.cpp yang sudah dipatch, dan belum ada benchmark independen.
titleTag: >
  Loyal 6GB: model ternary 27B dalam 6,16 GB - Blog WebBrain
ogTitle: >
  Loyal 6GB: model ternary 27B dalam 6,16 GB untuk planner lokal
ogDescription: >
  Checkpoint pertama Loyal AI men-ternarisasi Qwen3.8-27B menjadi GGUF 6,16 GB dengan konteks penuh 262K, thinking, dan tool call yang utuh. Benchmark vendor mengungguli Bonsai 2.5; verifikasi independen masih menunggu.
twitterTitle: >
  Loyal 6GB: model ternary 27B dalam 6,16 GB
twitterDescription: >
  Loyal AI men-ternarisasi Qwen3.8-27B menjadi GGUF 6,16 GB — konteks 262K, thinking, tool call. Skor vendor memimpin di atas Bonsai 2.5; belum ada benchmark independen.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI merilis [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) di Hugging Face pada 16 Desember 2026, dan model ini terus menanjak di tangga tren sejak saat itu — sekitar 265.000 unduhan dan 650 suka dalam lima hari. Ringkasnya: model berparameter 26,90B yang dibangun di atas Qwen3.8-27B, dengan hampir setiap bobot disimpan sebagai `-1`, `0`, atau `+1`, dikemas ke dalam satu berkas GGUF 6,16 GB — 8,7 kali lebih kecil daripada model yang sama pada 16 bit (53,8 GB). Model ini mempertahankan jendela konteks penuh 262K, berpikir sebelum menjawab, dan memanggil tool, sementara benchmark yang dilaporkan vendor mengungguli model dasar 16-bit maupun Ternary Bonsai 2.5 27B dari Prism ML pada kepatuhan instruksi dan pemanggilan tool. Bagi siapa pun yang menjalankan planner lokal pada GPU 16 GB, ini adalah penantang terbaru di ceruk ternary 27B yang telah kami pantau.

## Apa itu Loyal 6GB

Loyal 6GB adalah checkpoint pertama dari [Loyal AI](https://loyal.ai/) (ikhtisar model di loyal.ai/6gb), dan model card secara eksplisit menyatakan bahwa ini masih dalam tahap pengembangan: "This is the first checkpoint of Loyal 6GB. We are still training it." Posisinya adalah AI lokal asisten pribadi — mematuhi instruksi, memanggil tool yang tepat, menyelesaikan pekerjaan hingga tuntas — dengan argumen privasi yang dinyatakan secara lugas: apa yang Anda tanyakan tetap berada di mesin Anda.

Tiga kemampuan yang penting untuk pekerjaan agen, seluruhnya hadir dalam satu checkpoint ini:

- **Konteks penuh 262.144 token** — kompresi ternary tidak memperpendek jendela konteks.
- **Thinking aktif secara bawaan** — output penalaran dapat dinonaktifkan per permintaan dengan `chat_template_kwargs: {"enable_thinking": false}`.
- **Tool call** — pemanggilan fungsi yang kompatibel dengan OpenAI melalui llama-server, dengan presence penalty yang disarankan sebesar 1,5 untuk percakapan yang banyak menggunakan tool.

## Arsitektur: Qwen3.8-27B ternary

[Model card](https://huggingface.co/LoyalAI/loyal-6gb) menggambarkan model ini sebagai Transformer padat kelas 27B yang dibangun di atas [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), menggunakan "hybrid linear and full attention". Skema ternary membatasi bobot decoder ke `{-1, 0, +1}`; tabel berkas pada model card merinci tata letak pastinya:

| Komponen | Format | Ukuran |
| --- | --- | --- |
| Bobot decoder | ternary (TQ1_0) | 5,13 GB |
| Output head | Q3_K | 0,55 GB |
| Token embeddings | Q2_K | 0,42 GB |
| **Total berkas** | `loyal-6gb.gguf` | **6,16 GB** (6.163.839.520 byte) |

Keseluruhan model — bobot, tokenizer, dan template obrolan — merupakan satu berkas GGUF dengan SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (dipublikasikan di `SHA256SUMS`). Karena bobotnya sendiri hanya memakan 6,16 GB, kartu 16 GB menyisakan ruang sekitar 9 GB untuk KV cache — cukup untuk menjalankan konteks panjang tanpa memecah model. Model card juga mencatat bahwa Anda dapat menjalankannya hanya dengan CPU melalui `--gpu-layers 0`.

## Runtime: memerlukan llama.cpp yang sudah dipatch

Ini adalah catatan adopsi utamanya. Bobot ternary disimpan dalam **basis terotasi (rotated basis)**, sehingga berkas ini tidak berjalan pada llama.cpp standar. Anda harus membangun llama.cpp pada commit yang disematkan `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` dan menerapkan `runtime/llama-cpp-explicit-post.patch` dari repositori model, lalu menyajikannya dengan:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Perintah tersebut menyediakan API yang kompatibel dengan OpenAI di `http://127.0.0.1:8080/v1`. Resep sampling berasal langsung dari model card; presence penalty mencegah model mengubah nama atau kode yang harus diulang secara persis, dan dapat diturunkan mendekati 0 bila hal itu terjadi.

## Benchmark: dilaporkan vendor, dan kuat

Semua angka di bawah ini berasal dari Loyal AI sendiri, dari model card, berdampingan dengan dua titik acuan: Qwen3.8-27B pada 16-bit penuh dan Ternary Bonsai 2.5 27B dari Prism ML (model ternary 27B lainnya yang dibangun di atas basis yang sama):

| Kemampuan | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Kepatuhan instruksi | IFEval | 91,3 | 90,8 | **91,8** |
| Kepatuhan instruksi (aturan baru) | IFBench | 71,0 | 71,0 | **75,9** |
| Pemecahan masalah pengguna | τ²-bench | 80,6 | 82,0 | **82,4** |
| Pemanggilan tool | BFCL v3 | 71,2 | 72,6 | **76,2** |
| Tool dan memori | BFCL v4 | 70,8 | 67,2 | **75,0** |
| Penyelesaian tugas | τ³-bench | 72,8 | 73,9 | **84,2** |

Loyal 6GB memimpin di semua enam baris dalam angka yang dilaporkan sendiri ini, termasuk lonjakan 10,3 poin di atas Bonsai 2.5 pada penyelesaian tugas τ³-bench. Rincian BFCL v4: non-live AST 84,4, live 78,2, deteksi ketidaksinkronan (irrelevance detection) 77,9, memori 69,3, dan multi-turn 53,0 — skor multi-turn adalah sel terlemah dan merupakan hal yang wajar untuk diuji sebelum memercayainya pada sesi agen yang panjang.

## Benchmark independen: belum ada

Model ini baru berusia lima hari, sehingga **belum ada benchmark pihak ketiga** — setiap skor di atas dilaporkan oleh vendor. Kami akan menjalankannya melalui harness browser-planner beku kami setelah runtime yang dipatch terverifikasi secara menyeluruh, dan memperbarui tulisan ini dengan hasil yang sepadan terhadap Bonsai 2.5 27B (yang sudah kami ukur dalam perbandingan GPU 16 GB kami) serta build LingLoop kami.

## OpenRouter: belum terdaftar

Diperiksa terhadap API model OpenRouter pada 21 Desember 2026: Loyal 6GB **belum terdaftar di OpenRouter**. Ini adalah rilis yang mengutamakan penggunaan lokal — unduhannya adalah produknya, dan berkas 6,16 GB itu dirancang untuk berada di mesin Anda sendiri bersama aplikasi Anda yang lain.

## Konteks WebBrain: ceruk ternary 27B mendapat nama ketiga

Liputan kami telah mengikuti ceruk ini secara saksama: Ternary Bonsai 2/2.5 27B dari Prism ML (~6 GB, basis Qwen3.8-27B yang sama) menjadi rekomendasi planner pertama kami untuk GPU 16 GB dalam [perbandingan LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), dan [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) membuka sumber resep ternarisasinya. Loyal 6GB adalah peserta serius ketiga pada model dasar yang sama, dengan dua perbedaan yang penting bagi WebBrain:

1. **Ia mengklaim angka pemanggilan tool yang lebih baik daripada Bonsai 2.5** (BFCL v3/v4, τ-bench) — jika pengujian independen mengonfirmasi setengah saja dari selisih itu, ia mengungguli kandidat planner pertama saat ini di atas kertas.
2. **Runtime menjadi hambatannya.** Bonsai berjalan di runtime Prism ML; Loyal memerlukan commit llama.cpp yang disematkan ditambah sebuah patch. Marketplace model offline WebBrain harus mengirimkan build kustom tersebut sebelum model ini dapat langsung digunakan — sampai saat itu ia adalah model untuk "dipantau dan diuji benchmark", bukan rekomendasi.

Di sisi positifnya: bobot 6,16 GB menyisakan ruang KV-cache yang nyaman baik pada RTX 5060 Ti 16 GB maupun RTX 4060 Ti 16 GB, thinking dan tool call sudah tertanam sejak awal alih-alih di-fine-tune belakangan, dan Apache 2.0 menjaga rantai lisensi tetap bersih (model dasar Qwen3.8-27B juga berlisensi Apache 2.0).

Lab tersebut tidak melambat: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), sebuah fine-tune Qwen4-35B-A3B di bawah Apache 2.0, mendarat satu hari setelah Loyal 6GB dan sudah menjadi tren. Layak dipantau — namun Loyal 6GB-lah yang mengubah perbincangan planner GPU 16 GB.

## Catatan penting

- **Checkpoint pertama, masih dilatih** — model card menyatakannya secara eksplisit; perkirakan angkanya masih akan berubah.
- **Hanya benchmark vendor** — belum ada yang independen; perlakukan tabel sebagai klaim vendor sampai kami mengukurnya.
- **Diperlukan llama.cpp yang dipatch** — belum ada dukungan runtime standar; ini menghalangi penggunaan langsung di sebagian besar stack lokal.
- **Pemanggilan tool multi-turn (53,0 pada BFCL v4)** adalah titik terlemah dalam angka milik model card itu sendiri.