---
title: >
  Enam model visi Qwen mampu milik, dibandingkan: 600 permintaan, 54 sen di OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Kami menjalankan setiap model visi Qwen bawah satu dolar yang tersedia pada OpenRouter melalui penanda aras browser-vision 100 kes WebBrain. Qwen3-VL-32B Instruct menang dari segi kualiti, MoE 30B-A3B menyamainya pada kelajuan dua kali ganda, dan varian berfikir mengenakan caj empat hingga lima kali ganda token keluaran untuk keuntungan yang sedikit atau tiada langsung.
excerpt: >
  Dense 32B Instruct merebut mahkota kualiti dengan 69 lulus ketat. MoE 30B-A3B berada satu lulus di belakang dengan separuh latensi. Kedua-dua varian berfikir menelan kos 4-5x lebih banyak token keluaran dan tidak mengalahkan versi instruct mereka — kecuali pada 8B, di mana berfikir bernilai 13 lulus.
titleTag: >
  Enam Model Visi Qwen Mampu Milik Dibandingkan di OpenRouter - Blog WebBrain
ogTitle: >
  Enam model visi Qwen mampu milik dibandingkan di OpenRouter
ogDescription: >
  600 permintaan imej, sifar ralat, 54 sen jumlah keseluruhan. Di mana model visi murah Qwen sebenarnya berbeza: latensi, pembakaran token keluaran, dan tebing curam di bawah 30B.
twitterTitle: >
  Enam model visi Qwen mampu milik dibandingkan di OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct menang penanda aras browser 100 kes kami pada $0.02 untuk satu larian penuh. Varian berfikir mengenakan caj 4-5x token. Jadual penuh di dalam.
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
  **Anda tidak perlu API mahal untuk memberi mata kepada agen pelayar.** Kami membawa kesemua enam model visi Qwen bawah satu dolar yang tersedia pada OpenRouter melalui [penanda aras browser-vision 100 kes kami](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — tangkapan skrin yang sama, prompt produksi enam bahagian yang sama, dan rubrik ketat yang sama kami gunakan untuk menilai sistem visi WebBrain sendiri. Semua 600 permintaan selesai tanpa satu ralat pun, dan keseluruhan uji sapuan itu berharga **$0.53**. Model tumpat Qwen3-VL-32B Instruct menang dari segi kualiti. Saudara MoE-nya menyamainya pada kelajuan dua kali ganda. Dan dua varian "thinking" mengenakan caj empat hingga lima kali ganda token keluaran untuk keuntungan yang boleh anda kira dengan sebelah tangan.
---

## Barisan model

Enam ID model, semuanya dihizahkan melalui akaun OpenRouter yang sama pada 22 Ogos 2026. Harga ialah harga senarai OpenRouter setiap sejuta token:

| Model | Arkitektur | Masuk / 1M tok | Keluar / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL tumpat, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL tumpat, 8B + penaakulan | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | VL MoE, ~3B aktif | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | VL MoE, ~3B aktif + penaakulan | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL tumpat, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | Generalis MoE (teks+imej+video) | $0.25 | $1.25 |

Perhatikan apa yang tiada dalam jadual itu: mana-mana model mahal. Baris paling mahal berharga sukuan sen setiap 1K token input. Ini ialah tingkat mampu milik, dan persoalannya ialah berapa banyak keupayaan yang masih wujud di sini.

## Keputusan

Setiap model melihat kesemua 100 kes dengan kontrak tangkapan skrin produksi WebBrain: suhu 0, maksimum 800 token, enam bahagian wajib, pemarkahan rubrik ketat terhadap fakta jangkaan. Lulus ketat bermakna kontrak lengkap ditambah fakta berwajaran kes itu dipulihkan tanpa percanggahan kritikal.

| Model | Lulus ketat | Rubrik purata | Latensi purata | Token keluaran | Kos / larian 100 kes |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Tiga perkara menonjol.

**Tempat pertama ialah seri terselubung.** Model tumpat 32B mencatat satu lulus ketat dan setengah mata rubrik lebih tinggi daripada MoE 30B-A3B. Tetapi MoE menjawab dalam 2.2 saat manakala model tumpat memerlukan 4.6. Bagi agen pelayar interaktif yang memantau tangkapan skrinnya sendiri, latensi terkumpul merentas setiap langkah sesuatu tugas; kami akan memilih MoE untuk gelung produksi dan model tumpat apabila anda mahukan ketepatan maksimum setiap permintaan.

**Generalis tidak mengalahkan pakar.** Qwen3.5-35B-A3B ialah pilihan berbentuk flagship — kelas konteks lebih besar, input video, generasi terbaru. Pada skrin pelayar ia menamatkan di tempat ketiga, di belakang kedua-dua saudara VL khusus, sambil menelan 2-4x token keluaran mereka. Jika beban kerja anda ialah tangkapan skrin, baris yang ditala VL lebih baik dan lebih murah.

**8B instruct ialah produk yang berbeza.** Pada 48 lulus ketat ia ketinggalan dua puluh mata di belakang pendahulu, dan bentuk keluk kegagalannya lebih penting daripada purata, yang akan kita bincangkan di bawah.

## Apa yang dibeli dengan wang tambahan

Kadar lulus ketat mengikut jalur kesukaran (20 kes setiap satu):

| Jalur | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mudah | 60% | 65% | 70% | 65% | 70% | 80% |
| Asas | 65% | 70% | 80% | 80% | 75% | 70% |
| Sederhana | 50% | 65% | 70% | 65% | 80% | 60% |
| Lanjutan | 35% | 55% | 60% | 50% | 65% | 70% |
| Mencabar | 30% | 50% | 60% | 50% | 55% | 55% |

Model 8B instruct jatuh merudum tepat di tempat agen pelayar paling memerlukan bantuan: tindanan sukar, kawalan terhalang, keadaan samar-samar. Setiap model pada 30B ke atas mengekalkan lantai kasar 55-70% merentas kelima-lima jalur. Di bawah 30B, hanya varian berfikir mengekalkan bentuk itu.

## Berfikir: berbaloi pada 8B, tidak pada 30B

Ini eksperimen paling bersih dalam set ini, kerana kedua-dua saiz dihantar dengan pasangan checkpoint instruct/berfikir:

- **Pada 8B:** berfikir menambah **+13 lulus ketat** (61 vs 48). Jika anda terperangkap dengan model kecil, checkpoint penaakulan benar-benar menyelamatkan kes sukar — jalur lanjutan melonjak daripada 35% kepada 55%.
- **Pada 30B:** berfikir *kehilangan* enam lulus (62 vs 68). Apa sahaja yang token tambahan itu beli, mereka juga membeli overthinking pada skrin mudah.

Sama ada cara anda membayarnya: varian berfikir memancarkan **4-5x token penyelesaian** saudara instruct mereka (75.5K vs 14.9K pada 8B; 68.5K vs 17.1K pada 30B), berjalan kira-kira tiga kali lebih lambat, dan menelan kos kira-kira lapan kali lebih banyak setiap larian pada harga senarai.

Satu amaran pengukuran untuk sesiapa yang mengulangi ini: harness kami merekodkan `reasoning_content` gaya OpenAI, manakala OpenRouter mengalir reasoning di bawah medan `reasoning`nya sendiri, jadi teks penaakulan yang kami rakam adalah kosong walaupun penggunaan token menjelaskan penaakulan berlaku dan dikenakan caj. Skor dikira pada kandungan akhir sahaja, yang adil — tetapi anggap medan "reasoning chars" kami dalam keputusan yang dikomit sebagai sifar secara konvensyen, bukan pemerhatian.

## Di mana semuanya gagal

Kadar lulus ketat peringkat kategori mendedahkan buta bersama yang tiada jumlah parameter dalam tingkat ini dapat perbaiki:

| Kategori | Terbaik daripada enam | Terburuk daripada enam |
| --- | ---: | ---: |
| form-validation | 20% (dua model) | 0% (empat model) |
| modal-overlay | 20% (dua model) | 0% (empat model) |
| multilingual-OCR | 40% (generalis 35B) | 0% (tiga model) |
| calendar | 100% | 20% (8B Instruct) |
| checkout | 80% | 20% (8B Instruct) |
| consent-banner | 100% | 0% (8B Instruct) |

Pengesahan borang dan tindanan modal kejam merentas semua — inilah tepat keadaan di mana agen automasi paling memerlukan visi yang boleh dipercayai, dan keseluruhan tingkat mampu milik terlepasnya. Sementara itu, pemberitahuan toast, jadual data, dan pembacaan carta ialah kemenangan percuma pada 100% di hampir setiap tempat.

Lapan belas daripada 100 kes gagal untuk **keenam-keenam model**. Itulah lantai jujur lingkungan harga ini hari ini, dan ia senarai sasaran yang berguna untuk penalaan halus seperti [model 450M khusus browser kami](/blog/tiny-vision-models-compared-ii).

Satu untuk penutup: pada kes 001 — skrin log masuk biasa — *satu-satunya* model yang memperoleh skor sempurna ialah 8B Instruct, prestasi terburuk keseluruhan. Setiap saudara lebih besar menjatuhkan butiran. Model kecil tidak boleh dipercayai; kedudukan juga.

## Yang mana anda patut panggil

- **Agen pelayar produksi:** Qwen3-VL-30B-A3B Instruct — ketepatan persentuil ke-90 pada median 2.2 s dan ~$0.24 setiap ribuan tangkapan skrin.
- **Ketepatan maksimum setiap permintaan:** Qwen3-VL-32B Instruct, satu lulus lebih baik, dua kali lebih lambat.
- **Terperangkap di bawah 10B:** ambil varian berfikir tanpa rasa bersalah — ia satu-satunya model kecil di sini yang tidak runtuh pada halaman sukar.
- **Langkau untuk beban kerja visi:** Qwen3.5-35B-A3B (model baik, alat salah) dan kedua-dua varian berfikir pada 30B ke atas (bayar lebih untuk skor kurang).

Harness lengkap — tangkapan skrin, fakta jangkaan, kod pemarkahan, dan kesemua enam direktori keputusan yang dikomit — berada di [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) di GitHub.
