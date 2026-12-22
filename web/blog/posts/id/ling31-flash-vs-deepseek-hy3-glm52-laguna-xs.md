---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2, dan Laguna XS: inferensi gratis, retry mahal
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash menyelesaikan 100 kasus planner yang dipatok dengan konsensus keluarga tool 80.7%, konsensus tepat 32.8%, 92 panggilan valid, dan nol biaya yang dilaporkan, setelah pemulihan rate-limit Novita yang ekstensif.
excerpt: Ling memimpin kesepakatan keluarga tool dan melampaui empat referensi text-only pada jumlah tool ideal, tetapi tertinggal pada konsensus aksi tepat. Rute Novita gratisnya membutuhkan 298 respons rate-limit di seluruh kampanye benchmark dan diagnostik.
titleTag: Benchmark planner Ling 3.1 Flash vs DeepSeek, HY3, GLM, dan Laguna XS - Blog WebBrain
ogTitle: Ling 3.1 Flash dalam benchmark planner text-only WebBrain
ogDescription: Uji tool-calling full-tier yang dipatok terhadap DeepSeek V4 Flash, Tencent HY3, GLM-5.2, dan Laguna XS 2.1, dengan cakupan, latensi, dan biaya terukur.
twitterTitle: Ling 3.1 Flash vs empat planner browser text-only
twitterDescription: Input planner yang sama dan dipatok, peer historis, dan bukti OpenRouter mentah. Kesepakatan aksi pertama dan validitas argumen diukur secara terpisah.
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

**Ling 3.1 Flash menyelesaikan seluruh 100 kasus planner dengan nol biaya inferensi yang dilaporkan, tetapi mendapatkan respons-respons itu sulit.** Model ini memimpin pool empat belas model yang diperluas dengan **konsensus keluarga tool 80.7%**, menghasilkan **92 panggilan yang valid menurut skema**, dan memilih **42 tool ideal**. **Konsensus aksi tepat 32.8%**-nya tertinggal dari keempat referensi text-only, dan permintaan yang berhasil memiliki **median 3.19 detik**. Pass pertama hanya mengembalikan 15 respons; diperlukan retry ekstensif untuk menyelesaikannya. Ini adalah hasil planner text yang berguna dengan keterbatasan serving yang serius pada rute gratis yang diuji.

## Rute text-only baru

[OpenRouter mencantumkan Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) sebagai **MoE penalaran hibrida dengan total 560B / aktif 25B** dari inclusionAI, dirilis 2 Oktober. Rute ini menerima text dan mengembalikan text, dengan **262,144 token konteks** dan function calling native. Endpoint Novita yang tertangkap pada 6 Oktober mencantumkan **harga token input dan output nol**. Ia mendukung `tools` dan `tool_choice`, tetapi tidak `response_format`.

Hal ini membuatnya kandidat menarik untuk planner browser yang bekerja dari accessibility tree dan teks yang diekstrak. Rute ini tidak dapat menerima screenshot. Angka aktif 25B menggambarkan komputasi per token; model 560B penuh tetap membutuhkan penyimpanan dan memori yang substansial.

Perbandingan kami berfokus pada empat rute text-only dalam [benchmark model terbuka Amerika dan Tiongkok](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2, dan Poolside Laguna XS 2.1**. MiniMax M3 tetap menjadi referensi tambahan yang berguna untuk agen yang lebih luas, meskipun rute yang diujinya juga menerima input visual. Setiap permintaan dalam suite planner ini berisi teks; tidak ada model yang menerima screenshot atau video.

## Merekonstruksi uji yang cocok

Peringkat utama menggunakan **checkout tier penuh Agustus `7182c21f`**. Kami juga menyertakan model-model dari [perbandingan Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) kami dalam tabel historis terpisah di bawah. Uji itu menggunakan antarmuka beku bulan Mei, sehingga persentasenya tidak masuk ke peringkat Agustus atau pool konsensus empat belas model.

Run Agustus mengomit badan permintaan. Kami merekonstruksi seluruh 100 pesan dan skema tool-nya dari payload builder yang dipatok, adapter situs, definisi tool, dan pertanyaan secara persis, lalu menyimpan snapshot replay. Kami juga mengarsipkan rubrik aksi ideal dari checkout itu. File kasus mentah Ling yang baru menyimpan baik permintaan maupun respons API. Kesetaraan byte penuh dari permintaan historis tidak dapat dibuktikan karena badan-badan itu tidak pernah disimpan.

**Hanya Ling yang merupakan run baru 6 Oktober.** Model-model pembanding mempertahankan hasil 2 Agustus mereka. Ini adalah input rekonstruksi yang cocok lintas tanggal serving yang berbeda, dengan infrastruktur, kondisi cache, dan harga yang bisa berbeda.

Audit sumber menemukan **48 tool Act**, mengoreksi hitungan 41 pada artikel lama. Seluruh 100 pertanyaan adalah kasus mode Act, sehingga setiap permintaan baru menggunakan **temperature 0.15** dan **anggaran output 4,096 token**. Kami mengirim tool terstruktur native melalui OpenRouter Chat Completions, tanpa override reasoning-effort atau prompt kompatibilitas. Timeout per permintaan adalah 180 detik.

Uji ini menangkap satu respons dan tidak menjalankan tool apa pun. Sebuah model dapat memilih observasi yang masuk akal sebelum bertindak dan tetap meleset dari langkah pertama kanonik rubrik. Ini adalah perbandingan planner aksi pertama, bukan ukuran tugas browser yang selesai, penalaran visual, atau pemulihan dalam sesi panjang.

## Makna setiap skor

**Konsensus aksi tepat** membandingkan nama tool pertama dan argumennya dengan model lain pada kasus yang sama. Normalisasi mengurutkan kunci objek secara rekursif; ia mempertahankan nilai argumen, urutan array, argumen tambahan, dan default eksplisit. Dua respons tanpa tool sepakat satu sama lain. Kegagalan permintaan tidak memasok aksi model.

**Konsensus nama tool** membuang argumen dan hanya membandingkan keluarga tool pembuka. **Tool ideal** dan **ideal tepat** menggunakan rubrik deterministik yang diarsipkan, independen dari pool peer. Respons prosa tidak menerima kredit tool ideal. **Valid menurut skema / dipancarkan** memeriksa apakah tool itu ada dan argumennya memenuhi JSON Schema yang diarsipkan; sekadar mendispatch panggilan tidak menetapkan validitas.

Sebelum memperkenalkan Ling, kami mereproduksi persentase konsensus aksi tepat dan konsensus nama tool ketiga belas model asli serta hitungan dipancarkan, valid, nama ideal, dan ideal tepat mereka dari 1,300 file kasus yang disimpan. Konsensus mengukur kesepakatan, bukan kebenaran: kebiasaan yang banyak dibagi masih bisa menjadi langkah pertama yang lemah.

## Perbandingan: pemilihan tool kuat, kesepakatan tepat lebih lemah

Kami menambahkan Ling ke pool peer ketiga belas model asli dan menghitung ulang setiap baris. Setiap model kini memiliki **tiga belas peer lain dan 1,300 perbandingan**, alih-alih dua belas peer dan 1,200 seperti semula. Keempat belas model tetap menjadi peer, termasuk yang berada di luar tabel text-only. Persentase konsensus yang diperbarui ini karenanya berbeda dari posting lama. Median juga dihitung ulang secara konsisten sebagai rata-rata dari dua observasi tengah; p95 menggunakan metode nearest-rank.

| Model | Konsensus tepat | Konsensus tool | Valid / dipancarkan | Tool ideal | Ideal tepat | Median | p95 | Biaya dilaporkan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, baru** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, referensi multimodal | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Setiap baris memiliki 100 respons inferensi. 93 panggilan yang dipancarkan Ling semuanya native; tujuh respons tidak memuat panggilan tool yang terurai. Tidak ada yang mencapai batas token output. Biaya menjumlahkan field `usage.cost` level respons yang disimpan; Ling memiliki catatan biaya untuk setiap respons. MiniMax ditampilkan sebagai referensi tambahan, bukan salah satu dari empat rute text-only.

**Ling berada di peringkat dua belas dari empat belas berdasarkan konsensus tepat, sambil memimpin konsensus keluarga tool.** Hasil-hasil itu dapat hidup berdampingan. Model ini biasanya memilih keluarga aksi yang dipilih peer-nya, lalu memasok argumen yang berbeda. Ia juga memiliki jumlah tool ideal tertinggi di antara lima rute text-only ini, meskipun keunggulan satu kasus atas HY3 terlalu kecil untuk mendukung klaim kapabilitas yang luas. GLM mempertahankan hasil ideal tepat yang lebih kuat dengan 20 versus 15 milik Ling.

Hasil pairwise membuat perbedaan itu lebih mudah dilihat:

| Ling dibandingkan dengan | Keluarga tool sama, /100 | Aksi tepat sama, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Salah satu sumber ketidaksepakatan yang penting adalah kedalaman accessibility tree. Ling membuka dengan `get_accessibility_tree` pada 43 kasus. Ia hanya menggunakan `filter: "visible"` pada delapan dari panggilan itu, sementara sembilan belas juga menentukan `maxDepth: 10` dan yang lain memilih kedalaman atau filter berbeda. Argumen valid tambahan dapat mengurangi kesepakatan tepat tanpa membuat panggilan menjadi tidak aman. Skor mengukur seluruh aksi yang diusulkan, termasuk pilihan-pilihan ini.

Ada satu cacat skema yang nyata: **kasus 092 memancarkan `press_keys({key: "m"})`**, tetapi `m` berada di luar enum key dalam definisi tool yang dikirim. Kami mempertahankan respons mentah dan menandai panggilan itu tidak valid. 92 panggilan yang dipancarkan lainnya memenuhi skema yang diarsipkan. Ini mendukung validasi argumen dalam agen bahkan ketika cakupan dispatch native tinggi.

## Ketersediaan: 100 respons membutuhkan 398 permintaan yang tercatat

Kunci baru berhasil diautentikasi. Error OpenRouter mengidentifikasi **pool bersama upstream** Novita sedang dibatasi rate-nya sementara. Sebuah probe text minimal dan pemeriksaan koneksi baru juga mengembalikan HTTP 429, sehingga masalahnya melampaui pertanyaan browser tertentu.

Pass suite pertama menggunakan konkurensi tiga dan opsi delay pasca-kasus nominal 10 detik milik runner. Kami mengarsipkan seluruh 100 hasil, lalu melanjutkan kasus-kasus gagal dengan **backoff 30 detik dan hingga sepuluh retry per kasus**. Ronde pemulihan pertama menaikkan cakupan ke 91 kasus. Pass terakhir memulihkan sembilan sisanya. Setiap kasus menyimpan inferensi sukses pertamanya; retry menargetkan permintaan yang ditolak.

| Tahap kampanye | Permintaan HTTP | Respons inferensi | Respons HTTP 429 |
| --- | ---: | ---: | ---: |
| Pass suite pertama | 100 | **15** | **85** |
| Seluruh benchmark plus diagnostik ketersediaan | **398** | **100** | **298** |

Dari 398 permintaan yang tercatat, **390 milik pass benchmark dan delapan milik diagnostik ketersediaan**. Tiga pass benchmark yang diukur waktunya berjumlah total **41.2 menit**, termasuk delay runner dan backoff retry, tetapi tidak termasuk setup, diagnostik, dan celah antar proses. Median 3.19 detik pada tabel hanya mengukur upaya HTTP akhir yang sukses, termasuk waktu jaringan dan generasi. Ia tidak menggambarkan berapa lama pemanggil menunggu melalui kegagalan yang berulang.

Ini adalah keterbatasan praktis terbesar dalam hasil ini. Harga token gratis membantu eksperimen batch, tetapi agen browser tetap membutuhkan respons yang tepat waktu. Run perbandingan historis selesai tanpa error API atau retry pada tanggal uji mereka. Itu adalah pengamatan lintas tanggal dan infrastruktur yang berbeda, bukan peringkat keandalan permanen model-model ini.

## Nol biaya tetap membutuhkan konteks serving dan cache

100 respons Ling melaporkan **2,444,290 token prompt**, **19,095 token completion**, dan **14,888 token penalaran** dalam penggunaan completion. API melaporkan **2,308,288 token prompt ter-cache**, atau **94.4%** dari total prompt. Semua respons mengidentifikasi Novita sebagai penyedia, dan jumlah `usage.cost` mereka adalah **$0**.

Rute yang tertangkap mencantumkan tarif prompt dan completion nol pada 6 Oktober. Hasil harga gratis karenanya berasal dari tarif endpoint yang ditawarkan, sementara porsi cache yang dilaporkan besar tetap relevan bagi latensi. Ia tidak menetapkan pengukuran kecepatan tanpa cache atau jaminan harga di masa depan. Tagihan historis dalam perbandingan juga mencerminkan kondisi cache dan harga Agustus mereka sendiri.

Di antara referensi, DeepSeek tetap murah dengan lima sen untuk replay 100 respons yang tersimpan dan memiliki konsensus tepat yang lebih kuat dengan median lebih rendah. Laguna XS paling cepat pada 1.15 detik dan menelan tujuh sen dalam run yang tersimpan. Ling memilih lebih banyak tool ideal dan memancarkan lebih banyak panggilan yang valid menurut skema daripada keduanya, tetapi kesepakatan aksi tepatnya lebih rendah dan rute yang diujinya membutuhkan pemulihan retry yang substansial. HY3 lebih lambat di median, sementara GLM menghasilkan lebih banyak aksi ideal tepat.

Hasil ini memberi Ling alasan yang jelas untuk diuji lebih lanjut: **seleksi keluarga tool yang baik dan dispatch native yang luas dengan tagihan token nol yang teramati**. Ia juga memberi pertanyaan deployment yang jelas: apakah rute dengan kapasitas yang lebih stabil mempertahankan perilaku itu. Run pool bersama gratis ini memasok bukti planner yang menjanjikan, tetapi ketersediaan pass pertamanya terlalu lemah untuk merekomendasikannya sebagai satu-satunya endpoint sinkron agen browser.

## Ling 3.0 Flash VL, Nex, dan run MiniMax sebelumnya

**Diperbarui 7 Oktober:** ini adalah hasil tersimpan dari perbandingan Ling/Nex sebelumnya, ditambahkan di sini untuk pembaca yang mengevaluasi kedua generasi. Mereka menggunakan **100 kasus planner text-only, prompt beku 23 Mei, 41 tool, dan rubrik aksi ideal Mei yang diarsipkan**. Tidak ada screenshot yang dikirim, termasuk ke Ling 3.0 Flash VL. Kolom kesepakatan referensi mereka membandingkan nama tool dengan **satu model, Claude Sonnet 4.6**, alih-alih konsensus pairwise keempat belas model di atas.

| Model | Tanggal run | Panggilan native / 100 | Ideal tepat / 100 | Tool ideal / 100 | Keselarasan nama tool Sonnet | Median | Biaya dilaporkan / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 Okt | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 Okt | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 Okt | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, run beku Mei | 21 Jun | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Dalam protokol Mei ini, Ling 3.0 VL memberikan lebih banyak aksi ideal tepat dan nama tool ideal daripada Nex Pro atau MiniMax, dengan median dan tagihan teramati terendah. Nex Pro memancarkan lebih banyak panggilan native, sementara MiniMax lebih sering selaras dengan pemilihan tool Sonnet. Tagihan Ling mencakup prompt caching yang substansial dan tarif promosi Novita; ini bukan perbandingan harga tanpa cache.

Rute Nex mini menolak **seluruh 100 permintaan dengan HTTP 404 sebelum inferensi** karena tidak dapat menerima tool terstruktur. Pemeriksaan terautentikasi pada 5 Oktober mereproduksi penolakan itu. Kualitas, latensi inferensi, dan tagihannya tetap **belum dinilai**, alih-alih menghitung error routing itu sebagai jawaban model yang salah.

Hitungan panggilan native dalam tabel lama ini adalah cakupan dispatch, bukan hitungan valid menurut skema dalam tabel Agustus: Ling 3.0 memiliki satu JSON argumen cacat yang tersimpan dalam 90 panggilan native-nya. Dua baris MiniMax mewakili run dengan tanggal berbeda dan antarmuka berbeda. Membandingkan 15 aksi ideal tepat Ling 3.1 secara langsung dengan 22 milik Ling 3.0 karenanya tidak akan menetapkan regresi antar generasi model.

[Laporan perbandingan Mei dan provenance run mentah](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) mereproduksi tabel ini. Diskusi protokol lengkap tetap ada di [artikel Ling 3.0, Nex, dan MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Bukti dan reproduksi

[Kasus Ling mentah](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) dan [artefak analisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) menyertai posting ini. Input lengkap disimpan di `test/llm/freeze/full-replay-7182c21f.json`. Skrip persiapan merekonstruksinya dari revisi Git yang dipatok dan mencatat hash SHA-256 untuk file sumber, pertanyaan, dan rubrik.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Setelah mengatur `OPENROUTER_API_KEY` di environment proses, runner dapat mereplay input-input itu. README analisis mencatat pengaturan pacing dan retry dari run live. Kredensial API tidak ada dalam permintaan dan laporan yang disimpan.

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
