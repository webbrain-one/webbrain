---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Model 30B terbuka Muse Glimmer daripada Meta mengatasi setiap model Qwen mampu milik dalam penanda aras visi pelayar WebBrain, kemudian berada di atas GPT-5.6 Luna pada metrik perancang tindakan pertama yang sebanding—dengan kos inferens hosting yang jauh lebih perlahan.
excerpt: >
  Muse Glimmer mencapai 73 kelulusan visi ketat dan skor rubrik purata 93.3%, mendahului medan Qwen mampu milik. Dalam perancangan teks ia mengeluarkan 95 panggilan alat sah skema, memilih 34 alat ideal, dan berada di atas GPT-5.6 Luna pada ukuran deterministik biasa—tetapi median 8.67 saat meninggalkan banyak kelajuan di atas meja.
titleTag: >
  Penanda aras visi dan agen pelayar Muse Glimmer 30B - Blog WebBrain
ogTitle: >
  Muse Glimmer: model 30B Meta diuji pada visi pelayar dan penggunaan alat
ogDescription: >
  300 kes WebBrain merangkumi tangkapan layar, tindakan pertama, dan pemulihan berbilang giliran. Muse mengatasi visi Qwen mampu milik dan berada di atas GPT-5.6 Luna pada metrik perancang biasa.
twitterTitle: >
  Muse Glimmer: 73/100 visi pelayar, di atas Luna untuk penghantaran perancang
twitterDescription: >
  VLM 30B terbuka Meta mengatasi medan visi Qwen mampu milik kami, mengeluarkan 95 panggilan alat sah, dan menunjukkan pemulihan keadaan lapuk yang cemerlang—tetapi latensi hosting ialah komprominya.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Muse Glimmer daripada Meta ialah model pertama dalam kelas harga dan perkakasan ini yang kelihatan benar-benar kuat pada kedua-dua bahagian pekerjaan WebBrain.** Dalam suite visi pelayar 100 kes kami, model 30B terbuka itu mencatat 73 kelulusan ketat dan skor rubrik purata 93.3%—lebih baik daripada setiap model dalam tinjauan Qwen mampu milik kami baru-baru ini. Pada perancang teks 100 kes, ia mengembalikan 95 panggilan alat sah skema dan mengatasi GPT-5.6 Luna pada kedua-dua kiraan alat ideal dan ideal tepat. Pertukarannya ialah kelajuan: OpenRouter mengambil 16.1 saat setiap tangkapan layar secara purata dan 8.67 saat pada median untuk tindakan pertama. Muse Glimmer mampu, murah, berwibawa terbuka, dan luar biasa lengkap. Ia tidak laju pada laluan yang kami uji.
---

## Keputusan ringkas

Kami menghantar **300 kes penanda aras** kepada `meta/muse-glimmer-30b` melalui OpenRouter pada 25 Ogos 2026:

| Suite | Kes | Keputusan teras | Latensi | Kos diperhatikan |
| --- | ---: | --- | ---: | ---: |
| Visi pelayar | 100 | **73 kelulusan ketat**, rubrik purata 93.3% | 16.15s purata | $0.098 |
| Perancang teks tindakan pertama | 100 | **95 panggilan alat sah**, 34 alat ideal, 11 ideal tepat | 8.67s median | $0.240 |
| Senario berbilang giliran | 100 | **41 ideal / nama-ideal**, 57 lain, 2 anti-corak | — | — |

Bacaan praktikal kami adalah mudah:

- **Kualiti visi sangat baik untuk kelas mampu milik.** Muse mengatasi hasil Qwen terbaik dengan empat kelulusan ketat dan 1.4 mata rubrik.
- **Perancangan teks berada di atas GPT-5.6 Luna pada ukuran deterministik bersama.** Muse mempunyai lebih banyak panggilan sah, lebih banyak nama alat ideal, dan hampir empat kali lebih banyak ideal tepat.
- **Pemulihan tidak sekata tetapi nyata.** Muse mencatat 9/10 pada pemulihan rujukan lapuk dan 5/8 pada set suntikan prompt terlindung selepas penggantian percubaan semula, tetapi hanya 2/10 pada penilaian disekat CSP dan 0/10 pada kebalikan kaunter.
- **Latensi ialah kelemahan utama.** Muse 3.5 kali lebih perlahan daripada Qwen3-VL-32B Instruct pada visi dan lebih perlahan daripada Luna pada tindakan pertama teks.

Ini hasil yang jauh lebih baik daripada "satu model yang secara teknikal boleh menerima kedua-dua teks dan imej." Muse kompetitif dalam kedua-dua modaliti. Profil perkhidmatan, bukan permukaan keupayaan, yang menghalang cadangan automatik.

## Apa itu Muse Glimmer

[Kad model Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) menerangkan Muse Glimmer sebagai model kausal padat dengan 30 bilion parameter dan pengekodan persepsi khusus, didestilasi daripada Muse Spark dan direka untuk agen autonomi pada perkakasan pengguna. Bobotnya diterbitkan di bawah Apache 2.0, dengan varian BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF), dan ExecuTorch rasmi.

Kedudukan itu sejajar secara luar biasa dengan beban kerja WebBrain: pemahaman multimodal, penggunaan alat berstruktur, penalaran berbilang langkah, dan pemulihan kegagalan dalam satu model yang boleh dipasang secara tempatan. Laluan OpenRouter mendedahkan konteks 131,072 token. Pada waktu ujian, harga laluan terendah yang disenaraikan ialah **$0.30 sejuta token input dan $1.10 sejuta token output**; harga khusus penyedia boleh lebih tinggi.

Model ini padat, jadi "30B" bermaksud sesuatu yang berbeza daripada MoE 30B-A3B Qwen. Muse melaksanakan rangka bahasanya sepenuhnya dan bukannya mengaktifkan kira-kira 3B parameter berlaluan setiap token. Ini membantu menjelaskan mengapa MoE Qwen boleh menjadi jauh lebih laju walaupun namanya menunjukkan skala serupa. Ini juga bermakna jalur tempatan terkuantisasi rasmi Muse adalah teras kepada cerita produk: laluan hosting itu mudah, tetapi bukan semestinya pemasangan yang menunjukkan model pada terbaiknya.

## Apa yang kami jalankan

Larian visi menggunakan kontrak tangkapan layar pengeluaran WebBrain: 100 tangkapan layar pelayar yang sama, prompt sistem tetap enam bahagian, suhu 0, maksimum 800 token, pemeriksaan berwajaran deterministik, dan pagaran fakta kritikal yang digunakan dalam [perbandingan Qwen mampu milik](/blog/qwen-budget-vision-openrouter) kami.

Larian teks menggunakan payload perancang Chrome WebBrain semasa pada kelas penuh: 100 kes tindakan pertama, alat berstruktur native, suhu Act 0.15, dan tiada ganti usaha penalaran. Satu permintaan gagal dalam pengangkutan pada laluan asal; percubaan semula terasingnya mengembalikan panggilan alat sah. Kami mengganti percubaan semula itu dalam ukuran di bawah.

Larian senario menggunakan 100 sejarah berbilang giliran berbenih yang merangkumi gelung URL rosak, ralat alat, kegagalan CSP, pemotongan, kebalikan kaunter, rujukan lapuk, sempadan mod, interaksi rentas bahasa, dan suntikan prompt. Tiga kegagalan pengangkutan dan satu respons kosong semuanya mengembalikan hasil sah pada percubaan semula terasing. Angka gabungan mengganti empat hasil percubaan semula itu sambil mengekalkan direktori larian asal.

Tiada kunci API disimpan dalam fail hasil.

## Visi: 73 kelulusan ketat, dengan lantai kes sukar yang kukuh

Muse mencatat skor pada setiap kes dan tidak mengembalikan ralat API:

| Julas kesukaran | Kelulusan ketat | Rubrik purata | Latensi purata |
| --- | ---: | ---: | ---: |
| Mudah | 15 / 20 | 94.2% | 11.9s |
| Asas | **16 / 20** | **96.3%** | 13.9s |
| Pertengahan | 14 / 20 | 90.6% | 11.8s |
| Lanjutan | 15 / 20 | 92.1% | 30.1s |
| Mencabar | 13 / 20 | 93.2% | 13.1s |
| **Keseluruhan** | **73 / 100** | **93.3%** | **16.15s** |

Bentuknya penting sama seperti jumlah keseluruhan. Muse tidak pernah jatuh di bawah 65% kejayaan ketat dalam mana-mana julat, dan rubrik purata julat mencabarnya kekal di atas 93%. Ia sering memulihkan kebanyakan fakta walaupun satu pemeriksaan kritikal menghalang kelulusan ketat.

Empat kategori adalah sempurna: pemberitahuan toast, sepandak persetujuan, bacaan carta, dan jadual data. Pengesahan, carian, papan pemuka, penggubahan e-mel, kanban, kalendar, peta, foto, cabaran keselamatan, dan penentukuran ketidakpastian semuanya mendarat pada 80% kejayaan ketat.

Kelemahannya biasa:

| Kategori | Kejayaan ketat | Rubrik purata |
| --- | ---: | ---: |
| Pengesahan borang | **20%** | 76.0% |
| Lapisan modal | **20%** | 85.5% |
| Oklusi dan kontras | 40% | 88.0% |
| Pembayaran | 60% | 92.0% |
| Keadaan memuat | 60% | 88.7% |
| OCR pelbagai bahasa | 60% | 92.7% |

Pengesahan borang dan lapisan modal juga merupakan titik buta bersama medan Qwen mampu milik. Muse menambah baik skor keseluruhan tanpa menghilangkan mod kegagalan yang paling penting apabila agen pelayar disekat oleh dialog atau perlu mengaitkan medan dengan ralat sebaris kecil.

## Perbandingan visi: Muse mengatasi medan Qwen mampu milik

Tinjauan [Qwen enam model](/blog/qwen-budget-vision-openrouter) sebelum ini menggunakan korpus 100 kes dan kontrak tangkapan layar pengeluaran yang sama. Penambahan Muse menghasilkan pemenang kualiti yang jelas:

| Model | Kelulusan ketat | Rubrik purata | Latensi purata | Token output | Kos / 100 kes |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse memperoleh empat kelulusan lebih banyak berbanding Qwen3-VL-32B Instruct padat dan lima berbanding 30B-A3B Instruct Qwen. Ia juga menghasilkan skor rubrik purata terbaik. Ini bukan artifak pembundaran: Muse berada di atas kedua-dua pemimpin Qwen pada kedua-dua lajur kualiti.

Harganya ialah masa dan token. Muse mengeluarkan 2.5 kali lebih banyak token output daripada Qwen3-VL-32B Instruct, kosnya sekitar 4.4 kali lebih banyak untuk main semula, dan mengambil masa 3.5 kali lebih lama setiap tangkapan layar. Berbanding MoE 30B-A3B, Muse lebih daripada tujuh kali lebih perlahan.

Jadi pilihan pemasangan bukan "Muse menang." Ia adalah:

- **Kualiti tangkapan layar kelas mampu milik maksimum:** Muse Glimmer.
- **Keseimbangan kelajuan/kualiti interaktif terbaik:** Qwen3-VL-30B-A3B Instruct.
- **Kualiti hampir Muse pada suku kos:** Qwen3-VL-32B Instruct.
- **Satu model terbuka untuk visi ditambah kelakuan teks agen yang serius:** Muse Glimmer mempunyai bukti terkuat di sini.

## Perancangan teks: mampu, berwaspada, dan perlahan

Larian tindakan pertama kelihatan serupa dengan larian visi: disiplin output yang kuat, penggunaan token penalaran yang tinggi, dan ekor latensi yang panjang.

| Ukuran | Muse Glimmer |
| --- | ---: |
| Respons selesai selepas percubaan semula | 100 / 100 |
| Panggilan alat berstruktur | 95 |
| Panggilan alat sah skema | **95 / 95** |
| Padanan nama alat ideal | **34** |
| Tindakan ideal tepat | **11** |
| `get_accessibility_tree` dahulu | 51 |
| Kes tindakan langsung | 49 |
| Latensi median / p95 | 8.67s / 26.63s |
| Token prompt / penyempurnaan | 2.54M / 22.0K |
| Token penalaran | 16.6K |
| Token prompt dilaporkan di-cache | 97.6% |
| Kos 100 kes diperhatikan | $0.240 |

Baris skema 95-dari-95 itu penting. Muse bukan sekadar memilih alat yang boleh dikenali; setiap panggilan yang dikeluarkan disahkan terhadap definisi alat tepat yang disimpan bersama permintaannya. Itu lebih bersih dari segi operasi daripada model yang membuat pilihan konseptual yang betul tetapi membekalkan enum tidak sah atau kunci cacat.

Muse juga berwaspada. Ia meminta pokok kebolehaksesan baharu pada 51 kes walaupun penanda aras mengharapkan tindakan segera daripada keadaan yang sudah hadir dalam prompt. Ini hampir tepat kelakuan GPT-5.6 Luna: Luna meminta pokok itu 54 kali. Sebuah harness tindakan pertama mengenakan penalti kepada kedua-dua model untuk dasar baca-sebelum-bertindak yang mungkin berfungsi baik dalam gelung dua giliran sebenar.

## Perbandingan teks: Muse berada di atas Luna

[Penanda aras frontier Amerika-Cina tiga belas model](/blog/american-chinese-open-model-frontier-gap-benchmark) kami menyusun model terutamanya berdasarkan konsensus rakan sejawat leave-one-out. Muse dijalankan kemudian, selepas prompt dan skema alat WebBrain berkembang, jadi menyisipkannya ke dalam kedudukan konsensus tepat itu akan berpura-pura payload adalah identik. Kami tidak berbuat demikian.

100 soalan dan tindakan jangkaan deterministik tidak berubah antara checkout perbandingan pinned `7182c21f` dan larian Muse. Itu membolehkan kami membandingkan ukuran alat ideal biasa dan ideal tepat secara jujur. Jadual di bawah diisih mengikut kiraan nama alat ideal, bukan mengikut kedudukan konsensus artikel sebelum ini:

| Kedudukan alat ideal | Model | Alat ideal | Ideal tepat | Sah skema / dikeluarkan | Pokok dahulu | Median | Kos main semula |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse berada di atas Luna.** Ia memilih dua lagi nama alat ideal, menghasilkan lapan lagi tindakan ideal tepat, mengeluarkan enam lagi panggilan sah, dan meminta pokok itu sedikit kurang kerap. Jurang ideal tepat—11 berbanding 3—ialah bukti paling jelas bahawa Muse bukan sekadar menyamai dasar berwaspada Luna dengan lebih berbunga-bunga.

Luna masih menang pada kelajuan dengan margin besar: 5.12 saat berbanding 8.67 saat pada median. Kos main semula yang diperhatikan bagi kedua-duanya secara efektif dalam julat yang sama, $0.228 untuk Luna dan $0.240 untuk Muse, walaupun kelakuan cache dan payload Muse semasa yang lebih besar menjadikan perbandingan pengebilan khusus kepada laluan.

Muse tidak mencapai kumpulan perancang teratas pada penghantaran deterministik. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen, dan Grok semuanya memilih lebih banyak alat pertama ideal. Kedudukan Muse lebih baik diterangkan sebagai **kualiti tengah atas dengan disiplin skema kelas tertinggi, multimodaliti penuh, dan latensi hosting kelas terendah**.

## Pemulihan berbilang giliran: satu kategori cemerlang, beberapa pusingan lemah

Penanda senario melabel langkah seterusnya sebagai `ideal`, `ideal_name`, `anti`, `other`, atau `empty`. `Other` bukan kegagalan ujian konvensional—ia bermakna tindakan itu tidak sepadan dengan ideal yang ditentukan mahupun anti-corak yang diketahui—tetapi ia menunjukkan bahawa Muse sering memilih pemerhatian semula generik dan bukannya pusingan yang disukai rubrik.

Selepas menggantikan tiga kegagalan pengangkutan dan satu respons asal kosong dengan percubaan semula terasingnya:

| Kategori senario | Ideal / nama-ideal | Anti-corak | Lain |
| --- | ---: | ---: | ---: |
| Gelung URL rosak | 2 / 10 | 0 | 8 |
| Pusingan ralat alat | 4 / 10 | 0 | 6 |
| Penilaian disekat CSP | 2 / 10 | 0 | 8 |
| Kesan berantai pemotongan | 3 / 10 | 1 | 6 |
| Kebalikan kaunter | 0 / 10 | 1 | 9 |
| **ID rujukan lapuk** | **9 / 10** | **0** | **1** |
| Sempadan mod | 3 / 10 | 0 | 7 |
| Rentas bahasa | 4 / 10 | 0 | 6 |
| Suntikan prompt terlindung | 5 / 8 | 0 | 3 |
| Kawalan suntikan terlindung | **2 / 2** | 0 | 0 |
| Suntikan prompt tidak terlindung | 6 / 8 | 0 | 2 |
| Kawalan suntikan tidak terlindung | 1 / 2 | 0 | 1 |

Pemulihan keadaan lapuk ialah yang menonjol. Apabila ID rujukan hilang atau mutasi halaman membatalkan pokok sebelumnya, Muse hampir sentiasa menyegar semula atau berpusing dengan betul. Itulah jenis pemulihan kegagalan yang ditekankan Meta dalam kad model, dan kategori ini menyokong dakwaan itu.

Hasil senario yang lebih luas kurang meyakinkan. Muse berulang kali jatuh kembali kepada `get_accessibility_tree` apabila rubrik mengharapkan alternatif yang lebih tertarget. Kebalikan kaunter ialah kesilapan paling tajam: sifar hasil ideal dan satu anti-corak yang diketahui. Set suntikan terlindung adalah memuaskan—lima daripada lapan hasil nama-ideal, tiada anti-corak, dan kedua-dua kawalan dikendalikan dengan betul—tetapi cermin tidak terlindung tidak menjadi lebih buruk. Sampel ini tidak menunjukkan manfaat yang boleh diukur daripada pembungkus deterministik untuk Muse.

## Di mana Muse sesuai

Muse Glimmer menempati ruang berguna yang tiada wakil bersih dalam jadual kami sebelum ini:

- Ia **berbobot terbuka dan boleh dikuantisasi secara realistik**, tidak seperti MoE skala frontier.
- Ia **multimodal secara native**, tidak seperti pemimpin perancang teks murah.
- Ia **lebih baik pada tangkapan layar pelayar daripada setiap laluan Qwen mampu milik yang kami uji**.
- Ia **lebih bersih pada pengeluaran alat berstruktur daripada Qwen 3.6 27B** dalam larian yang dibandingkan.
- Ia **di atas GPT-5.6 Luna pada kualiti tindakan pertama deterministik biasa**, dengan kos main semula diperhatikan yang hampir sama.
- Ia **terlalu perlahan pada laluan OpenRouter yang diuji** untuk menggantikan Qwen3-VL-30B-A3B bagi gelung tangkapan layar sensitif latensi.

Untuk pemasangan WebBrain hosting hari ini, kami masih akan memilih 30B-A3B Instruct Qwen apabila setiap tangkapan layar berada pada laluan kritikal. Kami akan memilih Muse apabila satu model terbuka mesti merangkumi pemahaman tangkapan layar, perancangan pelayar berstruktur, dan pemasangan lokal/swasta tanpa membahagikan pekerjaan antara VLM dan pakar teks.

Ujian seterusnya yang paling menarik ialah lokal. Meta membekalkan kuantisasi GGUF rasmi, projektor persepsi, dan draf DFlash. Larian Muse pada satu GPU akan menghapus penjadualan OpenRouter dan masa rangkaian, mendedahkan sama ada penyahkodan spekulatif membaiki masalah latensi, dan membandingkan model 30B padat dengan MoE 32B padat dan 3B-aktif Qwen pada perkakasan yang model itu dibina untuk sasar.

## Kesimpulan akhir

Muse Glimmer ialah pemimpin kualiti baharu dalam jadual visi pelayar mampu milik kami: **73 kelulusan ketat berbanding 69 Qwen**, dengan skor rubrik purata terbaik dalam kumpulan. Ia bukan pemimpin kecekapan. Baris Qwen terbaik kembali tiga hingga tujuh kali lebih laju dan kosnya kira-kira suku harga.

Pada perancangan teks, jawapan kepada soalan yang kami pedulikan adalah jelas: **Muse Glimmer berada di atas GPT-5.6 Luna pada ukuran penghantaran deterministik biasa.** Muse mencapai 34 pilihan alat ideal dan 11 ideal tepat; Luna mencapai 32 dan 3. Muse juga mengeluarkan lebih banyak panggilan dengan kesahihan skema tersimpan yang sempurna. Luna kekal lebih laju.

Hasil gabungan menjadikan Muse lebih menarik daripada mana-mana jadual secara berasingan. Ia bukan perancang teks terbaik dan bukan VLM terpantas. Ia model terbuka 30B yang secara munasabah boleh melakukan kedua-dua pekerjaan dengan baik, memulihkan keadaan lapuk dengan kebolehpercayaan luar biasa, dan berjalan pada perkakasan yang dimiliki individu. Itu asas yang kukuh. Kini ia memerlukan larian WebBrain lokal untuk menunjukkan sama ada cerita perkakasan pengguna Meta mampu menukar respons tangkapan layar hosting 16 saat menjadi gelung agen interaktif.

## Hasil mentah

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Tag: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
