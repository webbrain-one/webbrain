---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: yang manakah LLM setempat yang lebih baik?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B dan Laguna XS 2.1 mengambil laluan yang sangat berbeza menuju AI multimodal setempat. Kami membandingkan seni bina mereka, keputusan perancang WebBrain, pertukaran perkakasan, dan checkpoint vision eksperimen baharu Laguna.
excerpt: >
  Qwen kekal sebagai model multimodal setempat yang lebih selamat dan sedia dijalankan, tetapi jambatan vision MoonViT baharu Laguna XS 2.1 menjadikan MoE aktif 3B milik Poolside sebagai pesaing serius—dan mendekatkan model bobot terbuka Amerika dan China sehingga hampir setara.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: yang mana model setempat menang?
ogDescription: >
  Multimodaliti padat asli berbanding MoE aktif 3B dengan jambatan vision MoonViT baharu: seni bina, data penanda aras WebBrain, dan keputusan penggunaan setempat.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen masih VLM setempat yang lebih selamat hari ini. Jambatan vision baharu Laguna menjadikan MoE aktif 3B Amerika itu pencabar serius.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Sehingga kini, Qwen 3.6 27B ialah jawapan yang mudah.** Ia padat, multimodal secara asli, boleh dikuantiti secara realistik untuk sebuah RTX 5090, dan sudah berjaya disajikan dalam ujian perancang setempat kami. Laguna XS 2.1 lebih pantas dan lebih murah dalam perbandingan berhosting baharu kami, tetapi model hulunya hanya teks. [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) yang baharu mengubah bentuk keputusan itu: Laguna kini menjadi pesaing multimodal setempat yang sebenar, walaupun pakej visionnya masih eksperimen dan belum menjadi rilis penyajian drop-in.
---

## Jawapan ringkas

Jika anda mahukan satu model setempat yang terbukti untuk teks, tangkapan skrin, dan video **hari ini**, pilih [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Ia mempunyai integrasi multimodal asli, arahan penyajian yang matang, dan laluan NVFP4 yang praktikal untuk RTX 5090 32GB.

Jika anda paling mementingkan kelajuan, kecekapan agentic, dan potensi sebuah model pengkodan bobot terbuka Amerika yang kini boleh diberi penglihatan, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) tiba-tiba menjadi pesaing yang kuat. Seni bina MoE-nya ialah satu kelebihan besar: model ini menyimpan 33B parameter tetapi hanya mengaktifkan 3B bagi setiap token, jadi ia boleh menggunakan jauh lebih sedikit pengkomputeran per token berbanding Qwen padat. Penanda aras teks bermuatan sama kami sudah meletakkan Laguna di hadapan dari segi konsensus tindakan tepat rakan sebaya, latensi median, dan kos main semula berhosting.

Tetapi ini bukan penanda aras vision baharu. Baris Laguna yang kami ukur adalah **bukan-vision**: laluan OpenRouter yang diuji hanya menerima teks, dan siri ujian itu tidak menghantar sebarang imej kepada mana-mana model. Checkpoint baharu itu mengubah permukaan keupayaan Laguna, bukan skor sejarah. Inferensi imej hujung-ke-hujung dan kesetaraan NVFP4 untuk pakej vision juga masih tertangguh.

Oleh itu, keputusan kami:

- **Model multimodal setempat paling sedia digunakan:** Qwen 3.6 27B.
- **Seni bina terbaik untuk potensi kelajuan mentah:** Laguna XS 2.1 Vision.
- **Pemenang berpotensi selepas penyajian dan pengesahan agen visual:** benar-benar terbuka.

## Dua seni bina yang sangat berbeza

Model-model ini menduduki perbualan penggunaan setempat yang serupa, tetapi tidak membelanjakan pengkomputeran dengan cara yang sama.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Tulang belakang bahasa | Hibrid transformer padat | Transformer Campuran-Pakar |
| Jumlah / parameter aktif | 27B / 27B | 33B / 3B setiap token |
| Kedalaman bahasa | 64 lapisan | 40 lapisan |
| Saiz tersembunyi | 5,120 | 2,048 |
| Pencampuran jujukan | Tiga lapisan perhatian linear Gated DeltaNet untuk setiap lapisan perhatian penuh | Tiga lapisan perhatian tetingkap luncur 512-token untuk setiap lapisan perhatian global |
| Susunan pakar | Tiada; setiap parameter bahasa ialah sebahagian daripada model padat | 256 pakar laluan ditambah satu pakar berkongsi; lapan pakar laluan dipilih setiap token |
| Konteks asli | 262,144 token | 262,144 token |
| Laluan vision | Penkod vision Qwen 27 lapisan, 1,152 dimensi yang bersepadu | Menara MoonViT 27 lapisan, 1,152 dimensi yang dibekukan daripada Kimi K2.6 ditambah projector PatchMerger terlatih |
| Jambatan vision-ke-bahasa | Bersepadu dalam seni bina penjanaan bersyarat Qwen yang dirilis | 30,679,808 parameter BF16 baharu terlatih yang memetakan ciri visual 4,608 dimensi tergabung ke ruang token 2,048 dimensi Laguna |
| Permukaan input yang dirilis | Teks, imej, dan video | Pakej imej-teks eksperimen; integrasi penyajian dan pengesahan imej akhir masih tertangguh |
| Bentuk lesen | Apache 2.0 | Tulang belakang OpenMDW-1.1 plus terma MIT Terubah Suai Kimi K2.6 untuk menara vision |

[Kad model Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) menerangkan sebuah model bahasa 27B padat dengan 64 lapisan. Corak berulangannya ialah tiga lapisan Gated DeltaNet yang diikuti satu lapisan perhatian penuh berget. Hibrid itu memotong kos pemprosesan jujukan panjang tanpa melalukan token melalui pakar suapan-maju yang berbeza. Setiap token masih menggunakan tulang belakang padat 27B itu.

Multimodaliti Qwen ialah sebahagian daripada seni bina model yang dirilis. Penkod vision 27 lapisannya menggunakan keadaan tersembunyi 1,152 dimensi, tampalan 16-piksel, penggabungan spatial 2x2, dan output 5,120 dimensi yang sepadan dengan tulang belakang bahasa. ID token imej dan video, kelakuan pemproses, dan contoh penyajian sudah terhubung dalam checkpoint itu.

[Laguna XS 2.1 oleh Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) menyerang kecekapan dari arah sebaliknya. Ia menyimpan 33B parameter jumlah tetapi hanya mengaktifkan 3B bagi setiap token. Tiga puluh daripada 40 lapisannya menggunakan tetingkap luncur 512-token; sepuluh menggunakan perhatian global. 256 pakar laluan memberikan model itu jauh lebih banyak kepakaran tersimpan daripada yang dicadangkan oleh pengkomputeran aktifnya.

**Reka bentuk MoE itu satu kelebihan, terutamanya untuk kelajuan.** Qwen mesti menjalankan tulang belakang padat 27B untuk setiap token; Laguna melalukan setiap token melalui satu subset kecil pakar dan hanya mengaktifkan 3B parameter. Dengan enjin penyajian yang mempunyai laluan dan kernel MoE yang cekap, Laguna sepatutnya memerlukan jauh lebih sedikit pengkomputeran model bahasa bagi setiap token yang dijana dan boleh memberikan latensi lebih rendah atau throughput lebih tinggi. Pengukuran berhosting kami selaras dengan kelebihan seni bina itu: Laguna mencapai median 1.15 saat berbanding 2.23 saat Qwen, dengan p95 yang jauh lebih ketat.

Nombor latensi itu datang daripada laluan awan, bukan GPU fizikal yang sama. Pada pandangan kami, perbezaan itu boleh menjadi lebih besar pada satu RTX 5090 sebaik Laguna mempunyai runtime setempat yang dioptimumkan: Qwen perlu melaksanakan model bahasa padat 27B untuk setiap token yang dijana, manakala router Laguna mengaktifkan lebih kurang 3B. Satu pertarungan setempat head-to-head juga akan membuang penjadualan, pembatchan, rangkaian, dan perbezaan laluan penyedia awan. Itu jangkaan seni bina, bukan hasil yang sudah kami ukur; pakej Laguna Vision masih memerlukan laluan penyajian 5090 hujung-ke-hujungnya.

Checkpoint vision WebBrain baharu itu membiarkan tulang belakang Laguna ini dibekukan. Ia juga membekukan sebuah menara MoonViT 27 lapisan daripada [Kimi K2.6 oleh Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). Satu-satunya komponen baharu terlatih ialah sebuah projector 30.68M parameter: normalisasi lapisan, gabungan tampalan 2x2, kemudian dua transformasi linear dengan GELU untuk menukar ciri MoonViT kepada token Laguna. Projector itu dilatih pada 100,000 contoh, dengan sehingga 512 token imej tergabung dalam jujukan latihan 2,048 token.

Perbezaan itu penting. Qwen ialah rilis multimodal bersepadu. Laguna Vision ialah cantuman modular: tulang belakang teks Amerika yang cekap, menara vision China, dan jambatan padat terlatih WebBrain di antaranya.

## Apa yang sebenarnya dikatakan oleh penanda aras WebBrain

[Penanda aras sempadan model terbuka Amerika-China](/blog/american-chinese-open-model-frontier-gap-benchmark) kami menghantar 100 kes tindakan pertama WebBrain yang sama kepada tiga belas laluan OpenRouter. Skor utama membandingkan tindakan ternormal setiap model dengan semua dua belas rakan sebaya; tiada satu model rujukan tunggal bertindak sebagai hakim.

Berikut ialah baris Qwen dan Laguna yang boleh dibandingkan secara langsung:

| Metrik | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Konsensus tindakan tepat rakan sebaya | **41.3%** | 38.1% |
| Konsensus nama alat rakan sebaya | 73.5% | **74.3%** |
| Panggilan sah-skema / dikeluarkan | **88 / 89** | 83 / 92 |
| Pilihan nama alat ideal | 31 | **36** |
| Tindakan ideal tepat | 5 | **17** |
| Latensi median | **1.15s** | 2.23s |
| Latensi p95 | **2.15s** | 19.36s |
| Kos main semula 100 panggilan yang diperhatikan | **$0.073** | $0.670 |
| Input pada laluan yang diuji | **Teks sahaja** | Teks, imej, video |

Ini ialah keputusan berbelah.

Laguna lebih pantas, lebih murah, lebih boleh dipercayai dari segi skema, dan tiga tempat lebih tinggi dalam konsensus tindakan tepat: ketujuh berbanding kesembilan. Qwen memilih alat ideal penanda aras itu lebih kerap dan menghasilkan lebih banyak tindakan ideal tepat. Qwen juga mempunyai sembilan panggilan tidak sah dari segi skema, kebanyakannya penapis kebolehaksesan yang cacat bentuk, manakala Laguna mempunyai satu hujah `press_keys` yang tidak sah.

Jadual itu mungkin sebenarnya memandang rendah kelebihan kelajuan setempat Laguna. Ia membandingkan dua laluan awan berhosting secara berasingan, jadi ia tidak dapat memisahkan seni bina daripada infrastruktur penyedia. Pada perkakasan RTX 5090 yang sama dengan kernel NVFP4 yang sama matang, kami menjangka MoE aktif 3B Laguna akan semakin meninggalkan 27B padat Qwen dari segi kelajuan penjanaan token. Kelayakan yang diperlukan sama pentingnya: laluan setempat Qwen sudah berfungsi, manakala pengukuran Laguna itu belum dijalankan.

Ujian Laguna rujukan Sonnet beku kami yang lebih awal adalah lebih negatif: penjajaran Sonnet 65% semua kes, enam tindakan pertama tepat, dan tiga nama alat cacat bentuk. Keputusan itu adil untuk laluan dan harness itu, tetapi ia tidak pernah menjadi hasil vision. Model Laguna hulu adalah teks-ke-teks, hujung titik tidak mendedahkan input imej, dan ujian tindakan pertama tidak mengukur pemahaman tangkapan skrin. Pengerjaan semula tiga belas model yang lebih baharu juga kekal teks-sahaja untuk Laguna, tetapi hasil konsensus rakan sebayanya menunjukkan model itu lebih kompetitif daripada yang dicadangkan oleh bingkai satu-rujukan asal.

Jadi bacaan yang adil bukan "Laguna mengalahkan Qwen." Ia begini: **tulang belakang teks Laguna sudah mempunyai kualiti perancang dan kecekapan yang mencukupi untuk berada dalam perbualan ini, manakala Qwen mengekalkan pakej multimodal yang lebih matang dan lebih tepat.** Menambah laluan vision membuang negatif struktur terbesar Laguna.

## Mengapa checkpoint vision mengubah segalanya

Sebuah agen pelayar tidak boleh hidup dengan teks sahaja. Pokok kebolehaksesan dan teks halaman yang diekstrak terlepas kanvas, carta, keadaan ralat visual, kawalan terpilih, hubungan susun atur, dan antara muka dengan semantik yang lemah. Laluan Laguna teks-sahaja boleh menjadi perancang yang cekap, tetapi ia tidak boleh menjadi satu-satunya model setempat WebBrain.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) mengubah persamaan produk itu. Repositori kini mengandungi:

- tulang belakang Poolside Laguna XS 2.1 NVFP4 yang dipin tepat;
- sebuah menara vision MoonViT 416.9M parameter yang dibekukan;
- projector PatchMerger akhir 30.68M parameter yang dilatih pada 100,000 contoh;
- cap jari dan provenans boleh-mesin untuk artifak yang dibungkus.

Dari segi seni bina, jambatan yang hilang kini wujud. Laguna tidak lagi didiskualifikasi daripada senarai pendek model setempat multimodal hanya kerana checkpoint hulunya tidak dapat melihat.

Itu **tidak** bermakna kerja sudah selesai. Kad model itu dengan sengaja belum menerbitkan arahan penyajian. Konfigurasi multimodal, integrasi pemproses dan penyajian, kesetaraan NVFP4, pemuatan GPU tunggal, dan pengesahan inferensi imej akhir masih terbuka. Resipi penyajian sasaran pada ketika ini ialah konfigurasi Blackwell RTX PRO 6000 96GB, bukan laluan stesen kerja Qwen 32GB yang sudah dibuktikan. OCR halus, kawalan kecil, grounding GUI, dan pengaliran halusinasi juga memerlukan penilaian yang lebih luas.

"Mengubah segalanya" oleh itu bermaksud **Laguna telah bergerak daripada tidak lengkap secara struktur kepada plausibel secara teknikal sebagai model pelayar penuh**. Ia tidak bermaksud sebuah checkpoint pembangunan yang belum disahkan sudah mengalahkan Qwen.

## Yang mana satu patut anda jalankan?

| Keutamaan anda | Pilihan lebih baik sekarang | Sebab |
| --- | --- | --- |
| Satu model multimodal peribadi pada RTX 5090 | **Qwen 3.6 27B NVFP4** | Laluan penyajian setempat terbukti, sokongan imej/video asli, dan median 1.76s dalam larian perancang setempat kami yang lebih awal |
| Kelajuan token jangkaan tertinggi pada RTX 5090 yang sama | **Laguna XS 2.1 Vision, selepas dioptimumkan** | Hanya 3B parameter bahasa aktif setiap token; berkemungkinan melebarkan pendahuluan kelajuan awan, tetapi belum diukur secara setempat |
| Pengkomputeran aktif terendah untuk teks dan pengkodan | **Laguna XS 2.1** | Hanya 3B daripada 33B parameter aktif setiap token; kuantisasi hulu dan laluan Mac 36GB yang didokumentasi |
| Vision pelayar setempat eksperimen pada perkakasan Blackwell lebih besar | **Laguna XS 2.1 Vision NVFP4** | Tulang belakang agentic cekap plus penglihatan MoonViT, jika anda boleh membantu menyelesaikan dan mengesahkan integrasi penyajian |
| Pemahaman visual dan video yang matang | **Qwen 3.6 27B** | Multimodaliti adalah asli, didokumentasi, dan dibenchmark oleh Qwen merentas tugas imej, spatial, dokumen, agen visual, dan video |
| Kecekapan teks berhosting WebBrain yang terbaik diukur | **Laguna XS 2.1** | Konsensus tindakan tepat lebih tinggi, latensi median dan p95 lebih rendah, dan kos main semula diperhatikan lebih rendah dalam larian bermuatan sama |
| Ketepatan tindakan ideal WebBrain terbaik antara keduanya | **Qwen 3.6 27B** | 36 nama alat ideal dan 17 ideal tepat berbanding 31 dan 5 Laguna |

Perbezaan perkakasan itu penting. Sebuah MoE aktif 3B tidak bermaksud hanya 3B parameter perlu disimpan. Laguna masih membawa tulang belakang 33B, dan menara vision, projector, cache KV, enjin penyajian, dan panjang konteks semuanya menggunakan memori. Tetapi sebaik pakej itu residen, bilangan parameter aktif yang rendah ialah kelebihan pengkomputeran dan kelajuan yang sebenar. Kuantisasi dan reka bentuk runtime sedar-MoE menentukan berapa banyak kelebihan teori itu muncul pada mesin tertentu.

## Bobot terbuka Amerika dan China hampir head-to-head

Gambaran geopolitik berubah dengan cepat. Dalam penanda aras tiga belas model kami, model bobot terbuka China masih memegang dua kedudukan teratas dan enam daripada sembilan teratas. Qwen kekal sebagai cadangan RTX 5090 tunggal terbaik kami kerana ia menggabungkan pemilikan, multimodaliti, dan penggunaan praktikal dengan lebih baik daripada yang lain dalam set itu.

Laguna XS 2.1 merapatkan bahagian Amerika jurang itu walaupun sebelum vision: sebuah model 33B/3B-aktif berada di tempat ketujuh, bertindak balas dalam 1.15 saat pada median, dan menelan tujuh sen untuk main semula itu. Memberi tulang belakang itu laluan yang kredibel kepada pemahaman visual menjadikan model Poolside pesaing sebenar dan bukan sekadar pakar teks-sahaja yang bijak.

Model bobot terbuka Amerika dan China kini hampir head-to-head dalam perbualan agen setempat: Qwen mendahului dari segi kematangan multimodal bersepadu dan kesediaan GPU konsumen; Laguna mencabar dari segi kecekapan pengkomputeran aktif, latensi, kos berhosting, dan pengkhususan agentic. Jika pakej vision Laguna lulus baki gerbang penyajian dan kualiti visualnya, pilihan itu akan bergantung kepada beban kerja dan perkakasan dan bukan kepada jurang keupayaan kategorikal.

Ada juga kerumitan yang berguna: Laguna Vision sendiri merentasi sempadan negara. Poolside membekalkan tulang belakang bahasa Amerika, Moonshot membekalkan menara MoonViT China, dan WebBrain membekalkan projector dan pembungkusan. Kemajuan bobot terbuka menjadi kompetitif dan kolaboratif pada masa yang sama.

## Baris bawah

**Qwen 3.6 27B masih lebih baik untuk kebanyakan orang hari ini.** Ia model yang perlu dipilih apabila anda mahukan VLM setempat yang diuji dan bersepadu pada GPU kelas 32GB dan tidak dapat menghabiskan masa menyelesaikan timbunan penyajian.

**Laguna XS 2.1 kini pesaing yang benar-benar kuat.** Seni bina MoE-nya bukan sekadar muslihat saiz: mengaktifkan 3B dan bukan 27B parameter bahasa memberikannya laluan sebenar untuk mengalahkan Qwen dari segi latensi dan throughput. Baris perancang bermuatan samanya sudah lebih pantas dan lebih murah daripada Qwen, dan projector MoonViT baharu itu menghilangkan sebab terbesar kami tidak dapat mengesyorkannya sebelum ini sebagai model pelayar lengkap.

Ujian penentu seterusnya bukan lagi pengerjaan semula tindakan pertama teks-sahaja yang lain. Ia ialah penanda aras agen visual hujung-ke-hujung yang terkawal pada pakej NVFP4 yang siap: tangkapan skrin, OCR, carta, editor kaya, grounding spatial, kesahihan panggilan alat, latensi, dan memori pada perkakasan setempat sebenar. Sehingga itu, Qwen menang keputusan penggunaan—tetapi Laguna telah menjadikan perlumbaan itu nyata.

Tag: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
