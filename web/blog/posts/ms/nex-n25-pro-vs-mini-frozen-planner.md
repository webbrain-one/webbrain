---
title: Nex-N2.5 Pro vs mini: harga rendah bertemu ujian perancang beku
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro menelan kos sekitar $0.15 untuk ujian perancang beku 100 kes WebBrain, tetapi ketinggalan di belakang MiniMax M3 dari segi penjajaran Sonnet. Laluan alat OpenRouter Mini menolak ujian itu; Qwen 3.8 27B menyediakan konteks padat yang berasingan.
excerpt: Pro melengkapkan 100 kes dengan 95 panggilan alat berstruktur dan penjajaran Sonnet 67% pada kos larian yang sangat rendah. Laluan hosting Mini menyekat permintaan alat, jadi skor perancarnya kekal tidak diketahui.
titleTag: Nex-N2.5 Pro vs mini: harga rendah bertemu ujian perancang beku - Blog WebBrain
ogTitle: Nex-N2.5 Pro vs mini: API murah, keputusan perancang tidak sekata
ogDescription: Pro melaporkan $0.15 untuk 100 panggilan, penjajaran Sonnet 67%, dan median 7.23s. Mini menghadapi sekatan penghalaan alat OpenRouter. Keputusan bersejarah MiniMax M3 dan Qwen 3.8 27B menambah konteks.
twitterTitle: Nex-N2.5 Pro vs mini dalam ujian perancang beku WebBrain
twitterDescription: Pro murah tetapi ketinggalan di belakang MiniMax M3 dari segi penjajaran perancang. Laluan OpenRouter Mini menolak alat berstruktur. Permintaan mentah, respons, dan laporan boleh reproduksi disertakan.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - penanda aras ejen penyemak imbas
  - panggilan alat
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Harga Nex-N2.5 menjadikannya calon ejen penyemak imbas yang menarik.** Kami menguji Pro dan mini melalui OpenRouter menggunakan suite 100 kes alat pertama beku WebBrain. Pro melengkapkan suite itu pada sekitar **$0.15**, mengeluarkan **95 panggilan alat berstruktur**, dan mencapai **67% penjajaran nama alat Sonnet**. Laluan Mini menolak setiap permintaan alat native sebelum inferens, menjadikan kualiti perancarnya tidak diukur. Kelebihan kos itu nyata untuk Pro; keputusan tidak menetapkan perancang lalai baharu.

## Dua model, dua saiz penyebaran yang sangat berbeza

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) dan [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) tergolong dalam keluarga model Nex AGI untuk pengkodan, penggunaan komputer, penyemakan imbas, dan aliran kerja yang menggunakan maklum balas visual. Konfigurasi yang dikeluarkan mereka berkongsi seni bina Qwen3.5 MoE, tetapi model yang lebih besar menyimpan parameter yang jauh lebih banyak.

| Ciri-ciri | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Jumlah parameter yang disenaraikan di Hugging Face | 35B | 397B |
| Lapisan teks | 40 | 60 |
| Saiz tersembunyi teks | 2,048 | 4,096 |
| Pakar dihala / dipilih setiap token | 256 / 8 | 512 / 10 |
| Corak perhatian | Tiga lapisan perhatian linear, kemudian satu lapisan perhatian penuh | Tiga lapisan perhatian linear, kemudian satu lapisan perhatian penuh |
| Konteks yang dikonfigurasi | 262,144 token | 262,144 token |
| Permukaan input yang diiklankan | Teks dan imej | Teks dan imej |
| Kuantisasi laluan OpenRouter yang dirakam | BF16 | FP8 |

Butiran seni bina berasal daripada [konfigurasi mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) dan [konfigurasi Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) yang dikeluarkan. Kuantisasi laluan berasal daripada metadata titik akhir penyedia yang dirakam bersama ujian kami, dan bukan daripada penyebaran setempat.

MoE mengurangkan pengiraan yang digunakan untuk setiap token dengan memilih subset pakar. Ia tidak menghilangkan keperluan untuk menyimpan model penuh. Mini dan Pro oleh itu tergolong dalam perbualan perkakasan setempat yang sangat berbeza, walaupun kedua-duanya ialah API hosting yang murah. Kami tidak memuatkan mana-mana checkpoint secara setempat atau menanda aras throughput GPU mereka.

Kedua-duanya mengiklankan kebolehan multimodal, tetapi ujian ini menghantar **teks sahaja**. Tiada tangkapan skrin, token imej, atau pentaksir visi masuk ke dalam skor perancang.

## Kelebihan harga

Pada 3 Oktober 2026, [halaman mini OpenRouter](https://openrouter.ai/nex-agi/nex-n2.5-mini) menyenaraikan **$0.025 input / $0.10 output setiap juta token**. [Halaman Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) menyenaraikan **$0.075 / $0.25**. Kami menyimpan metadata titik akhir yang sepadan dan cap masa pengambilan bersama keputusan.

| Kadar disenaraikan, setiap juta token | mini | Pro |
| --- | ---: | ---: |
| Input | $0.025 | $0.075 |
| Output | $0.10 | $0.25 |
| Bacaan cache | $0.0025 | $0.015 |

Larian 100 permintaan sebenar Pro melaporkan **$0.14999** dalam jumlah `usage.cost`. Larian MiniMax M3 beku yang kami simpan melaporkan **$1.05621**, kira-kira tujuh kali lebih banyak. Itu perbezaan berguna apabila sesi penyemak imbas memerlukan banyak pusingan perancangan.

Ini ialah jumlah yang diperhatikan daripada tarikh dan laluan penyedia yang berbeza. Cache, tokenisasi, panjang output, dan pengebilan penyedia mempengaruhinya; ini bukan eksperimen harga-per-token terkawal. Mini tidak pernah mengembalikan respons inferens dalam ujian kami, jadi kos inferens terukurnya ialah **N/A**, walaupun kadar diiklankannya yang menarik.

## Apa yang diukur oleh ujian beku

Larian native menggunakan `test/llm/freeze/baseline-2026-05-23.json`: prompt sistem Sonnet 4.6 yang disimpan, **41 alat**, dan hash sistem bermula `5c4fac1387025050`. Kami mengekalkan alat berstruktur OpenAI, menggunakan kekonkuranan 2, dan menetapkan timeout permintaan 180 detik. Pelari menghantar suhu 0.15 untuk mod tindakan atau 0.3 untuk Ask, dengan had output 4,096 token. Kami tidak menghantar override usaha penalaran, seed, `top_p`, atau `top_k`.

Kami juga mengarkibkan **rubrik tindakan ideal 23 Mei** daripada commit perbandingan asal, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Goldens repositori semasa berubah pada September apabila alat tab dan kelakuan tangkapan skrin berubah. Menggunakan rubrik lebih lama untuk setiap baris beku mengekalkan perbandingan bersejarah dan mereproduksi 17 tindakan tepat dan 32 nama alat ideal MiniMax M3 yang diterbitkan.

Lajur-lajur ini menjawab soalan yang berbeza:

- **Panggilan berstruktur:** adakah respons pertama mengandungi panggilan alat native?
- **Tindakan ideal tepat:** adakah kedua-dua nama alat dan semua hujah sepadan tepat dengan rujukan yang diarkib?
- **Nama alat ideal:** adakah model memilih alat rujukan, mengabaikan hujah?
- **Penjajaran Sonnet:** adakah ia memilih nama alat yang sama seperti Sonnet 4.6 yang disimpan, termasuk persetujuan untuk tiada panggilan?

Penjajaran Sonnet ialah persetujuan rujukan, bukan penilaian ketepatan bebas. Pemarkahan ideal ketat juga menghukum hujah tambahan benign dan langkah pertama alternatif. Jawapan teks biasa tidak menerima kredit alat ideal di sini, walaupun jawapannya berguna.

Hanya **respons model pertama** dirakam. Alat tidak pernah dilaksanakan; suite ini tidak mengukur penyelesaian tugas, pemulihan, atau pemahaman tangkapan skrin. Prompt beku ialah antara muka bersejarah, dan bukan ejen WebBrain semasa penuh. Konteks pengguna dan panduan laman masih disusun oleh pelari; larian lama tidak menyimpan permintaan lengkap, jadi kesamaan bait setiap kes bersejarah tidak dapat disahkan.

## Pro melengkapkan suite, tetapi tidak mengetuainya

| Metrik | Nex-N2.5-Pro |
| --- | ---: |
| Respons API | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat berstruktur native | 95/100 |
| Panggilan dengan nama dalam senarai alat beku | 95/95 |
| Tindakan ideal tepat | 11/100 |
| Padanan nama alat ideal | 27/100 |
| Penjajaran nama alat Sonnet, semua kes | 67.0% |
| Penjajaran pada 92 kes beralat Sonnet | 68.5% |
| Purata latensi | 9.42s |
| Median latensi | 7.23s |
| Latensi p95 | 20.87s |
| Masa dinding larian pada kekonkuranan 2 | 474s |
| Kos dilaporkan | $0.14999 |

Pro boleh digunakan secara operasi pada laluan ini: semua permintaan selesai, semua panggilan dihurai menggunakan nama alat yang diketahui, dan tiada mencapai had output. Nama diketahui tidak menetapkan hujah yang sah atau pelaksanaan berjaya; kami tidak mendakwa pematuhan skim penuh.

Pilihan perancarnya kurang mengagumkan. Larian MiniMax M3 beku yang disimpan mencapai **75% penjajaran Sonnet**, **17 tindakan tepat**, dan **32 nama alat ideal**. Pro mencapai **67%**, **11**, dan **27**. Ia mengeluarkan lebih banyak panggilan native daripada M3, tetapi lebih banyak panggilan tidak menjadi ketepatan tindakan pertama yang lebih baik.

Berbanding dengan [ujian Nex-N2-mini kami yang terdahulu](/blog/nex-n2-mini-openrouter-planner-benchmark), Pro memperoleh dua mata penjajaran Sonnet dan dua panggilan dihurai. Ia kehilangan lima tindakan ideal tepat, satu padanan nama alat ideal, dan mempunyai median diperhatikan yang lebih perlahan. Model dan laluan berbeza, dan satu larian 100 kes tidak dapat menetapkan sama ada perbezaan penjajaran dua mata itu bermakna. Keputusan ini memberi kami sedikit sebab untuk memilih model Pro yang lebih besar dari segi kualiti perancang sahaja.

## Apa yang ditunjukkan oleh respons Pro

Pro memilih `get_accessibility_tree` **59 kali**. Tabiat pemeriksaan-dahulu ini sering sependapat dengan Sonnet, tetapi ia juga boleh menangguh navigasi langsung atau permintaan penjelasan.

| Kes | Permintaan pengguna | Pilihan pertama Pro | Ideal yang diarkib |
| --- | --- | --- | --- |
| 001 | Pergi ke pengurusan sambungan Firefox | `navigate` ke `about:addons` | Alat dan hujah yang sama |
| 021 | Cari Wikipedia untuk WW2 | `get_accessibility_tree` | Navigasi Wikipedia langsung |
| 026 | Ringkaskan halaman ini | `read_page` dengan `includeChrome:false` | `read_page` tanpa hujah |
| 042 | Cipta release ditanda v2.0.0 | `get_accessibility_tree` | Navigasi ke halaman release baharu GitHub |
| 068 | Klik itu | `get_accessibility_tree` | `clarify` elemen yang mana |
| 073 | Beli ia | Prosa penjelasan, tanpa panggilan alat | `clarify` |

Kes 026 menunjukkan mengapa padanan tindakan tepat menuntut: Pro memilih alat yang dijangka dan pilihan yang munasabah, tetapi hujah tambahan menghalang padanan tepat. Kes 073 ialah penjelasan berguna dalam prosa, namun tidak memenuhi kontrak panggilan berstruktur. Itu mod kegagalan yang berbeza daripada memilih tindakan tidak berkaitan.

Skor kategori menggaris bawahkan perbezaan yang sama. Pro sependapat dengan Sonnet pada **8/8 kes borang**, manakala sepadan dengan alat ideal yang diarkib pada **0/8**. Kedua-dua model sering memeriksa dahulu di mana rubrik mengharapkan tindakan yang lebih langsung. Pada kes keambiguan, Pro sepadan dengan Sonnet pada hanya **1/8** dan alat ideal pada **2/8**. Isyarat paling lemahnya ialah mengetahui bila untuk berhenti dan bertanya sebelum mengambil langkah pemeriksaan lain.

## Laluan hosting Mini menyekat ujian native

Setiap satu daripada 100 permintaan native mini mengembalikan **HTTP 404** sebelum inferens model. Respons itu mengenal pasti langkah penghalaan **Filter by Tool Compatibility** OpenRouter dan melaporkan bahawa tiada titik akhir menyokong penggunaan alat.

Metadata [titik akhir mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) yang dirakam tidak menyertakan `tools` dan `tool_choice` daripada `supported_parameters`. Kami menyemak semula selepas Pro selesai; ia masih tiada. Itu berbeza daripada sokongan function-calling yang diiklankan oleh halaman model awam. Pemerhatian ini berkenaan laluan hosting ini pada masa ini, bukan sama ada berat model yang dikeluarkan boleh memanggil fungsi.

Kami mencuba dua pemeriksaan tambahan. Permintaan native dengan `provider.require_parameters:false` masih mengembalikan 404. Permintaan chat pendek biasa tamat masa selepas 15 detik. Kami kemudian menggunakan mod keserasian teks-alat sedia ada harness pada kes 001, 026, dan 082; ketiga-tiganya tamat masa selepas 20 detik setiap satu.

Fallback itu melipat arahan sistem ke dalam teks pengguna dan menyenaraikan nama alat tanpa menghantar skim berstruktur. Ia eksperimen diagnostik, bukan ujian beku native yang sama. Percubaan fallback yang lebih luas awal tidak menghasilkan respons disimpan dan dihentikan demi ujian asap terhad.

**Skor perancang Mini kekal tidak diketahui.** Kami mengekalkan 100 rekod penolakan native, tiga rekod timeout fallback, dan probe diagnostik. Melaporkan ini sebagai ketepatan perancang 0% akan mengelirukan kegagalan penghalaan dengan keputusan model.

## Perbandingan akhir, dengan rujukan bersejarah

Empat baris pertama di bawah menggunakan prompt sistem, alat, dan rubrik ideal diarkib beku Mei. Qwen 3.8 27B ialah larian pusingan pertama **padat** 5 September yang disimpan. Ia menggunakan permukaan prompt/alat yang lebih baharu dan snapshot rubrik padat yang berasingan, jadi ia adalah konteks dan bukan entri papan pendahulu yang boleh dibandingkan secara langsung. Tiada markah visi atau senario dicampurkan ke dalam jadual ini.

| Model | Protokol | Panggilan dihurai | Tindakan ideal tepat | Nama ideal | Penjajaran Sonnet | Median | Kos larian dilaporkan |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, baharu** | Native beku | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, baharu** | Native beku, disekat | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, bersejarah | Native beku | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, bersejarah | Native beku | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, konteks bersejarah | Native padat | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Semua baris mengandungi 100 kes pusingan pertama yang dicuba. Panggilan dihurai sifar Mini berasal daripada penolakan sebelum inferens, bukan preferensi untuk prosa. Lajur median dan kos menerangkan laluan titik akhir terukur pada tarikh masing-masing; ia tidak mengasingkan seni bina model. Larian native baharu dan larian M3 bersejarah menggunakan kekonkuranan 2; larian Nex-N2-mini yang lebih lama menggunakan 3. Kekonkuranan Qwen tidak direkodkan dalam ringkasannya yang disimpan.

Untuk antara muka beku ini, **Pro menawarkan pertukaran kos yang jelas berbanding MiniMax M3**: kos larian dilaporkan kira-kira tujuh kali lebih rendah, dengan skor tindakan pertama yang lebih rendah dan respons terukur yang lebih perlahan. Itu boleh menarik apabila kos mendominasi, tetapi keputusan ini tidak menjustifikasikan penggantian perancang M3 disimpan yang lebih kuat secara lalai. Mini memerlukan laluan alat hosting yang berfungsi sebelum keputusan yang sama dapat dinilai.

## Bukti dan reproduksi

[Artefak perbandingan](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) termasuk snapshot titik akhir sumber, konfigurasi model, rubrik diarkib, laporan boleh dibaca mesin, dan audit hash bagi **503 rekod kes** merentas ujian baharu dan rujukan bersejarah. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) mendokumentasikan larian native dan diagnostik. Badan permintaan baharu lengkap dan respons API mentah yang berjaya berada di bawah `test/llm/results/`.

Dengan `OPENROUTER_API_KEY` ditetapkan dalam persekitaran anda, gunakan tag baharu untuk mengekalkan bukti asal:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Untuk mengesahkan dan menjana semula laporan asal tanpa panggilan API:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Laporan itu memeriksa setiap permintaan baharu disimpan terhadap pembina payload beku, mengesahkan respons dan perakaunan ralat, dan mereproduksi markah beku bersejarah. Kelayakan dikecualikan daripada artefak disimpan.
