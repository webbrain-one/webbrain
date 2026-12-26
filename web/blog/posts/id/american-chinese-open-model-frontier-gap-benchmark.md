---
title: >
  Dua celah AI sedang menyempit: open weights Amerika dan model frontier Tiongkok
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Tes planner WebBrain yang diperingkat lewat konsensus dan sadar biaya terhadap tiga belas model OpenRouter dari OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot, dan Tencent.
excerpt: >
  DeepSeek V4 Flash dan Tencent HY3 memimpin konsensus aksi pertama kami tanpa model rujukan, sementara Gemini 3.6 Flash mencapai 100-dari-100 pada panggilan valid dan Poolside Laguna XS menjadi penantang open-weight Amerika yang sangat murah. Graft Vision NVFP4 GLM-5.2 yang telah dirilis mengubah cerita modalitasnya, dan Qwen 3.6 27B tetap pilihan RTX 5090 praktis kami.
titleTag: >
  Benchmark open-weight dan model frontier AS-Tiongkok - Blog WebBrain
ogTitle: >
  Dua celah AI sedang menyempit: benchmark planner tiga belas model kami
ogDescription: >
  Tiga belas model OpenRouter, 1,300 panggilan yang sebanding, tanpa hakim berupa model rujukan: kualitas konsensus, latensi, modalitas, arsitektur, jumlah parameter, dan biaya uji sebenarnya.
twitterTitle: >
  Tes planner tiga belas model: dua celah AI sedang menyempit
twitterDescription: >
  DeepSeek dan HY3 memimpin konsensus; Gemini bersih secara operasional; Laguna XS memperkuat open weights AS; Qwen 27B tetap pilihan RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Dua celah sedang menyempit secara bersamaan.** Rilis open-weight Amerika dari Thinking Machines dan Poolside akhirnya membuat percakapan soal model murah yang bisa di-host sendiri tidak lagi berat ke satu sisi. Di ranah frontier, lab-lab Tiongkok menempatkan model seperti Kimi K3 dan GLM-5.2 jauh lebih dekat ke wilayah operasional yang dihuni Claude, Gemini, Grok, dan GPT. Kami menguji tiga belas route OpenRouter dengan payload perencana browser WebBrain berisi 100 kasus yang sama, lalu memeringkatnya tanpa memperlakukan Sonnet 5—atau model tunggal mana pun—sebagai hakim. Hasilnya menggembirakan, rumit, dan jauh lebih berguna daripada papan peringkat satu angka: perencana teks murah dari Tiongkok memimpin konsensus aksi pertama, Gemini 3.6 Flash sangat bersih, Laguna XS dari Poolside dengan parameter aktif kecil adalah hasil value Amerika yang nyata, Kimi K3 nyaris menyamai reliabilitas dispatch Sonnet 5, dan Qwen 3.6 27B tetap model yang akan kami pasang di workstation RTX 5090 tunggal.
---

## Versi singkat

Kami mengirim **1,300 permintaan yang sebanding**—100 per model—melalui payload perencana WebBrain Chrome yang sama. Ketiga belas kumpulan hasil selesai tanpa error API final. Alih-alih mengukur “keselarasan dengan Claude Sonnet 5,” kami membandingkan aksi pertama ternormalisasi setiap model dengan dua belas model lainnya pada setiap kasus.

Temuan utamanya:

- **DeepSeek V4 Flash 0731 menempati peringkat pertama berdasarkan konsensus sesama pada aksi eksak**, disusul Tencent HY3. Keduanya perencana teks-saja yang sangat murah pada route yang kami uji, jadi ini bukan peringkat agen browser yang lengkap.
- **Claude Sonnet 5 tetap dispatcher paling bersih** menurut pengukuran harness yang lebih sederhana: 98 aksi valid-skema dan 47 pilihan nama tool ideal, keduanya terbaik di grup ini. Biayanya juga $7.22 untuk replay ini karena tidak ada pembacaan prompt-cache yang dilaporkan.
- **Gemini 3.6 Flash adalah kejutan operasional.** Model ini mengeluarkan 100 panggilan valid-skema, menempati peringkat keempat dalam konsensus sesama eksak, dan bertahan pada median 1.96 detik sambil menerima teks, gambar, video, audio, dan file.
- **Poolside Laguna XS 2.1 adalah kejutan open-weight Amerika.** Model teks 33B/3B-aktif ini menempati peringkat ketujuh, merespons dengan median 1.15 detik, dan menelan biaya $0.073 untuk replay. Presisi argumennya masih perlu pekerjaan, tetapi ini bukan lagi baris barang unik.
- **Kimi K3 tetap bukti terkuat bahwa celah frontier Tiongkok sedang menyempit.** Model ini menghasilkan 97 panggilan valid dan 44 pilihan tool ideal, mendekati 98 dan 47 milik Sonnet, sambil sepakat dengan keluarga tool Sonnet pada 86 kasus. Model ini lambat di sini, dan daftar harga OpenRouter yang diuji tidak murah.
- **MiniMax M3 tetap generalis value paling seimbang ala Claude kami**, meskipun bukan model terdekat dengan Sonnet pada pengukuran aksi-pertama yang sempit ini. Ia menggabungkan konteks 1M, masukan gambar dan video, MoE 23B-aktif, latensi median 2.85 detik, dan biaya replay $0.504.
- **GPT-5.6 butuh tes dua giliran, bukan penolakan.** Luna dan terutama Terra sering memilih `get_accessibility_tree`, langkah observasi berhati-hati yang dihukum oleh harness yang hanya menilai aksi pertama ini. Pengalaman empiris kami dengan GPT-5.6 di luar harness ini cukup kuat; sekadar menghapus baris-baris tree pun tetap akan memperkenalkan bias seleksi.
- **Qwen 3.6 27B tetap pilihan single-RTX-5090 kami.** Ia satu-satunya model dense 27B di grup ini, realistis untuk di-kuantisasi ke GPU konsumen 32GB, mendukung visi dan video, serta menghindari biaya API per-token. Baris OpenRouter-nya saat ini punya kekasaran skema, jadi deployment lokal tetap diuntungkan oleh validasi argumen.

Kesimpulan-kesimpulan itu bersifat spesifik-deployment. Perencana teks-saja, agen cloud multimodal, dan agen privat satu-GPU adalah produk yang berbeda. Satu peringkat global menyembunyikan lebih banyak daripada yang ia tunjukkan.

## Apa sebenarnya ketiga belas model itu

“Open source” sering dipakai secara longgar dalam diskusi soal model. Kami memakai **open-weight** untuk checkpoint yang dapat diunduh dan memisahkan model hosted tertutup. Jumlah parameter di bawah berasal dari model card lab masing-masing bila diungkapkan; sebuah em dash berarti pengembang belum menerbitkan jumlah yang andal untuk model persis itu.

| Model | Lab / akses | Arsitektur | Parameter total / aktif | Masukan pada route yang diuji |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, gambar, file |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, Tiongkok, open-weight | Sparse-attention MoE | 428B / ~23B | Teks, gambar, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, AS, tertutup | Tidak diungkapkan | — / — | Teks, gambar, file |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, AS, tertutup | Tidak diungkapkan | — / — | Teks, gambar, video, audio, file |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, gambar, file |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, AS, open-weight | Mixed-attention MoE | 33B / 3B | **Hanya teks** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, Tiongkok, open-weight | MoE + MLA + DSA | 744B / 40B | **Hanya teks pada route yang diuji** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, Tiongkok, open-weight | MoE | 284B / 13B | **Hanya teks** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, AS, pratinjau hosted; weight menyusul | MoE | 276B / 12B | Teks, gambar, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, Tiongkok, open-weight | **Dense** | 27B / 27B | Teks, gambar, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, Tiongkok, open-weight | MoE | 2.8T / 104B | Teks dan gambar pada route ini; checkpoint resminya multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, gambar, file |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, Tiongkok, open-weight | MoE | 295B + 3.8B MTP / 21B | **Hanya teks** |

Tabel parameter menjelaskan mengapa kata “kecil” bisa menyesatkan. Laguna XS hanya mengaktifkan 3B parameter dari checkpoint 33B. Inkling Small adalah MoE 276B-total meski hanya mengaktifkan 12B parameter. DeepSeek mengaktifkan 13B dari 284B, HY3 mengaktifkan 21B dari 295B, dan MiniMax M3 mengaktifkan sekitar 23B dari 428B. Kimi K3 berada di kelas infrastruktur yang berbeda dengan 2.8 triliun total dan 104B aktif. Qwen adalah pencilan ke arah sebaliknya: seluruh 27B parameter dense ikut berperan, tetapi model utuh ini cukup ringkas sehingga inferensi lokal satu-mesin menjadi praktis setelah kuantisasi.

Tabel itu juga menjelaskan mengapa DeepSeek dan HY3 tidak bisa begitu saja dinyatakan sebagai dua model browser terbaik. Route yang mereka uji menerima keadaan halaman tekstual dan skema tool tetapi tidak dapat memeriksa tangkapan layar. Laguna XS juga hanya teks. Route OpenRouter GLM-5.2 yang diuji hanya teks, meskipun checkpoint Vision NVFP4 yang telah dirilis mengubah cerita deployment-nya yang lebih luas. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi, dan route GPT-5.6 punya permukaan masukan yang lebih lebar. **Benchmark ini tidak mengirim gambar, video, audio, atau file ke model mana pun**, jadi multimodalitas adalah konteks produk, bukan keunggulan yang dinilai.

## Apa yang kami jalankan

Ini adalah suite perencana **full-tier**, non-frozen seperti adanya pada commit `7182c21f`: 100 kasus aksi pertama Chrome per model, 48 tool Act yang tersedia, native structured tool calls, dan tanpa body permintaan yang tersimpan. [Audit replay Ling 3.1 tanggal 6 Oktober](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) mengoreksi jumlah tool 41 yang dilaporkan sebelumnya; sumber yang di-pin mengekspor 48 tool untuk kasus-kasus mode Act ini.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Checkout itu penting. Kami menjalankan sepuluh model asli pada commit `7182c21f`, lalu mem-fast-forward repositori dari `origin/main`. Saat menambahkan Laguna XS, Grok, dan Gemini, kami mendeteksi bahwa sumber prompt/tool Chrome telah berubah. Karena itu kami menjalankan ulang ketiganya di worktree `7182c21f` yang detached dan hanya memakai direktori hasil `-7182` itu untuk perbandingan tiga belas model. File mentah menyimpan metadata run; kami tidak mencampur sampel pasca-pull ke dalam peringkat.

“Non-frozen” juga penting. Posting-posting WebBrain sebelumnya memakai baseline frozen Mei 2026 dan sering melaporkan kesepakatan dengan referensi Sonnet yang tersimpan. Run ini memakai satu checkout kode yang di-pin, bukan snapshot frozen historis itu. Run ini tepat untuk membandingkan ketiga belas run berpayload sama ini satu sama lain, bukan untuk menyambungkan persentasenya ke tabel frozen lama.

Terakhir, ini adalah tes aksi pertama. Tes ini bertanya apakah sebuah model men-dispatch tool pembuka dan argumen yang tepat. Tes ini tidak membiarkan model menjelajah selama dua puluh giliran, pulih dari observasi berhati-hati, menafsirkan tangkapan layar, mengeksekusi kode, atau merevisi rencana setelah melihat hasil tool. Itu semua bukan catatan kaki; semuanya memengaruhi GPT-5.6, model multimodal, dan spesialis agen long-horizon secara nyata.

## Peringkat konsensus, bukan peringkat Sonnet

Pada setiap kasus, kami membandingkan satu model dengan masing-masing dari dua belas model lainnya. Skor utama adalah proporsi dari **1,200 perbandingan berpasangan** itu di mana kedua model memilih aksi penuh ternormalisasi yang sama: nama tool ditambah argumen ternormalisasi. Skor sekunder hanya membandingkan nama tool.

Ini adalah konsensus leave-one-out. Sonnet menyumbang satu suara sesama ketika model lain dinilai, sama seperti semua model lain, dan tidak dapat menilai dirinya sendiri. Tidak ada model yang diistimewakan sebagai rujukan.

| Peringkat | Model | Konsensus aksi eksak | Konsensus nama tool | Valid-skema / dikeluarkan | Tool ideal | Ideal eksak | Median | p95 | Biaya replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Konsensus bukan kebenaran mutlak. Dua belas model bisa berbagi kebiasaan lemah yang sama, dan model yang benar-benar lebih baik bisa berbeda karena alasan yang baik. Itulah mengapa tabel ini mempertahankan kolom ideal-tool dan ideal-eksak deterministik dari harness. Meski begitu, konsensus adalah jawaban yang jauh lebih baik untuk “apa pendapat kolektif model-model ini?” daripada diam-diam menjadikan Sonnet 5 sebagai konstitusi.

Sinyal kesepakatan itu bukan noise. Ketiga belas model memilih keluarga tool yang sama pada **30 dari 100 kasus**. Minimal sepuluh dari tiga belas sepakat pada 73 kasus. Hanya satu kasus yang keluarga tool teratasnya didukung oleh lima model atau kurang, dan tidak ada kasus yang seri dalam perolehan pluralitas. Rata-rata pluralitas adalah 10.89 model dari tiga belas.

Beberapa kesepakatan keluarga tool antar-pasangan sangat kuat:

| Pasangan | Keluarga tool sama |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Itulah hasil frontier intinya. Kimi K3 dan Sonnet 5 secara independen memilih tool pertama yang sama pada 86 dari 100 prompt. Grok dan DeepSeek juga memilih keluarga tool yang sama 86 kali, meskipun aksi ternormalisasi eksak mereka hanya cocok 47 kali. Konsensus keluarga tool dan presisi argumen adalah dua kemampuan yang berbeda.

## DeepSeek dan HY3 memimpin; Gemini mengubah bagian tengah

DeepSeek V4 Flash adalah kejutan biaya-kinerja paling bersih. Ia memimpin konsensus aksi eksak, mengeluarkan 90 panggilan valid, mencocokkan 39 nama tool ideal, dan selesai dengan median 1.56 detik. Replay penuh 100 panggilan hanya berharga lima sen. Nilai maksimum 39.63 detik-nya adalah pencilan ekor tunggal; p95 tetap di 5.24 detik.

HY3 adalah hasil peringkat kedua yang lebih stabil. Ia tertinggal 3.5 poin konsensus dari DeepSeek, memilih 41 tool ideal, dan tidak punya keluaran invalid-skema. Dengan $0.246 untuk replay, ia tetap cukup murah untuk diletakkan di belakang retry atau verifier.

Sonnet naik ke peringkat ketiga ketika tiga model sesama baru bergabung ke kolam konsensus. Ia tetap memegang baris dispatch sederhana terkuat: 98 panggilan valid dan 47 pilihan tool ideal. Gemini 3.6 Flash mendarat tepat di belakangnya di peringkat keempat dengan satu-satunya tingkat panggilan 100/100 di grup ini, median 1.96 detik, dan p95 3.71 detik.

GLM-5.2 bergerak ke peringkat kelima berdasarkan konsensus eksak tetapi mempertahankan jumlah ideal-eksak terbaik di grup dengan 20. Ia cepat dengan median 1.73 detik dan p95 4.44 detik yang rapat. Tiga panggilan gagal validasi skema karena filter accessibility mengandung tanda kutip nyasar—`visible"`—yang merupakan cacat generasi kecil dengan konsekuensi produksi besar bila pemanggilnya tidak memvalidasi argumen.

DeepSeek dan HY3 berbagi kelemahan penting: **route yang mereka uji hanya teks**. Mereka dapat merencanakan atas URL, accessibility tree, teks halaman yang diekstrak, dan keadaan tool sebelumnya, tetapi tidak dapat menjadi satu-satunya model WebBrain ketika sebuah aplikasi kanvas, grafik, accessibility tree yang rusak, atau tangkapan layar memuat informasi penentu. Gemini bisa. Route GLM yang diuji tidak bisa, tetapi checkpoint Vision NVFP4-nya yang terpisah membuat keterbatasan itu kurang struktural daripada yang tampak pertama kali.

## Gemini 3.6 Flash dan Grok 4.5

[Halaman model Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) menggambarkan Gemini 3.6 Flash sebagai model produksi dengan jendela masukan 1,048,576 token, masukan teks/gambar/video/audio/PDF, function calling, keluaran terstruktur, thinking, dan computer use versi pratinjau. Sampel OpenRouter kami memvalidasi sisi dispatch dengan sangat bersih: 100 panggilan dikeluarkan, 100 panggilan valid-skema, 36 pilihan tool ideal, 14 ideal eksak, dan tanpa error API.

Gemini tetap memilih `get_accessibility_tree` lebih dulu pada 59 kasus. Pada 41 kasus aksi langsungnya, ia memilih tool ideal 36 kali—87.8%. Empat puluh enam dari 59 panggilan observasinya cocok dengan pluralitas sesama. Profil itu lebih mirip model cepat yang kebijakan defaultnya mengutamakan penyegaran keadaan sebelum bertindak daripada router yang lemah. Evaluasi dua giliran dapat secara material meningkatkan kualitas yang tampak, seperti yang kami harapkan untuk GPT-5.6.

[Grok 4.5](https://x.ai/news/grok-4-5) berbeda. Ia menempati peringkat kesepuluh pada konsensus eksak tetapi kedua pada konsensus nama tool dengan 79.7%. Ia biasanya sepakat soal **jenis aksi apa** yang diambil, lalu berbeda pada argumennya. Route itu menghasilkan 94 panggilan valid, 36 nama tool ideal, 17 ideal eksak, median 2.61 detik, dan biaya replay $2.274. Empat puluh lima dari 49 panggilan accessibility-tree-nya cocok dengan pluralitas sesama. Ia perencana frontier yang koheren dan cepat, tetapi skor argumen aksi-pertama ini tidak mendukung penempatan di dekat puncak.

## Kimi K3 adalah hasil soal celah frontier

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) sangat besar: 2.8T parameter total, 104B aktif, 93 layer, dan arsitektur konteks 1M. Route itu menuntaskan 97 dari 100 kasus dengan panggilan tool valid, memilih tool ideal 44 kali, dan sepakat dengan keluarga tool Sonnet pada 86 kasus.

Sonnet tetap memimpin pada metrik dispatch dasar—98 panggilan valid dan 47 tool ideal—dan lebih dari tiga detik lebih cepat di median pada sampel ini. Median 7.54 detik dan p95 26.15 detik Kimi adalah yang paling lambat di grup. Tetapi kesenjangan kualitas tidak lagi bersifat kategorial. Pada tugas ini, Kimi tampak seperti sesama frontier multimodal dengan profil serving yang lebih buruk, bukan tier model yang terpisah.

Biaya perlu pemilihan kata yang hati-hati. **Biaya replay yang teramati** Kimi adalah $1.563 versus $7.222 milik Sonnet, tetapi itu tidak berarti Kimi punya daftar harga lebih rendah. Pada saat pengujian, OpenRouter mencantumkan Kimi di $3/$15 per juta token masukan/keluaran, sementara Sonnet 5 punya harga perkenalan $2/$10. Run Kimi melaporkan 91% token prompt sebagai cache reads; Sonnet tidak melaporkan apa pun. Tagihan beban kerja itu menguntungkan Kimi karena route-nya meng-cache masukan skema tool yang berulang, bukan karena harga token utamanya lebih rendah.

Pembedaan itu persis alasan kami menyertakan baik harga maupun biaya teramati.

## MiniMax M3: tetap generalis value paling seimbang ala Claude

Pandangan produk subjektif kami tetap memilih MiniMax M3 sebagai **generalis value ala Claude** paling menarik dalam set ini. Itu tidak sama dengan mengklaim ia memenangkan tabel ini.

Data aksi pertama yang terukur tidak menjadikan M3 model terdekat dengan Sonnet 5. Keduanya memilih keluarga tool yang sama pada 69 kasus dan aksi ternormalisasi yang sama pada 49. Kimi, GLM, HY3, dan DeepSeek semuanya punya kesepakatan keluarga tool lebih tinggi dengan Sonnet pada run ini.

Argumen untuk M3 lebih luas:

- 428B parameter total tetapi hanya sekitar 23B aktif per token;
- masukan teks, gambar, dan video pada route yang diuji;
- konteks sekitar satu juta token;
- latensi median 2.85 detik;
- 89 panggilan dikeluarkan, 86 valid-skema;
- biaya replay teramati $0.504.

Tiga kegagalan skema mencegah rekomendasi tanpa syarat: enum `extract_data` yang tidak valid, opsi `clarify` bernilai objek di mana yang dibutuhkan string, dan key `press_keys` yang tidak valid. Itu semua bisa diperbaiki dengan validasi dan retry. Yang lebih penting, M3 memberikan permukaan kapabilitas yang jauh lebih lebar daripada para pemimpin teks-saja sambil berharga sekitar sepertiga dari replay teramati Kimi dan mengembalikan respons median-nya 2.6 kali lebih cepat.

Jadi formulasi berbasis buktinya adalah: **M3 bukan pemenang konsensus dan bukan yang terdekat dengan Sonnet pada aksi pertama, tetapi ia tetap keseimbangan terbaik kami secara keseluruhan antara perilaku agen ala Claude, multimodalitas, latensi, konteks, dan biaya hosted.** Trajektori yang lebih panjang, kualitas prosa, kerja visual, dan perilaku pemulihan membutuhkan benchmark yang berbeda.

## GPT-5.6 sedang berhati-hati, bukan sekadar gagal

Peringkat mentah menaruh GPT-5.6 Luna dan Terra di dasar. Bukan begitu rasanya dalam pemakaian yang lebih luas. Dalam kerja empiris sehari-hari kami sendiri, GPT-5.6 berkinerja sangat baik—sering kali sangat baik—begitu ia dapat memeriksa keadaan, menerima hasil tool, dan melanjutkan sebuah trajektori. Observasi itu anekdotal, bukan skor benchmark, tetapi penting sebagai konteks untuk menafsirkan harness yang berhenti tepat pada permintaan pertama model akan lebih banyak keadaan.

| Route GPT-5.6 | `get_accessibility_tree` lebih dulu | Kasus aksi langsung | Tool ideal di antara aksi langsung | Ideal eksak di antara aksi langsung |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Aksi pertama ideal suite ini tidak pernah `get_accessibility_tree`; suite mengharapkan model bertindak dari keadaan yang sudah ada di prompt. GPT-5.6 sering tetap meminta snapshot accessibility yang baru. Model lain sering sepakat: langkah observasi Luna cocok dengan pluralitas sesama pada 43 dari 54 panggilan tree-nya. Terra cocok pada 46 dari 80. Gemini cocok pada 46 dari 59, dan Grok cocok pada 45 dari 49. Kehati-hatian tree-first bukan keunikan OpenAI; desain tes ini secara sistematis memberi hadiah pada model yang langsung bertindak.

Akankah angkanya membaik jika kami menanggalkan baris-baris itu? Secara mekanis, ya: tingkat tool ideal Luna menjadi 69.6% pada 46 kasus di mana ia memilih aksi langsung, dan Terra menjadi 60% pada 20. Tetapi itu berarti **memilih kasus setelah melihat jawaban model**. Ia memberi hadiah pada cakupan rendah dan tidak mengungkap apa yang akan dilakukan kedua model setelah menerima tree.

Tindak lanjut yang tepat adalah evaluasi dua giliran yang mentoleransi observasi:

1. terima `get_accessibility_tree` sebagai langkah baca sementara;
2. kembalikan hasil tree yang deterministik atau nyata;
3. nilai aksi berikutnya, total latensi, total token, dan apakah observasi tambahan itu mengubah keputusan.

Ada juga ketidakcocokan API yang layak diungkapkan. [Panduan reasoning OpenAI](https://developers.openai.com/api/docs/guides/reasoning) mengatakan model reasoning mencapai kecerdasan dan kinerja lebih baik melalui Responses API daripada Chat Completions, dan menganjurkan pengoperan reasoning items di antara function calls. Kami menguji route `openai/gpt-5.6-luna-pro` dan `openai/gpt-5.6-terra-pro` yang kompatibel dengan Chat Completions OpenRouter, tidak memakai override reasoning-effort eksplisit, dan berhenti pada aksi pertama. Peringkat rendah itu nyata untuk **slot ini**; ia bukan bukti bahwa GPT-5.6 berkinerja buruk dalam agen lengkap atau dalam stack langsung OpenAI. Pengalaman empiris kami menunjuk ke arah sebaliknya.

Luna tetap menarik. OpenAI memposisikan tier Luna untuk kerja bervolume tinggi yang efisien, dan route OpenRouter-nya hanya berharga $0.228 untuk seluruh 100 panggilan. Jika tes dua giliran mengubah observasi berhati-hati itu menjadi aksi yang baik, Luna bisa menjadi salah satu perencana hosted paling ekonomis dalam set ini.

## Reliabilitas: pengiriman API sempurna bukan pengiriman tool sempurna

Ketiga belas kumpulan hasil yang sebanding menuntaskan setiap permintaan HTTP tanpa error API final. Itu sangat bersih. Dispatch di tingkat tool tidak seragam.

| Model | Tanpa tool dikeluarkan | Panggilan invalid-skema | Cacat utama |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Sebagian besar filter accessibility `filter` berkutip atau tidak terbentuk; satu key tidak valid |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Nilai enum/options/key tidak valid |
| GLM-5.2 | 11 | 3 | Tanda kutip nyasar di filter accessibility |
| Poolside Laguna XS 2.1 | 11 | 1 | Key `press_keys` tidak valid |
| Inkling Small | 16 | 0 | — |

“Tanpa tool” bukan kegagalan API. Artinya model menjawab dalam prosa atau berhenti tanpa men-dispatch aksi terstruktur. Tergantung prompt-nya, itu bisa jadi perilaku batas yang wajar. Aksi invalid-skema berbeda: maksudnya mungkin jelas bagi manusia, tetapi agen yang ketat tidak dapat mengeksekusinya dengan aman.

Sembilan kegagalan validasi Qwen adalah peringatan operasional terbesar dalam suite ini. Sebagian besar adalah varian dari filter accessibility `visible` yang berkutip, yang mengisyaratkan satu perbaikan ringkas di sisi adapter dapat memulihkan sebagian besar baris itu. Sampai perbaikan itu ada, agen sebaiknya memvalidasi, men-normalisasi hanya nilai-nilai yang tidak ambigu, dan me-retry daripada meneruskan argumen tidak terbentuk ke browser.

## Biaya: daftar harga dan harga beban kerja bercerita berbeda

Ini adalah daftar harga OpenRouter yang terlihat pada saat pengujian, diikuti jumlah `usage.cost` sebenarnya di respons yang tersimpan. Harga bisa berubah, dan routing penyedia atau kebijakan cache bisa berubah bahkan ketika slug model tidak.

| Model | Masukan / keluaran per 1M token | Token prompt dilaporkan ter-cache | Biaya 100 panggilan sebenarnya |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 perkenalan | **0%** | **$7.222** |

Tiga belas replay yang sebanding berharga **$17.065 secara total**. Sonnet sendiri menyumbang 42.3% dari tagihan itu. DeepSeek menghasilkan skor konsensus eksak tertinggi dengan 0.7% dari biaya teramati Sonnet, tetapi rasio itu sangat bergantung pada pangsa cache-read DeepSeek sebesar 96.8% dan nol milik Sonnet.

Pelajaran biaya yang praktis lebih sempit:

- DeepSeek luar biasa murah untuk perencanaan teks dengan skema berulang pada route ini.
- Laguna XS hampir sama mencoloknya: replay kedua termurah, median 1.15 detik, dan baris konsensus yang benar-benar kompetitif.
- Daftar harga HY3 yang rendah bekerja bahkan tanpa manfaat cache besar yang dilaporkan.
- Luna adalah route budget yang meyakinkan bila alur observasi dua giliran memvalidasi perilakunya.
- Gemini menggabungkan satu-satunya hasil panggilan valid 100/100 dengan multimodalitas masukan penuh pada biaya beban kerja di tengah tabel.
- M3 menempati posisi tengah yang berguna: murah, multimodal, dan lebih cepat dari Kimi.
- Grok cepat dan koheren di tingkat keluarga tool, tetapi replay $2.274-nya tidak membeli konsensus aksi eksak level teratas di sini.
- Tagihan teramati Kimi jauh lebih rendah daripada Sonnet, tetapi daftar harganya lebih tinggi di bawah harga perkenalan sementara Sonnet.
- Qwen lokal punya biaya perangkat keras dan listrik, tetapi tidak ada tagihan token API bermeter dan tidak ada jalur data sisi penyedia.

## GLM-5.2 Vision adalah kemenangan ekosistem yang nyata

Route `z-ai/glm-5.2` di OpenRouter pada tes ini hanya teks. Tetapi [checkpoint GLM-5.2-Vision-NVFP4 dari Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) lebih penting daripada catatan kaki spekulatif “vision mungkin datang.” Ia adalah artefak vision-language yang telah dirilis dan dapat di-query, yang memasang tower MoonViT-3d milik Kimi-K2.6 ke backbone teks GLM-5.2 yang beku melalui projector PatchMerger 49.5M-parameter yang baru dilatih. Kartunya mengatakan baik backbone GLM 744B-total/40B-aktif maupun tower visi tidak dimodifikasi.

Itu kemenangan signifikan bagi ekosistem GLM. Checkpoint ini punya contoh pesan multimodal OpenAI standar, konteks maksimum 1M, lisensi MIT, dan file deployment SGLang/Baseten yang siap pakai. Ia menunjukkan bahwa backbone reasoning teks-saja yang kuat dapat memperoleh penglihatan tanpa melatih ulang seluruh model.

Deployment-nya masih sekelas infrastruktur: sekitar **466GB**, khusus Blackwell, dengan 8×B200 untuk konteks 1M atau 4×B200 untuk 256K. Ia bukan route OpenRouter yang kami nilai, bukan model RTX-5090 tunggal, dan kami belum menjalankan benchmark visinya. Karena itu ia tidak menerima kredit numerik di tabel.

DeepSeek V4 Flash dan HY3 kehilangan keluasan produk dibanding GLM dalam hal ini: route yang mereka uji hanya teks dan kami tidak punya checkpoint visi setara yang telah dirilis untuk ditunjuk. Metode GLM mengisyaratkan bahwa graft visi backbone-beku serupa mungkin secara teknis terbuka bagi mereka. Itu sebuah inferensi, bukan kapabilitas yang sudah dikirim. Sampai sebuah checkpoint dan evaluasi ada, GLM memegang keunggulan ekosistem ini.

## Open weights Amerika kembali masuk percakapan

Laguna XS 2.1 membuat klaim open-weight Amerika jauh lebih konkret. [Model card Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) menggambarkan MoE 33B-total, 3B-aktif dengan 40 layer, 256 expert plus satu expert bersama, konteks 262K, kuantisasi yang dapat diunduh, dan operasi lokal di Mac dengan RAM 36GB. Pada run payload-sama kami ia menempati peringkat ketujuh dalam konsensus eksak, menghasilkan 88 panggilan valid-skema, merespons dengan median 1.15 detik, dan berharga $0.073.

Itu baris yang sangat efisien. Ia hanya spesialis coding text-to-text, memilih tool ideal 31 kali, dan mencapai hanya lima aksi ideal eksak. Satu argumen `press_keys` tidak valid-skema. Jadi Laguna XS bukan model browser universal atau juara presisi argumen. Namun, ia adalah model open-weight Amerika ringkas pertama dalam kohort ini yang secara bersamaan kompetitif, cepat, layak dijalankan lokal, dan hampir gratis untuk di-host.

Inkling Small menempati peringkat kesebelas dalam konsensus eksak, mengeluarkan 84 panggilan tool, dan bukan juara skor. Signifikansinya adalah permukaan kapabilitas yang berbeda: pratinjau open-weight 276B-total/12B-aktif dengan masukan teks, gambar, dan audio, latensi median 1.05 detik pada route hosted yang diuji, dan biaya replay $0.243. Thinking Machines mengatakan akan merilis weight penuh setelah pengujian selesai.

Ia juga tidak berdiri sendiri. [Tes Inkling full-size kami sebelumnya](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) memvalidasi masukan gambar dan audio dan menemukan model yang sangat mudah di-parse dan luas. [Tes Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) dari Poolside menunjukkan model coding Amerika 118B-A8B yang sangat murah, sementara [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) memperbaiki banyak masalah no-tool milik S pada 225B-A23B.

Baris-baris Laguna S dan M.1 yang lebih lama berasal dari suite frozen dan tidak boleh disisipkan secara numerik ke tabel konsensus ini. Laguna XS berbeda: kami menjalankannya ulang pada payload `7182c21f` persis yang dipakai di sini, jadi posisi peringkat ketujuhnya langsung dapat dibandingkan. Enam bulan lalu, percakapan agen open-weight murah didominasi Qwen, MiniMax, Tencent, DeepSeek, StepFun, dan Z.ai. Thinking Machines dan Poolside kini memberi developer AS opsi yang dapat diunduh dan meyakinkan pada beberapa skala dengan pertukaran modalitas yang berbeda.

Celahnya menyempit. Celah itu **tidak tertutup**. Model open-weight Tiongkok memegang dua posisi pertama dan enam dari sembilan teratas, sementara Kimi memasok baris frontier multimodal open-weight terkuat. Tetapi Poolside kini punya model Amerika $0.073 yang duduk di antara MiniMax M3 dan Kimi K3 pada konsensus sesama eksak. Di pasar agen murah, itu akan sulit dibayangkan hanya beberapa generasi model yang lalu.

## Model frontier Tiongkok sedang menutup celah yang berbeda

Celah kedua berada antara lab Tiongkok dan API frontier tertutup AS yang terkemuka. Tes ini memasok tiga jenis bukti yang berbeda:

1. **Kimi K3 hampir menyamai reliabilitas dispatch Sonnet** dan sepakat dengan tool pertamanya pada 86% kasus sambil tetap open-weight dan multimodal.
2. **GLM-5.2 memimpin semua model dalam jumlah ideal-eksak**, menempati peringkat kelima dalam konsensus sesama, dan kini punya jalur rilis yang meyakinkan menuju visi—meskipun route OpenRouter yang diuji di sini hanya teks dan punya tiga kegagalan skema.
3. **DeepSeek V4 Flash dan HY3 mengubah kesepakatan perencana yang kuat menjadi inferensi berharga komoditas**, lagi-lagi dengan keterbatasan hanya teks.

Itu konvergensi, bukan ekuivalensi. Sonnet tetap punya jumlah nama tool ideal terbaik. Gemini adalah satu-satunya model dengan 100 panggilan valid dan menempati peringkat keempat; Grok cepat dan punya konsensus keluarga tool 79.7%. GPT-5.6 kurang terukur oleh desain satu-giliran ini dan berkinerja jauh lebih baik dalam pemakaian multi-langkah empiris kami. Visi, audio, trajektori computer-use, pemulihan coding, batas keamanan, prosa multibahasa, dan reliabilitas penyedia semuanya dapat membalikkan sebuah pilihan deployment.

Meski begitu, “model Tiongkok lebih murah tetapi jelas tertinggal satu tier” bukan lagi default yang berguna. Dalam perencanaan aksi pertama, route open-weight Tiongkok terkemuka adalah sesama dengan pertukaran modalitas dan serving yang berbeda. Kimi K3 dan GLM-5.2 membuat celah frontier tampak lebih sempit; DeepSeek dan HY3 membuat ekonominya lebih sulit bagi setiap kompetitor hosted.

## Apa yang akan kami deploy untuk setiap pekerjaan

| Kebutuhan deployment | Pilihan kami dari grup ini | Alasan |
| --- | --- | --- |
| Perencana teks-state hosted termurah | **DeepSeek V4 Flash** | Konsensus eksak tertinggi, median 1.56s, replay $0.050 |
| Alternatif teks-saja yang konservatif | **Tencent HY3** | Peringkat konsensus kedua, 41 tool ideal, skema bersih, daftar harga rendah |
| Reliabilitas dispatch multimodal tertutup | **Claude Sonnet 5** | 98 panggilan valid dan 47 pilihan tool ideal |
| Loop multimodal tertutup yang cepat | **Gemini 3.6 Flash** | 100 panggilan valid, peringkat konsensus keempat, median 1.96s, modalitas masukan luas |
| Frontier multimodal open-weight | **Kimi K3** | 97 panggilan valid, 44 tool ideal, kesepakatan tool 86% dengan Sonnet |
| Generalis value paling seimbang ala Claude | **MiniMax M3** | Gambar/video, konteks 1M, 23B aktif, latensi dan biaya teramati yang baik |
| Perencana teks/coding open-weight ringkas dari AS | **Poolside Laguna XS 2.1** | 33B/3B aktif, median 1.15s, replay $0.073, kuantisasi lokal |
| Visi open-weight di skala infrastruktur | **GLM-5.2 Vision NVFP4** | Graft visi yang benar-benar dirilis, tetapi butuh 4–8 GPU B200 dan tidak dinilai di sini |
| Route pratinjau dengan kemampuan audio | **Inkling Small** | Teks, gambar, dan audio dengan jejak MoE 276B-total/12B-aktif; weight menyusul |
| Route bervolume tinggi untuk diuji ulang dalam dua giliran | **GPT-5.6 Luna** | Daftar harga sangat rendah; aksi langsung sering masuk akal setelah observasi berhati-hati disingkirkan |
| Satu RTX 5090, privat dan offline | **Qwen 3.6 27B terkuantisasi** | Dense 27B, multimodal, deployment lokal praktis kelas 32GB |

Baris terakhir layak mendapat penekanan. **Qwen 3.6 27B tetap model terbaik dalam set ini untuk dijalankan pada mesin RTX 5090 konsumen.** Hasil Qwen baru ini memakai OpenRouter, bukan GPU lokal kami, jadi latensinya bukan perbandingan perangkat keras. Rekomendasi perangkat keras itu juga mengacu pada [run planner Qwen 3.6 27B NVFP4 lokal kami sebelumnya](/blog/qwen36-27b-nvfp4-planner-benchmark/), tempat model mencapai median 1.76 detik dengan tool terstruktur native.

Modelnya tidak sempurna. Baris full-suite hosted punya sembilan panggilan invalid-skema, dan model dense 27B membutuhkan kuantisasi kelas 4-bit, bukan BF16, untuk menyisakan ruang berguna di GPU 32GB bagi KV cache dan konkurensi. Tetapi tidak ada MoE 284B–2.8T di tabel ini yang menjadi alternatif satu-kartu yang realistis. Qwen melepaskan sedikit kualitas frontier hosted demi privasi, ketersediaan offline, biaya marjinal yang dapat diprediksi, multimodalitas, dan deployment yang benar-benar dapat dimiliki seorang individu.

## Kesimpulan akhir

Benchmark ini tidak menghasilkan satu pemenang universal. Ia menghasilkan peta yang jauh lebih menarik.

DeepSeek V4 Flash dan Tencent HY3 memimpin konsensus aksi pertama tanpa model rujukan, tetapi route yang mereka uji hanya teks. Claude Sonnet 5 tetap pemimpin tool ideal dengan biaya replay teramati tertinggi. Gemini 3.6 Flash berada di peringkat keempat dengan baris validitas 100 panggilan yang sempurna dan multimodalitas luas. GLM-5.2 kelima, memimpin aksi ideal-eksak, dan memperoleh keunggulan ekosistem besar dari graft Vision NVFP4 yang dirilis Baseten. Kimi K3 cukup dekat dengan Sonnet pada perilaku dispatch sehingga konvergensi frontier Tiongkok menjadi konkret, meskipun ia lebih lambat dan tidak murah di daftar harga. MiniMax M3 tetap generalis value multimodal ala Claude paling seimbang kami.

Perilaku tree-first yang berhati-hati dari GPT-5.6 menuntut tes dua giliran yang adil sebelum siapa pun menarik kesimpulan kapabilitas yang luas. Ini bukan basa-basi diplomatik: GPT-5.6 berkinerja sangat baik dalam pemakaian multi-langkah empiris kami, dan OpenAI secara eksplisit menganjurkan Responses API di atas Chat Completions untuk kecerdasan dan kinerja model reasoning yang lebih baik. Hasil aksi pertama mengidentifikasi ketidakcocokan kebijakan harness yang layak diuji, bukan vonis atas keluarga modelnya.

Kesimpulan geopolitiknya harus sama presisinya. **Ekosistem open-weight Amerika dan Tiongkok semakin dekat** karena Laguna XS kini menempati peringkat ketujuh sebagai perencana teks $0.073 dengan 33B/3B-aktif dan Inkling memasok keluasan multimodal. Ekosistem Tiongkok masih memimpin tabel perencana tertentu ini dan punya frontier multimodal open-weight yang lebih kuat. Pada saat yang sama, **lab-lab Tiongkok sedang menutup celah model frontier**: Kimi K3 mendekati reliabilitas aksi Sonnet, sementara GLM, DeepSeek, dan Tencent membuat perencanaan yang kuat menjadi jauh lebih murah. Baris peringkat keempat Gemini yang sangat baik dan konsensus keluarga tool Grok yang tinggi menunjukkan bahwa medan tertutup AS tidak diam saja.

Untuk sistem hosted, pilih berdasarkan modalitas, latensi, perilaku cache, dan reliabilitas tool—bukan kewarganegaraan atau satu angka benchmark. Untuk workstation konsumen, jawabannya lebih sederhana: **Qwen 3.6 27B tetap model paling meyakinkan di sini untuk satu RTX 5090.** Ia bukan route terbesar atau berpoin tertinggi. Ia adalah model yang kapabilitas, modalitas, kepemilikan, dan kebutuhan perangkat kerasnya bertemu di sebuah mesin yang benar-benar bisa ditaruh orang di bawah meja.

## Hasil mentah

Direktori hasil yang di-commit adalah:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Peringkat tanpa model rujukan yang diturunkan, total token, persentil latensi, dan jumlah biaya disimpan di:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Tidak ada body permintaan atau API key yang disimpan di file-file itu.

Tag: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
