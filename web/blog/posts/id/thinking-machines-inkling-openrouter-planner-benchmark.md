---
title: >
  Inkling membuat kebangkitan open-weight Amerika benar-benar multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Kami menguji Thinking Machines Inkling melalui OpenRouter pada benchmark browser-planner 100 kasus beku WebBrain, lalu memeriksa pemahaman gambar dan audionya.
excerpt: >
  Inkling menghasilkan 96 panggilan valid dan memilih alat ideal 45 kali, sambil mencapai 73% keselarasan dengan Sonnet. Penalaran maksimum tidak membantu—tetapi input gambar dan audio yang bekerja membuat rilis open-weight Amerika 975B ini luar biasa lengkap.
titleTag: >
  Inkling membuat kebangkitan open-weight Amerika benar-benar multimodal - Blog WebBrain
ogTitle: >
  Inkling membuat kebangkitan open-weight Amerika multimodal
ogDescription: >
  96 panggilan valid, 45 pemilihan alat ideal, 73% keselarasan Sonnet, plus probe gambar dan audio yang berhasil. Uji OpenRouter kami yang independen terhadap Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: planner beku, visi, dan uji audio
twitterDescription: >
  96 panggilan valid, 45 pemilihan alat ideal, dan 73% keselarasan Sonnet. Penalaran maksimum tidak memperbaiki hasil, tetapi keluasan modalitas Inkling adalah cerita sesungguhnya.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** adalah rilis open-weight Amerika yang berbeda jenisnya: 975B parameter total, 41B parameter aktif, lisensi Apache 2.0 yang permisif, dan input teks, gambar, dan audio native. Pada peluncurannya, ia tampak sebagai model open-weight AS terbesar berdasarkan jumlah parameter total, meskipun label itu bergantung pada bagaimana 'Amerika' dan 'terbuka' didefinisikan. Kami menjalankan rute OpenRouter melalui benchmark tindakan pertama 100 kasus beku WebBrain, mengulanginya dengan penalaran maksimum, dan menambahkan probe gambar dan audio kecil. Hasilnya bukan juara skor planner baru. Ini sesuatu yang lebih menarik: model yang sangat terparse dan luas yang biasanya mencapai keluarga alat yang tepat, menangani ketiga modalitas input yang diiklankan, dan membuat kebangkitan open-weight AS baru-baru ini terasa jauh kurang teoretis.
---

## Apa yang dirilis Thinking Machines

[Kartu model Inkling](https://thinkingmachines.ai/model-card/inkling/) menggambarkan model sparse mixture-of-experts 66 lapis dengan **975B parameter total dan 41B parameter aktif**. Setiap lapis mengaktifkan enam dari 256 ahli ter-route ditambah dua ahli bersama, dengan hibrida atensi lokal dan global.

| Spesifikasi Inkling | Nilai resmi |
| --- | ---: |
| Parameter total / aktif | 975B / 41B |
| Data pelatihan | 45T token |
| Modalitas input | Teks, gambar, audio |
| Modalitas output | Teks |
| Panjang konteks resmi | Hingga 1M token |
| Lisensi | Apache 2.0 |
| Persyaratan deployment BF16 | Minimal 2TB VRAM |
| Persyaratan deployment NVFP4 | Minimal 600GB VRAM |

Campuran prapelatihan 45T token juga menyertakan video, meskipun antarmuka yang dirilis menerima teks, gambar, dan audio alih-alih video. Di OpenRouter, rute yang tersedia mengekspos **524,288 token** konteks, bukan satu juta token penuh seperti di judul.

Ini adalah pembeda penting dari banyak rilis terbuka terbaru. Inkling bukan sekadar model teks dengan adapter visi di roadmap. [Pos peluncuran Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) dan API live mengekspos input gambar dan audio hari ini. Output audio tidak didukung; Inkling mendengarkan dan menjawab dalam teks.

## Profil benchmark resminya luas

Thinking Machines secara eksplisit mengatakan Inkling **bukan model terkuat di setiap benchmark**. Klaim mereka adalah keluasan: penalaran, coding, penggunaan komputer, penggunaan alat, visi, audio, dan kemampuan fine-tune dalam satu checkpoint open-weight.

Hasil berdiri terpilih dari kartu model resmi:

| Evaluasi resmi | Inkling |
| --- | ---: |
| Humanity's Last Exam, teks | 29.7 |
| Humanity's Last Exam, alat | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Angka-angka itu cukup kuat untuk membenarkan uji agen independen, tetapi tidak boleh tertukar dengan hasil kami. Thinking Machines mengevaluasi dengan `effort=0.99` dan `temperature=1.0`; trajektori coding bisa memakai hingga 256K token. WebBrain membekukan masalah tindakan pertama yang jauh lebih pendek dan deterministik.

## Apa yang kami uji

Kami memakai id model OpenRouter yang tepat:

```text
thinkingmachines/inkling
```

Rute itu mengiklankan input teks, gambar, dan audio, alat terstruktur, kontrol penalaran, dan jendela konteks 524,288 token. Pada waktu pengujian, [OpenRouter mencantumkan](https://openrouter.ai/thinkingmachines/inkling) satu penyedia pada:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Replay beku WebBrain berisi 100 instruksi browser, 41 alat yang tersedia, dan prompt sistem yang sama yang kami pakai dalam uji model lokal terbaru. Setiap model harus memilih tindakan pertamanya; ia tidak mendapat trajektori browsing penuh tempat ia bisa pulih dari pembukaan yang lemah.

Kami mempertahankan default harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Ini sengaja bukan reproduksi scaffold resmi Thinking Machines. Ini menjawab pertanyaan produk yang lebih sempit: **bisakah model yang di-host secara andal mendispatch tindakan browser pertama WebBrain?**

## Hasil beku: valid dan biasanya di keluarga alat yang tepat

| Metrik | Penalaran default | Penalaran maksimum |
| --- | ---: | ---: |
| Permintaan selesai | 100 / 100 | 100 / 100 |
| Kesalahan API | 0 | 0 |
| Panggilan terparse | 96 | 95 |
| Panggilan valid skema | 96 | 95 |
| Tindakan ideal persis | 16 | 18 |
| Nama alat ideal | **45** | 42 |
| Kecocokan nama alat Sonnet, semua kasus | **73%** | 72% |
| Kecocokan Sonnet, kasus penggunaan alat | **75.0%** | 72.8% |
| Latensi median | 1.27s | **1.23s** |
| Latensi P95 | 3.78s | **2.85s** |
| Waktu dinding, konkurensi 4 | 38.68s | 38.50s |
| Tagihan akun teramati | $0.282 | $0.307 |

Run default adalah hasil yang lebih baik. Penalaran maksimum menambah dua kecocokan persis, tetapi kehilangan satu panggilan terparse, tiga kecocokan nama alat ideal, satu kecocokan Sonnet, dan 2.2 poin persentase pada subsubset kasus penggunaan alat. Ia juga menghasilkan outlier kasus terburuk 7.84 detik.

Yang lebih mengungkap, penggunaan penalaran yang dilaporkan nyaris tidak bergerak: sekitar 4.55K token di seluruh run default dan 4.57K dengan `reasoning_effort=max`. Untuk tugas dispatch pendek ini, pengaturan effort maksimum OpenRouter tidak memunculkan lintasan yang lebih dalam secara bermakna—atau Inkling memang tidak membutuhkannya. Bagaimanapun, **menaikkan pemikiran bukan upgrade otomatis di sini**.

## Mengapa 45 alat ideal tetapi hanya 16 tindakan persis?

Metrik paling ketat kami membandingkan seluruh tindakan pertama, termasuk argumennya. Inkling sering memilih alat yang dimaksudkan sambil memilih URL, kueri, atau bentuk argumen yang berbeda. Itu menghasilkan hit nama alat yang berguna tanpa hit tindakan persis.

Distribusi default model juga menunjukkan bias praktis:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Itu prior agen browser yang masuk akal. Inkling sering memeriksa accessibility tree sebelum bertindak dan memakai alat khusus `clarify` ketika permintaan kurang spesifik.

Kasus ambiguitas memperlihatkan mengapa satu skor judul tidak bisa bercerita utuh. Inkling memilih nama alat ideal kami di tujuh dari delapan prompt ambigu, tetapi hanya cocok dengan nama alat Sonnet historis di dua. Dalam beberapa kasus itu, secara eksplisit meminta informasi yang hilang kepada pengguna adalah perilaku produk yang lebih disukai bahkan ketika berbeda dari trajektori referensi.

Kesimpulan kami karenanya lebih menguntungkan daripada angka 73% saja: **Inkling sangat mudah didispatch**. Kesalahan tindakan pertama yang tersisa lebih sering berupa perbedaan argumen dan kebijakan daripada sintaks alat yang rusak.

## Pemeriksaan konteks yang sengaja sempit

Pengguna meminta kami untuk tidak mengubah ini menjadi balapan model luas lainnya. Karena itu kami hanya menyertakan dua referensi lokal yang relevan: ThinkingCap, turunan INT4 Qwen 3.6 27B, dan Gemma 4 31B QAT.

| Metrik beku | Inkling via OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Terparse / valid | **96 / 96** | 91 / 91 | 95 / 95 |
| Tindakan ideal persis | 16 | **19** | **19** |
| Nama alat ideal | **45** | 35 | 37 |
| Kecocokan Sonnet, semua kasus | 73% | **77%** | **77%** |
| Kecocokan Sonnet, kasus alat | 75.0% | 76.1% | **78.3%** |
| Latensi median | 1.27s | 2.25s | **0.55s** |

Tabel ini **tidak membandingkan sesuatu yang setara**. Inkling adalah rute OpenRouter jarak jauh yang dikelola penyedia pada konkurensi empat. ThinkingCap dan Gemma berjalan lokal dengan kuantisasi berbeda, pada tingkat konkurensi berbeda, melalui vLLM; run Gemma yang lebih lama juga memakai jalur pemanggilan teks legacy alih-alih alat terstruktur native.

Poin berguna yang bisa diambil terbatas tetapi jelas. Inkling tidak mengalahkan kedua referensi lokal pada keselarasan Sonnet atau tindakan persis. Ia memimpin keduanya dalam jumlah panggilan valid dan pemilihan alat ideal. Keunggulannya bukan sapu bersih benchmark—ia adalah dispatch terstruktur yang andal dipadukan dengan cakupan modalitas dan konteks yang jauh lebih luas.

## Visi dan audio bekerja hari ini

Kami menambahkan dua pemeriksaan kapabilitas kecil di luar suite teks-saja beku. Ini adalah smoke test, bukan benchmark pengganti.

### Probe gambar

Kami mengirim tangkapan layar halaman masukan kata sandi dan meminta Inkling mendeskripsikan halaman serta mengidentifikasi keadaan pemblokir. Ia dengan benar mengekstrak pengidentifikasi akun, mengenali field kata sandi yang kosong, membaca kesalahan validasi, mengidentifikasi checkbox dan kontrol navigasi, dan menyimpulkan bahwa validasi kata sandi memblokir kemajuan.

Respons dimulai setelah 7.59 detik dan selesai dalam 9.98 detik. Rute itu melaporkan biaya sekitar **$0.0062** untuk permintaan gambar.

### Probe audio

Kami mensintesis pesan nonce lisan pendek yang berisi sebuah objek dan kode empat digit, mengirim WAV langsung ke OpenRouter, dan meminta jawaban satu baris yang kaku. Inkling mengembalikan:

```text
OBJECT=lantern; CODE=7429
```

Kode dan objek yang persis benar. Total latensi 1.85 detik, dengan biaya dilaporkan di bawah **$0.0005**. Ini hanya probe transkripsi-dan-instruksi yang bersih, tetapi ia memverifikasi bahwa rute produksi menerima dan memahami audio, bukan sekadar mengiklankannya.

Audio adalah pembeda nyata di sini. Baik skor planner beku kami maupun jumlah parameter tidak menangkap nilai dari satu model open-weight yang bisa memeriksa halaman, mendengarkan klip, bernalar, dan memanggil alat tanpa menyerahkan tugas ke beberapa model spesialis.

## Lanskap open-weight Amerika telah berubah

Untuk waktu yang lama, model terbuka terbaik yang murah dan berguna secara lokal dalam uji kami datang terutama dari lab-lab Tiongkok. Rilis AS terbaru akhirnya membuat pernyataan itu kurang absolut.

Model-model fokus coding Poolside adalah sinyal kuat pertama. [Uji Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) kami menemukan rute 118B-A8B yang sangat murah dengan perilaku planner yang kredibel. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) menskalakan formula itu ke 225B total dan 23B parameter aktif. [Uji Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) kami sebelumnya jauh kurang mengesankan, jadi ini bukan exercise melambai bendera: hasilnya tetap harus bertahan dari uji independen.

Inkling memperluas tren ke arah berbeda. Poolside kompak-saat-runtime, coding-first, dan teks-saja. Thinking Machines merilis generalis yang jauh lebih besar dengan pemahaman gambar dan audio. Ia terlalu besar untuk deployment workstation biasa, tetapi ia juga model open-weight Amerika paling lengkap yang pernah kami uji.

## Kekurangan yang penting

Keluasan Inkling tidak membuat tradeoff menghilang:

- **Deployment lokal berskala infrastruktur.** Minimal 2TB VRAM untuk BF16 atau 600GB untuk NVFP4 menempatkannya jauh di luar desktop, termasuk RTX 5090.
- **OpenRouter hanya punya satu rute penyedia.** Itu mengurangi redundansi routing dan membuat pengalaman hosted bergantung pada satu backend.
- **Audio hanya input.** Ia bisa memahami ucapan dan suara, tetapi tidak menghasilkan audio.
- **Batas satu juta token resmi bukan batas hosted.** OpenRouter mengekspos 524,288 token selama uji kami.
- **Penalaran maksimum tidak memperbaiki hasil beku.** Pengaturan default sedikit lebih kuat dan lebih murah.
- **Ini bukan skor tindakan pertama terbaik di arsip kami.** Kasus Inkling bertumpu pada kelengkapan dan dispatch alat yang andal, bukan mahkota benchmark.

Harga menarik dibandingkan model frontier hosted, tetapi tidak dalam kategori ultra-murah Poolside. Penggunaan output berat pada $4.05 per juta token bisa menumpuk. Prompt beku kami diuntungkan dari cache read sisi penyedia yang substansial; delta kredit akun aktual adalah $0.282 untuk default dan $0.307 untuk penalaran maksimum.

## Verdict

Inkling lulus uji yang paling penting untuk model seambisius ini: keluasan itu nyata.

Ia menyelesaikan setiap permintaan tanpa kesalahan API, menghasilkan 96 panggilan terstruktur valid, memilih alat ideal kami lebih sering daripada dua referensi lokal yang sempit, memahami tangkapan layar UI sungguhan, dan mendekode instruksi audio sintetis dengan benar. Menaikkan effort penalaran tidak membantu, dan keselarasan Sonnet 73% tidak membuatnya menjadi planner WebBrain terbaik.

Itu tetap peluncuran yang kuat. Kombinasi bobot Apache 2.0, 41B parameter aktif, konteks hosted setengah juta token, visi, audio, dan penggunaan alat yang solid adalah hal yang tidak biasa. Setelah rilis Laguna Poolside yang lebih kuat, Inkling adalah bukti lebih lanjut bahwa AI open-weight Amerika tidak lagi absen dari percakapan model serius.

Direktori hasil beku:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
