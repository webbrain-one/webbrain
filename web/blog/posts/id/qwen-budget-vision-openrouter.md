---
title: >
  Enam model visi Qwen hemat, dibandingkan: 600 permintaan, 54 sen di OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Kami menjalankan semua model visi Qwen saat ini yang berharga di bawah satu dolar di OpenRouter melalui benchmark visi browser 100 kasus WebBrain. Qwen3-VL-32B Instruct menang dalam kualitas, MoE 30B-A3B menyamai dengan kecepatan dua kali lipat, dan varian thinking menagih empat sampai lima kali token output untuk keuntungan yang sedikit atau nihil.
excerpt: >
  Dense 32B Instruct merebut mahkota kualitas dengan 69 strict pass. MoE 30B-A3B terpaut satu pass dengan latensi setengahnya. Kedua varian thinking berharga 4-5 kali lebih banyak token output dan tidak mengalahkan saudara instruct-nya — kecuali di 8B, tempat thinking bernilai 13 pass.
titleTag: >
  Enam Model Visi Qwen Hemat Dibandingkan di OpenRouter - Blog WebBrain
ogTitle: >
  Enam model visi Qwen hemat dibandingkan di OpenRouter
ogDescription: >
  600 permintaan gambar, nol error, total 54 sen. Di mana model visi murah Qwen benar-benar berbeda: latensi, pembakaran token output, dan jurang tajam di bawah 30B.
twitterTitle: >
  Enam model visi Qwen hemat dibandingkan di OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct menang benchmark browser 100 kasus kami dengan $0.02 per run penuh. Varian thinking menagih 4-5 kali token. Tabel lengkap di dalam.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Anda tidak perlu API mahal untuk memberi browser agent mata.** Kami mengalirkan keenam model Qwen saat ini yang mampu visi dan berharga di bawah satu dolar di OpenRouter melalui [benchmark visi browser 100 kasus](https://github.com/webbrain-one/webbrain/tree/main/test/vision) kami — tangkapan layar yang sama, prompt produksi enam seksi yang sama, rubrik ketat yang sama yang kami pakai untuk mengevaluasi subsistem visi WebBrain sendiri. Semua 600 permintaan selesai tanpa satu error pun, dan seluruh sapuan berharga **$0.53**. Qwen3-VL-32B Instruct yang dense menang dalam kualitas. Saudara MoE-nya menyamai dengan kecepatan dua kali lipat. Dan dua varian 'thinking' menagih empat sampai lima kali token output demi keuntungan yang bisa dihitung dengan satu tangan.
---

## Susunan model

Enam ID model, semuanya dilayani melalui akun OpenRouter yang sama pada 22 Agustus 2026. Harga adalah harga daftar OpenRouter per juta token:

| Model | Arsitektur | Masuk / 1M tok | Keluar / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL dense, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL dense, 8B + penalaran | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | VL MoE, ~3B aktif | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | VL MoE, ~3B aktif + penalaran | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL dense, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | generalis MoE (teks+gambar+video) | $0.25 | $1.25 |

Perhatikan apa yang tidak ada di tabel itu: model mahal mana pun. Baris termahal berharga seperempat sen per 1K token input. Ini adalah tingkatan hemat, dan pertanyaannya adalah seberapa banyak kemampuan yang bertahan di sini.

## Hasil

Setiap model melihat semua 100 kasus dengan kontrak tangkapan layar produksi WebBrain: temperature 0, maksimal 800 token, enam seksi wajib, skoring rubrik ketat terhadap fakta yang diharapkan. Strict pass berarti kontrak lengkap ditambah fakta berbobot kasus dipulihkan tanpa kontradiksi kritis.

| Model | Strict pass | Rubrik rata-rata | Latensi rata-rata | Token output | Biaya / run 100 kasus |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Tiga hal mencolok.

**Tempat pertama adalah seri yang menyamar.** Model dense 32B unggul satu strict pass dan setengah poin rubrik di atas MoE 30B-A3B. Tetapi MoE menjawab dalam 2.2 detik sementara model dense butuh 4.6. Untuk browser agent interaktif yang mengawasi tangkapan layarnya sendiri, latensi berbunga di setiap langkah tugas; kami akan memilih MoE untuk loop produksi dan model dense ketika Anda ingin akurasi maksimum per permintaan.

**Generalis tidak mengalahkan spesialis.** Qwen3.5-35B-A3B adalah pilihan berbentuk flagship — kelas konteks lebih besar, input video, generasi terbaru. Di layar browser ia finis ketiga, di belakang kedua saudara VL khusus, sambil membakar 2-4 kali token output mereka. Jika beban kerja Anda tangkapan layar, baris yang di-tune untuk VL sekadar lebih baik dan lebih murah.

**8B instruct adalah produk berbeda.** Dengan 48 strict pass ia tertinggal dua puluh poin dari para pemimpin, dan bentuk kurva kegagalannya lebih penting daripada rata-ratanya, yang akan kita bahas di bawah.

## Apa yang dibeli uang tambahan

Tingkat strict pass per pita kesulitan (masing-masing 20 kasus):

| Pita | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mudah | 60% | 65% | 70% | 65% | 70% | 80% |
| Dasar | 65% | 70% | 80% | 80% | 75% | 70% |
| Menengah | 50% | 65% | 70% | 65% | 80% | 60% |
| Lanjut | 35% | 55% | 60% | 50% | 65% | 70% |
| Sulit | 30% | 50% | 60% | 50% | 55% | 55% |

8B instruct jatuh dari tebing tepat di tempat browser agent paling butuh bantuan: overlay berat, kontrol tertutup, status ambigu. Setiap model 30B ke atas mempertahankan lantai kasar 55-70% di semua lima pita. Di bawah 30B, hanya varian thinking yang mempertahankan bentuk itu.

## Thinking: layak di 8B, tidak di 30B

Ini eksperimen paling bersih dalam kumpulan ini, karena kedua ukuran mengirim checkpoint instruct/thinking berpasangan:

- **Di 8B:** thinking menambah **+13 strict pass** (61 vs 48). Jika Anda terjebak dengan model kecil, checkpoint penalaran benar-benar menyelamatkan kasus sulit — pita lanjut melompat dari 35% ke 55%.
- **Di 30B:** thinking *kehilangan* enam pass (62 vs 68). Apa pun yang dibeli token tambahan, mereka juga membeli overthinking pada layar mudah.

Dengan cara apa pun Anda membayarnya: varian thinking memancarkan **4-5 kali token completion** saudara instruct-nya (75.5K vs 14.9K di 8B; 68.5K vs 17.1K di 30B), berjalan sekitar tiga kali lebih lambat, dan berharga kira-kira delapan kali lebih mahal per run pada harga daftar.

Satu catatan pengukuran bagi siapa pun yang mereplikasi ini: harness kami merekam `reasoning_content` gaya OpenAI, sementara OpenRouter mengalirkan penalaran di bawah field `reasoning` miliknya sendiri, sehingga teks penalaran yang kami tangkap kosong meskipun penggunaan token memperjelas penalaran terjadi dan ditagih. Skor dihitung hanya pada konten akhir, yang adil — tetapi anggap field 'reasoning chars' kami di hasil yang di-commit sebagai nol karena konvensi, bukan observasi.

## Tempat semuanya gagal

Tingkat strict pass per kategori menyingkap blind spot bersama yang tidak bisa diperbaiki oleh berapa pun jumlah parameter di tingkatan ini:

| Kategori | Terbaik dari enam | Terburuk dari enam |
| --- | ---: | ---: |
| form-validation | 20% (dua model) | 0% (empat model) |
| modal-overlay | 20% (dua model) | 0% (empat model) |
| multilingual-OCR | 40% (generalis 35B) | 0% (tiga model) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

Validasi form dan modal overlay brutal di semua lini — inilah justru status di mana agen otomasi paling butuh visi yang andal, dan seluruh tingkatan hemat sebagian besar melewatkannya. Sementara itu notifikasi toast, tabel data, dan pembacaan grafik adalah kemenangan gratis di 100% hampir di mana-mana.

Delapan belas dari 100 kasus gagal pada **keenam model**. Itulah lantai jujur dari rentang harga ini hari ini, dan itu daftar target yang berguna untuk fine-tune seperti [model 450M khusus browser kami](/blog/tiny-vision-models-compared-ii).

Satu untuk penutup: pada kasus 001 — layar login biasa — model *satu-satunya* yang meraih skor sempurna adalah 8B instruct, performer terburuk secara keseluruhan. Setiap saudara yang lebih besar menjatuhkan detail. Model kecil tidak andal; peringkat juga.

## Yang mana yang harus Anda panggil

- **Browser agent produksi:** Qwen3-VL-30B-A3B Instruct — akurasi persentil ke-90 dengan median 2.2 s dan ~$0.24 per seribu tangkapan layar.
- **Akurasi maksimum per permintaan:** Qwen3-VL-32B Instruct, satu pass lebih baik, dua kali lebih lambat.
- **Terjebak di bawah 10B:** ambil varian thinking tanpa rasa bersalah — itu satu-satunya model kecil di sini yang tidak ambruk di halaman sulit.
- **Lewati untuk beban kerja visi:** Qwen3.5-35B-A3B (model bagus, alat salah) dan kedua varian thinking di 30B ke atas (membayar lebih untuk skor lebih rendah).

Harness lengkap — tangkapan layar, fakta yang diharapkan, kode skoring, dan keenam direktori hasil yang di-commit — tinggal di [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) di GitHub.
