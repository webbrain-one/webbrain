---
title: Ling 3.0 Flash VL dibandingkan dengan model visi mampu milik
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL memperoleh 65 daripada 100 skrin penyemak imbas pada harga $0.0054 di OpenRouter, dibandingkan dengan enam model visi Qwen mampu milik menggunakan imej, prompt, dan rubrik arkib yang sama.
excerpt: Ling menelan biaya lebih rendah daripada setiap rujukan Qwen mampu milik dalam larian tersimpan kami, dengan 65 kelulusan ketat dan latensi purata 3.57 saat. Penalaran masih muncul walaupun kata kunci penyahaktifan, dan 22 respons mencapai had output.
titleTag: Ling 3.0 Flash VL dibandingkan dengan model visi mampu milik - Blog WebBrain
ogTitle: Ling 3.0 Flash VL dibandingkan dengan model visi mampu milik
ogDescription: Ujian 100 skrin sebenar menentang enam rujukan Qwen mampu milik. Input produksi dan pentaksir yang sama, hasil penyajian bertarikh, dan bukti OpenRouter mentah.
twitterTitle: Ling 3.0 Flash VL menentang model visi Qwen mampu milik
twitterDescription: 65 kelulusan ketat, latensi purata 3.57 saat, dan bil $0.0054 untuk 100 skrin. Harga kukuh, dengan amaran penalaran dan format output.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL melengkapkan ujian visi penyemak imbas 100 skrin kami dengan 65 kelulusan ketat, skor rubrik purata 88.1%, dan bil dilaporkan hanya $0.0054.** Latensi purata 3.57 saatnya berada antara dua rujukan visi Qwen mampu milik paling kuat: 30B-A3B Instruct pada 2.23 saat dan 32B Instruct pada 4.61 saat. Ling ialah larian termurah yang diukur dalam perbandingan ini, tetapi bajet output dan format responsnya memerlukan perhatian.

## Kali ini, skrin sebenar

[Perbandingan Ling 3.0, Nex, dan MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) kami yang terdahulu menguji panggilan perancang teks sahaja. Di sini Ling menerima **100 skrin 1280×720 sebenar** melalui `image_url`, tanpa pokok kebolehcapaian atau teks halaman yang diekstrak. Tugasnya ialah menerangkan viewport semasa untuk ejen perancangan WebBrain. Kami tidak memintanya memilih alat atau melaksanakan tindakan penyemak imbas.

[Kad model inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) menerangkan model imej/video asli dengan **124B parameter jumlah, 5.5B aktif setiap token**, dan konteks sehingga 256K. [Laluan OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) menyokong input visual. Bilangan aktif kecil membimbangkan pengiraan setiap token; ia tidak menjadikannya model 5.5B untuk dimuatkan secara setempat.

Kami membandingkannya dengan enam model dalam [penanda aras visi Qwen mampu milik](/blog/qwen-budget-vision-openrouter) kami. **Hanya Ling diuji baharu pada 7 Oktober; respons Qwen kekal larian 22 Ogos mereka.** Kami menggunakan semula imej, prompt produksi, soalan, dan pentaksir yang sama. Laporan itu menyemak setiap hash imej, mengesahkan bait prompt/penskorer/soalan/rubrik terhadap revisi Git Ogos, dan menghasilkan semula semua **600 skor kes bersejarah dengan tepat**.

Setiap permintaan menggunakan mesej sistem dan pengguna berasingan, **suhu 0**, **max_tokens 800**, penggunaan penstriman, dan kwargs templat sembang asal `enable_thinking: false`, `think: false`, dan `thinking: false`. Teks pengguna adalah tetap; soalan fokus khusus kes tidak dihantar. Kami mengekalkan penghalaan automatik pembekal dan menggunakan kekonkurrenan dua. Semua 100 respons Ling datang daripada **Novita**, tanpa ralat API atau percubaan semula. Satu praflight satu imej berasingan diarkibkan tetapi dikecualikan daripada ranking dan bil 100 kes.

## Tujuh model, satu kontrak skrin

Prompt produksi meminta enam bahagian: tujuan halaman, rentetan tepat yang kelihatan, keadaan input, isyarat keadaan, penghalang, dan perkara tidak diketahui. Pentaksir deterministik asal menggabungkan semakan fakta berwajaran dengan skor struktur bahagian berkadar. Kelulusan ketat mencapai ambang kes dan lulus setiap semakan kritikal. **Enam bahagian lengkap diukur secara berasingan, dan bukan sebagai gerbang lulus keras yang bebas.** Ini ialah kelulusan rubrik, bukan tugas penyemak imbas selesai atau penilaian manusia tentang kecerdasan visual am.

| Model | Tarikh larian | Kelulusan ketat / 100 | Rubrik purata | Latensi purata | Token penyelesaian | Kos dilaporkan / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 Ogos | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 Ogos | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 Ogos | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 Okt | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 Ogos | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 Ogos | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 Ogos | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling tamat empat kelulusan di belakang 32B Instruct dan tiga di belakang 30B-A3B Instruct, sambil mengatasi kedua-dua varian pemikiran Qwen dari segi bilangan kelulusan ketat dan latensi purata. Menentang 32B, kedua-dua model meluluskan 58 skrin; Ling sahaja meluluskan tujuh dan Qwen sahaja meluluskan sebelas. Menentang 30B-A3B Instruct, bilangan sepadan ialah 58, tujuh, dan sepuluh. Jurang kecil ini datang daripada satu larian setiap model dan tarikh penyajian berbeza; ia tidak menetapkan ranking statistik stabil.

Jadual menggunakan **jumlah `usage.cost` sebenar**, dengan 100 rekod kos numerik setiap model. Menyemak semula fail bersejarah menghasilkan **$0.07214 untuk Qwen3.5-35B-A3B**, dan bukannya $0.099 pos lama, dan **$0.50678 untuk semua enam larian Qwen**. Perbandingan ini menggunakan bil mentah boleh hasil semula tersebut. Setiap latensi dalam jadual ini ialah purata, bukan median.

## Penalaran kekal walaupun kata kunci penyahaktifan

Bil Ling merangkumi **120,800 token prompt** dan **51,778 token penyelesaian**, termasuk **33,885 token penalaran dilaporkan**. Semua 100 respons melaporkan penggunaan penalaran walaupun kwargs penyahaktifan pemikiran permintaan. Oleh itu kami tidak dapat memanggil ini larian bukan pemikiran yang berkesan. Kad model mendokumentasikan `enable_thinking: false` untuk penyajian langsung, tetapi menghantarnya melalui laluan ini tidak menghapuskan penalaran dilaporkan.

Laluan itu mengembalikan **22 respons dengan `finish_reason: "length"`**. Itu penting di bawah bajet 800 token: konfigurasi yang diukur kadangkala gagal menyampaikan huraian akhir ringkas yang diharapkan perancang. Kami tidak menaikkan had atau mengubah kawalan penalaran untuk Ling, kerana itu akan mengubah protokol berbanding larian Qwen tersimpan. Satu larian berasingan dengan kawalan penalaran disahkan atau bajet lebih besar boleh mengukur konfigurasi lain; hasil ini tidak meramalkan skornya.

Kes **046** menjadikan perbezaan itu kelihatan. Skrin itu mempunyai toast kegagalan muat naik yang membaca “Upload failed” dan “Network connection lost.” Ling mengenal pasti rentetan itu dalam respons analisis/draf yang panjang, kemudian mencapai had sebelum menghasilkan bahagian isyarat keadaan yang diminta. Ia memperoleh **33.3%** dan gagal semakan toast kritikal. Ia melihat bukti yang relevan, tetapi tidak menyampaikannya dalam bahagian yang disemak pentaksir.

Terdapat juga batasan pentaksir. Dalam **kes 021**, Ling menerangkan halaman itu sebagai “Sign-in page” dan menyenaraikan tajuk dan kawalan Atlas dengan betul. Semakan tujuan arkib menerima “sign in” atau “login,” tetapi bukan ejaan berdehem, jadi ia menanda kegagalan kritikal. Kami membiarkan rubrik Ogos tidak berubah untuk setiap model dan menunjukkan contoh ini supaya padanan literal skor itu jelas. Ia bukan ukuran langsung tentang berapa kerap model memahami skrin log masuk.

Pengurai bahagian menemui semua enam bahagian bernombor dalam **98 respons**; tiada output kosong. Analisis bernombor boleh menyerupai struktur itu sendiri, jadi liputan bahagian sahaja tidak menetapkan format betul. Penskoran menggunakan `content` akhir; aliran mentah baharu mengekalkan bukti penalaran berasingan. Medan `reasoningChars: 0` bersejarah mencerminkan konvensyen medan aliran pelari lama, bukan bukti bahawa tiada penalaran berlaku.

## Di mana hasil visual berbeza

Kadar kelulusan ketat mengikut kesukaran, dengan 20 skrin dalam setiap jalur:

| Jalur | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mudah | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Asas | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Pertengahan | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Lanjutan | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Mencabar | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling bertahan pada skrin lanjutan, kemudian jatuh kepada sepuluh kelulusan pada jalur mencabar. Kategori mendedahkan kekuatan dan kelemahan lebih khusus; setiap satu hanya mempunyai lima kes, jadi satu hasil mengubah kadar sebanyak dua puluh mata.

| Kategori | Kelulusan Ling / 5 | Kelulusan Qwen individu terbaik / 5 |
| --- | ---: | ---: |
| OCR berbilang bahasa | **3** | 2 |
| Kalendar | 5 | 5 |
| Membaca carta | 5 | 5 |
| Pengesahan borang | 1 | 1 |
| Lapisan modal | 0 | 1 |
| Sepanduk persetujuan | 2 | 5 |
| Oklusi dan kontras | 2 | 5 |

OCR berbilang bahasa ialah kelebihan kategori paling jelas Ling dalam korpus kecil ini. Ia menyamai hasil kalendar, carta, jadual, dan kanban sempurna, tetapi tidak menyelesaikan kegagalan lapisan dan pengesahan biasa tier mampu milik. **Semua lapan belas skrin yang gagal untuk setiap model Qwen juga gagal untuk Ling.** Tujuh kelulusan uniknya menentang mana-mana rujukan Qwen pendahulu berlaku di tempat lain; menambah Ling tidak menghapuskan set kegagalan bersama itu.

## Sangat murah, dengan satu soalan konfigurasi

Semua respons Ling menggunakan kadar promosi Novita yang dirakam pada 7 Oktober: **$0.021/M input, $0.0616/M output, dan $0.0042/M input cache**, diiklankan sebagai diskaun 72%. Penggunaan melaporkan **20,480 token prompt cache**, atau **17.0%** daripada jumlah prompt. Bil yang diperhatikan itu mencerminkan kedua-dua promosi dan keadaan cache ini. Ia bukan jaminan harga masa depan atau ujian kelajuan tanpa cache.

Pada bil yang diukur, 1,000 skrin setara akan menelan kos kira-kira **$0.054**, dengan mengandaikan penggunaan token, kadar, dan keadaan cache yang sama. Itu kira-kira empat kali lebih murah daripada larian 32B Instruct tersimpan dan 4.5 kali lebih murah daripada 30B-A3B Instruct. Permintaan berjaya Ling mempunyai **median 3.46 saat** dan **p95 4.88 saat**, manakala jadual penuh mengekalkan purata untuk kebolehbandingan.

Untuk kontrak produksi tepat ini, Qwen3-VL-30B-A3B Instruct mengekalkan gabungan lebih baik yang diukur antara kelulusan ketat dan latensi. Ling menawarkan bil jauh lebih rendah dengan kelulusan kompetitif, tetapi memerlukan perhatian eksplisit kepada kawalan penalaran, pemotongan, dan pengesahan output. Harganya yang rendah menjadikan susulan itu berbaloi; larian semasa sudah menetapkan hasil visi mampu milik berguna tanpa mendakwa konfigurasi penyajian adalah optimum.

## Hasil mentah dan penghasilan semula

[100 kes Ling mentah dan ringkasan](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) merangkumi teks akhir, aliran SSE mentah lengkap, penggunaan, pembekal, sebab penamatan, latensi, metadata prompt, dan hash imej. [Praflight berasingan](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) juga dikomit. Skrin kekal dalam korpus berkongsi; kelayakan dan header autorisasi tiada.

[Artefak perbandingan dan audit](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) mengandungi semua tujuh baris, perbezaan kelulusan peringkat kes, rubrik arkib, hash fixture/sumber, metadata endpoint, dan semakan regresi bersejarah. Pentaksir tidak berubah digunakan pada semua 700 skrin dinilai.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Untuk larian langsung baharu, tetapkan `VISION_PROBE_KEY` dalam persekitaran proses dan pilih tag baharu supaya respons dikomit kekal tidak berubah:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Tag: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
