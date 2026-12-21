---
title: >
  Gemma 4 31B QAT diam-diam menjadi planner Gemma lokal terbaik yang pernah kami uji
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Kami menguji google/gemma-4-31B-it-qat-w4a16-ct melalui vLLM terhadap harness browser-agent first-tool-call WebBrain yang dibekukan. Hasilnya lebih baik dari run Gemma 4 31B int4 lama dan sedikit mengungguli Qwen 3.6 27B pada kualitas aksi pertama yang ketat sambil berjalan jauh lebih cepat.
excerpt: >
  Gemma 4 31B QAT tidak dibranding sebagai generasi baru, tetapi di bench planner lokal WebBrain ia berperilaku seperti upgrade yang berarti: 95/100 call terurai, 19% exact, 37% kecocokan nama tool, dan latensi median 0.55s.
titleTag: >
  Gemma 4 31B QAT diam-diam menjadi planner Gemma lokal terbaik yang pernah kami uji - Blog WebBrain
ogTitle: >
  Gemma 4 31B QAT menjadi planner Gemma lokal terbaik yang pernah kami uji
ogDescription: >
  Run Gemma 4 31B QAT w4a16 lebih baik dari hasil Gemma 31B int4 lama dan sedikit mengalahkan Qwen 3.6 27B pada kualitas aksi pertama yang ketat.
twitterTitle: >
  Benchmark planner WebBrain Gemma 4 31B QAT
twitterDescription: >
  QAT mengubah Gemma 4 31B menjadi planner browser-agent lokal yang lebih kuat dan lebih cepat.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Kami menjalankan **google/gemma-4-31B-it-qat-w4a16-ct** melalui harness first-tool-call WebBrain yang dibekukan, sama seperti yang kami pakai untuk perbandingan planner lokal. Hasilnya kecil di branding tapi besar dalam praktik: build QAT lebih baik dari hasil Gemma 4 31B int4 lama, sedikit mengungguli Qwen 3.6 27B pada kualitas aksi pertama yang ketat, dan melakukannya dengan latensi median di bawah satu detik.
---

## Apa yang kami jalankan

Endpoint-nya adalah server vLLM lokal yang menampilkan:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Kami memakai harness planner legacy beku yang sama seperti pada pos model lokal terbaru:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Itu berarti 100 prompt browser-agent satu giliran, prompt sistem WebBrain Claude Sonnet 4.6 tanggal 23 Mei dan skema 41 tool, kompatibilitas panggilan teks legacy, tanpa field `tools` OpenAI native, dan satu permintaan aktif pada satu waktu.

File hasilnya ada di:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Hasilnya

| Metrik | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Call terurai | 95/100 |
| Kecocokan call pertama exact | 19/100 |
| Kecocokan nama tool | 37/100 |
| Latensi rata-rata | 0.67s |
| Latensi median | 0.55s |
| Latensi p95 | 1.07s |
| Kasus terlambat | 5.01s |
| Memori GPU teramati | ~30.1 GB terpakai di RTX 5090 |

Ini adalah hasil planner lokal keluarga Gemma terbaik yang kami simpan sejauh ini.

Run Gemma 4 31B int4 AutoRound lama sudah berguna, tetapi build QAT memperbaiki setiap metrik aksi pertama yang penting di sini:

| Model | Call terurai | Exact | Nama | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

Perbaikan ini bukan sekadar pembersihan format. Model QAT mengurangi jawaban tanpa tool dari 12 menjadi 5, menaikkan kecocokan call pertama exact sebesar 5 poin, dan sedikit mengurangi kebiasaan terlalu berhati-hati `get_accessibility_tree` dari 45 call menjadi 41. Ia masih sering memeriksa halaman, tetapi lebih kecil kemungkinan macet sebelum mengambil langkah pertama yang bisa dipakai.

## Perbandingan dengan Qwen 3.6 27B

Ini bagian yang membuat run tersebut menarik di luar keluarga Gemma.

| Model | Call terurai | Exact | Nama | Latensi median |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Jadi ya: dalam replay aksi pertama yang ketat ini, Gemma 4 31B QAT sedikit mengalahkan Qwen 3.6 27B dalam kualitas. Ini bukan kekalahan telak. Ini +3 call terurai, +1 poin exact, dan skor nama tool seri. Tetapi perbedaan latensinya sama sekali tidak tipis: median 0.55s versus 10.2s.

Ini memberikannya profil yang sangat berbeda dari tradeoff biasa 'model lokal lebih besar lebih pintar tapi lebih lambat'. Di sini, run QAT Gemma sekaligus sedikit lebih baik dan jauh lebih cepat dalam setup vLLM ini.

Penamaannya juga menyegarkan karena literal. Ini terasa seperti jenis perbaikan yang mungkin akan orang sebut "Gemma 4.1 31B" jika dirilis sebagai refresh checkpoint konvensional. Google justru menamai mekanismenya: QAT. Itu mungkin lebih jujur. Model ini tidak mengklaim sebagai generasi baru; ini varian sadar-kuantisasi berorientasi serving yang berperilaku seperti upgrade planner sungguhan.

Analoginya dengan lompatan dari Qwen 3.5 ke Qwen 3.6 berguna, tetapi dengan satu catatan: kami tidak punya run Qwen 3.5 27B yang tersimpan di set hasil WebBrain ini. Jadi ini bukan before/after bergaya Qwen yang terukur. Ini analogi perilaku: keluarga dasar yang sama tiba-tiba terasa lebih berguna untuk routing agen karena varian yang di-deploy mengubah batas kualitas-kecepatan praktis.

## Sonnet 4.6 sebagai acuan

Replay call pertama ideal yang ketat berguna, tetapi benchmark WebBrain lama memakai acuan berbeda: perlakukan Claude Sonnet 4.6 sebagai kebenaran dan tanyakan seberapa sering setiap model memilih tool pertama yang sama.

Berikut pandangan itu diperbarui dengan run-run terbaru. Baris Mei asli berasal dari ekspor Sonnet yang telah dipublikasikan. Baris baru dinilai terhadap 100 pilihan nama tool Sonnet yang sama dari ekspor itu, jadi tabel ini soal keselarasan tool pertama, bukan kesamaan argumen.

| # | Model | Cocok semua | Cocok saat Sonnet memakai tool | Tingkat panggilan tool | Tingkat nama valid | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Ini versi terkuat dari hasil QAT. Dalam tabel acuan Sonnet, Gemma 4 31B QAT menyamai skor seluruh kasus terbaik dari benchmark sebelumnya dan menang di tiebreaker pada 92 prompt tempat Sonnet benar-benar memanggil tool. Keunggulan kualitasnya kecil, tetapi disertai celah latensi yang besar: median 0.55s untuk QAT versus 10.2s untuk Qwen 3.6 27B.

Run kecil dan khusus yang lebih baru juga lebih masuk akal lewat lensa ini. DiffusionGemma tetap menjadi kisah kecepatan, bukan kisah keselarasan Sonnet teratas. Gemma 4 12B Coder dan North sangat mudah diurai tetapi kurang mirip Sonnet dalam pemilihan tool pertama. VibeThinker tetap dekat dasar, yang sesuai dengan peringatan model-card-nya sendiri tentang pemanggilan tool dan penggunaan agen otonom. Molmo2 8B secara efektif bukan planner pemanggilan tool teks di harness ini.

## Probe visi

Probe visi juga lolos.

Terhadap tangkapan layar verifikasi kata sandi Google, Gemma 4 31B QAT mengidentifikasi dengan benar:

- halaman verifikasi kata sandi akun Google,
- teks akun yang terlihat,
- kolom kata sandi dan nilai kosong,
- kotak centang "Show password",
- status error "Enter a password".

Waktunya juga solid:

| Metrik probe visi | Nilai |
| --- | ---: |
| TTFT | 1.31s |
| Waktu total | 3.50s |
| Token prompt | 595 |
| Token completion | 152 |

Satu kekurangan kecil: model mencantumkan "Blockers: None" padahal prompt autentikasi jelas merupakan blocker untuk melanjutkan. Bagi WebBrain, itu jenis detail yang biasanya bisa diperketat dengan penyesuaian prompt lanjutan. Bagian pentingnya adalah endpoint menerima input gambar dan menghasilkan caption terstruktur yang bisa dipakai planner.

## Apa yang berubah

Untuk tabel planner lokal WebBrain saat ini, Gemma 4 31B QAT kini berada di atas run Gemma 31B int4 lama dan tepat di atas Qwen 3.6 27B pada kualitas aksi pertama yang ketat.

Leaderboard yang lebih luas masih punya action router yang lebih kuat. MiniMax M2.7, Sonnet 4.6, dan Qwen 3.6 35B-A3B masih mengalahkannya pada pencocokan exact atau nama-saja di run yang tersimpan. Tetapi Gemma 4 31B QAT punya keseimbangan terbaik yang kami lihat dari Gemma lokal: keteruraian tinggi, pemilihan aksi pertama yang kompetitif, visi yang berfungsi, dan latensi yang menjaga loop browser terasa interaktif.

Pesan bersihnya: ini bukan sekadar file lebih kecil atau trik serving lebih cepat. Dalam harness ini, QAT membuat Gemma 4 31B menjadi planner browser-agent yang lebih baik.
