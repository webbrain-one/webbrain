---
title: >
  Gemma 4 12B QAT cukup cepat untuk WebBrain, tetapi Qwen 3.5 9B masih merutekan sedikit lebih baik
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Kami menguji google/gemma-4-12B-it-qat-w4a16-ct melalui vLLM terhadap harness browser-agent first-tool-call beku milik WebBrain pada concurrency 8, lalu menjalankan probe vision yang sama seperti di pos model lokal sebelumnya.
excerpt: >
  Gemma 4 12B QAT menjadi planner WebBrain lokal yang sangat cepat: 92/100 panggilan terurai, 14% exact, 33% kecocokan nama tool, median 0.43s per permintaan, dan probe vision yang bekerja meski belum sempurna.
titleTag: >
  Benchmark planner WebBrain Gemma 4 12B QAT - Blog WebBrain
ogTitle: >
  Gemma 4 12B QAT adalah planner WebBrain lokal yang cepat
ogDescription: >
  Lari Gemma 12B QAT mengalahkan hasil Gemma 4 12B Coder Fable5 Composer 2.5 yang lebih lama, tetapi Qwen 3.5 9B masih unggul tipis dalam kualitas routing.
twitterTitle: >
  Benchmark planner WebBrain Gemma 4 12B QAT
twitterDescription: >
  92 panggilan terurai, 14 aksi pertama exact, median 0.43s, dan probe vision campuran untuk Gemma 4 12B QAT di vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Kami menjalankan **google/gemma-4-12B-it-qat-w4a16-ct** melalui harness planner first-tool-call beku WebBrain pada server vLLM lokal yang sedang berjalan di port 8000. Hasilnya adalah kelas menengah yang berguna: jauh lebih cepat dari lari Gemma 4 12B Coder Fable5 Composer 2.5 yang lebih lama dan lebih kuat dalam routing, tetapi masih sedikit tertinggal dari Qwen 3.5 9B dalam kualitas aksi pertama yang ketat.
---

## Apa yang kami jalankan

Server vLLM yang aktif melaporkan:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Perintah planner adalah harness legacy beku yang sama yang digunakan di pos Gemma 4 31B QAT terbaru, dengan satu perbedaan operasional penting: lari ini menggunakan concurrency 8 karena instance vLLM ini saat ini dikonfigurasi untuk mengizinkan delapan permintaan paralel.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Artinya 100 prompt browser-agent satu giliran, prompt sistem WebBrain Claude Sonnet 4.6 dan skema 41-tool dari 23 Mei, kompatibilitas panggilan teks legacy, tanpa field `tools` OpenAI native, dan hingga delapan permintaan aktif sekaligus.

Rerun bersih menyelesaikan semua 100 kasus tanpa kesalahan transport dalam 7.7 detik waktu dinding. Angka latensi di bawah tetap latensi respons per kasus, bukan waktu dinding dibagi 100.

File hasil:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Hasilnya

| Metrik | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Panggilan terurai | 92/100 |
| Kecocokan exact panggilan pertama | 14/100 |
| Kecocokan nama tool | 33/100 |
| Latensi rata-rata | 0.52s |
| Latensi median | 0.43s |
| Latensi p95 | 0.73s |
| Kasus terlambat | 2.70s |
| Waktu dinding benchmark | 7.7s pada concurrency 8 |

Model ini tegas: hanya delapan jawaban tanpa tool, dan tidak ada permintaan yang gagal di lari final. Model ini masih punya kebiasaan planner lokal yang familier, yaitu terlalu banyak membaca halaman sebelum bertindak: `get_accessibility_tree` adalah tool pertama di 43 kasus.

## Tabel model lokal terdekat

Ini adalah tier perbandingan yang paling berguna untuk lari 12B QAT. Tabel ini menggunakan skoring `idealFirstToolCall` yang ketat sama seperti benchmark QAT sebelumnya, ditambah penyelarasan nama tool referensi Sonnet yang dipakai leaderboard lokal lama.

| Model | Jalur serving | Panggilan terurai | Exact | Nama | Kecocokan Sonnet | Sonnet pakai tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Bacaan bersihnya:

- Terhadap **Qwen 3.5 9B**, Gemma 4 12B QAT lebih cepat dan punya dua panggilan terurai lebih banyak, tetapi Qwen tetap menang dalam kualitas aksi ketat dengan margin kecil: +1 kecocokan exact, +2 kecocokan nama tool, dan +3 poin referensi Sonnet.
- Terhadap **Gemma 4 12B Coder Fable5 Composer 2.5**, model QAT adalah planner browser-agent yang lebih baik: +5 kecocokan exact, +7 kecocokan nama tool, +6 poin referensi Sonnet, dan latensi median sekitar 4.4x lebih rendah.
- Terhadap **Gemma 4 31B QAT**, model 12B jelas tier yang lebih kecil. Model ini lebih cepat dalam lari concurrency-8 ini, tetapi model 31B masih punya keunggulan kualitas yang nyata: +5 kecocokan exact, +4 kecocokan nama tool, dan +10 poin referensi Sonnet.

Jadi checkpoint 12B QAT bukan pemimpin routing lokal yang baru. Ini adalah planner Gemma kecil yang lebih baik.

## Apa yang diubah concurrency 8

Lari ini sengaja dijenuhkan. Dengan `--concurrency 8`, harness menjaga hingga delapan permintaan chat-completion berjalan sekaligus, itulah sebabnya seluruh replay 100 kasus selesai dalam 7.7 detik dan mengapa utilisasi GPU terlihat lebih tinggi dari loop browser WebBrain biasa.

Itu berguna untuk pengujian throughput, tetapi bukan cara satu tab extension interaktif biasanya berperilaku. Untuk rasa produk, latensi median per kasus lebih penting: 0.43s di sini nyaman untuk interaktif. Untuk penentuan ukuran server, waktu dinding yang penting: vLLM bisa mengunyah replay beku dengan sangat cepat saat mem-batch prompt paralel.

## Probe vision

Tangkapan layar verifikasi password Google yang sama dikirim melalui `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Waktu:

| Metrik probe vision | Nilai |
| --- | ---: |
| TTFT | 1.90s |
| Waktu total | 3.49s |
| Token prompt | 595 |
| Token completion | 176 |

Yang dijawab benar:

- halaman verifikasi password akun Google,
- field password dan nilainya yang kosong,
- checkbox "Show password",
- aksi "Try another way" dan "Next",
- state error password merah dan teks "Enter a password".

Yang terlewat:

- Model salah membaca `esokullu@gmail.com` sebagai `ewakullu@gmail.com`.
- Model tetap menulis `Blockers: None`, padahal field password kosong di layar verifikasi jelas menghambat kemajuan.

Itu membuat hasil vision berguna untuk kesadaran state halaman, tetapi tidak cukup bersih untuk routing yang sensitif terhadap identifier. Dibandingkan lari vision Qwen 3.5 9B sebelumnya, endpoint Gemma 12B QAT jauh lebih murah dalam token gambar dan lebih cepat dari ujung ke ujung, tetapi OCR UI dan klasifikasi account-chip Qwen tetap lebih kuat. Dibandingkan Gemma 4 31B QAT, waktu totalnya hampir identik, tetapi model 12B kehilangan string akun.

## Apa yang diubah ini

Gemma 4 12B QAT kini menjadi hasil Gemma lokal yang akan saya pakai ketika model 31B terlalu besar dan build 12B Coder yang lama menjadi alternatif. Model ini jauh lebih baik dari lari Coder itu untuk routing aksi pertama dan cukup cepat sehingga loop browser harus terasa langsung.

Model ini tidak menggusur Qwen 3.5 9B sebagai planner lokal kecil dengan profil routing yang lebih bersih. Qwen masih membuat pilihan tool pertama sedikit lebih baik dalam replay tersimpan ini. Alasan memilih Gemma 4 12B QAT adalah kecepatan, konsistensi keluarga Gemma, dan jalur vision low-token yang bekerja. Alasan memilih Qwen 3.5 9B adalah perilaku affordance/OCR yang lebih baik dan keunggulan kecil tetapi nyata dalam kualitas aksi pertama.
