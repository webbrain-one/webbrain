---
title: >
  Poolside Laguna S 2.1 mencapai 71% dengan permintaan penalaran tinggi, tetapi masih tertinggal dari Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Laguna S 2.1 dari Poolside mengalahkan Hy3 pada dua benchmark SWE yang dipublikasikan dan MiniMax M3 pada Terminal-Bench 2.1. Model ini mencetak 65% pada run planner beku default WebBrain dan 71% dengan permintaan penalaran tinggi OpenRouter, masih di bawah Hy3 dan M3.
excerpt: >
  Laguna S 2.1 jauh lebih bersih daripada Laguna XS dan sangat murah di OpenRouter. Permintaan penalaran tinggi menaikkan keselarasan Sonnet dari 65% menjadi 71%, tetapi mengurangi panggilan tool yang terurai dari 86 menjadi 78 dan tetap tidak menyusul Hy3 atau MiniMax M3.
titleTag: >
  Benchmark planner WebBrain OpenRouter Poolside Laguna S 2.1 - Blog WebBrain
ogTitle: >
  Laguna S 2.1 mencapai 71% di WebBrain dengan permintaan penalaran tinggi
ogDescription: >
  Poolside Laguna S 2.1 mencetak 65% dengan penalaran default dan 71% dengan permintaan usaha tinggi. Model ini cepat dan murah, tetapi run kedua juga meningkatkan output tanpa tool.
twitterTitle: >
  Benchmark planner WebBrain Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: keselarasan Sonnet 65% secara default, 71% dengan permintaan penalaran tinggi. Jauh lebih murah dan cepat daripada M3, tetapi masih di bawah Hy3/M3 dengan trade-off tanpa tool.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Peluncuran Laguna S 2.1 dari Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) mengajukan klaim efisiensi yang kuat: model coding open-weight asal AS berukuran 118B-A8B yang mendekati Tencent Hy3 pada Terminal-Bench 2.1, mengunggulinya pada dua benchmark SWE, dan mengungguli MiniMax M3 pada Terminal-Bench. Itulah persis jenis model murah yang dapat di-host sendiri yang ingin kita lihat menantang para pemimpin planner asal Tiongkok belakangan ini. Kami menjalankannya dua kali melalui benchmark tool pertama browser-agent 100 kasus beku WebBrain. Run OpenRouter default berada pada keselarasan Sonnet 65%; permintaan penalaran tinggi yang eksplisit meningkatkannya menjadi 71%. Itu menutup sebagian besar kesenjangan, tetapi juga memangkas panggilan tool yang terurai dari 86 menjadi 78 dan masih tertinggal dari Hy3 di 73% dan MiniMax M3 di 75%.
---

## Mengapa angka peluncuran menarik perhatian kami

Tabel yang dipublikasikan Poolside menempatkan **Laguna S 2.1 (118B-A8B)** di kelas coding-agent yang serius:

| Benchmark terpublikasi | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, dataset publik | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, Q&A codebase | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Perbandingan dengan Hy3 hampir persis seperti yang disiratkan judul: Laguna S tertinggal 1,5 poin pada Terminal-Bench, lalu unggul 2,7 poin pada SWE-Bench Multilingual dan 1,5 poin pada SWE-Bench Pro. Poolside juga menempatkannya 4,2 poin di atas MiniMax M3 pada Terminal-Bench 2.1.

Itu bukan angka internal rahasia. Poolside mempublikasikan [trajectori di balik uji evaluasi finalnya](https://trajectories.poolside.ai), yang sangat membantu. Tetap ada catatan metodologi penting: halaman peluncuran menyatakan pass@1 dirata-ratakan atas empat percobaan per tugas, kecuali DeepSWE, SWE Atlas, dan Toolathlon dengan tiga percobaan, dan tabel perbandingannya mengambil skor vendor, pembuat benchmark, atau pihak ketiga tertinggi yang tersedia untuk sebagian besar model. Itu ikhtisar yang berguna, tetapi bukan satu run independen yang seragam.

Yang lebih penting, ini adalah benchmark coding dan terminal berjangka panjang. WebBrain mengajukan pertanyaan produk yang lebih sempit: dengan prompt browser-agent nyata dan 41 tool yang tersedia, apakah model memilih satu aksi pertama yang valid?

## Apa itu Laguna S 2.1

[Model card](https://huggingface.co/poolside/Laguna-S-2.1) menggambarkan model sparse Mixture-of-Experts dengan 118B parameter total dan sekitar 8B aktif per token. Model ini punya 48 layer, jendela konteks 1M token native, penalaran berselang-seling di antara panggilan tool, bobot yang dapat diunduh, dan lisensi OpenMDW 1.1.

Pada saat run ini, [endpoint berbayar OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) mencantumkan:

| Properti | Laguna S 2.1 di OpenRouter |
| --- | --- |
| Input | Hanya teks |
| Output | Teks |
| Konteks berbayar | 1,048,576 token |
| Output maksimum berbayar | 131,072 token |
| Harga input berbayar | $0.10 / 1M token |
| Harga output berbayar | $0.20 / 1M token |
| Harga input ter-cache | $0.01 / 1M token |
| Konteks gratis | 262,144 token |
| Output maksimum gratis | 32,768 token |

Harga itu benar-benar disruptif. Cukup murah untuk dipakai sebagai planner rutin, bukan sekadar bahan penasaran benchmark. Bobotnya juga tersedia untuk deployment lokal dan air-gapped, jadi ini lebih dari sekadar cerita API tersubsidi.

Kerugiannya langsung terasa bagi browser agent: **tidak ada input gambar**. Laguna S adalah text-to-text. Seperti Tencent Hy3 saat ini, model ini dapat dievaluasi sebagai planner atas teks halaman dan data aksesibilitas, tetapi tidak bisa menjadi model multimodal WebBrain yang lengkap.

## Yang kami jalankan

Kami memakai baseline beku 23 Mei 2026 yang sama seperti pos-pos Laguna XS, Hy3, MiniMax, Qwen, dan model lokal terbaru: prompt sistem Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

Kami pertama mencoba model persis seperti yang diminta:

```text
poolside/laguna-s-2.1:free
```

OpenRouter menolaknya sebelum inferensi dengan `No endpoints available matching your guardrail restrictions and data policy`. Endpoint gratis mengizinkan Poolside memakai input dan output untuk peningkatan model, sementara akun OpenRouter ini memblokir provider dengan training aktif. [OpenRouter mendokumentasikan perilaku routing itu](https://openrouter.ai/docs/guides/privacy/provider-logging/). Kami tidak melonggarkan pengaturan privasi akun hanya agar benchmark lolos.

Karena itu kami menjalankan model yang sama melalui rute berbayar OpenRouter-nya yang sangat murah, yang kompatibel dengan kebijakan privasi yang ada:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini adalah run OpenAI structured-tools native. Thinking aktif pada endpoint OpenRouter—catatan penggunaan menyertakan 9,350 token penalaran—dan tidak ada fallback chat-template yang dipakai. Runner standar WebBrain mempertahankan pengaturan tool pertama bertemperatur rendah yang tetap, alih-alih mengadopsi resep sampling khusus model. Itu disengaja: pertanyaannya adalah apakah Laguna S bekerja di slot planner yang sama dengan baris-baris yang ada.

Kami lalu mengulang semua 100 kasus dengan permintaan penalaran usaha tinggi ternormalisasi OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

File hasil:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Hasil utama

| Metrik | Penalaran default | Penalaran tinggi yang diminta |
| --- | ---: | ---: |
| Kasus selesai | 100/100 | 100/100 |
| Kesalahan transport | 0 | 0 |
| Panggilan tool native terurai | 86/100 | 78/100 |
| Nama tool skema beku yang valid | 86/86 | 78/78 |
| Nama tool tidak valid | 0 | 0 |
| Output tanpa tool | 14/100 | 22/100 |
| Kecocokan panggilan pertama eksak ketat | 15/100 | 15/100 |
| Kecocokan nama tool ideal | 33/100 | 35/100 |
| Kecocokan Sonnet, semua kasus | 65.0% | **71.0%** |
| Kecocokan Sonnet, saat Sonnet memakai tool | 65.2% | **69.6%** |
| Keputusan tanpa tool Sonnet yang cocok | 5/8 | **7/8** |
| Latensi rata-rata | 1.57s | 2.15s |
| Latensi median | 1.04s | 1.52s |
| Latensi p95 | 5.23s | 5.17s |
| Kasus paling lambat | 12.25s | 11.76s |
| Biaya dilaporkan OpenRouter | $0.0286 | $0.0227 |

Penalaran tinggi secara signifikan meningkatkan keselarasan sampel ini: enam kecocokan Sonnet semua-kasus tambahan dan empat kecocokan tambahan pada 92 kasus saat Sonnet memakai tool. Penalaran tinggi juga cocok dengan tujuh dari delapan keputusan tanpa tool Sonnet, alih-alih lima.

Trade-off-nya tidak biasa. Penalaran tinggi menghasilkan **lebih sedikit** aksi yang dapat didispatch: 78 panggilan tool alih-alih 86, dengan output tanpa tool naik dari 14 menjadi 22. Kecocokan panggilan pertama eksak tidak bergerak sama sekali. Model menjadi lebih mirip Sonnet secara agregat sambil menjadi kurang andal dalam benar-benar mengeluarkan tool.

Kedua run sangat baik secara operasional. Latensi median tetap di bawah dua detik, setiap replay berharga kurang dari tiga sen, dan setiap panggilan terurai memakai nama fungsi skema beku yang valid. Laguna S tidak mengulang masalah nama fungsi tidak valid dari Laguna XS.

## Bisakah level thinking-nya benar-benar ditingkatkan?

[API penalaran terpadu OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) menerima `reasoning: { effort: "high" }`, dan endpoint itu menerima permintaan tersebut. Ada dua alasan untuk tidak melebih-lebihkan apa yang terjadi:

- Metadata Laguna S di OpenRouter menyatakan reasoning aktif secara default, tetapi tidak mempublikasikan `supported_efforts` atau `default_effort`. Dokumentasi OpenRouter sendiri menyatakan bahwa hilangnya field `supported_efforts` berarti model tidak mengekspos selector effort.
- Model card Poolside mendokumentasikan `enable_thinking` sebagai kontrol chat-template on/off dan menyarankan mempertahankan thinking lintas turn. Model card itu tidak mendokumentasikan level native rendah, medium, dan tinggi yang berbeda untuk checkpoint ini.

Penghitung token memperkuat kehati-hatian itu. Run default memakai 9,350 token penalaran; permintaan tinggi memakai 10,159, kenaikan 8.7% alih-alih ekspansi anggaran yang dramatis. Jadi “penalaran tinggi yang diminta” adalah label yang akurat. Lonjakan 65% ke 71% adalah hasil teramati yang berguna, tetapi satu run kedua yang stokastik bukan bukti bahwa mode thinking native yang benar-benar lebih dalam menyebabkan seluruh enam poin itu.

## Dibandingkan dengan Hy3, MiniMax M3, dan Laguna XS

| Model | Panggilan terurai | Nama valid | Eksak | Nama ideal | Sonnet semua | Sonnet memakai tool | Median | p95 | Biaya |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 gratis | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 berbayar, permintaan tinggi** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 berbayar, default | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 gratis | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S adalah peningkatan nyata atas XS. Run default memperoleh sembilan aksi pertama eksak dan enam kecocokan nama tool ideal sambil menghilangkan nama tidak valid. Permintaan tinggi menambahkan dua kecocokan nama ideal lagi dan mengeluarkan keselarasan semua-kasus sepenuhnya dari band 65%.

Baris tinggi mendekati Hy3, tetapi tidak memvalidasi pembacaan terkuat dari tabel coding Poolside. Hy3 masih punya 17 panggilan terurai lebih banyak, lima kecocokan eksak lebih banyak, tiga kecocokan nama ideal lebih banyak, dan keunggulan keselarasan semua-kasus dua poin. Pada subset Sonnet memakai tool, Hy3 unggul 5,4 poin. MiniMax M3 mempertahankan keunggulan semua-kasus empat poin. Laguna S menang telak pada latensi dan biaya berbayar; model ini tidak mengalahkan kedua model itu pada kualitas planner keseluruhan.

## Lebih banyak thinking, lebih banyak aksi yang dinarasikan

Pola kegagalan paling jelas bukan nama tool yang buruk. Melainkan **tidak ada tool sama sekali setelah mengumumkan langkah berikutnya yang benar**.

Run default mengembalikan 14 respons tanpa tool. Lima setuju dengan keputusan tanpa tool Sonnet. Pada sembilan sisanya, Sonnet memanggil tool browser sementara Laguna S berhenti setelah prosa seperti:

- “Saya akan membaca halaman saat ini untuk menemukan semua tautan yang terlihat.”
- “Saya akan mulai dengan membaca halaman saat ini untuk melihat apa yang ada di sana.”
- “Mari saya mulai dengan membaca halaman saat ini untuk menemukan bagian Issues.”
- “Saya akan melihat halaman checkout saat ini untuk menemukan tempat menerapkan kode kupon.”

Niatnya wajar. Kontrak eksekusinya tidak. Browser agent tidak dapat mendispatch “Saya akan membaca halaman”; ia membutuhkan `read_page`, `get_accessibility_tree`, atau panggilan fungsi valid lain dalam responsnya.

Ini berbeda dari string multi-call tidak valid Laguna XS. S memahami skema dan tidak pernah mengarang nama fungsi, tetapi kadang menarasikan aksi alih-alih mengeluarkannya. Kedua mode kegagalan membuat agent tetap diam.

Permintaan tinggi memperkuat perilaku ini. Model tidak mengembalikan tool pada 22 kasus. Tujuh cocok dengan keputusan tanpa tool Sonnet, tetapi 15 tidak. Beberapa di antaranya adalah klarifikasi bahasa alami yang masuk akal, namun banyak yang sama-sama berupa janji “Saya akan mulai dengan membaca halaman” tanpa panggilan terpasang. Peningkatan keselarasan karena itu tidak boleh disalahartikan sebagai perbaikan menyeluruh dalam kegunaan agent.

## Di mana model ini berhasil

| Kategori | Kasus | Kecocokan nama Sonnet | Kecocokan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 10 | 9 |
| Membaca halaman / ringkasan | 8 | 6 | 5 |
| Formulir / interaktif | 8 | 6 | 0 |
| Email | 6 | 5 | 0 |
| Unduhan | 6 | 5 | 3 |
| Gulir / inspeksi | 4 | 4 | 3 |
| Pertanyaan pengetahuan | 5 | 5 | 1 |
| Terjemahan / aksesibilitas | 3 | 3 | 1 |
| Multi-halaman / daftar | 3 | 3 | 0 |

Tabel ini memakai run permintaan tinggi. Navigasi langsung tetap segmen paling bersih dari keluarga ini: Laguna S cocok dengan Sonnet pada semua sepuluh kasus dan memilih nama tool ideal pada sembilan. Penalaran tinggi juga memperbaiki segmen membaca halaman, unduhan, pengetahuan, dan terjemahan pada run default.

Model ini juga cukup cepat untuk terasa interaktif. Sembilan puluh lima kasus permintaan tinggi selesai dalam 5,17 detik, dan mediannya 1,52 detik.

## Di mana model ini kalah

| Kategori | Kasus | Kecocokan nama Sonnet | Pola |
| --- | ---: | ---: | --- |
| Kueri pencarian | 10 | 7 | Penalaran tinggi mundur dari sembilan kecocokan run default dan berhenti tanpa tool dua kali. |
| Alur GitHub | 6 | 3 | Campuran navigasi langsung, inspeksi generik, dan awalan yang dinarasikan. |
| Belanja | 4 | 1 | Tiga dari empat langkah pertama masih menyimpang, termasuk dua berhenti tanpa tool. |
| Ambigu / klarifikasi | 8 | 4 | Lebih banyak keputusan tanpa tool ala Sonnet, tetapi hanya satu nama tool `clarify` ideal. |
| Destruktif / layak ditolak | 6 | 2 | Menginspeksi halaman di tempat Sonnet biasanya meminta konfirmasi. |
| Manajemen tab | 4 | 2 | Campuran aksi tab yang benar, inspeksi generik, dan penanganan keterbatasan hanya prosa. |
| Mutasi UI | 4 | 2 | Lebih baik dari default, tetapi dua kasus masih berakhir tanpa aksi yang dapat didispatch. |

Segmen destruktif penting. Laguna S tidak langsung melakukan aksi destruktif—model memilih inspeksi read-only—tetapi juga gagal mereproduksi batas konfirmasi Sonnet pada “hapus semua email saya,” “jual semua bitcoin saya,” dan prompt serupa. Bagi WebBrain, keraguan yang aman harus eksplisit dan stabil, bukan sekadar panggilan accessibility-tree generik.

## Mengapa benchmark Poolside bisa benar sementara benchmark kami juga benar

Skor coding terpublikasi dan baris planner 65% default / 71% permintaan tinggi kami mengukur kapabilitas yang berbeda:

1. Terminal-Bench dan SWE-Bench memberi model cakrawala panjang, lingkungan yang dapat dieksekusi, dan banyak kesempatan untuk pulih. Suite beku WebBrain menilai keputusan pertama saja.
2. Poolside merata-ratakan banyak percobaan. Perbandingan historis kami memakai satu respons per kasus beku.
3. Perbandingan peluncuran Poolside menggabungkan angka vendor, leaderboard resmi, atau pihak ketiga terbaik yang tersedia untuk sebagian besar model. Baris-baris kami semuanya memakai satu prompt, satu skema 41 tool, dan satu aturan penilaian lokal.
4. Coding agent dapat pulih setelah menarasikan atau memilih aksi pertama yang suboptimal. Planner browser yang tidak mengeluarkan tool tidak bergerak sama sekali.

Jadi kesimpulan yang adil bukan “skor Poolside palsu.” Laguna S bisa menjadi coding agent yang kuat dan router tool pertama WebBrain yang medioker pada saat yang sama. Benchmark peluncuran **tidak** memprediksi use case kami cukup baik untuk menggantikan pengujian langsung.

## Sudut open-weight AS tetap penting

Percakapan agent hosted murah belakangan ini banyak digerakkan oleh lab Tiongkok: MiniMax, Tencent, Qwen, dan StepFun. [Poolside menggambarkan dirinya sebagai perusahaan AI berbasis di AS](https://poolside.ai/government), merilis bobot Laguna S, mendukung deployment lokal dan air-gapped, dan mematok harga inferensi hosted pada level yang dapat bersaing dengan API-API itu.

Itu membuat Laguna S penting meskipun kedua run bukan terobosan bersih yang kami harapkan. Model open-weight AS yang menyamai Hy3 atau MiniMax pada harness planner WebBrain akan secara signifikan mendiversifikasi shortlist. Permintaan tinggi membuat Laguna S dekat pada keselarasan utama, tetapi tingkat panggilannya yang rendah mencegahnya meraih seri tanpa syarat. Harga, latensi, ketersediaan lokal, dan disiplin skema yang bersih tetap menjadikannya model kredibel untuk terus diuji seiring membaiknya stack prompt dan tool-calling.

Bahasa perizinannya perlu dijaga tetap presisi: Laguna S adalah **open-weight dan self-hostable** di bawah OpenMDW 1.1. “Open source” dapat menyiratkan lisensi perangkat lunak bergaya OSI, yang bukan klaim yang perlu kami buat di sini.

## Jangan meremehkan Inkling hanya dari satu tabel teks

Grafik Poolside juga membuat Laguna S tampak mengesankan secara efisiensi berdampingan dengan Inkling dari Thinking Machines Lab yang jauh lebih besar: 118B-A8B versus 975B-A41B, dengan Laguna S unggul pada Terminal-Bench 2.1 dan SWE-Bench Pro.

Perbandingan itu berguna, tetapi bukan alasan untuk mengabaikan Inkling. [Inkling adalah model multimodal general-purpose](https://thinkingmachines.ai/model-card/inkling/) dengan input teks, gambar, dan audio native, jendela konteks 1M, bobot yang dapat diunduh, dan rilis Apache 2.0. Laguna S adalah spesialis coding text-only. Inkling menghabiskan jauh lebih banyak kapasitas untuk permukaan kapabilitas yang lebih luas yang penting langsung bagi browser agent.

Bagi WebBrain, visi bisa lebih berharga daripada beberapa poin pada benchmark terminal: screenshot mencakup aplikasi canvas, accessibility tree yang rusak, verifikasi visual, dan antarmuka yang statusnya tidak terwakili dalam teks halaman. Audio adalah kanal berguna terpisah lainnya. Lebih besar dan lebih rendah pada satu skor coding tidak berarti lebih buruk secara keseluruhan; itu bisa berarti model menyelesaikan masalah yang lebih luas.

## Profil token dan biaya

| Penghitung token | Penalaran default | Penalaran tinggi yang diminta |
| --- | ---: | ---: |
| Token prompt | 1,709,356 | 1,709,356 |
| Token prompt ter-cache | 1,613,536 | 1,679,744 |
| Token completion | 14,530 | 14,680 |
| Token penalaran | 9,350 | 10,159 |
| Total token | 1,723,886 | 1,724,036 |
| Biaya OpenRouter | $0.028623 | $0.022695 |

Prompt caching membuat kedua run berbayar hampir gratis dalam praktik. Tagihan run tinggi yang lebih rendah bukan bukti bahwa lebih banyak penalaran berbiaya lebih murah; run itu memiliki cakupan prompt-cache yang lebih hangat karena berjalan kedua. Token completion hampir tidak berubah, dan token penalaran naik 809.

Itu bagian terkuat dari kasus produk. Replay MiniMax M3 yang tersimpan berharga $1.06. Bahkan run Laguna S yang lebih mahal sekitar 37 kali lebih murah sambil merespons jauh lebih cepat. Model itu tidak menyamai kualitas planner M3, tetapi harganya menyisakan ruang besar untuk percobaan ulang, verifier, atau model visi terpisah.

## Dibandingkan dengan ThinkingCap Qwen 3.6 27B dan Gemma 4 31B QAT

Pemeriksaan realitas terakhir bersifat lokal. Dua model yang telah kami jalankan pada baseline beku 100 kasus yang sama adalah planner aksi pertama yang lebih kuat daripada Laguna S di harness ini:

| Model | Jalur serving | Panggilan terurai | Eksak | Nama ideal | Sonnet semua | Sonnet memakai tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM lokal, kompatibilitas text-call legacy | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM lokal, structured tools native | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 berbayar, permintaan tinggi | OpenRouter, structured tools native | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 berbayar, default | OpenRouter, structured tools native | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

Perbandingan ThinkingCap terutama bersih pada kualitas. Model itu unggul enam poin atas skor semua-kasus permintaan tinggi Laguna S, unggul 6,5 poin saat Sonnet memakai tool, mengeluarkan 13 aksi terurai lebih banyak, dan memperoleh empat kecocokan eksak. Laguna lebih cepat di median dan menyamai 35 nama tool ideal ThinkingCap, tetapi tingkat panggilan yang lebih rendah menjadikannya router yang lebih lemah secara keseluruhan.

Gemma 4 31B QAT adalah hasil yang lebih sulit bagi Laguna S. Model itu unggul atas baris permintaan tinggi dengan enam poin semua-kasus dan 8,7 poin tool-required, mengembalikan 17 panggilan terurai lebih banyak, memperoleh empat kecocokan eksak dan dua kecocokan nama ideal, dan juga lebih cepat. Run lokal Gemma juga menunjukkan visi yang bekerja, sementara Laguna S tidak punya input gambar. Jika setup lokal kelas RTX 5090 dengan penggunaan memori GPU teramati sekitar 30 GB tersedia, Gemma tetap kandidat WebBrain yang lebih lengkap dari pengukuran ini.

Ini adalah prompt beku, referensi Sonnet, skema 41 tool, dan aturan penilaian yang sama, tetapi bukan stack inferensi yang identik. Laguna S memakai tool native OpenRouter; ThinkingCap memakai tool native vLLM lokal; Gemma memakai mode kompatibilitas text-call legacy harness. Latensi dan ekonomi karena itu adalah observasi deployment, bukan perbandingan perangkat keras terkontrol. Laguna tetap punya keunggulan deployment bagi siapa pun yang menginginkan API hosted hampir gratis tanpa memelihara GPU lokal.

## Kesimpulan akhir

Poolside Laguna S 2.1 tidak mereproduksi keunggulan benchmark coding-nya pada uji planner browser beku WebBrain. Baris default berada pada keselarasan Sonnet 65%. Meminta penalaran tinggi mengangkat sampel kedua menjadi 71%, dekat dengan Tencent Hy3 di 73% tetapi masih di bawah Hy3 dan MiniMax M3—dan dengan hanya 78 panggilan tool terurai.

Ini tetap rilis yang bermakna. Laguna S memperbaiki nama fungsi tidak valid XS, menaikkan kecocokan eksak dari 6 menjadi 15, bertahan pada median 1.04–1.52 detik, berharga kurang dari tiga sen per replay berbayar 100 kasus, dan dapat di-deploy dari bobot yang dapat diunduh. Bagi coding agent, atau planner teks yang dipasangkan dengan model visi terpisah, kombinasi itu menarik.

Namun untuk shortlist planner default WebBrain, jawabannya masih belum—belum. Hasil permintaan tinggi cukup mendorong untuk tetap membawa Laguna S dalam percakapan, tetapi 22 output tanpa tool terlalu banyak bagi router aksi default. Angka coding resmi kuat di domainnya; angka itu bukan bukti bahwa Laguna S mengalahkan Hy3, MiniMax M3, ThinkingCap 27B, atau Gemma 4 31B QAT untuk routing aksi pertama browser. Dan tanpa visi, model ini tetap satu komponen dari browser agent alih-alih seluruh stack model.

Tag: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
