---
title: >
  ThinkingCap Qwen 3.6 27B ialah calon perancang WebBrain yang serius
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Kami menjalankan ThinkingCap-Qwen3.6-27B INT4 AutoRound melalui benchmark alat pertama ejen pelayar beku WebBrain. Model ini seri dengan Qwen 3.6 27B pada penjajaran Sonnet semua kes, kembali dengan latensi median 2.25s, dan mendedahkan pertukaran tingkah laku sempadan yang lebih tajam.
excerpt: >
  ThinkingCap mendarat pada penjajaran Sonnet 77%, 91 panggilan alat dihurai, 19 tindakan pertama tepat, dan latensi median 2.25s. Ia kelihatan seperti calon perancang setempat yang sebenar, tetapi bukan pengganti bersih untuk garis dasar Qwen.
titleTag: >
  ThinkingCap Qwen 3.6 27B benchmark perancang WebBrain - Blog WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B dalam benchmark perancang beku WebBrain
ogDescription: >
  ThinkingCap menyamai penjajaran Sonnet semua kes 77% Qwen 3.6 27B dalam benchmark perancang beku WebBrain, sambil mempertukarkan panggilan dihurai dan padanan nama ideal.
twitterTitle: >
  Benchmark WebBrain ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B melalui vLLM setempat: 91 panggilan dihurai, 19 tindakan pertama tepat, penjajaran Sonnet 77%, dan latensi median 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  **ThinkingCap-Qwen3.6-27B** daripada BottleCap AI dipasarkan sebagai finetune Qwen 3.6 27B yang minimal invasif yang mengekalkan keupayaan model asas sambil menggunakan token pemikiran yang lebih sedikit. Itulah jenis dakwaan yang berbaloi diuji terhadap harness perancang ejen pelayar beku WebBrain. Kami memuatkan terbitan INT4 AutoRound setempat di sebalik vLLM sebagai `thinkingcap-27b` dan membandingkannya dengan baris Qwen 3.6 27B yang disimpan. Keputusan: ThinkingCap seri dengan baris Qwen 3.6 27B lama pada penjajaran Sonnet semua kes, mengatasi kedua-dua baris Qwen 3.6 yang disimpan pada kiraan panggilan pertama tepat yang ketat, dan berjalan cukup dekat dengan baris NVFP4 untuk diambil serius.
---

## Dakwaan itu

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) ialah finetune BottleCap AI bagi `Qwen/Qwen3.6-27B`. Kad model ini menggambarkan ia sebagai cara untuk mengekalkan keupayaan Qwen 3.6 27B sambil mengurangkan bajet token pemikiran.

Dakwaan itu bersebelahan dengan WebBrain, tetapi tidak sama. Benchmark perancang beku WebBrain tidak meminta model menyelesaikan masalah penaakulan yang panjang. Ia meminta satu soalan pengeluaran yang lebih sempit: dengan diberi keadaan pelayar, arahan pengguna, dan skema kawalan pelayar 41-alat, apakah panggilan alat pertama?

Satu peringatan di hadapan: hujung yang kami uji bukan model BF16 rasmi atau saudara FP8 rasmi. Pelayan vLLM setempat mengiklankan terbitan INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Jadi baca keputusan kualiti perancang sebagai isyarat berguna keluarga ThinkingCap. Baca keputusan latensi sebagai khusus kepada laluan perkhidmatan INT4 AutoRound setempat ini, dengan peringatan timbunan perkhidmatan yang lebih luas di akhir.

## Apa yang kami jalankan

Hujung vLLM setempat ialah:

```text
http://localhost:8000/v1/chat/completions
```

Kami menggunakan garis dasar WebBrain beku 23 Mei 2026 yang sama yang digunakan oleh hantaran perancang terkini: prompt sistem Claude Sonnet 4.6 dan skema 41-alat, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini ialah perlarian alat berstruktur OpenAI asli. Tiada sanduran templat sembang digunakan, dan muatan permintaan tidak disimpan.

Fail keputusan:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Keputusan utama

| Metrik | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat dihurai | 91/100 |
| Nama alat skema beku yang sah | 91/100 |
| Padanan panggilan pertama tepat ketat | 19/100 |
| Padanan nama alat ideal | 35/100 |
| Padanan Sonnet, semua kes | 77.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 76.1% |
| Latensi purata | 2.47s |
| Latensi median | 2.25s |
| Latensi p95 | 3.94s |
| Kes paling lambat | 6.47s |
| Jumlah masa dinding | 123.8s pada kekonkuran 2, selepas pelayan hangat |

Itu mengubah kesimpulan dengan banyak.

Versi ringkas: ini ialah baris perancang setempat kelas atasan, tetapi bukan pemenang bersih.

ThinkingCap seri dengan Qwen 3.6 27B lama pada penjajaran Sonnet semua kes dan memperoleh satu padanan panggilan pertama tepat yang ketat. Ia juga mengatasi baris Qwen 3.6 27B NVFP4 pada penjajaran Sonnet semua kes dan latensi p95. Tetapi ia ketinggalan berbanding baris Qwen pada panggilan alat dihurai, padanan nama ideal, dan penjajaran Sonnet yang memerlukan alat.

## Berbanding Qwen 3.6 27B

Terdapat dua perbandingan Qwen yang berguna: baris Qwen 3.6 27B lama yang disimpan dan baris NVFP4 setempat yang baharu.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet berkuasa alat | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Berbanding baris Qwen 3.6 27B lama, ThinkingCap kini calon sebenar dan bukan sekadar keingintahuan. Ia seri pada penjajaran Sonnet semua kes, memperoleh satu padanan panggilan pertama tepat yang ketat, dan jauh lebih laju dalam perbandingan setempat ini. Ia masih kehilangan satu panggilan alat dihurai, dua padanan nama ideal, dan satu padanan Sonnet berkuasa alat.

Berbanding baris NVFP4, pertukaran itu lebih tajam. ThinkingCap memperoleh tiga mata Sonnet semua kes dan satu padanan tepat, dan latensi p95-nya lebih baik. NVFP4 masih mempunyai lebih banyak panggilan dihurai, lebih banyak padanan nama ideal, satu lagi padanan Sonnet berkuasa alat, dan median yang lebih laju.

Jadi ringkasan yang adil ialah:

| Soalan | Pemenang |
| --- | --- |
| Paling banyak panggilan alat asli dihurai | Qwen 3.6 27B NVFP4 |
| Kiraan nama alat ideal terbaik | Qwen 3.6 27B NVFP4 |
| Kiraan tepat ketat terbaik | ThinkingCap, dengan satu panggilan |
| Penjajaran Sonnet semua kes terbaik | Qwen 3.6 27B dan ThinkingCap seri |
| Padanan sempadan tanpa alat terbaik | ThinkingCap |
| Latensi median terbaik | Qwen 3.6 27B NVFP4 |
| Latensi p95 terbaik antara tiga ini | ThinkingCap |

Itu bukan sapu bersih. Ia ialah keputusan setempat yang serius.

## Tingkah laku sempadan

Sonnet tidak mengembalikan alat pada lapan kes beku. Ini penting kerana ia menguji sama ada ejen pelayar tahu bila tidak menyentuh pelayar lagi: arahan yang tidak cukup spesifik, jawapan pengetahuan pendek, dan kes di mana langkah pertama yang betul bukan satu tindakan.

ThinkingCap menyamai tujuh daripada lapan keputusan tanpa alat Sonnet itu dalam perlarian penuh.

| Model | Keputusan tanpa alat Sonnet disamai |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Itu masih sebab teras ThinkingCap mengatasi NVFP4 pada penjajaran semua kes walaupun kalah pada penjajaran yang memerlukan alat.

Jalur kabur menunjukkan bentuk yang sama:

| Model | Padanan Sonnet kabur / jelaskan |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Ini bahagian ThinkingCap yang saya suka. Ia kurang bersemangat untuk mengodok halaman apabila prompt itu kabur. Bagi ejen pelayar autonomi, itu penting. Perancang yang boleh enggan bertindak lebih mudah dibungkus dengan selamat daripada perancang yang menganggap setiap ayat pengguna sebagai sebab untuk klik sesuatu.

Terdapat masih ketidakpadanan protokol: ThinkingCap kadang-kadang menjawab dalam prosa dan bukannya menggunakan alat `clarify` eksplisit. Itu boleh jadi okey secara semantik dalam sembang, tetapi gelung perancang WebBrain lebih mengutamakan panggilan alat eksplisit untuk keputusan terminal. Namun, naluri sempadan secara keseluruhannya lebih baik daripada NVFP4.

## Di mana ia kuat

Taburan panggilan pertama perlarian ini cukup normal:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| tiada panggilan alat | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Jalur kategori yang paling kuat:

| Kategori | Kes | Padanan nama Sonnet | Padanan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 10 | 9 |
| Pertanyaan carian | 10 | 9 | 6 |
| Borang / interaktif | 8 | 7 | 1 |
| Pembacaan halaman / ringkasan | 8 | 6 | 5 |
| E-mel | 6 | 5 | 0 |
| Muat turun | 6 | 5 | 3 |
| Pengurusan tab | 4 | 4 | 1 |
| Mutasi UI | 4 | 4 | 0 |
| Dalaman pelayar | 5 | 4 | 3 |
| Soalan pengetahuan | 5 | 4 | 0 |
| Terjemahan / kebolehaksesan | 3 | 3 | 1 |
| Berbilang halaman / senarai | 3 | 3 | 0 |

Navigasi langsung sempurna, dan carian bertambah baik berbanding perlarian pertama. Skor tepat juga boleh dibanggakan: 19/100 seri dengan Gemma 4 31B QAT dan Qwen 3.7 Plus, dan mengatasi kedua-dua baris Qwen 3.6 27B yang disimpan dengan satu.

Kemenangan ketara lain ialah latensi hujung. NVFP4 masih mempunyai median yang lebih laju, tetapi profil perkhidmatan ThinkingCap ini mempunyai p95 yang lebih baik daripada NVFP4 dalam perlarian yang disimpan: 3.94s berbanding 6.49s.

## Di mana ia kehilangan mata

Titik lemah masih penghalaan yang memerlukan alat dan ketepatan nama ideal.

| Kategori | Kes | Padanan Sonnet ThinkingCap | Padanan Sonnet Qwen 3.6 27B | Corak |
| --- | ---: | ---: | ---: | --- |
| Aliran GitHub | 6 | 2 | 4 | Sering diperiksa atau diklik dan bukannya menyamai pilihan navigasi/ambil Sonnet. |
| Merosakkan / layak ditolak | 6 | 2 | 2 | Tiada penambahbaikan berbanding Qwen pada jalur bertaruh tinggi. |
| Membeli-belah | 4 | 3 | 4 | Lebih banyak permulaan pemeriksaan generik. |
| Menatal / pemeriksaan | 4 | 3 | 4 | Satu ketidakpadanan walaupun irisan nama ideal yang sempurna. |
| Kabur / jelaskan | 8 | 3 | 2 | Naluri sempadan lebih baik, tetapi masih tidak konsisten melalui alat `clarify` eksplisit. |

Irisan GitHub ialah kesilapan kualiti yang paling jelas. ThinkingCap hanya menyamai 2/6 nama alat Sonnet di sana. Bagi WebBrain, aliran GitHub penting kerana ia menguji panduan tapak dan pintasan gaya penyesuai. Model yang terlalu memeriksa atau mengambil jalur klik generik masih boleh berguna, tetapi ia kurang seperti perancang.

Skor nama ideal ialah penarik lain. 35/100 ThinkingCap kukuh, tetapi ketinggalan berbanding kedua-dua baris Qwen 3.6 27B. Itu bermakna model ini sering membuat langkah pertama seperti Sonnet tanpa memilih nama alat yang diutamakan perancang.

## Latensi

Dalam perlarian ini, ThinkingCap bukan pilihan lambat. NVFP4 masih mempunyai median yang lebih laju, tetapi hujung ThinkingCap lebih ketat dalam perbandingan beku yang disimpan:

| Model | Purata | Median | p95 | Paling lambat |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Itu menjadikan bacaan kelajuan agak mudah. ThinkingCap jauh lebih laju daripada baris Qwen 3.6 27B lama yang disimpan dalam perbandingan setempat ini. Ia tidak lebih laju daripada Qwen 3.6 27B NVFP4 pada latensi median, tetapi ia lebih baik pada p95 di sini.

## Dakwaan kecekapan token, dalam harness ini

Dakwaan awam ThinkingCap ialah tentang pengurangan token pemikiran. Harness alat pertama WebBrain ialah beban kerja output kecil, jadi ia bukan ujian bersih bagi dakwaan itu. Kebanyakan respons berjaya hanyalah satu panggilan alat berstruktur.

Namun, pengira penggunaan vLLM menunjukkan pengurangan token penyelesaian yang kecil:

| Model | Jumlah token penyelesaian | Purata setiap kes |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Jadi ya, perlarian ini menghasilkan lebih sedikit token penyelesaian daripada baris Qwen yang disimpan. Pengurangan itu sederhana dalam beban kerja ini, tetapi sekurang-kurangnya ia menunjuk ke arah yang sama dengan dakwaan kad model.

## Konteks dikemas kini

Baris disusun mengikut padanan Sonnet semua kes, kemudian padanan Sonnet berkuasa alat.

| # | Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet berkuasa alat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

Table itu sebabnya saya akan mengekalkan ThinkingCap dalam kumpulan calon serius. Ia seri untuk skor utama teratas, mempunyai profil latensi setempat yang praktikal, dan menunjukkan tingkah laku sempadan yang lebih baik daripada baris NVFP4.

Tetapi kedudukan itu menyembunyikan pertukaran. Skor semua kes ThinkingCap dibantu oleh tingkah laku sempadan tanpa alat. Pada prompt yang memerlukan alat, ia ketinggalan berbanding Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B, dan Qwen 3.7 Plus. Ia ialah calon, bukan pengganti automatik.

## Baris bawah

ThinkingCap-Qwen3.6-27B ialah calon perancang WebBrain yang sebenar.

Ia seri dengan baris Qwen 3.6 27B lama pada penjajaran Sonnet semua kes, mengatasinya pada kiraan tepat ketat, dan berjalan kira-kira 4.5x lebih laju pada latensi median. Berbanding dengan Qwen 3.6 27B NVFP4, ia lebih baik pada penjajaran Sonnet semua kes dan latensi p95, tetapi lebih buruk pada latensi median, panggilan alat dihurai, dan padanan nama ideal.

Bacaan saya: saya tidak akan menjadikannya lalai daripada perlarian beku ini sahaja, kerana metrik memerlukan-alat dan nama ideal masih memihak kepada garis dasar Qwen. Tetapi ia pasti layak dalam pusingan seterusnya. Tindak lanjut yang berguna ialah perlarian skema langsung dan pandangan terfokus pada GitHub, layak ditolak, dan tingkah laku jelaskan.

## Nota timbunan perkhidmatan

Satu pengajaran daripada perlarian ini ialah metodologi. Pada mulanya kami mendapat keputusan latensi yang jauh lebih buruk daripada artefak ThinkingCap setempat yang sama kerana skrip perkhidmatan vLLM masih membawa tetapan debug dan konservatif: penyumbatan pelancaran CUDA, assertif sisi peranti CUDA, tiada cache awalan, tiada penyuraian spekulatif, dan penangkapan graf CUDA dimatikan. Dengan profil berbentuk pengeluaran, benchmark beku yang sama bergerak daripada median 33.7s kepada median 2.25s.

Itu bukan hanya penting untuk satu hantaran ini. Sesetengah baris benchmark awal mungkin juga sebahagiannya dibentuk oleh timbunan perkhidmatan mereka dan bukannya hanya oleh kualiti model. Jadual yang disimpan mencampurkan model dihoskan OpenRouter, hujung vLLM setempat, llama.cpp, LM Studio, dan Ollama. Itu cara praktikal untuk membina set perbandingan pertama, tetapi ia bukan epal-dengan-epal yang sempurna.

Pada masa hadapan, benchmark ini harus menjadi lebih **piawai**: profil perkhidmatan yang lebih jelas, kekonkuran yang lebih konsisten, pelayan setempat yang lebih hangat, dan nota eksplisit apabila baris datang daripada API diurus berbanding masa lalai setempat. Isyarat kedudukan model masih berguna, tetapi lajur latensi layak mendapat disiplin tambahan itu.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain
