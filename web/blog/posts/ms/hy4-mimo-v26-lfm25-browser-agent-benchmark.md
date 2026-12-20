---
title: HY4, MiMo V2.6, dan Liquid LFM2.5: 600 ujian ejen pelayar
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Empat perancang OpenRouter baharu dan dua larian tangkapan skrin: HY4 Preview, MiMo V2.6 Pro dan Flash, serta Liquid LFM2.5. Input terpin, konsensus tujuh belas model, latensi dan kos yang diukur, serta hasil mentah yang dikomit.
excerpt: MiMo Pro mendahului empat perancang baharu dari segi konsensus dan pilihan alat ideal. Flash mencapai 81 kelulusan tangkapan skrin dengan median perancang 1.20 saat dan bil perancang satu sen. HY4 dan Liquid ketinggalan dari segi persetujuan tindakan tepat.
titleTag: Penanda aras ejen pelayar HY4, MiMo V2.6, dan Liquid LFM2.5 - Blog WebBrain
ogTitle: HY4, MiMo V2.6, dan Liquid LFM2.5: 600 ujian ejen pelayar
ogDescription: 400 kes perancang dan 200 tangkapan skrin, sifar ralat API. Input arkib yang sama, rujukan bersejarah bertarikh, bil penggunaan sebenar, dan bukti mentah penuh.
twitterTitle: HY4 lwn MiMo V2.6 lwn Liquid LFM2.5 dalam WebBrain
twitterDescription: Konsensus perancang tujuh belas model ditambah hasil tangkapan skrin MiMo berbanding Qwen3.8 dan GLM-5.3 Flash. Kualiti tindakan pertama, visi, latensi, dan kos diukur secara berasingan.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash ialah hasil belanjawan paling jelas dalam kumpulan baharu ini:** 81 kelulusan tangkapan skrin ketat, **median perancang 1.20s**, dan **bil $0.0110 untuk 100 permintaan perancang**. Kami mengujinya bersama Tencent HY4 Preview, MiMo-V2.6-Pro, dan Liquid LFM2.5-24B-A2B: **400 kes perancang tindakan pertama baharu dan 200 tangkapan skrin baharu**, semuanya selesai tanpa ralat API atau percubaan semula. Kekuatan mereka yang berbeza lebih masuk akal apabila perancangan, visi, latensi perkhidmatan, dan kos kekal dalam lajur yang berasingan.

**Pro mendahului perancang baharu dari segi konsensus dan bilangan alat ideal; Flash menang dalam pertukaran belanjawan dan tangkapan skrin yang diukur.** HY4 mengeluarkan paling banyak panggilan pertama yang sah mengikut skema dalam kumpulan baharu, manakala Liquid menghantar dengan cepat daripada model yang jauh lebih kecil. Kedua-duanya ketinggalan berbanding pasangan MiMo dari segi persetujuan tindakan tepat, jadi tiada satu pun menjadi pengganti automatik untuk perancang bersejarah yang lebih kuat dalam ujian ini.

## Empat model yang sangat berbeza

Catatan ini melanjutkan [penanda aras perancang frontier Amerika dan China](/blog/american-chinese-open-model-frontier-gap-benchmark) dan [perbandingan Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash) kami. Semua empat laluan OpenRouter baharu menyokong alat native; hanya pasangan MiMo menerima tangkapan skrin.

| Model | Parameter jumlah / aktif yang didedahkan | Input pada laluan yang diminta | Konteks diiklankan |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B teras | Teks | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Teks, imej, video, audio | Sehingga 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Teks, imej, video, audio | Sehingga 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / kira-kira 2B | Teks | 128,000 pada laluan ini |

[Kad HY4 Tencent](https://huggingface.co/tencent/Hy4-preview) menerangkan MoE 78 lapisan dengan perhatian jarang berpagar dan penggunaan semula indeks silang lapisan. Kiraan terasnya tidak termasuk lapisan ramalan berbilang token 10B yang berasingan. Tencent juga menandakan penalaran berlebihan dan pengesahan berlebihan sebagai batasan pratonton. Ujian tindakan pertama boleh menilai penghantaran bukanya, tetapi tidak dapat menetapkan berapa banyak kerja yang diselesaikannya sepanjang sesi panjang.

Kad [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) dan [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) menerangkan teras bahasa jarang, komponen visual/audio native, dan pembelajaran penguatan merentas domain dan peranti agens. Pro mempunyai jauh lebih banyak kapasiti tersimpan. Itu tidak bermakna ia mesti menang ujian huraian tangkapan skrin yang terkekang atau bertindak lebih cepat melalui penyedia tertentu.

[Keluaran 13 Oktober Liquid](https://www.liquid.ai/blog/lfm2-5-24b-a2b) ialah model berat buka yang lebih kecil untuk agens tempatan. Ia menggabungkan konvolusi pendek berpagar, perhatian kumpul-query, dan pakar jarang; tidak seperti pendahulunya, ia penalaran sahaja. Liquid mengiklankan konteks 131,072 untuk checkpoint itu, manakala hujung OpenRouter ini menyenaraikan 128,000. Kami menguji laluan hosnya, jadi pengukuran ini bukan hasil kelajuan atau memori peranti tempatan. Kiraan aktif menerangkan kerja setiap token, bukan jumlah berat untuk dimuat.

## Menyamakan input sebelum membandingkan skor

Semua empat perancang mengulang sumber tier penuh Ogos **`7182c21f`**: **100 kes Chrome Act, 48 alat native, suhu 0.15, dan max_tokens 4,096**. Kami tidak menerapkan ganti usaha penalaran, lipatan prompt, atau sintaks keserasian. Hanya ID model yang diminta berubah. Fail baharu menyimpan kedua-dua permintaan dan respons API mentah.

Audit luar talian pertama menghasilkan semula konsensus, panggilan sah mengikut skema, alat ideal, dan kiraan ideal tepat bagi semua tiga belas model asal daripada **1,300 respons bersejarah**. Kami kemudian menambah empat larian baharu lengkap ini dan menanda semula keseluruhan **kolam tujuh belas model**, dengan enam belas rakan dan **1,600 perbandingan setiap model**. Peratusan tiga belas model lama tidak disalin tanpa perubahan ke dalam jadual baharu.

Konsensus tepat membandingkan alat pertama yang dicadangkan dan argumennya selepas menyusun semula kunci objek secara rekursif. Nilai, lalai, dan argumen tambahan kekal penting. Konsensus alat mengabaikan argumen. Kesahihan skema dan tindakan ideal kanonik yang diarkibkan ialah pemeriksaan berasingan. Respons tanpa alat boleh bersetuju antara satu sama lain; konsensus mengukur persetujuan, bukan kebenaran sebenar. Tiada alat pelayar dilaksanakan.

**Hanya empat perancang baharu dan dua larian tangkapan skrin MiMo ialah inferens 14 Oktober.** Rakan perancang mengekalkan hasil 2 Ogos, rujukan tangkapan skrin Qwen/GLM mengekalkan hasil 27 Ogos, dan baris tangkapan skrin Ling menggunakan semula lariannya pada 7 Oktober. Infrastruktur, harga, cache, dan tarikh perkhidmatan mereka berbeza. Badan perancang lama dihilangkan; pembinaan semula sumber mengesahkan payload berniat yang sepadan tanpa membuktikan kesamaan bait bersejarah penuh. Cap masa UTC mentah bermula 13 Oktober; tarikh ujian tempatan ialah 14 Oktober di Istanbul.

## Kualiti perancang, kelajuan, dan bil sebenar

Kedudukan di bawah berasal daripada semua tujuh belas model; jadual menunjukkan empat laluan baharu dan lima rujukan bersejarah yang berguna. Kolam penuh kekal dalam laporan yang disimpan.

| Kedudukan | Model | Konsensus tepat | Konsensus alat | Sah / dikeluarkan | Alat ideal | Ideal tepat | Median | p95 | Kos / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 mengeluarkan **98 panggilan pertama native**, yang **98** mematuhi skema terarkib, dan mencapai **36 nama alat ideal**. Median 5.81s dan bil $0.2961nya milik laluan Tencent yang diuji. Model lebih kecil HY3 mengekalkan hasil bertarikhnya sendiri; penandaan semula tujuh belas model yang dikongsi menjadikan lajur persetujuan mereka boleh dibandingkan tanpa mengimplikasikan keadaan perkhidmatan yang identik.

**Konsensus tepat 27.5%** HY4 jatuh jauh di bawah 47.4% HY3, walaupun **konsensus alat 78.6%**nya sedikit melebihi 77.8% HY3. Ia sering memilih keluarga alat luas yang sama dengan argumen berbeza. Hasil ini memberikan bukti penghantaran yang bersih, tetapi tidak menetapkan peningkatan perancang daripada HY3 atau menyokong dakwaan tentang kualiti penalaran tugas panjang.

Pro berada di **kedudukan ketiga dalam kolam tujuh belas model penuh**, dan mendahului empat model baharu dengan **konsensus tepat 43.6%, 44 alat ideal, dan 95 panggilan pertama sah**. Kedudukannya hanya sedikit di atas skor persetujuan Sonnet, jadi kedudukan itu bukan bukti kelebihan keupayaan yang luas. **p95 46.68s**nya ialah batasan perkhidmatan yang ketara untuk perancang interaktif. Pada kes 070, pengguna hanya mengatakan “log in” pada halaman Tab Baru yang kosong. Pro bertanya laman yang mana untuk digunakan, sepadan dengan keluarga alat ideal; soalan lebih panjang, pilihan, dan keterangannya terlepas rentetan argumen tepat rubrik. Itu pengjelasan yang berguna, walaupun ia tidak bersetuju dengan rakan yang membaca halaman kosong dahulu. Tiada perselisihan mahupun latensi mengenal punca asas dengan sendirinya.

Flash mengeluarkan **97 panggilan pertama native**, dengan **96 sah mengikut skema**, pada bil dan median larian baharu terendah. Liquid mengeluarkan **95 panggilan pertama native**, dengan **94 sah**, dan bertindak balas pada **median 1.83s**. Laluan aktif kecil Liquid menjadikan hasil hosnya menarik, tetapi Flash lebih cepat dan lebih murah dalam larian ini; harga hos tidak mengikut kiraan parameter aktif sahaja.

Liquid juga ketinggalan dari segi kesesuaian penghalaan: **23 alat ideal, enam ideal tepat, dan konsensus tepat 24.9%**. Ia membaca pokok kebolehaksesan dahulu pada 56 kes. Itu boleh menjadi langkah pemerhatian yang berguna, tetapi siri ujian ini tidak melaksanakannya atau menguji sama ada model pulih untuk menyelesaikan tugas. Liputan native yang tinggi tidak menghapuskan hasil persetujuan dan tindakan ideal yang lebih rendah.

Dua kecacatan panggilan pertama yang konkrit kekal: **kes Flash 058** mengeluarkan `extract_data({headings: ""})` tanpa medan `type` yang diperlukan; **kes Liquid 092** mengeluarkan `press_keys({key: "m"})`, di luar enum key yang dihantar. Kami menanda kedua-duanya tidak sah dan mengekalkan respons asal. Panggilan pertama HY4 dan Pro tiada kecacatan skema dalam larian ini. Panggilan fungsi native masih mendapat faedah daripada pengesahan argumen sebelum pelaksanaan.

Terdapat juga jawapan prosa yang sah. Kes 082 meminta ibu negara Perancis; jawapan “Paris” yang betul tanpa alat mengurangkan liputan panggilan native dan terlepas tindakan `done` kanonik. Kami tidak menukar jawapan sedemikian kepada panggilan alat untuk meningkatkan skor. Larian baharu mempunyai **2, 5, 3, dan 5 respons tanpa alat**, masing-masing, dalam urutan HY4/Pro/Flash/Liquid. Tiada satu pun ialah kegagalan API.

Balasan berbilang panggilan memerlukan penjagaan yang sama: **6, 3, 11, dan 1 respons** mengandungi beberapa panggilan native. Penanda aras membandingkan dan mengesahkan panggilan **pertama** mereka sahaja. Panggilan lain kekal dalam bukti mentah dan tidak dilaksanakan atau ditanda. Kesahihan panggilan pertama bukan dakwaan bahawa setiap tindakan yang dicadangkan dalam satu balasan adalah sah.

## Visi: Flash mendahului kohort kecil ini

Kedua-dua laluan MiMo menerima **100 tangkapan skrin 1280×720 sebenar**, prompt enam bahagian produksi asal, teks pengguna tetap, suhu **0**, dan maksimum **800 token**. Kwarg mematikan pemikiran asal dikekalkan, tanpa ganti penalaran tambahan atau pin penyedia. HY4 dan Liquid tidak menerima imej dan kekal tidak ditanda untuk visi.

Laporan itu memeriksa kesamaan imej/prompt/soalan/rubrik/penanda dan menghasilkan semula semua **300 gred Qwen/GLM/Ling yang disimpan**. Kelulusan ketat menggabungkan bukti substring berwajaran yang mencukupi dengan ambang kes dan gerbang pemeriksaan kritikal. Enam bahagian bernombor ialah ukuran liputan berasingan, bukan syarat kelulusan ketat yang bebas. Padanan literal boleh menolak sinonim yang diiktiraf, dan skor itu bukan ukuran manusia bagi kecerdasan visual umum.

| Model | Kelulusan ketat / 100 | Rubrik min | Median | p95 | Kos / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

**81 kelulusan** Flash mendahului lima baris, berbanding **77** Pro. Median tangkapan skrinnya ialah **1.91s**, berbanding **5.73s** untuk Pro, dan bil $0.0214nya kira-kira sepertiga daripada $0.0645 Pro. Qwen dan GLM kekal rujukan bertarikh; bil lama GLM mencerminkan promosi pelancarannya pada Ogos, bukan dakwaan bahawa harga itu kekal tersedia hari ini. Jurang kelulusan kecil daripada satu larian setiap model tidak menetapkan kedudukan statistik yang stabil.

**Ling 3.0 Flash VL ialah rujukan visi bersejarah yang serasi.** [Ujian tangkapan skrin 7 Oktober](/blog/ling30-flash-vl-compared-with-budget-vision-models)nya menggunakan 100 hash imej, prompt sistem/pengguna, suhu 0, maksimum 800 token, kwarg mematikan pemikiran, dan penanda yang tidak berubah yang sama. 65 kelulusannya berharga $0.0054, kira-kira suku daripada bil Flash, dengan median 3.46 saat. Bil itu mencerminkan promosi bertarikh dan keadaan cache Novita. Ujian perancang teks awal Ling menggunakan protokol 41 alat Mei, jadi ia tidak memasuki kedudukan perancang tujuh belas model di atas. Tiada inferens Ling baharu dijalankan untuk penambahan ini.

Qwen masih mempunyai **skor rubrik berwajaran min tertinggi, 94.8%**, berbanding 94.3% Flash. Flash dan Qwen kedua-duanya meluluskan 75 tangkapan skrin; Flash sahaja meluluskan enam dan Qwen sahaja meluluskan empat. Flash dan Pro juga berkongsi 75 kelulusan, dengan enam kelulusan Flash-sahaja dan dua Pro-sahaja. Kelulusan ambang ketat dan purata bukti yang dipulihkan menerangkan aspek berbeza bagi respons yang sama.

Kadar kelulusan ketat mengikut kesukaran, dua puluh imej setiap jalur:

| Jalur | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mudah | 85% | 70% | 85% | 80% | 70% |
| Asas | 75% | 85% | 80% | 70% | 70% |
| Sederhana | 90% | 85% | 80% | 85% | 65% |
| Lanjutan | 75% | 80% | 65% | 80% | 70% |
| Mencabar | 80% | 75% | 75% | 65% | 50% |

Flash memperoleh **4/5 pada OCR berbilang bahasa**, berbanding **2/5** untuk Pro. Ia juga mengendalikan semua lima kes pembayaran, e-mel, carta, foto, dan peta. Pro menang perbandingan kalendar 4/5 kepada 3/5 dan oklusi/kontras 5/5 kepada 4/5. Setiap kategori hanya mempunyai lima kes, jadi satu tangkapan skrin mengubah peratusannya sebanyak dua puluh mata.

Kegagalan bersama kekal penting: **kedua-dua model MiMo memperoleh 0/5 pada tindanan modal dan 1/5 pada pengesahan borang**, sama seperti kedua-dua Qwen3.8 dan GLM-5.3 dalam larian tersimpan mereka. Bilangan kelulusan agregat Flash yang lebih tinggi tidak menghapuskan kelemahan kontrak khusus ini.

Semua output tangkapan skrin baharu tidak kosong dan mempunyai enam bahagian yang dihurai. **Tiada larian MiMo mencapai had token.** Pro melaporkan **1,438 token penalaran** dalam penggunaan penyelesaian walaupun ada kwarg mematikan itu; Flash melaporkan sifar. Larian tersimpan Ling melaporkan **33,885 token penalaran dan 22 respons terkekang panjang**, dengan 98 output enam bahagian yang dihurai, di bawah belanjawan yang sama. Laluan itu juga tidak menghapuskan penalaran yang dilaporkan; skor itu maka mengukur konfigurasi yang dihantar, bukan siling model dengan kawalan penalaran yang berbeza. Sebab penyelesaian bersejarah Qwen/GLM tidak dirakam, jadi kiraan pemotongan mereka kekal tidak diketahui. Aliran mentah MiMo dan Ling memelihara bukti penalaran; medan `reasoningChars: 0` lama ialah konvensyen penghurai lama.

## Konteks cache, penyedia, dan belanjawan

Penggunaan token perancang menjelaskan mengapa harga senarai sahaja terlepas sebahagian besar bil:

| Perancang | Token prompt | Token penyelesaian | Token penalaran dalam penyelesaian | Perkongsian prompt cache |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Prompt sistem dan alat berulang merentas kes, memberikan setiap model penggunaan semula cache yang ketara. Laluan Makora Flash menyenaraikan harga bacaan cache yang sangat rendah; diskaun bacaan cache Liquid jauh lebih kecil relatif kepada kadar inputnya, dan penalarannya juga menyumbang token penyelesaian. Ini membantu menjelaskan mengapa model Liquid yang lebih kecil berharga lebih banyak dalam ulang-alik hos. Larian akan datang tanpa cache, penyedia lain, atau output lebih panjang akan mempunyai bil yang lain.

100 respons perancang HY4 mengenal pasti Tencent. Flash menggunakan Makora untuk kedua-dua siri ujian; Liquid menggunakan penyedianya sendiri. Respons perancang Pro menggunakan DeepInfra dan Novita, manakala semua tangkapan skrin Pro menggunakan DeepInfra. Laluan dipilih secara automatik. Hujung Tencent yang dirakam HY4 juga mempunyai harga mengikut waktu hari; kami menggunakan caj yang dilaporkan API dan bukan menerapkan satu kadar utama untuk setiap token.

Enam pelari bebas dilaksanakan secara serentak, dengan tiga permintaan setiap model perancang dan dua setiap model visi. Latensi median menggunakan purata dua permintaan berjaya tengah; p95 ialah persentil ke-95 pangkat terdekat. Kedua-duanya termasuk masa rangkaian, penyedia, dan penjanaan. Ia bukan pengukuran pengiraan model terasing atau throughput tanpa cache.

Semua latensi rujukan dihitung semula dengan prosedur yang sama. Median boleh berbeza sedikit daripada catatan awal yang memilih pemerhatian tengah yang lebih rendah, seperti median tangkapan skrin Qwen 8.49 saat di sini berbanding 8.42 saat dalam catatan asal.

Kempen 14 Oktober merekodkan **606 permintaan Chat Completions: 600 kes ditanda ditambah enam preflight berasingan**, dengan sifar ralat API dan sifar percubaan semula. Larian ditanda berharga **$0.6005** jumlah; termasuk preflight, bil yang diperhatikan ialah **$0.6335**. Tiada satu pun daripada 600 respons baharu itu berakhir dengan had panjang. Larian rujukan bersejarah yang digunakan semula dikecualikan daripada bil kempen ini. Kunci API dan header kebenaran dikecualikan daripada bukti.

Untuk beban kerja ini, **Flash ialah default belanjawan baharu terkuat untuk disiasat**: murah, penghantaran pertama cepat, bilangan kelulusan tangkapan skrin tertinggi di sini, dan input multimodal luas. HY4 dan Pro masih layak dinilai melalui pilihan alat ideal dan kesahihan argumen mereka, bukan dikurangkan kepada satu kedudukan konsensus. Liquid ialah ahli kumpulan yang berorientasikan agens tempatan, dengan hasil penghantaran hos yang berguna; menilai kelebihan perantinya memerlukan larian tempatan sebenar. Kesimpulan ini berkenaan tindakan pembukaan yang diukur dan kontrak tangkapan skrin, bukan penyelesaian tugas jangka panjang.

## Hasil mentah dan penghasilan semula

[Direktori analisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) mengandungi laporan tujuh belas model, hash kes, tindakan ideal terarkib, regresi bersejarah, perbezaan kelulusan berpasangan, metadata penyedia, masa kempen, dan log semua enam pelari. [Hasil perancang](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) mentah menggunakan tag `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; [hasil visi MiMo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) mentah menggunakan `2026-10-14-openrouter-mimo26-vision`. Direktori preflight berasingan dikomit bersamanya.

Setiap kes perancang baharu menyimpan permintaan lengkap dan respons API. Setiap kes visi baharu menyimpan SSE mentah, teks akhir, penggunaan, penyedia, sebab penyelesaian, latensi, metadata prompt, dan hash imej; PNG bersama kekal dalam korpus. Semua 600 hasil kes baharu dan enam preflight mengiringi catatan ini. [100 kes visi Ling mentah](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) telah pun dikomit; kemas kini ini menyemak semula dan menggunakannya semula.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

README analisis merekodkan tetapan langsung dan perintah pembinaan semula. Orkestrator enggan menulis ganti bukti tersimpan; pilih tag segar untuk inferens akan datang. Regresi bersejarah dan penjanaan laporan tidak memerlukan kunci API.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
