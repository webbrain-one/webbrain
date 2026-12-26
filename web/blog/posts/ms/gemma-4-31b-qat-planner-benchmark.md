---
title: >
  Gemma 4 31B QAT tanpa gembar-gembor menjadi perancang Gemma setempat terbaik yang kami uji
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Kami menguji google/gemma-4-31B-it-qat-w4a16-ct melalui vLLM dengan harness panggilan alat pertama agen penyemak imbas WebBrain yang dibekukan. Ia bertambah baik berbanding larian Gemma 4 31B int4 lama dan sedikit mengatasi Qwen 3.6 27B dari segi kualiti tindakan pertama yang ketat sambil berjalan jauh lebih pantas.
excerpt: >
  Gemma 4 31B QAT tidak dijenamakan seperti generasi baharu, tetapi dalam penanda aras perancang setempat WebBrain ia berkelakuan seperti naik taraf yang bermakna: 95/100 panggilan dihurai, 19% tepat, 37% padanan nama alat, dan latensi median 0.55s.
titleTag: >
  Gemma 4 31B QAT tanpa gembar-gembor menjadi perancang Gemma setempat terbaik yang kami uji - Blog WebBrain
ogTitle: >
  Gemma 4 31B QAT menjadi perancang Gemma setempat terbaik yang kami uji
ogDescription: >
  Larian Gemma 4 31B QAT w4a16 bertambah baik berbanding hasil Gemma 31B int4 lama dan sedikit mengatasi Qwen 3.6 27B dari segi kualiti tindakan pertama yang ketat.
twitterTitle: >
  Penanda aras perancang WebBrain Gemma 4 31B QAT
twitterDescription: >
  QAT menjadikan Gemma 4 31B perancang agen penyemak imbas setempat yang lebih kuat dan lebih pantas.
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
  Kami menjalankan **google/gemma-4-31B-it-qat-w4a16-ct** melalui harness panggilan alat pertama WebBrain yang dibekukan sama yang kami gunakan untuk perbandingan perancang setempat. Hasilnya kecil dari segi jenama dan besar dari segi praktikal: binaan QAT bertambah baik berbanding hasil Gemma 4 31B int4 lama, sedikit mengatasi Qwen 3.6 27B dari segi kualiti tindakan pertama yang ketat, dan melakukannya dengan latensi median bawah satu saat.
---

## Apa yang kami jalankan

Titik hujung itu ialah pelayan vLLM setempat yang mendedahkan:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Kami menggunakan harness perancang warisan dibekukan yang sama seperti pos model setempat terkini:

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

Ini bermakna 100 prompt agen penyemak imbas satu giliran, prompt sistem WebBrain Claude Sonnet 4.6 23 Mei dan skema 41 alat, keserasian panggilan teks warisan, tiada medan `tools` OpenAI asli, dan satu permintaan aktif pada satu masa.

Fail-fail hasil berada di:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Hasilnya

| Metrik | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 95/100 |
| Padanan panggilan pertama tepat | 19/100 |
| Padanan nama alat | 37/100 |
| Latensi purata | 0.67s |
| Latensi median | 0.55s |
| Latensi p95 | 1.07s |
| Kes paling perlahan | 5.01s |
| Memori GPU yang diperhatikan | ~30.1 GB digunakan pada RTX 5090 |

Ini ialah hasil perancang setempat keluarga Gemma terbaik yang kami simpan setakat ini.

Larian Gemma 4 31B int4 AutoRound lama sudah berguna, tetapi binaan QAT menambah baik setiap metrik tindakan pertama yang penting di sini:

| Model | Panggilan dihurai | Tepat | Nama | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

Penambahbaikan ini bukan sekadar pembersihan format. Model QAT mengurangkan jawapan tanpa alat daripada 12 kepada 5, meningkatkan padanan panggilan pertama tepat sebanyak 5 mata, dan sedikit mengurangkan tabiat terlalu berwaspada `get_accessibility_tree` daripada 45 panggilan kepada 41. Ia masih memeriksa halaman dengan kerap, tetapi kurang cenderung untuk tersekat sebelum membuat langkah pertama yang boleh digunakan.

## Perbandingan dengan Qwen 3.6 27B

Ini ialah bahagian yang menjadikan larian ini menarik melampaui keluarga Gemma.

| Model | Panggilan dihurai | Tepat | Nama | Latensi median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Jadi ya: dalam main semula tindakan pertama yang ketat ini, Gemma 4 31B QAT sedikit mengatasi Qwen 3.6 27B dari segi kualiti. Ia bukan kemenangan besar. Ia +3 panggilan dihurai, +1 mata tepat, dan skor nama alat seri. Tetapi perbezaan latensi sama sekali bukan tipis: median 0.55s berbanding 10.2s.

Ini memberikannya profil yang sangat berbeza daripada pertukaran biasa "model setempat lebih besar lebih pintar tetapi lebih perlahan". Di sini, larian Gemma QAT kedua-duanya sedikit lebih baik dan jauh lebih pantas dalam tetapan vLLM ini.

Penamaan juga literal secara menyegarkan. Ini terasa seperti jenis penambahbaikan yang mungkin orang panggil "Gemma 4.1 31B" jika ia dihantar sebagai penyegaran checkpoint konvensional. Google sebaliknya menamakan mekanisme itu: QAT. Itu mungkin lebih jujur. Model ini tidak mendakwa menjadi generasi baharu; ia varian berorientasi penyajian sedar kuantisasi yang berkelakuan seperti naik taraf perancang sebenar.

Analogi dengan lonjakan Qwen 3.5 ke Qwen 3.6 berguna, tetapi dengan satu peringatan: kami tidak mempunyai larian Qwen 3.5 27B yang disimpan dalam set hasil WebBrain ini. Jadi ini bukan sebelum/selepas gaya Qwen yang diukur. Ia analogi berkelakuan: keluarga asas yang sama tiba-tiba terasa lebih berguna untuk penghalaan agen kerana varian yang disebarkan mengubah sempadan kualiti-kelajuan praktikal.

## Sonnet 4.6 sebagai rujukan

Main semula panggilan pertama ideal yang ketat berguna, tetapi penanda aras WebBrain lama menggunakan rujukan berbeza: anggap Claude Sonnet 4.6 sebagai kebenaran dan tanya berapa kerap setiap model memilih alat pertama yang sama.

Inilah paparan itu yang dikemas kini dengan larian baharu. Baris Mei asal berasal daripada eksport Sonnet yang diterbitkan. Baris baharu dinilai terhadap 100 pilihan nama alat Sonnet yang sama daripada eksport itu, jadi jadual ini mengenai penjajaran alat pertama, bukan kesamaan hujah.

| # | Model | Padanan semua | Padanan apabila Sonnet menggunakan alat | Kadar panggilan alat | Kadar nama sah | Median |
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

Ini ialah versi paling kuat bagi hasil QAT. Dalam jadual rujukan Sonnet, Gemma 4 31B QAT menyamai skor semua-kes terbaik daripada penanda aras awal dan mengambil pemecah seri pada 92 prompt di mana Sonnet benar-benar memanggil alat. Ia hanya kelebihan kualiti kecil, tetapi datang dengan jurang latensi yang besar: median 0.55s untuk QAT berbanding 10.2s untuk Qwen 3.6 27B.

Larian kecil dan khusus yang lebih baharu juga lebih masuk akal melalui kanta ini. DiffusionGemma kekal sebagai cerita kelajuan, bukan cerita penjajaran Sonnet terbaik. Gemma 4 12B Coder dan North sangat boleh dihurai tetapi kurang seperti Sonnet dalam pilihan alat pertama. VibeThinker kekal dekat dengan bahagian bawah, yang sepadan dengan amaran kad modelnya sendiri tentang panggilan alat dan penggunaan agen autonomi. Molmo2 8B secara efektif bukan perancang panggilan alat teks dalam harness ini.

## Ujian penglihatan

Ujian penglihatan itu juga lulus.

Berbanding tangkapan layar pengesahan kata laluan Google, Gemma 4 31B QAT mengenal pasti dengan betul:

- halaman pengesahan kata laluan akaun Google,
- teks akaun yang kelihatan,
- medan kata laluan dan nilai kosong,
- kotak tanda "Tunjuk kata laluan",
- keadaan ralat "Masukkan kata laluan".

Pemasaan juga kukuh:

| Metrik ujian penglihatan | Nilai |
| --- | ---: |
| TTFT | 1.31s |
| Jumlah masa | 3.50s |
| Token prompt | 595 |
| Token penyempurnaan | 152 |

Satu kesilapan kecil: model menyenaraikan "Penghalang: Tiada" walaupun prompt pengesahan jelas merupakan penghalang untuk meneruskan. Bagi WebBrain, itu jenis perincian yang biasanya boleh diperketatkan oleh penyesuaian prompt susulan. Bahagian penting ialah titik hujung menerima input imej dan menghasilkan kapsyen berstruktur yang boleh digunakan oleh perancang.

## Apa yang ini ubah

Untuk jadual perancang setempat WebBrain semasa, Gemma 4 31B QAT kini berada di atas larian Gemma 31B int4 lama dan sedikit di atas Qwen 3.6 27B dari segi kualiti tindakan pertama yang ketat.

Papan pendahulu yang lebih luas masih mempunyai penghala tindakan yang lebih kuat. MiniMax M2.7, Sonnet 4.6, dan Qwen 3.6 35B-A3B masih mengatasinya dari segi padanan tepat atau nama sahaja dalam larian yang disimpan. Tetapi Gemma 4 31B QAT mempunyai keseimbangan terbaik yang kami lihat daripada Gemma setempat: kebolehuraian tinggi, pemilihan tindakan pertama yang kompetitif, penglihatan yang berfungsi, dan latensi yang menjadikan gelung penyemak imbas terasa interaktif.

Pengajaran yang jelas: ini bukan sekadar fail lebih kecil atau helah penyajian lebih pantas. Dalam harness ini, QAT menjadikan Gemma 4 31B perancang agen penyemak imbas yang lebih baik.
