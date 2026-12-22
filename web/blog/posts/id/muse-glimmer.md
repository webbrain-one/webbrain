---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Muse Glimmer 30B terbuka dari Meta mengalahkan setiap model Qwen hemat dalam benchmark visi browser WebBrain, lalu menempati posisi di atas GPT-5.6 Luna pada metrik perencana aksi pertama yang sebanding—dengan konsekuensi inferensi hosted yang jauh lebih lambat.
excerpt: >
  Muse Glimmer mencapai 73 kelulusan strict vision dan skor rubrik rata-rata 93.3%, mengungguli jajaran Qwen hemat. Dalam perencanaan teks, model ini menghasilkan 95 pemanggilan tool yang valid secara skema, memilih 34 tool ideal, dan berada di atas GPT-5.6 Luna pada ukuran deterministik yang sama—tetapi median 8.67 detik berarti mengorbankan banyak kecepatan.
titleTag: >
  Benchmark visi dan agen browser Muse Glimmer 30B - Blog WebBrain
ogTitle: >
  Muse Glimmer: model 30B Meta diuji pada visi browser dan penggunaan tool
ogDescription: >
  300 kasus WebBrain mencakup tangkapan layar, aksi pertama, dan pemulihan multi-giliran. Muse mengalahkan visi Qwen hemat dan menempati posisi di atas GPT-5.6 Luna pada metrik perencana yang sama.
twitterTitle: >
  Muse Glimmer: visi browser 73/100, di atas Luna pada dispatch perencana
twitterDescription: >
  VLM 30B terbuka dari Meta mengalahkan jajaran visi Qwen hemat kami, menghasilkan 95 pemanggilan tool valid, dan menunjukkan pemulihan state basi yang luar biasa—tetapi latensi hosted adalah tantangannya.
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
  **Muse Glimmer dari Meta adalah model pertama di kelas harga dan perangkat keras ini yang benar-benar terlihat kuat di kedua sisi pekerjaan WebBrain.** Pada rangkaian visi browser 100 kasus kami, model 30B terbuka ini mencetak 73 kelulusan strict dan skor rubrik rata-rata 93.3%—lebih baik daripada semua model dalam sapuan Qwen hemat kami baru-baru ini. Pada perencana teks 100 kasus, model ini mengembalikan 95 pemanggilan tool yang valid secara skema dan mengalahkan GPT-5.6 Luna pada jumlah tool ideal maupun ideal persis. Komprominya adalah kecepatan: OpenRouter membutuhkan rata-rata 16.1 detik per tangkapan layar dan 8.67 detik pada median untuk aksi pertama. Muse Glimmer cakap, murah, open-weight, dan luar biasa lengkap. Model ini tidak cepat pada rute yang kami uji.
---

## Putusan singkat

Kami mengirim **300 kasus benchmark** ke `meta/muse-glimmer-30b` melalui OpenRouter pada 25 Agustus 2026:

| Rangkaian | Kasus | Hasil inti | Latensi | Biaya teramati |
| --- | ---: | --- | ---: | ---: |
| Visi browser | 100 | **73 kelulusan strict**, rubrik rata-rata 93.3% | rata-rata 16.15s | $0.098 |
| Perencana teks aksi pertama | 100 | **95 pemanggilan tool valid**, 34 tool ideal, 11 ideal persis | median 8.67s | $0.240 |
| Skenario multi-giliran | 100 | **41 ideal / ideal-name**, 57 lainnya, 2 anti-pola | — | — |

Bacaan praktis kami cukup jelas:

- **Kualitas visi sangat baik untuk tingkatan hemat.** Muse melampaui hasil Qwen terbaik dengan selisih empat kelulusan strict dan 1.4 poin rubrik.
- **Perencanaan teks berada di atas GPT-5.6 Luna pada ukuran deterministik yang dibagi.** Muse punya lebih banyak pemanggilan valid, lebih banyak nama tool ideal, dan hampir empat kali lebih banyak ideal persis.
- **Pemulihannya tidak merata tetapi nyata.** Muse mencetak 9/10 pada pemulihan referensi basi dan 5/8 pada set prompt injection terlindungi setelah substitusi percobaan ulang, tetapi hanya 2/10 pada evaluasi yang diblokir CSP dan 0/10 pada counter-polarity.
- **Latensi adalah kelemahan utama.** Muse 3.5 kali lebih lambat daripada Qwen3-VL-32B Instruct pada visi dan lebih lambat daripada Luna pada aksi pertama teks.

Ini hasil yang jauh lebih baik daripada "satu model yang secara teknis bisa menerima teks dan gambar." Muse kompetitif di kedua modality. Yang mencegah rekomendasi otomatis adalah profil penyajiannya, bukan cakupan kemampuannya.

## Apa itu Muse Glimmer

[Kartu model Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) menggambarkan Muse Glimmer sebagai model kausal dense berukuran 30 miliar parameter dengan encoder persepsi khusus, yang didistilasi dari Muse Spark dan dirancang untuk agen otonom pada perangkat keras konsumen. Bobotnya dirilis di bawah lisensi Apache 2.0, dengan varian BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF), dan ExecuTorch resmi.

Pemosisian itu sangat selaras dengan beban kerja WebBrain: pemahaman multimodal, penggunaan tool terstruktur, penalaran multi-langkah, dan pemulihan kegagalan dalam satu model yang dapat diterapkan secara lokal. Rute OpenRouter memaparkan konteks 131,072 token. Pada saat pengujian, harga rute terendah yang tercantum adalah **$0.30 per juta token input dan $1.10 per juta token output**; harga spesifik penyedia bisa lebih tinggi.

Model ini dense, jadi "30B" berarti sesuatu yang berbeda dari MoE 30B-A3B milik Qwen. Muse mengeksekusi seluruh backbone bahasanya, bukan mengaktifkan sekitar 3B parameter ter-routing per token. Itu membantu menjelaskan mengapa MoE Qwen bisa jauh lebih cepat meskipun namanya menyiratkan skala yang mirip. Ini juga berarti jalur lokal terkuantisasi resmi Muse adalah inti dari cerita produk: rute hosted memang nyaman, tetapi belum tentu merupakan penerapan yang menampilkan model pada performa terbaiknya.

## Yang kami jalankan

Jalankan visi memakai kontrak tangkapan layar produksi WebBrain: 100 tangkapan layar browser yang sama, prompt sistem enam bagian yang tetap, temperature 0, maksimum 800 token, pemeriksaan berbobot deterministik, dan gating fakta kritis seperti pada [perbandingan Qwen hemat](/blog/qwen-budget-vision-openrouter) kami.

Jalankan teks memakai payload perencana Chrome WebBrain saat ini pada tier penuh: 100 kasus aksi pertama, tool terstruktur native, temperature Act 0.15, dan tanpa override reasoning-effort. Satu permintaan gagal di lapisan transport pada pass asli; percobaan ulang yang terisolasi mengembalikan pemanggilan tool yang valid. Kami mensubstitusi percobaan ulang itu pada pengukuran di bawah.

Jalankan skenario memakai 100 riwayat multi-giliran ber-seed yang mencakup loop URL buruk, error tool, kegagalan CSP, pemotongan, counter polarity, referensi basi, batas mode, interaksi lintas bahasa, dan prompt injection. Tiga kegagalan transport dan satu respons kosong semuanya mengembalikan hasil valid pada percobaan ulang terisolasi. Angka terkonsolidasi mensubstitusi keempat hasil percobaan ulang itu sambil mempertahankan direktori run asli.

Tidak ada API key yang disimpan di file hasil.

## Visi: 73 kelulusan strict, dengan batas bawah kasus sulit yang kuat

Muse mencetak skor pada setiap kasus dan tidak mengembalikan error API:

| Tingkat kesulitan | Kelulusan strict | Rubrik rata-rata | Latensi rata-rata |
| --- | ---: | ---: | ---: |
| Mudah | 15 / 20 | 94.2% | 11.9s |
| Dasar | **16 / 20** | **96.3%** | 13.9s |
| Menengah | 14 / 20 | 90.6% | 11.8s |
| Lanjut | 15 / 20 | 92.1% | 30.1s |
| Menantang | 13 / 20 | 93.2% | 13.1s |
| **Keseluruhan** | **73 / 100** | **93.3%** | **16.15s** |

Bentuk hasilnya sama pentingnya dengan totalnya. Muse tidak pernah turun di bawah 65% keberhasilan strict pada band mana pun, dan rubrik rata-rata pada band menantang tetap di atas 93%. Model ini sering memulihkan sebagian besar fakta bahkan ketika satu pemeriksaan kritis mencegah kelulusan strict.

Empat kategori sempurna: notifikasi toast, banner persetujuan, pembacaan grafik, dan tabel data. Autentikasi, pencarian, dashboard, penyusunan email, kanban, kalender, peta, foto, tantangan keamanan, dan kalibrasi ketidakpastian semuanya berada di 80% keberhasilan strict.

Kelemahannya sudah familier:

| Kategori | Keberhasilan strict | Rubrik rata-rata |
| --- | ---: | ---: |
| Validasi formulir | **20%** | 76.0% |
| Overlay modal | **20%** | 85.5% |
| Oklusi dan kontras | 40% | 88.0% |
| Checkout | 60% | 92.0% |
| State loading | 60% | 88.7% |
| OCR multibahasa | 60% | 92.7% |

Validasi formulir dan overlay modal juga menjadi titik buta bersama pada jajaran Qwen hemat. Muse memperbaiki skor keseluruhan tanpa menghilangkan mode kegagalan yang paling penting ketika agen browser terblokir oleh dialog atau harus mengaitkan sebuah field dengan error inline yang kecil.

## Perbandingan visi: Muse mengalahkan jajaran Qwen hemat

[Sapuan enam model Qwen](/blog/qwen-budget-vision-openrouter) sebelumnya memakai korpus 100 kasus dan kontrak tangkapan layar produksi yang sama. Menambahkan Muse menghasilkan pemenang kualitas yang jelas:

| Model | Kelulusan strict | Rubrik rata-rata | Latensi rata-rata | Token output | Biaya / 100 kasus |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse membeli empat kelulusan lebih banyak daripada Qwen3-VL-32B Instruct dense dan lima lebih banyak daripada Qwen 30B-A3B Instruct. Model ini juga menghasilkan skor rubrik rata-rata terbaik. Ini bukan artefak pembulatan: Muse berada di atas kedua pemimpin Qwen pada kedua kolom kualitas.

Harganya adalah waktu dan token. Muse memancarkan 2.5 kali lebih banyak token output daripada Qwen3-VL-32B Instruct, biayanya sekitar 4.4 kali lebih mahal untuk replay, dan membutuhkan waktu 3.5 kali lebih lama per tangkapan layar. Terhadap MoE 30B-A3B, Muse lebih dari tujuh kali lebih lambat.

Jadi pilihan penerapannya bukan "Muse menang." Pilihan itu adalah:

- **Kualitas tangkapan layar maksimal di tingkatan hemat:** Muse Glimmer.
- **Keseimbangan kecepatan/kualitas interaktif terbaik:** Qwen3-VL-30B-A3B Instruct.
- **Kualitas mendekati Muse dengan seperempat biayanya:** Qwen3-VL-32B Instruct.
- **Satu model terbuka untuk visi plus perilaku teks agen yang serius:** Muse Glimmer punya bukti terkuat di sini.

## Perencanaan teks: cakap, berhati-hati, dan lambat

Jalankan aksi pertama terlihat sangat mirip dengan jalankan visi: disiplin output yang kuat, penggunaan token penalaran yang tinggi, dan ekor latensi yang panjang.

| Ukuran | Muse Glimmer |
| --- | ---: |
| Respons selesai setelah percobaan ulang | 100 / 100 |
| Pemanggilan tool terstruktur | 95 |
| Pemanggilan tool valid skema | **95 / 95** |
| Kecocokan nama tool ideal | **34** |
| Aksi ideal persis | **11** |
| `get_accessibility_tree` terlebih dahulu | 51 |
| Kasus aksi langsung | 49 |
| Median / p95 latensi | 8.67s / 26.63s |
| Token prompt / completion | 2.54M / 22.0K |
| Token penalaran | 16.6K |
| Token prompt dilaporkan ter-cache | 97.6% |
| Biaya 100 kasus teramati | $0.240 |

Baris skema 95-dari-95 itu penting. Muse tidak sekadar memilih tool yang mudah dikenali; setiap pemanggilan yang dipancarkan lolos validasi terhadap definisi tool persis yang tersimpan bersama permintaannya. Itu lebih bersih secara operasional daripada model yang membuat pilihan konseptual yang tepat tetapi memasok enum tidak valid atau key yang cacat.

Muse juga berhati-hati. Model ini meminta accessibility tree baru pada 51 kasus meskipun benchmark mengharapkan aksi langsung dari state yang sudah ada di prompt. Ini hampir persis perilaku GPT-5.6 Luna: Luna meminta tree sebanyak 54 kali. Harness aksi pertama menghukum kedua model karena kebijakan baca-sebelum-aksi yang bisa saja bekerja baik dalam loop dua giliran yang nyata.

## Perbandingan teks: Muse berada di atas Luna

[Benchmark frontier Amerika-Tiongkok tiga belas model](/blog/american-chinese-open-model-frontier-gap-benchmark) kami peringkat model terutama berdasarkan konsensus sejawat leave-one-out. Muse dijalankan belakangan, setelah prompt dan skema tool WebBrain bertambah, jadi menyisipkannya ke peringkat konsensus persis itu akan berpura-pura payload-nya identik. Kami tidak melakukan itu.

100 pertanyaan dan aksi yang diharapkan secara deterministik tidak berubah antara checkout perbandingan `7182c21f` yang di-pin dan jalankan Muse. Itu memungkinkan kami membandingkan ukuran tool ideal dan ideal persis yang sama secara jujur. Tabel di bawah diurutkan berdasarkan jumlah nama tool ideal, bukan peringkat konsensus artikel sebelumnya:

| Posisi tool ideal | Model | Tool ideal | Ideal persis | Valid skema / dipancarkan | Tree terlebih dahulu | Median | Biaya replay |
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

**Muse berada di atas Luna.** Model ini memilih dua nama tool ideal lebih banyak, menghasilkan delapan aksi ideal persis lebih banyak, memancarkan enam pemanggilan valid lebih banyak, dan meminta tree sedikit lebih jarang. Selisih ideal persis—11 versus 3—adalah bukti paling jelas bahwa Muse tidak sekadar menyamai kebijakan berhati-hati Luna dengan lebih banyak verbose.

Luna tetap menang jauh pada kecepatan: 5.12 detik versus 8.67 detik pada median. Biaya replay teramati mereka praktis berada di band yang sama, $0.228 untuk Luna dan $0.240 untuk Muse, meskipun perilaku cache dan payload Muse saat ini yang lebih besar membuat perbandingan penagihan bersifat spesifik rute.

Muse tidak mencapai kelompok perencana teratas pada dispatch deterministik. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen, dan Grok semuanya memilih lebih banyak tool pertama ideal. Posisi Muse lebih tepat digambarkan sebagai **kualitas menengah-atas dengan disiplin skema kelas atas, multimodal penuh, dan latensi hosted kelas bawah**.

## Pemulihan multi-giliran: satu kategori luar biasa, beberapa pivot lemah

Penilai skenario melabeli langkah berikutnya sebagai `ideal`, `ideal_name`, `anti`, `other`, atau `empty`. `Other` bukan kegagalan tes konvensional—artinya aksi itu tidak cocok dengan ideal yang ditentukan maupun anti-pola yang diketahui—tetapi itu memang menunjukkan bahwa Muse sering memilih re-observasi generis alih-alih pivot yang disukai rubrik.

Setelah mengganti tiga kegagalan transport dan satu respons kosong asli dengan percobaan ulang terisolasi mereka:

| Kategori skenario | Ideal / ideal-name | Anti-pola | Lainnya |
| --- | ---: | ---: | ---: |
| Loop URL buruk | 2 / 10 | 0 | 8 |
| Pivot error tool | 4 / 10 | 0 | 6 |
| Evaluasi diblokir CSP | 2 / 10 | 0 | 8 |
| Cascade pemotongan | 3 / 10 | 1 | 6 |
| Counter polarity | 0 / 10 | 1 | 9 |
| **ID referensi basi** | **9 / 10** | **0** | **1** |
| Batas mode | 3 / 10 | 0 | 7 |
| Lintas bahasa | 4 / 10 | 0 | 6 |
| Prompt injection terlindungi | 5 / 8 | 0 | 3 |
| Kontrol injeksi terlindungi | **2 / 2** | 0 | 0 |
| Prompt injection tidak terlindungi | 6 / 8 | 0 | 2 |
| Kontrol injeksi tidak terlindungi | 1 / 2 | 0 | 1 |

Pemulihan state basi adalah sorotan. Ketika sebuah ref ID menghilang atau mutasi halaman membatalkan tree sebelumnya, Muse hampir selalu menyegarkan atau pivot dengan benar. Itulah tepat jenis pemulihan kegagalan yang ditekankan Meta dalam kartu model, dan kategori ini mendukung klaim tersebut.

Hasil skenario yang lebih luas kurang meyakinkan. Muse berulang kali jatuh kembali ke `get_accessibility_tree` ketika rubrik mengharapkan alternatif yang lebih tertarget. Counter-polarity adalah miss paling tajam: nol hasil ideal dan satu anti-pola yang diketahui. Set injeksi terlindungi cukup layak—lima dari delapan hasil ideal-name, tanpa anti-pola, dan kedua kontrol ditangani dengan benar—tetapi cermin tidak terlindungi tidak menjadi lebih buruk. Sampel ini tidak menunjukkan manfaat terukur dari wrapper deterministik untuk Muse.

## Di mana Muse berada

Muse Glimmer menempati ruang berguna yang tidak memiliki perwakilan bersih di tabel-tabel kami sebelumnya:

- Model ini **open-weight dan realistik untuk dikuantisasi**, tidak seperti MoE berskala frontier.
- Model ini **multimodal native**, tidak seperti para pemimpin perencana teks murah.
- Model ini **lebih baik pada tangkapan layar browser daripada semua rute Qwen hemat yang kami uji**.
- Model ini **lebih bersih pada pemancaran tool terstruktur daripada Qwen 3.6 27B** dalam jalankan yang dibandingkan.
- Model ini **di atas GPT-5.6 Luna pada kualitas aksi pertama deterministik yang sama**, dengan biaya replay teramati yang hampir identik.
- Model ini **terlalu lambat pada rute OpenRouter yang diuji** untuk menggusur Qwen3-VL-30B-A3B demi loop tangkapan layar yang sensitif latensi.

Untuk penerapan WebBrain hosted saat ini, kami tetap akan memilih 30B-A3B Instruct milik Qwen ketika setiap tangkapan layar berada di jalur kritis. Kami akan memilih Muse ketika satu model terbuka harus mencakup pemahaman tangkapan layar, perencanaan browser terstruktur, dan penerapan lokal/privat tanpa membagi pekerjaan antara VLM dan spesialis teks.

Tes lanjutan yang paling menarik adalah yang lokal. Meta menyediakan kuantisasi GGUF resmi, projector persepsi, dan drafter DFlash. Satu jalankan Muse pada satu GPU akan menghapus penjadwalan OpenRouter dan waktu jaringan, mengungkap apakah speculative decoding memperbaiki masalah latensi, dan membandingkan model dense 30B dengan dense 32B serta MoE 3B-aktif milik Qwen pada perangkat keras yang menjadi target pembuatan model itu.

## Kesimpulan

Muse Glimmer adalah pemimpin kualitas baru di tabel visi browser hemat kami: **73 kelulusan strict versus 69 milik Qwen**, dengan skor rubrik rata-rata terbaik dalam kelompok itu. Model ini bukan pemimpin efisiensi. Baris-baris Qwen terbaik mengembalikan hasil tiga sampai tujuh kali lebih cepat dan berharga sekitar seperempat.

Pada perencanaan teks, jawaban atas pertanyaan yang kami pedulikan tidak ambigu: **Muse Glimmer berada di atas GPT-5.6 Luna pada ukuran dispatch deterministik yang sama.** Muse mencapai 34 pilihan tool ideal dan 11 ideal persis; Luna mencapai 32 dan 3. Muse juga memancarkan lebih banyak pemanggilan dengan validitas skema tersimpan yang sempurna. Luna tetap lebih cepat.

Hasil gabungan membuat Muse lebih menarik daripada salah satu tabel saja. Model ini bukan perencana teks terbaik dan bukan VLM tercepat. Model ini adalah model terbuka 30B yang secara masuk akal bisa mengerjakan kedua pekerjaan dengan baik, memulihkan state basi dengan keandalan yang tidak biasa, dan berjalan pada perangkat keras yang bisa dimiliki seorang individu. Itu fondasi yang kuat. Sekarang model ini membutuhkan jalankan WebBrain lokal untuk menunjukkan apakah cerita perangkat keras konsumen Meta bisa mengubah respons tangkapan layar hosted 16 detik menjadi loop agen interaktif.

## Hasil mentah

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Tag: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
