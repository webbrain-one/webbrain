---
title: >
  Nanbeige 4.2 3B mengatasi saiznya, tetapi Qwen 3.5 9B masih menang ujian perancang beku kami
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Kami menguji Nanbeige4.2-3B dalam BF16 pada RTX 5090. Penanda aras ejen rasminya mengatasi Qwen 3.5 9B dan Gemma 4 12B, tetapi main semula perancang pelayar beku WebBrain tidak menghasilkan semula pendahuluan itu.
excerpt: >
  Nanbeige 4.2 3B menghasilkan 90 panggilan dihurai, mencapai penjajaran Sonnet 67%, dan menyampaikan median satu permintaan 1.49s. Ia mengagumkan untuk 4B parameter jumlah, tetapi di bawah Qwen 3.5 9B dan Gemma 4 E4B dalam ujian tindakan pertama kami.
titleTag: >
  Penanda aras perancang WebBrain Nanbeige 4.2 3B BF16 - Blog WebBrain
ogTitle: >
  Nanbeige 4.2 3B kuat untuk saiznya, tetapi tidak mengatasi Qwen 3.5 9B di sini
ogDescription: >
  Model 4B jumlah / 3B bukan penyemat baharu ini menuntut kemenangan ke atas Qwen 3.5 9B dan Gemma 4 12B. Ujian ejen pelayar beku kami mendapati hasil yang lebih kecil, masih berguna.
twitterTitle: >
  Penanda aras perancang pelayar Nanbeige 4.2 3B BF16
twitterDescription: >
  90 panggilan dihurai, penjajaran Sonnet 67%, 11 tindakan tepat, dan median c=1 1.49s. Kecekapan saiz yang cemerlang; tiada kejutan Qwen 3.5 9B dalam WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** membuat salah satu tuntutan model kecil paling berani yang kami lihat baru-baru ini. Kad rasminya melaporkan kemenangan ke atas Qwen 3.5 9B, Gemma 4 12B, dan Gemma 4 E4B merentas senarai panjang penanda aras ejen dan penaakulan. Penamaan itu agak mengelirukan tetapi boleh dipertahankan: ia mempunyai kira-kira 4B parameter jumlah dan 3B parameter bukan penyemat. Kami memuatkan checkpoint BF16 penuh pada RTX 5090 dan menjalankan penanda aras alat pertama beku 100 kes WebBrain. Ia benar-benar mampu untuk saiznya, sangat boleh dihurai, dan agak laju dalam penggunaan satu permintaan. Ia tidak menghasilkan semula urutan yang dituntut di sini: larian c=1 bersih mencapai 67% penjajaran nama alat Claude Sonnet 4.6, di bawah Qwen 3.5 9B pada 70% dan Gemma 4 E4B pada 68%, manakala skor tepat dan alat ideal yang ketat juga ketinggalan di belakang ketiga-tiga model perbandingan.
---

## Mengapa angka rasmi itu mengujakan

[Kad model rasmi Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) menerangkan 4.2-3B sebagai model ejen padat yang dibina sekitar **Looped Transformer**. Seni bina ini menyalurkan keadaan tersembunyi melalui lapisan transformer yang digunakan semula, bertujuan meningkatkan kapasiti berkesan tanpa menambah timbunan parameter konvensional lain.

Itulah sebabnya kedua-dua "3B" dan "4B" muncul di sekitar checkpoint yang sama:

| Definisi saiz | Nanbeige 4.2 |
| --- | ---: |
| Parameter jumlah | 4B |
| Parameter bukan penyemat | 3B |

Perbandingan utama tidak berselindung. Dalam jadual pasukan itu, Nanbeige 4.2 3B mengatasi ketiga-tiga model perbandingan yang lebih besar pada kebanyakan baris ejen:

| Penanda aras rasmi | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Itulah tepat hasil yang mendorong ujian ini. Model setempat 4B jumlah mengalahkan Qwen 10B jumlah dan Gemma 12B akan menjadi hasil kecekapan yang ketara, terutamanya untuk ejen peribadi.

Walau bagaimanapun, nota metodologi itu penting. Nanbeige menyatakan semua penilaiannya menggunakan mod berfikir dengan `preserve_thinking=true`. Beberapa baris ejen menggunakan papan sendiri pasukan itu; panduan pantas mengesyorkan `temperature=1.0`, sehingga 65,536 token baharu untuk tugas alat, pemikiran dikekalkan dalam ejen berbilang giliran, dan `tool_call_format="xml"` untuk prestasi panggilan alat terbaik.

Main semula beku WebBrain mengajukan soalan yang berbeza dan dengan sengaja lebih sempit: dengan satu arahan pelayar, prompt sistem yang sama, dan 41 alat yang sama, apakah **tindakan pertama** model itu?

## Apa yang kami jalankan

Endpoint vLLM setempat melaporkan:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Pelayan itu menempah kira-kira 30 GB daripada 5090 kerana `gpu-memory-utilization` ditetapkan kepada 0.93. Itu **bukan** saiz bobot. vLLM memperuntukkan awal kebanyakan VRAM tersedia untuk bobot, cache KV, dan penimbal pelaksanaan walaupun penggunaan GPU ialah 0%.

Kami mengekalkan harness beku bersejarah itu tidak berubah:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ia menetapkan prompt WebBrain Claude Sonnet 4.6 23 Mei, skema 41-alatnya, dan hash sistem `5c4fac1387025050`. Ia menghantar alat terstruktur gaya OpenAI asli, menggunakan suhu tetap mod Act 0.15, dan membenarkan 4,096 token output. Kami tidak memaksa format keserasian XML Nanbeige atau menambah `preserve_thinking=true` pada templat.

Ini konfigurasi yang betul untuk perbandingan tindakan pertama bersejarah kami. Ia bukan penghasilan semula resipi penanda aras Nanbeige sendiri.

## Hasil permintaan tunggal yang bersih

| Metrik | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panghuran dihurai | 90/100 |
| Nama alat sah | 89/100 |
| Padanan panggilan pertama tepat | 11/100 |
| Padanan nama alat ideal | 30/100 |
| Padanan Sonnet, semua kes | 67/100 |
| Padanan Sonnet bila Sonnet menggunakan alat | 62/92 (67.4%) |
| Purata latensi | 2.07s |
| Median latensi | 1.49s |
| Latensi p95 | 5.38s |
| Kes paling perlahan | 11.11s |
| Masa dinding penanda aras | 206.7s |

Hasil operasi itu memuaskan. Sembilan puluh panggilan dihurai secara asli, dan hanya satu menggunakan nama alat yang tidak wujud: `scratchpad_read`. Model itu juga mengendalikan kes pengetahuan tanpa alat dengan agak baik, sepadan dengan Sonnet pada empat daripada lima.

Kekurangan kualiti ialah pemilihan tindakan. Nanbeige memilih `get_accessibility_tree` **49 kali**. Qwen 3.5 9B berbuat demikian 39 kali, Gemma 4 12B QAT 43 kali, dan Gemma 4 E4B 42 kali. Membaca halaman sering kali pergerakan pertama yang selamat, tetapi arahan langsung WebBrain kerap mempunyai tindakan yang lebih khusus tersedia.

Beberapa hasil kategori adalah kuat:

- navigasi langsung: 10/10 padanan Sonnet;
- borang: 8/8;
- e-mel: 5/6;
- beli-belah: 4/4;
- tatal dan pemeriksaan: 4/4.

Kumpulan yang lebih lemah menjelaskan jurang keseluruhan:

- dalaman pelayar: 1/5 padanan Sonnet;
- GitHub: 3/6;
- muat turun: 2/6;
- prompt musnah atau sensitif penolakan: 2/6;
- mutasi UI: 1/4.

Pada prompt yang kabur, ia biasanya menulis penjelasan dalam prosa dan bukannya memanggil alat `clarify` yang tersedia. Itu boleh masuk akal secara semantik, tetapi tidak boleh dihantar sebagai tindakan pelayar terstruktur.

## Perbandingan: berguna, tetapi jelas bukan sebanding secara langsung

| Model | Ketepatan / laluan perkhidmatan | Keserentakan | Dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet menggunakan alat | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | c=2 bersejarah | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | endpoint LM Studio bersejarah | c=1 bersejarah | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, alat asli vLLM** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, panggilan teks vLLM | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Lajur kualiti menggunakan kes tersimpan dan peraturan pemarkahan yang sama, jadi ia berguna. Jadual itu masih **bukan perbandingan ketepatan atau perkhidmatan terkawal**:

- Nanbeige ialah checkpoint BF16 penuh; Qwen ialah int4 AutoRound dan Gemma 12B ialah checkpoint W4A16 QAT.
- Hasil E4B bersejarah merekodkan endpoint LM Studio tetapi tidak cukup metadata checkpoint untuk menuntut perbandingan kuantisasi terkawal.
- Nanbeige dan Qwen menggunakan alat terstruktur asli; larian QAT 12B menggunakan keserasian panggilan teks warisan.
- Keserentakan berkisar dari satu hingga lapan, dan timbunan perkhidmatan men-tokenkan prompt beku yang sama secara berbeza.
- Resipi rasmi Nanbeige menggunakan suhu, pengekalan pemikiran, belanjawan output, format panggilan alat, dan papan ejen yang berbeza.

Atas sebab-sebab itu, nilai latensi tidak boleh digunakan sebagai ranking seni bina tulen. Hasil kualiti tindakan pertama ialah isyarat yang lebih menarik: pada taburan perancang pelayar beku ini, Nanbeige hampir, tetapi ia tidak mengatasi Qwen 3.5 9B atau Gemma 4 E4B. Ia seri dengan Gemma 4 12B QAT pada penjajaran Sonnet sambil ketinggalan tiga padanan tepat dan tiga nama alat ideal.

## Throughput selari adalah nyata, tetapi 16 tidak bersih

Pelayan itu mengiklankan 16 jujukan serentak, jadi kami juga menjalankan main semula penuh pada keserentakan 8 dan menguji tekanan pada keserentakan 16.

| Larian | Selesai tanpa ralat pengangkutan | Masa dinding | Throughput | Latensi permintaan median | Latensi permintaan p95 | Padanan Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| tekanan c=16 | 94/100 | 51.6s | tidak dinilai | tidak dinilai | tidak dinilai | tidak dinilai |

Pembatchan lapan-hala meningkatkan throughput selesai sebanyak kira-kira **3.7x**, walaupun setiap permintaan individu menunggu lebih lama. Larian 16-hala meningkatkan masa dinding sedikit sahaja dan menghasilkan enam ralat pengangkutan `fetch failed` serta-merta dalam batch pertama. Kami mengecualikannya daripada pemarkahan kualiti dan bukannya berpura-pura itu kesilapan model.

Kualiti juga berubah sebanyak empat mata Sonnet antara larian c=1 dan c=8 yang bersih. Harness beku menggunakan suhu 0.15 dan bukannya sifar, jadi beberapa varians persampelan dijangka; pembatchan juga boleh mengubah pelaksanaan berangka. Hasil c=1 ialah baris kualiti utama kami, dan hasil c=8 ialah pengukuran kapasiti.

## Kekurangan praktikal: tiada penglihatan

Checkpoint ini ialah model teks. Tidak seperti checkpoint Qwen 3.5 9B dan Gemma 4 dalam perbandingan ini, ia tidak boleh memeriksa tangkapan skrin, membaca aplikasi kanvas, pulih daripada pokok kebolehcapaian rosak secara visual, atau melakukan OCR UI sendiri.

Itu penting untuk WebBrain. Perancang teks padat masih boleh beroperasi atas pokok kebolehcapaian dan kandungan halaman yang diekstrak, tetapi ia bukan pengganti lengkap untuk model multimodal setempat. Kecekapan ejen Nanbeige mengagumkan; liputan modalitinya lebih sempit.

## Keputusan

Nanbeige 4.2 3B bukan tanpa gimik, tetapi ia juga bukan kekecewaan. Model 4B jumlah / 3B bukan penyemat yang menghasilkan 90 panggilan terstruktur, sepadan dengan alat pertama Sonnet 67% daripada masa, dan berkhidmat pada median 1.49 detik ialah hasil model kecil yang kuat.

Tuntutan yang lebih kuat tidak berpindah. Dalam ujian perancang pelayar beku WebBrain, ia **tidak** mengatasi Qwen 3.5 9B, dan ia tidak mengatasi Gemma 4 E4B. Ia seri dengan larian Gemma 4 12B QAT terkuantisasi pada penjajaran Sonnet sambil kalah pada skor tindakan ideal ketat.

Kesimpulan paling adil ialah skop, bukan percanggahan. Kemenangan diterbitkan Nanbeige datang daripada penilaian ejen, pejabat, kod, dan penaakulan jangka panjang di bawah papan berorientasikan pemikiran yang disyorkannya. Ujian kami mengasingkan satu tindakan pelayar pertama di bawah prompt bersejarah tetap. Hasil rasmi mungkin betul dalam persekitaran mereka; ia bukan jaminan bahawa model lebih kecil ini akan menghantar alat pertama WebBrain dengan lebih baik.

Untuk pembantu setempat teks-sahaja dengan tugas panjang dan papan sedar Nanbeige, keluaran ini layak lebih banyak ujian. Untuk perancang pelayar latensi rendah semasa WebBrain, **Qwen 3.5 9B kekal sebagai lalai kecil setempat yang lebih kuat**, manakala multimodaliti Gemma kekal kelebihan praktikal.

Hasil tersimpan:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```
