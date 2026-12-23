---
title: HY4, MiMo V2.6, dan Liquid LFM2.5: 600 uji browser-agent
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Empat perencana OpenRouter baru dan dua run screenshot: HY4 Preview, MiMo V2.6 Pro dan Flash, dan Liquid LFM2.5. Input yang dipatok, konsensus tujuh belas model, latensi dan biaya terukur, serta hasil mentah yang di-commit.
excerpt: MiMo Pro memimpin empat perencana baru dalam konsensus dan pilihan tool ideal. Flash mencapai 81 kelulusan screenshot dengan median perencana 1.20 detik dan tagihan perencana satu sen. HY4 dan Liquid tertinggal dalam kesepakatan aksi persis.
titleTag: HY4, MiMo V2.6, dan Liquid LFM2.5: 600 uji browser-agent - Blog WebBrain
ogTitle: HY4, MiMo V2.6, dan Liquid LFM2.5: 600 uji browser-agent
ogDescription: 400 kasus perencana dan 200 screenshot, nol error API. Input terarsip yang sama, referensi historis bertanggal, tagihan pemakaian aktual, dan bukti mentah lengkap.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 di WebBrain
twitterDescription: Konsensus perencana tujuh belas model plus hasil screenshot MiMo terhadap Qwen3.8 dan GLM-5.3 Flash. Kualitas aksi pertama, visi, latensi, dan biaya diukur secara terpisah.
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

**MiMo-V2.6-Flash adalah hasil budget paling jelas dalam batch baru ini:** 81 kelulusan screenshot ketat, **median perencana 1.20s**, dan **tagihan $0.0110 untuk 100 permintaan perencana**. Kami mengujinya bersama Tencent HY4 Preview, MiMo-V2.6-Pro, dan Liquid LFM2.5-24B-A2B: **400 kasus aksi pertama perencana baru dan 200 screenshot baru**, semuanya selesai tanpa error API atau retry. Kekuatan mereka yang berbeda menjadi lebih masuk akal ketika perencanaan, visi, latensi serving, dan biaya tetap berada di kolom terpisah.

**Pro memimpin para perencana baru dalam konsensus dan jumlah tool ideal; Flash menang dalam tradeoff budget dan screenshot yang terukur.** HY4 menghasilkan panggilan pertama valid-skema terbanyak dalam grup baru, sementara Liquid melakukan dispatch dengan cepat dari model yang jauh lebih kecil. Keduanya tertinggal dari pasangan MiMo dalam kesepakatan aksi persis, sehingga tidak ada yang menjadi pengganti otomatis untuk perencana historis yang lebih kuat dalam tes ini.

## Empat model yang sangat berbeda

Posting ini memperluas [benchmark perencana frontier Amerika dan Tiongkok](/blog/american-chinese-open-model-frontier-gap-benchmark) dan [perbandingan Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Semua empat rute OpenRouter baru mendukung tool native; hanya pasangan MiMo menerima screenshot.

| Model | Total / parameter aktif yang diungkapkan | Input pada rute yang diminta | Konteks yang diiklankan |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | backbone 770B / 49B | Teks | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Teks, gambar, video, audio | Hingga 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Teks, gambar, video, audio | Hingga 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / sekitar 2B | Teks | 128,000 di rute ini |

[Kartu HY4 dari Tencent](https://huggingface.co/tencent/Hy4-preview) menggambarkan MoE 78 lapis dengan sparse attention berpintu dan penggunaan ulang indeks lintas lapis. Penghitungan backbone tidak menyertakan lapis prediksi multi-token 10B yang terpisah. Tencent juga menandai penalaran berlebihan dan verifikasi berlebihan sebagai keterbatasan preview. Tes aksi pertama dapat menilai dispatch awalnya, tetapi tidak dapat memastikan berapa banyak pekerjaan yang diselesaikan dalam sesi panjang.

[Kartu MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) dan [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) menggambarkan backbone bahasa sparse, komponen visual/audio native, dan reinforcement learning melintasi domain agen dan harness. Pro memiliki kapasitas tersimpan yang jauh lebih besar. Itu tidak berarti ia harus menang dalam tes deskripsi screenshot yang dibatasi, atau merespons lebih cepat melalui penyedia tertentu.

[Rilis 13 Oktober dari Liquid](https://www.liquid.ai/blog/lfm2-5-24b-a2b) adalah model open-weight yang lebih kecil untuk agen lokal. Ia menggabungkan konvolusi pendek berpintu, grouped-query attention, dan expert sparse; tidak seperti pendahulunya, model ini hanya untuk penalaran. Liquid mengiklankan konteks 131,072 untuk checkpoint ini, sementara endpoint OpenRouter ini mencantumkan 128,000. Kami menguji rute hosted-nya, jadi pengukuran ini bukan hasil kecepatan atau memori perangkat lokal. Penghitungan aktif menggambarkan pekerjaan per token, bukan total bobot yang harus dimuat.

## Mencocokkan input sebelum membandingkan skor

Semua empat perencana memutar ulang sumber tier penuh Agustus **`7182c21f`**: **100 kasus Chrome Act, 48 tool native, temperature 0.15, dan max_tokens 4,096**. Kami tidak menerapkan override reasoning-effort, pelipatan prompt, atau sintaks kompatibilitas. Hanya ID model yang diminta yang berubah. File baru menyimpan permintaan dan respons API mentah.

Audit offline pertama mereproduksi konsensus, panggilan valid-skema, tool ideal, dan penghitungan ideal persis dari ketiga belas model asli dari **1,300 respons historis**. Lalu kami menambahkan empat run baru yang lengkap ini dan menilai ulang seluruh **pool tujuh belas model**, dengan enam belas rekan dan **1,600 perbandingan per model**. Persentase tiga belas model lama tidak disalin apa adanya ke tabel baru.

Konsensus persis membandingkan tool pertama yang diusulkan dan argumennya setelah mengurutkan kunci objek secara rekursif. Nilai, default, dan argumen tambahan tetap signifikan. Konsensus tool mengabaikan argumen. Validitas skema dan aksi ideal kanonis terarsip adalah pemeriksaan terpisah. Respons tanpa tool dapat saling cocok; konsensus mengukur kesepakatan, bukan kebenaran dasar. Tidak ada tool browser yang dieksekusi.

**Hanya empat perencana baru dan dua run screenshot MiMo yang berupa inferensi 14 Oktober.** Rekan perencana mempertahankan hasil 2 Agustus, referensi screenshot Qwen/GLM mempertahankan hasil 27 Agustus, dan baris screenshot Ling menggunakan ulang run 7 Oktober. Infrastruktur, harga, cache, dan tanggal serving mereka berbeda. Body perencana lama dihilangkan; rekonstruksi sumber memverifikasi payload yang dimaksudkan yang cocok tanpa membuktikan kesamaan byte historis sepenuhnya. Timestamp UTC mentah dimulai 13 Oktober; tanggal tes lokal adalah 14 Oktober di Istanbul.

## Kualitas perencana, kecepatan, dan tagihan aktual

Peringkat di bawah berasal dari semua tujuh belas model; tabel menampilkan empat rute baru dan lima referensi historis yang berguna. Pool lengkap tetap ada di laporan yang disimpan.

| Peringkat | Model | Konsensus persis | Konsensus tool | Valid / dihasilkan | Tool ideal | Ideal persis | Median | p95 | Biaya / 100 |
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

HY4 menghasilkan **98 panggilan pertama native**, yang **98** di antaranya memenuhi skema terarsip, dan mencapai **36 nama tool ideal**. Median 5.81s dan tagihan $0.2961 milik rute Tencent yang diuji. Model HY3 yang lebih kecil mempertahankan hasilnya sendiri yang bertanggal; penilaian ulang tujuh belas model yang bersama membuat kolom kesepakatan mereka sebanding tanpa menyiratkan kondisi serving yang identik.

**Konsensus persis 27.5%** HY4 jauh di bawah 47.4% HY3, meskipun **konsensus tool 78.6%** sedikit melampaui 77.8% HY3. Ia sering memilih keluarga tool luas yang sama dengan argumen berbeda. Hasil ini menyediakan bukti dispatch yang bersih, tetapi tidak menetapkan peningkatan perencana dari HY3 atau mendukung klaim tentang kualitas penalaran tugas panjang.

MiMo Pro berada di **peringkat ketiga dalam pool penuh tujuh belas model**, dan memimpin empat model baru dengan **konsensus persis 43.6%, 44 tool ideal, dan 95 panggilan pertama valid**. Posisinya hanya sedikit di atas skor kesepakatan Sonnet, jadi peringkat itu bukan bukti keunggulan kapabilitas yang luas. **p95 46.68s**-nya merupakan keterbatasan serving yang substansial bagi perencana interaktif. Pada kasus 070, pengguna sekadar mengatakan "log in" di halaman New Tab kosong. Pro menanyakan situs mana yang dipakai, cocok dengan keluarga tool ideal; pertanyaan yang lebih panjang, pilihan, dan penjelasannya meleset dari string argumen persis rubrik. Itu klarifikasi yang berguna, bahkan ketika tidak cocok dengan rekan yang membaca halaman kosong terlebih dahulu. Ketidakcocokan maupun latensi tidak menentukan penyebab dasarnya dengan sendirinya.

Flash menghasilkan **97 panggilan pertama native**, dengan **96 valid-skema**, pada tagihan dan median run baru terendah. Liquid menghasilkan **95 panggilan pertama native**, dengan **94 valid**, dan merespons dengan **median 1.83s**. Jalur aktif Liquid yang mungil membuat hasil hosted-nya menarik, tetapi Flash lebih cepat dan lebih murah dalam run ini; harga hosted tidak mengikuti jumlah parameter aktif saja.

Liquid juga tertinggal dalam kepatuhan routing: **23 tool ideal, enam ideal persis, dan konsensus persis 24.9%**. Ia membaca accessibility tree terlebih dahulu pada 56 kasus. Itu bisa menjadi langkah observasi yang berguna, tetapi suite ini tidak mengeksekusinya atau menguji apakah model pulih untuk menyelesaikan tugas. Cakupan native yang tinggi tidak menghapus hasil kesepakatan dan aksi ideal yang lebih rendah.

Dua cacat panggilan pertama yang konkret tetap ada: **kasus Flash 058** menghasilkan `extract_data({headings: ""})` tanpa field `type` yang wajib; **kasus Liquid 092** menghasilkan `press_keys({key: "m"})`, di luar enum key yang dikirim. Kami menandai keduanya tidak valid dan menyimpan respons aslinya. Panggilan pertama HY4 dan Pro tidak memiliki cacat skema dalam run ini. Function calling native tetap mendapat manfaat dari validasi argumen sebelum eksekusi.

Ada juga jawaban prosa yang sah. Kasus 082 meminta ibu kota Prancis; jawaban "Paris" yang benar tanpa tool mengurangi cakupan panggilan native dan meleset dari aksi `done` kanonis. Kami tidak mengubah jawaban semacam itu menjadi panggilan tool untuk memperbaiki skor. Run baru memiliki **2, 5, 3, dan 5 respons tanpa tool**, masing-masing, dalam urutan HY4/Pro/Flash/Liquid. Tidak ada yang merupakan kegagalan API.

Balasan multi-panggilan membutuhkan kehati-hatian yang sama: **6, 3, 11, dan 1 respons** berisi beberapa panggilan native. Benchmark membandingkan dan memvalidasi panggilan **pertama** mereka saja. Panggilan lainnya tetap ada dalam bukti mentah dan tidak dieksekusi atau dinilai. Validitas panggilan pertama bukan klaim bahwa setiap aksi yang diusulkan dalam sebuah balasan valid.

## Visi: Flash memimpin kohort kecil ini

Kedua rute MiMo menerima **100 screenshot 1280×720 aktual**, prompt produksi asli enam bagian, teks pengguna yang tetap, temperature **0**, dan maksimum **800 token**. Kwarg pembatalan thinking asli dipertahankan, tanpa override penalaran tambahan atau pin penyedia. HY4 dan Liquid tidak menerima gambar dan tetap tidak dinilai untuk visi.

Laporan memeriksa paritas gambar/prompt/pertanyaan/rubrik/penilai dan mereproduksi semua **300 penilaian Qwen/GLM/Ling yang disimpan**. Kelulusan ketat menggabungkan bukti substring berbobot yang cukup dengan ambang kasus dan gerbang pemeriksaan kritis. Enam bagian bernomor adalah ukuran cakupan terpisah, bukan syarat kelulusan keras yang independen. Pencocokan literal dapat menolak sinonim yang dikenali, dan skor bukan ukuran manusia atas kecerdasan visual umum.

| Model | Kelulusan ketat / 100 | Rata-rata rubrik | Median | p95 | Biaya / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

**81 kelulusan** Flash memimpin lima baris, dibandingkan **77** milik Pro. Median screenshot-nya **1.91s**, dibandingkan **5.73s** untuk Pro, dan tagihan $0.0214-nya kira-kira sepertiga dari $0.0645 Pro. Qwen dan GLM tetap menjadi referensi bertanggal; tagihan lama GLM mencerminkan promosi peluncuran Agustus, bukan klaim bahwa harga itu masih tersedia hari ini. Selisih kelulusan kecil dari masing-masing satu run tidak menetapkan peringkat statistik yang stabil.

**Ling 3.0 Flash VL adalah referensi visi historis yang kompatibel.** [Tes screenshot 7 Oktober](/blog/ling30-flash-vl-compared-with-budget-vision-models) miliknya menggunakan 100 hash gambar yang sama, prompt sistem/pengguna, temperature 0, maksimum 800 token, kwarg pembatalan thinking, dan penilai yang tidak berubah. 65 kelulusannya berharga $0.0054, kira-kira seperempat tagihan Flash, dengan median 3.46 detik. Tagihan itu mencerminkan promosi bertanggal dan kondisi cache Novita. Tes perencana teks Ling yang sebelumnya menggunakan protokol 41 tool bulan Mei, jadi tidak masuk ke peringkat perencana tujuh belas model di atas. Tidak ada inferensi Ling baru yang dijalankan untuk penambahan ini.

Qwen masih memiliki **skor rubrik berbobot rata-rata tertinggi, 94.8%**, dibandingkan 94.3% Flash. Flash dan Qwen sama-sama lulus 75 screenshot; Flash saja lulus enam dan Qwen saja lulus empat. Flash dan Pro juga berbagi 75 kelulusan, dengan enam khusus Flash dan dua khusus Pro. Kelulusan ambang ketat dan bukti rata-rata yang dipulihkan menggambarkan aspek berbeda dari respons yang sama.

Tingkat kelulusan ketat menurut kesulitan, dua puluh gambar per band:

| Band | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mudah | 85% | 70% | 85% | 80% | 70% |
| Dasar | 75% | 85% | 80% | 70% | 70% |
| Menengah | 90% | 85% | 80% | 85% | 65% |
| Lanjut | 75% | 80% | 65% | 80% | 70% |
| Menantang | 80% | 75% | 75% | 65% | 50% |

Flash mencetak **4/5 pada OCR multibahasa**, dibandingkan **2/5** untuk Pro. Ia juga menangani semua lima kasus checkout, email, chart, foto, dan peta. Pro menang perbandingan kalender 4/5 menjadi 3/5 dan oklusi/kontras 5/5 menjadi 4/5. Setiap kategori hanya punya lima kasus, jadi satu screenshot mengubah persentasenya dua puluh poin.

Kegagalan bersama tetap penting: **kedua model MiMo mencetak 0/5 pada modal overlay dan 1/5 pada validasi formulir**, sama seperti Qwen3.8 dan GLM-5.3 dalam run tersimpan mereka. Jumlah kelulusan agregat Flash yang lebih tinggi tidak menghapus kelemahan kontrak spesifik ini.

Semua output screenshot baru tidak kosong dan memiliki enam bagian yang terurai. **Tidak ada run MiMo yang mencapai batas token.** Pro melaporkan **1,438 token penalaran** dalam penggunaan completion meskipun ada kwarg pembatalan; Flash melaporkan nol. Run tersimpan Ling melaporkan **33,885 token penalaran dan 22 respons terbatas panjang**, dengan 98 output enam bagian terurai, dalam anggaran yang sama. Rutenya juga tidak menghilangkan penalaran yang dilaporkan; skor karena itu mengukur konfigurasi yang dikirim, bukan langit-langit model dengan kontrol penalaran berbeda. Alasan penyelesaian historis Qwen/GLM tidak tertangkap, jadi jumlah pemotongan mereka tetap tidak diketahui. Stream mentah MiMo dan Ling menyimpan bukti penalaran; field `reasoningChars: 0` historis adalah konvensi parser lama.

## Konteks cache, penyedia, dan anggaran

Penggunaan token perencana menjelaskan mengapa harga daftar saja melewatkan sebagian besar tagihan:

| Perencana | Token prompt | Token completion | Token penalaran dalam completion | Proporsi prompt ter-cache |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Prompt sistem dan tool berulang di seluruh kasus, memberi setiap model penggunaan ulang cache yang substansial. Rute Makora Flash mencantumkan harga baca cache yang sangat rendah; diskon baca cache Liquid jauh lebih kecil relatif terhadap rate input-nya, dan penalarannya juga menyumbang token completion. Ini membantu menjelaskan mengapa model Liquid yang lebih kecil berbiaya lebih mahal dalam replay hosted. Run tanpa cache di masa depan, penyedia lain, atau output yang lebih panjang akan memiliki tagihan lain.

100 respons perencana HY4 mengidentifikasi Tencent. Flash menggunakan Makora untuk kedua suite; Liquid menggunakan penyedia sendiri. Respons perencana Pro menggunakan DeepInfra dan Novita, sementara semua screenshot Pro menggunakan DeepInfra. Rute dipilih secara otomatis. Endpoint Tencent yang tertangkap HY4 juga memiliki harga berdasarkan waktu hari; kami menggunakan tagihan yang dilaporkan API daripada menerapkan satu tarif utama ke setiap token.

Enam runner independen dieksekusi secara bersamaan, dengan tiga permintaan per model perencana dan dua per model visi. Latensi median menggunakan rata-rata dari dua permintaan tengah yang berhasil; p95 adalah persentil ke-95 peringkat terdekat. Keduanya mencakup waktu jaringan, penyedia, dan generasi. Mereka bukan pengukuran komputasi model terisolasi atau throughput tanpa cache.

Semua latensi referensi dihitung ulang dengan prosedur yang sama. Sebuah median dapat sedikit berbeda dari artikel sebelumnya yang memilih pengamatan tengah yang lebih rendah, seperti median screenshot Qwen 8.49 detik di sini versus 8.42 detik di posting asli.

Kampanye 14 Oktober mencatat **606 permintaan Chat Completions: 600 kasus dinilai plus enam preflight terpisah**, dengan nol error API dan nol retry. Run yang dinilai berharga **$0.6005** secara total; termasuk preflight, tagihan yang teramati adalah **$0.6335**. Tidak ada dari 600 respons baru itu yang berakhir dengan batas panjang. Run referensi historis yang digunakan ulang dikecualikan dari tagihan kampanye ini. API key dan header otorisasi dikecualikan dari bukti.

Untuk beban kerja ini, **Flash adalah default budget baru terkuat yang layak diselidiki**: murah, dispatch pertama cepat, jumlah kelulusan screenshot tertinggi di sini, dan input multimodal luas. HY4 dan Pro tetap layak dinilai melalui pilihan tool ideal dan validitas argumen mereka, bukan direduksi menjadi satu peringkat konsensus. Liquid adalah anggota grup yang berorientasi agen lokal, dengan hasil dispatch hosted yang berguna; menilai keunggulan on-device-nya membutuhkan run lokal yang sebenarnya. Kesimpulan ini menyangkut aksi pembukaan yang terukur dan kontrak screenshot, bukan penyelesaian tugas horizon panjang.

## Hasil mentah dan reproduksi

[Direktori analisis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) berisi laporan tujuh belas model, hash kasus, aksi ideal terarsip, regresi historis, perbedaan kelulusan berpasangan, metadata penyedia, waktu kampanye, dan log semua enam runner. [Hasil perencana](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) mentah menggunakan tag `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; [hasil visi MiMo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) mentah menggunakan `2026-10-14-openrouter-mimo26-vision`. Direktori preflight terpisah di-commit di sampingnya.

Setiap kasus perencana baru menyimpan permintaan lengkap dan respons API. Setiap kasus visi baru menyimpan SSE mentah, teks akhir, penggunaan, penyedia, alasan penyelesaian, latensi, metadata prompt, dan hash gambar; PNG bersama tetap ada dalam korpus. Semua 600 hasil kasus baru dan enam preflight menyertai posting ini. [100 kasus visi Ling mentah](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) sudah di-commit; pembaruan ini memeriksa ulang dan menggunakannya.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

README analisis mencatat pengaturan live dan perintah rekonstruksi. Orchestrator menolak menimpa bukti yang disimpan; pilih tag segar untuk inferensi mendatang. Regresi historis dan pembuatan laporan tidak memerlukan API key.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
