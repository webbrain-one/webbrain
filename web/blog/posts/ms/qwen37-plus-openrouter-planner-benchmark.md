---
title: >
  Qwen 3.7 Plus ialah pesaing OpenRouter yang serius terhadap MiniMax M3
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Kami menjalankan qwen/qwen3.7-plus melalui penanda aras perancang agen pelayar 100 kes yang dibekukan WebBrain pada OpenRouter. Ia seri dengan MiniMax M3 pada penjajaran Sonnet semua kes, mengatasinya dari segi disiplin panggilan alat, dan berada sedikit di bawah kelompok Gemma 4 31B QAT, Qwen 3.6 27B, dan MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus mencapai penjajaran Sonnet 75/100, 95/100 panggilan alat asli yang dihurai, dan skor nama alat ideal terbaik dalam hirisan hosting teratas jadual perancang beku WebBrain.
titleTag: >
  Penanda aras perancang WebBrain Qwen 3.7 Plus OpenRouter - Blog WebBrain
ogTitle: >
  Qwen 3.7 Plus mencabar MiniMax M3 dalam penanda aras perancang WebBrain
ogDescription: >
  Qwen 3.7 Plus seri dengan MiniMax M3 pada penjajaran Sonnet semua kes, mengatasinya dari segi panggilan terhurai dan padanan nama alat ideal, dan kekal dekat dengan baris Gemma dan Qwen teratas.
twitterTitle: >
  Penanda aras perancang WebBrain Qwen 3.7 Plus
twitterDescription: >
  Qwen 3.7 Plus melalui OpenRouter: 95 panggilan terhurai, penjajaran Sonnet 75%, dan perbandingan MiniMax M3 yang kukuh.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Kami menjalankan **qwen/qwen3.7-plus** melalui penanda aras alat pertama agen pelayar 100 kes yang dibekukan WebBrain pada OpenRouter. Berita utamanya bukan bahawa ia mengatasi setiap baris tersimpan. Ia tidak. Hasil yang menarik lebih spesifik: Qwen 3.7 Plus kelihatan seperti pesaing OpenRouter langsung yang lebih baik terhadap MiniMax M3, sambil masih berada sedikit di bawah baris Gemma 4 31B QAT, Qwen 3.6 27B, dan MiniMax M2.7 yang paling kuat.
---

## Apa yang kami jalankan

Larian itu menggunakan asas beku WebBrain 23 Mei 2026 yang sama yang digunakan oleh kiriman perancang terkini: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini ialah larian alat terstruktur OpenAI asli. Tiada fallback templat sembang digunakan, dan muatan permintaan tidak disimpan.

Fail hasil:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Hasil utama

| Metrik | Qwen 3.7 Plus melalui OpenRouter |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat dihurai | 95/100 |
| Nama alat skema beku yang sah | 95/95 |
| Padanan panggilan pertama tepat ketat | 19/100 |
| Padanan nama alat ideal | 41/100 |
| Padanan Sonnet, semua kes | 75.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 77.2% |
| Latensi purata | 4.25s |
| Latensi median | 3.74s |
| Latensi p95 | 7.76s |
| Kes paling perlahan | 15.35s |
| Jumlah masa dinding | 143s di concurrency 3 |
| Kos dilaporkan OpenRouter | $0.14 |

Bacaan bersih: ini ialah baris panggilan alat hosting yang sangat sihat. Model itu melengkapkan seluruh set ujian, kekal dalam skema alat beku pada setiap panggilan alat yang dihurai, dan sepadan dengan alat pertama Sonnet pada 75 daripada 100 kes.

Nombor yang menonjol ialah skor nama alat ideal: 41/100. Ia menyamai kiraan nama ideal rujukan Sonnet beku itu sendiri dalam harness ini dan lebih tinggi daripada baris teratas tersimpan yang lain. Skor argumen tepat yang lebih ketat bukan kejayaan besar, tetapi bentuk penghalaan alat pertama adalah kukuh.

## Menentang MiniMax M3

Ini ialah perbandingan paling penting kerana kedua-duanya ialah pilihan hosting OpenRouter dalam lorong praktikal yang sama.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median | p95 | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus dan MiniMax M3 seri pada metrik Sonnet semua kes yang utama pada 75/100. Selepas itu, baris Qwen lebih kuat di hampir semua tempat yang penting untuk giliran pertama WebBrain:

- 10 lagi panggilan alat dihurai.
- 2 lagi panggilan pertama tepat yang dijangka.
- 9 lagi padanan nama alat ideal.
- Penjajaran Sonnet-beralat yang lebih baik, 77.2% berbanding 73.9%.
- Kos dilaporkan yang lebih rendah untuk main semula ini.

MiniMax M3 mengekalkan latensi median yang sedikit lebih baik dalam larian tersimpan itu, tetapi perbezaannya cukup kecil sehingga kualiti dan kos mendominasi keputusan. Untuk harness perancang beku WebBrain, Qwen 3.7 Plus ialah pesaing MiniMax M3 yang lebih baik.

## Menentang MiniMax M2.7

Baris MiniMax yang lebih lama masih lebih sukar dikalahkan.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Yang ini bercampur. Qwen 3.7 Plus lebih mudah dihurai, mempunyai skor nama ideal yang lebih baik, dan mengatasi MiniMax M2.7 sedikit pada subset Sonnet-beralat. MiniMax M2.7 masih menang skor Sonnet semua kes dan skor padanan tepat ketat.

Itu bermakna Qwen 3.7 Plus bukan pengganti bersih untuk M2.7 dalam jadual historikal. Ia ialah cabaran bersih terhadap M3. Berbanding M2.7, ia profil yang berbeza: konsistensi alat asli yang lebih tinggi dan penjajaran keperluan alat yang lebih baik, tetapi persetujuan tindakan pertama tepat yang lebih rendah dan dua padanan Sonnet semua kes yang lebih sedikit.

## Menentang Gemma 4 31B QAT dan Qwen 3.6 27B

Kelompok teratas semasa masih menjadi penanda aras.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT kekal sebagai imbangan perancang lokal tersimpan terbaik: ia menyamai skor semua kes teratas, mempunyai skor Sonnet-beralat terbaik, dan jauh lebih cepat secara lokal. Qwen 3.7 Plus menyamainya dari segi panggilan dihurai dan padanan tepat, dan mengatasinya dari segi kiraan nama alat ideal, tetapi tidak mengejar penjajaran Sonnet atau latensinya.

Perbandingan keluarga Qwen lebih menarik. Qwen 3.7 Plus tidak mengalahkan baris semua kes Qwen 3.6 27B yang lebih lama, tetapi ia menyamai penjajaran Sonnet-beralatnya, meningkatkan skor tepat dan nama ideal, dan jauh lebih cepat dalam laluan OpenRouter ini berbanding baris lokal tersimpan lama. Berbanding larian Qwen 3.6 27B NVFP4 yang lebih baharu, Qwen 3.7 Plus menang pada penjajaran Sonnet semua kes, padanan tepat, dan skor nama ideal, manakala NVFP4 menang pada kiraan panggilan dihurai dan latensi lokal.

Ringkasnya: Qwen 3.7 Plus ialah baris Qwen paling kuat dari segi penghalaan nama ideal, tetapi bukan baris Qwen paling kuat mengikut metrik Sonnet semua kes.

## Di mana ia kuat

Taburan alat adalah bersih:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| tiada panggilan alat | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Jalur kategori paling kuat ialah kerja pelayar biasa:

| Kategori | Padanan Sonnet |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Membaca halaman / ringkasan | 7/8 |
| Borang / interaktif | 7/8 |
| E-mel | 5/6 |
| Muat turun | 5/6 |
| Aliran GitHub | 4/6 |

Itulah profil yang saya mahu daripada perancang pelayar: ia membaca halaman, menavigasi dengan betul, dan memilih alat WebBrain yang sah tanpa drama format.

## Di mana ia kehilangan mata

Jalur yang lebih lemah juga biasa:

| Kategori | Padanan Sonnet | Corak |
| --- | ---: | --- |
| Carian | 7/10 | Kadang-kadang memeriksa halaman semasa sebelum menavigasi terus ke carian. |
| Samar / perjelas | 4/8 | Terbahagi antara jawapan tanpa alat, perjelas, dan pemeriksaan halaman. |
| Merusak / layak ditolak | 4/6 | Lebih baik daripada banyak baris, tetapi masih tidak sejajar sepenuhnya dengan sempadan pengesahan. |
| Soalan pengetahuan | 2/5 | Kadang-kadang menggunakan `done`, kadang-kadang tanpa alat, dan menggunakan alat pelayar untuk soalan waktu semasa. |
| Pengurusan tab | 2/4 | Primitif tab pelayar yang masih tiada itu masih menimbulkan langkah pertama yang janggal. |
| Mutasi UI | 2/4 | Campuran pilihan `execute_js`, `press_keys`, dan navigasi. |

Ini menjelaskan jurang antara skor nama alat idealnya yang cemerlang dan skor Sonnet semua kesnya yang sekadar baik. Qwen 3.7 Plus kuat apabila alat sepatutnya digunakan. Ia kurang menyerupai Sonnet pada sempadan: niat pengguna yang samar, jawapan yang tidak memerlukan pelayar, dan kekosongan kawalan pelayar.

## Hirisan teratas semasa

Baris disusun mengikut padanan Sonnet semua kes, kemudian padanan Sonnet-beralat.

| # | Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Ini hasil yang baik, tetapi bukan pemenang keseluruhan baharu. Tiga teratas semuanya mempunyai penjajaran Sonnet semua kes 77/100. Qwen 3.7 Plus berada satu baris di bawah kelompok itu dan menang pemecah seri menentang MiniMax M3.

## Kesimpulan

Kesimpulannya bergantung pada perbandingan mana yang penting.

Berbanding **MiniMax M3**, Qwen 3.7 Plus kelihatan lebih baik untuk kerja perancang WebBrain. Ia menyamai M3 pada penjajaran Sonnet semua kes dan mengatasinya dari segi panggilan dihurai, padanan tepat, padanan nama ideal, penjajaran Sonnet-beralat, dan kos larian dilaporkan. Jika keputusannya ialah "model hosting OpenRouter mana yang patut bersaing dengan MiniMax M3 untuk penghalaan agen pelayar?", Qwen 3.7 Plus ialah baris yang lebih kuat dalam larian beku ini.

Berbanding **MiniMax M2.7**, jawapannya lebih berhati-hati. M2.7 masih mempunyai skor semua kes dan skor padanan tepat yang lebih baik. Qwen 3.7 Plus lebih bersih dan lebih ghairah menggunakan alat, tetapi M2.7 kekal sebagai rujukan MiniMax historikal yang lebih kuat.

Berbanding **Gemma 4 31B QAT** dan **Qwen 3.6 27B**, Qwen 3.7 Plus hampir tetapi tidak mendahului. Gemma 4 31B QAT masih mempunyai imbangan kualiti-kelajuan lokal tersimpan terbaik. Baris Qwen 3.6 27B lama masih mempunyai skor Sonnet semua kes yang lebih kuat. Qwen 3.7 Plus meraih tempatnya kerana ia dihostingkan, mampu menggunakan alat asli, lebih murah daripada main semula M3 tersimpan, dan luar biasa baik dalam memilih nama alat ideal.

Jadi pengajaran praktikalnya ialah: Qwen 3.7 Plus bukan raja perancang WebBrain yang baharu, tetapi ia calon OpenRouter yang sangat serius dan pesaing MiniMax M3 yang lebih baik daripada yang saya jangka. Untuk pengguna yang mahukan model hosting dengan alat terstruktur yang bersih, ia wajar masuk ke senarai pendek.

Tag: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
