---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2, dan Laguna XS: inferens percuma, percubaan semula yang mahal
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash melengkapkan 100 kes perancang yang ditetapkan dengan konsensus keluarga alat 80.7%, konsensus tepat 32.8%, 92 panggilan sah, dan sifar kos dilaporkan, selepas pemulihan had kadar Novita yang meluas.
excerpt: Ling mendahului persetujuan keluarga alat dan mengatasi empat rujukan teks-sahaja pada bilangan alat ideal, tetapi ketinggalan pada konsensus tindakan tepat. Ruten Novita percuma memerlukan 298 respons had kadar merentasi penanda aras dan kempen diagnostik.
titleTag: Penanda aras perancang Ling 3.1 Flash vs DeepSeek, HY3, GLM, dan Laguna XS - Blog WebBrain
ogTitle: Ling 3.1 Flash dalam penanda aras perancang teks-sahaja WebBrain
ogDescription: Ujian panggilan alat gandingan penuh yang ditetapkan terhadap DeepSeek V4 Flash, Tencent HY3, GLM-5.2, dan Laguna XS 2.1, dengan liputan, latensi, dan kos yang diukur.
twitterTitle: Ling 3.1 Flash vs empat perancang pelayar teks-sahaja
twitterDescription: Input perancang yang ditetapkan sama, rakan sebaya historikal, dan bukti mentah OpenRouter. Persetujuan tindakan pertama dan kesahihan hujah diukur secara berasingan.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash melengkapkan kesemua 100 kes perancang dengan sifar kos inferens dilaporkan, tetapi untuk mendapatkan respons tersebut bukan sesuatu yang mudah.** Ia mendahului kumpulan empat belas model yang diperluas pada **konsensus keluarga alat pada 80.7%**, menghasilkan **92 panggilan sah skema**, dan memilih **42 alat ideal**. **Konsensus tindakan tepat 32.8%-nya** ketinggalan di belakang keempat-empat rujukan teks-sahaja, dan permintaan berjaya mempunyai **median 3.19 detik**. Laluan pertama hanya mengembalikan 15 respons; percubaan semula yang meluas diperlukan untuk melengkapkannya. Ini ialah hasil perancang teks yang berguna dengan batuan penyajian yang serius pada ruten percuma yang diuji.

## Ruten baharu teks-sahaja

[OpenRouter menyenaraikan Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) sebagai **MoE penalaran hibrid 560B jumlah / 25B aktif** milik inclusionAI, dikeluarkan pada 2 Oktober. Ruten ini menerima teks dan mengembalikan teks, dengan **262,144 token konteks** dan panggilan fungsi native. Titik akhir Novita yang dirakam pada 6 Oktober menyenaraikan **harga token input dan output sifar**. Ia menyokong `tools` dan `tool_choice`, tetapi bukan `response_format`.

Itu menjadikannya calon menarik untuk perancang pelayar yang bekerja daripada pokok kebolehaksesan dan teks ter ekstrak. Ruten ini tidak boleh menerima tangkapan skrin. Bilangan aktif 25B menggambarkan pengiraan per token; model penuh 560B masih memerlukan storan dan memori yang besar.

Perbandingan kami menumpukan pada empat ruten teks-sahaja dalam [penanda aras model terbuka Amerika dan China](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2, dan Poolside Laguna XS 2.1**. MiniMax M3 kekal sebagai rujukan tambahan yang berguna untuk agen yang lebih luas, walaupun ruten yang diujinya juga menerima input visual. Setiap permintaan dalam suite perancang ini mengandungi teks; tiada model menerima tangkapan skrin atau video.

## Membina semula ujian yang sepadan

Kedudukan utama menggunakan **checkout gandingan penuh Ogos `7182c21f`**. Kami turut menyertakan model daripada [perbandingan Ling 3.0 Flash VL kami](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) dalam jadual historikal berasingan di bawah. Ujian itu menggunakan antara muka beku Mei, jadi peratusannya tidak memasuki kedudukan Ogos atau kumpulan konsensus empat belas model.

Larian Ogos mengabaikan badan permintaan. Kami membina semula kesemua 100 mesej dan skema alatnya daripada pembina payload tepat yang ditetapkan, adapter tapak, definisi alat, dan soalan, kemudian menyimpan snapshot main semula. Kami juga mengarkibkan rubrik tindakan ideal daripada checkout itu. Fail kes mentah baharu Ling menyimpan kedua-dua permintaannya dan respons API. Kesamaan bait penuh permintaan historikal tidak boleh dibuktikan kerana badan tersebut tidak pernah disimpan.

**Hanya Ling ialah larian baharu 6 Oktober.** Model perbandingan mengekalkan keputusan 2 Ogos mereka. Ini ialah input terbina semula yang sepadan merentasi tarikh penyajian berbeza, dengan infrastruktur, keadaan cache, dan harga yang berpotensi berbeza.

Audit sumber mendapati **48 alat Act**, membetulkan bilangan 41 dalam artikel lama. Kesemua 100 soalan ialah kes mod Act, jadi setiap permintaan baharu menggunakan **suhu 0.15** dan **belanjawan output 4,096 token**. Kami menghantar alat berstruktur native melalui OpenRouter Chat Completions, tanpa override usaha penalaran atau prompt keserasian. Timeout setiap permintaan ialah 180 detik.

Ujian ini merakamkan satu respons dan tidak melaksanakan sebarang alat. Model boleh memilih pemerhatian yang munasabah sebelum bertindak dan masih terlepas langkah pertama kanonik rubrik. Ini ialah perbandingan perancang tindakan pertama, bukan ukuran tugas pelayar yang diselesaikan, penalaran visual, atau pemulihan sepanjang sesi panjang.

## Maksud setiap skor

**Konsensus tindakan tepat** membandingkan nama alat pertama dan hujahnya dengan model lain pada kes yang sama. Normalisasi menyusun kunci objek secara rekursif; ia mengekalkan nilai hujah, susunan array, hujah tambahan, dan lalai eksplisit. Dua respons tanpa alat bersetuju antara satu sama lain. Kegagalan permintaan tidak membekalkan tindakan model.

**Konsensus nama alat** mengabaikan hujah dan membandingkan hanya keluarga alat pembuka. **Alat ideal** dan **ideal tepat** menggunakan rubrik deterministik yang diarkib, secara bebas daripada kumpulan rakan sebaya. Respons prosa tidak menerima kredit alat ideal. Semakan **Sah skema / dikeluarkan** memeriksa sama ada alat itu wujud dan hujahnya memenuhi JSON Schema yang diarkib; menghantar panggilan sahaja tidak menegakkan kesahihan.

Sebelum memperkenalkan Ling, kami menghasilkan semula peratusan konsensus tindakan tepat dan konsensus nama alat bagi kesemua tiga belas model asal serta bilangan dikeluarkan, sah, nama ideal, dan ideal tepat mereka daripada 1,300 fail kes yang disimpan. Konsensus mengukur persetujuan dan bukannya ketepatan: tabiat yang dikongsi secara meluas masih boleh menjadi langkah pertama yang lemah.

## Perbandingan: pemilihan alat yang kuat, persetujuan tepat yang lebih lemah

Kami menambah Ling kepada kumpulan rakan sebaya tiga belas model asal dan mengira semula setiap baris. Setiap model kini mempunyai **tiga belas rakan sebaya lain dan 1,300 perbandingan**, dan bukan dua belas rakan sebaya dan 1,200 seperti asal. Kesemua empat belas model kekal sebagai rakan sebaya, termasuk yang berada di luar jadual teks-sahaja. Peratusan konsensus yang dikemas kini ini oleh itu berbeza daripada pos lama. Median juga dikira semula secara konsisten sebagai purata dua pemerhatian tengah; p95 menggunakan kaedah ranking terdekat.

| Model | Konsensus tepat | Konsensus alat | Sah / dikeluarkan | Alat ideal | Ideal tepat | Median | p95 | Kos dilaporkan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, baharu** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, rujukan multimodal | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Setiap baris mempunyai 100 respons inferens. 93 panggilan dikeluarkan Ling semuanya native; tujuh respons tidak mengandungi panggilan alat yang dihurai. Tiada satu pun mencapai had token output. Kos menjumlahkan medan `usage.cost` peringkat respons yang disimpan; Ling mempunyai rekod kos untuk setiap respons. MiniMax ditunjukkan sebagai rujukan tambahan, dan bukan salah satu daripada empat ruten teks-sahaja.

**Ling berada di kedudukan kedua belas daripada empat belas mengikut konsensus tepat, sambil mendahului konsensus keluarga alat.** Keputusan itu boleh wujud bersama. Ia biasanya memilih keluarga tindakan yang dipilih oleh rakan sebayanya, kemudian membekalkan hujah yang berbeza. Ia juga mempunyai bilangan alat ideal tertinggi antara lima ruten teks-sahaja ini, walaupun kelebihan satu kes ke atas HY3 terlalu kecil untuk menyokong klaim kemampuan yang luas. GLM mengekalkan keputusan ideal tepat yang lebih kuat pada 20 berbanding 15 milik Ling.

Keputusan berpasangan menjadikan perbezaan itu lebih mudah dilihat:

| Ling dibandingkan dengan | Keluarga alat sama, /100 | Tindakan tepat sama, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Satu punca penting ketidaksetujuan ialah kedalaman pokok kebolehaksesan. Ling membuka dengan `get_accessibility_tree` pada 43 kes. Ia hanya menggunakan `filter: "visible"` pada lapan daripada panggilan itu, manakala sembilan belas juga menentukan `maxDepth: 10` dan yang lain memilih kedalaman atau penapis berbeza. Hujah tambahan yang sah boleh mengurangkan persetujuan tepat tanpa menjadikan panggilan tidak selamat. Skor itu mengukur keseluruhan tindakan yang dicadangkan, termasuk pilihan ini.

Terdapat satu kecacatan skema sebenar: **kes 092 mengeluarkan `press_keys({key: "m"})`**, tetapi `m` berada di luar enum kunci dalam definisi alat yang dihantar. Kami mengekalkan respons mentah dan menanda panggilan itu tidak sah. 92 panggilan dikeluarkan yang lain memenuhi skema yang diarkib. Ini menyokong pengesahan hujah dalam agen walaupun liputan penghantaran native tinggi.

## Ketersediaan: 100 respons memerlukan 398 permintaan yang dirakam

Kunci baharu disahkan dengan berjaya. Ralat OpenRouter mengenal pasti **kolam bersama upstream** Novita sebagai terhad kadar sementara. Satu probe teks minimum dan semakan sambungan baharu juga mengembalikan HTTP 429, jadi masalah itu melampaui soalan pelayar tertentu.

Larian pertama suite menggunakan kekonkuran tiga dan pilihan kelewatan 10 detik nominal runner selepas kes. Kami mengarkibkan kesemua 100 keputusan, kemudian menyambung semula kes yang gagal dengan **backoff 30 detik dan sehingga sepuluh percubaan semula setiap kes**. Pusingan pemulihan pertama membawa liputan kepada 91 kes. Larian akhir memulihkan sembilan kes yang tinggal. Setiap kes menyimpan inferens berjaya pertamanya; percubaan semula menyasarkan permintaan yang ditolak.

| Peringkat kempen | Permintaan HTTP | Respons inferens | Respons HTTP 429 |
| --- | ---: | ---: | ---: |
| Larian pertama suite | 100 | **15** | **85** |
| Penanda aras penuh serta diagnostik ketersediaan | **398** | **100** | **298** |

Daripada 398 permintaan yang dirakam, **390 milik larian penanda aras dan lapan milik diagnostik ketersediaan**. Tiga larian penanda aras berwaktu berjumlah **41.2 minit**, termasuk kelewatan runner dan backoff percubaan semula, tetapi tidak termasuk penyediaan, diagnostik, dan jurang antara proses. Median 3.19 detik dalam jadual itu hanya mengukur percubaan HTTP akhir yang berjaya, termasuk masa rangkaian dan penjanaan. Ia tidak menggambarkan berapa lama pemanggil menunggu melalui kegagalan berulang.

Ini ialah batuan praktikal terbesar dalam hasil ini. Harga token percuma membantu eksperimen kelompok, tetapi agen pelayar masih memerlukan respons tepat pada masanya. Larian perbandingan historikal selesai tanpa ralat API atau percubaan semula pada tarikh ujian mereka. Itu ialah pemerhatian merentasi tarikh dan infrastruktur berbeza, dan bukan ranking kebolehpercayaan model yang kekal.

## Kos sifar masih memerlukan konteks penyajian dan cache

100 respons Ling melaporkan **2,444,290 token prompt**, **19,095 token penyelesaian**, dan **14,888 token penalaran** dalam penggunaan penyelesaian. API melaporkan **2,308,288 token prompt cache**, iaitu **94.4%** daripada jumlah prompt. Kesemua respons mengenal pasti Novita sebagai pembekal, dan jumlah `usage.cost` mereka ialah **$0**.

Ruten yang dirakam menyenaraikan kadar prompt dan penyelesaian sifar pada 6 Oktober. Hasil harga percuma itu oleh itu berasal daripada kadar titik akhir yang ditawarkan, manakala perkadaran cache besar yang dilaporkan kekal relevan untuk latensi. Ia tidak membuktikan ukuran kelajuan tanpa cache atau jaminan harga masa hadapan. Bil historikal dalam perbandingan juga mencerminkan keadaan cache dan harga Ogos mereka sendiri.

Antara rujukan, DeepSeek kekal murah pada lima sen untuk main semula 100 respons yang disimpannya dan mempunyai konsensus tepat yang lebih kuat dengan median lebih rendah. Laguna XS paling cepat pada 1.15 detik dan berharga tujuh sen dalam larian tersimpannya. Ling memilih lebih banyak alat ideal dan mengeluarkan lebih banyak panggilan sah skema berbanding kedua-duanya, tetapi persetujuan tindakan tepatnya lebih rendah dan ruten yang diuji memerlukan pemulihan percubaan semula yang besar. HY3 lebih lambat pada median, manakala GLM menghasilkan lebih banyak tindakan ideal tepat.

Keputusan ini memberi Ling sebab yang jelas untuk diuji selanjutnya: **pemilihan keluarga alat yang baik dan penghantaran native yang luas pada bil token sifar yang diperhatikan**. Ia juga memberi soalan deployment yang jelas: sama ada ruten dengan kapasiti lebih mantap mengekalkan tingkah laku itu. Larian kolam bersama percuma ini membekalkan bukti perancang yang menggalakkan, tetapi ketersediaan larian pertamanya terlalu lemah untuk mengesyorkannya sebagai titik akhir agen pelayar segerak yang tunggal.

## Ling 3.0 Flash VL, Nex, dan larian MiniMax terdahulu

**Dikemas kini 7 Oktober:** ini ialah keputusan tersimpan daripada perbandingan Ling/Nex terdahulu, ditambah di sini untuk pembaca yang menilai kedua-dua generasi. Mereka menggunakan **100 kes perancang teks-sahaja, prompt beku 23 Mei, 41 alat, dan rubrik tindakan ideal Mei yang diarkib**. Tiada tangkapan skrin dihantar, termasuk kepada Ling 3.0 Flash VL. Lajur persetujuan rujukan mereka membandingkan nama alat dengan **satu model, Claude Sonnet 4.6**, dan bukan konsensus berpasangan empat belas model di atas.

| Model | Tarikh larian | Panggilan native / 100 | Ideal tepat / 100 | Alat ideal / 100 | Penjajaran nama alat Sonnet | Median | Kos dilaporkan / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 Okt | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 Okt | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 Okt | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, larian beku Mei | 21 Jun | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Dalam protokol Mei ini, Ling 3.0 VL memberikan lebih banyak tindakan ideal tepat dan nama alat ideal berbanding Nex Pro atau MiniMax, dengan median dan bil terendah yang diperhatikan. Nex Pro mengeluarkan lebih banyak panggilan native, manakala MiniMax lebih kerap sejajar dengan pemilihan alat Sonnet. Bil Ling termasuk caching prompt yang besar dan kadar promosi Novita; ia bukan perbandingan harga tanpa cache.

Ruten Nex mini menolak **kesemua 100 permintaan dengan HTTP 404 sebelum inferens** kerana ia tidak dapat menerima alat berstruktur. Semakan berautentikasi pada 5 Oktober menghasilkan semula penolakan itu. Kualiti, latensi inferens, dan bilnya kekal **tidak dinilai**, dan bukannya mengira ralat penghalaan itu sebagai jawapan model yang salah.

Bilangan panggilan native dalam jadual lama ini ialah liputan penghantaran, dan bukan bilangan sah skema dalam jadual Ogos: Ling 3.0 mempunyai satu JSON hujah rosak yang tersimpan dalam 90 panggilan native-nya. Dua baris MiniMax mewakili larian bertarikh berbeza dan antara muka berbeza. Membandingkan 15 tindakan ideal tepat Ling 3.1 secara langsung dengan 22 Ling 3.0 oleh itu tidak akan membuktikan regresi antara generasi model.

[Laporan perbandingan Mei dan provenan larian mentah](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) menghasilkan semula jadual ini. Perbincangan protokol penuh kekal dalam [artikel Ling 3.0, Nex, dan MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Bukti dan penghasilan semula

[Kes mentah Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) dan [artifak analisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) mengiringi pos ini. Input lengkap disimpan dalam `test/llm/freeze/full-replay-7182c21f.json`. Skrip penyediaan membina semula input tersebut daripada revisi Git yang ditetapkan dan merekodkan hash SHA-256 untuk fail sumber, soalan, dan rubrik.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Selepas menetapkan `OPENROUTER_API_KEY` dalam persekitaran proses, runner boleh memainkan semula input itu. README analisis merekodkan pacing dan konfigurasi percubaan semula larian langsung. Kelayakan API tiada dalam permintaan dan laporan yang disimpan.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
