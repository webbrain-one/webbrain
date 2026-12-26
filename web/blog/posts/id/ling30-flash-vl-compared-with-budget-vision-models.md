---
title: Ling 3.0 Flash VL dibandingkan dengan model visi hemat biaya
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL mencetak 65 dari 100 tangkapan layar browser seharga $0.0054 di OpenRouter, dibandingkan dengan enam model visi Qwen hemat biaya menggunakan gambar, prompt, dan rubrik terarsip yang sama.
excerpt: Ling lebih murah dari semua referensi Qwen hemat biaya dalam run tersimpan kami, dengan 65 kelulusan ketat dan latensi rata-rata 3.57 detik. Penalaran tetap muncul meski ada kwargs penonaktifan, dan 22 respons menyentuh batas output.
titleTag: Ling 3.0 Flash VL dibandingkan dengan model visi hemat biaya - Blog WebBrain
ogTitle: Ling 3.0 Flash VL dibandingkan dengan model visi hemat biaya
ogDescription: Uji 100 tangkapan layar sungguhan terhadap enam referensi Qwen hemat biaya. Input produksi dan penilai yang sama, hasil serving bertanggal, dan bukti OpenRouter mentah.
twitterTitle: Ling 3.0 Flash VL versus model visi Qwen hemat biaya
twitterDescription: 65 kelulusan ketat, latensi rata-rata 3.57 detik, dan tagihan $0.0054 untuk 100 tangkapan layar. Harga kuat, dengan catatan soal penalaran dan format output.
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

**Ling 3.0 Flash VL menuntaskan uji visi browser 100 tangkapan layar kami dengan 65 kelulusan ketat, skor rubrik rata-rata 88.1%, dan tagihan tercatat hanya $0.0054.** Latensi rata-ratanya 3.57 detik berada di antara dua referensi visi Qwen hemat biaya terkuat: 30B-A3B Instruct pada 2.23 detik dan 32B Instruct pada 4.61 detik. Ling adalah run termurah yang terukur dalam perbandingan ini, tetapi anggaran output dan format responsnya perlu perhatian.

## Kali ini, tangkapan layar sungguhan

[Perbandingan Ling 3.0, Nex, dan MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) kami yang sebelumnya menguji panggilan planner teks-saja. Di sini Ling menerima **100 tangkapan layar 1280×720 sungguhan** melalui `image_url`, tanpa accessibility tree atau teks halaman yang diekstrak. Task-nya adalah mendeskripsikan viewport saat ini untuk agen perencanaan WebBrain. Kami tidak memintanya memilih tool atau menjalankan aksi browser.

[Model card inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) mendeskripsikan model gambar/video native dengan **total 124B parameter, 5.5B aktif per token**, dan konteks hingga 256K. [Route OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) mendukung input visual. Jumlah aktif yang kecil menyangkut komputasi per token; itu tidak membuatnya menjadi model 5.5B yang bisa dimuat secara lokal.

Kami membandingkannya dengan enam model dalam [benchmark visi Qwen hemat biaya](/blog/qwen-budget-vision-openrouter) kami. **Hanya Ling yang baru diuji pada 7 Oktober; respons Qwen tetap dari run 22 Agustus.** Kami memakai ulang gambar, prompt produksi, pertanyaan, dan penilai yang sama. Laporan ini memeriksa setiap hash gambar, memverifikasi byte prompt/scorer/pertanyaan/rubrik terhadap revisi Git bulan Agustus, dan mereproduksi **seluruh 600 skor kasus historis secara persis**.

Setiap request memakai pesan system dan user terpisah, **temperature 0**, **max_tokens 800**, streaming usage, dan kwargs chat-template asli `enable_thinking: false`, `think: false`, dan `thinking: false`. Teks user tetap; pertanyaan fokus khusus kasus tidak dikirim. Kami mempertahankan auto-routing provider dan memakai konkurensi dua. Semua 100 respons Ling datang dari **Novita**, tanpa error API atau retry. Satu preflight satu gambar terpisah diarsipkan tetapi dikecualikan dari peringkat dan tagihan 100 kasus.

## Tujuh model, satu kontrak tangkapan layar

Prompt produksi meminta enam bagian: tujuan halaman, string terlihat yang persis, status input, sinyal status, penghalang, dan hal yang tidak diketahui. Penilai deterministik asli menggabungkan pemeriksaan fakta berbobot dengan skor struktur bagian proporsional. Kelulusan ketat mencapai ambang kasus dan melewati semua pemeriksaan kritis. **Enam bagian lengkap diukur secara terpisah, bukan sebagai gerbang kelulusan keras yang independen.** Ini adalah kelulusan rubrik, bukan tugas browser yang selesai atau penilaian manusia atas kecerdasan visual umum.

| Model | Tanggal run | Kelulusan ketat / 100 | Rubrik rata-rata | Latensi rata-rata | Token completion | Biaya tercatat / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 Agu | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 Agu | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 Agu | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 Okt | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 Agu | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 Agu | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 Agu | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling finis empat kelulusan di belakang 32B Instruct dan tiga di belakang 30B-A3B Instruct, sambil mengalahkan kedua varian thinking Qwen dalam jumlah kelulusan ketat dan latensi rata-rata. Terhadap 32B, kedua model meloloskan 58 layar; Ling saja meloloskan tujuh dan Qwen saja meloloskan sebelas. Terhadap 30B-A3B Instruct, angka yang sesuai adalah 58, tujuh, dan sepuluh. Selisih kecil ini berasal dari satu run per model dan tanggal serving yang berbeda; ini tidak menetapkan peringkat statistik yang stabil.

Tabel memakai **penjumlahan `usage.cost` aktual**, dengan 100 catatan biaya numerik per model. Pemeriksaan ulang file historis menghasilkan **$0.07214 untuk Qwen3.5-35B-A3B**, bukan $0.099 pada pos lama, dan **$0.50678 untuk seluruh enam run Qwen**. Perbandingan ini memakai tagihan mentah yang dapat direproduksi itu. Setiap latensi di tabel ini adalah rata-rata, bukan median.

## Penalaran bertahan dari kwargs penonaktifan

Tagihan Ling mencakup **120,800 prompt token** dan **51,778 completion token**, termasuk **33,885 token penalaran yang dilaporkan**. Semua 100 respons melaporkan usage penalaran meski ada kwargs penonaktifan thinking pada request. Karena itu kami tidak bisa menyebut ini run non-thinking yang efektif. Model card mendokumentasikan `enable_thinking: false` untuk serving langsung, tetapi mengirimnya melalui route ini tidak menghilangkan penalaran yang dilaporkan.

Route mengembalikan **22 respons dengan `finish_reason: "length"`**. Itu penting di bawah anggaran 800 token: konfigurasi terukur kadang gagal menyampaikan deskripsi final ringkas yang diharapkan planner. Kami tidak menaikkan batas atau mengubah kontrol penalaran untuk Ling, karena itu akan mengubah protokol relatif terhadap run Qwen tersimpan. Run terpisah dengan kontrol penalaran terverifikasi atau anggaran lebih besar bisa mengukur konfigurasi lain; hasil ini tidak memprediksi skornya.

Kasus **046** membuat perbedaan ini terlihat. Tangkapan layar punya toast kegagalan unggah yang berbunyi “Upload failed” dan “Network connection lost.” Ling mengidentifikasi string itu di dalam respons analisis/draf yang panjang, lalu menyentuh batas sebelum menghasilkan bagian sinyal status yang diminta. Skor **33.3%** dan gagal pada pemeriksaan toast kritis. Ia melihat bukti yang relevan, tetapi tidak menyampaikannya di bagian yang diperiksa penilai.

Ada juga keterbatasan penilai. Pada **kasus 021**, Ling mendeskripsikan halaman sebagai “Sign-in page” dan mencantumkan heading serta kontrol Atlas dengan benar. Pemeriksaan tujuan terarsip menerima “sign in” atau “login”, tetapi tidak ejaan bertanda hubung, sehingga menandai kegagalan kritis. Kami membiarkan rubrik Agustus tidak berubah untuk semua model dan menampilkan contoh ini agar pencocokan literal skor jelas. Ini bukan ukuran langsung seberapa sering model memahami layar login.

Parser bagian menemukan semua enam bagian bernomor pada **98 respons**; tidak ada output kosong. Analisis bernomor bisa sendiri menyerupai struktur itu, jadi cakupan bagian saja tidak menetapkan format yang benar. Penilaian memakai `content` final; stream mentah baru menyimpan bukti penalaran terpisah. Field `reasoningChars: 0` historis mencerminkan konvensi field stream runner lama, bukan bukti bahwa tidak ada penalaran.

## Di mana hasil visual berbeda

Tingkat kelulusan ketat menurut kesulitan, dengan 20 tangkapan layar di setiap band:

| Band | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mudah | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Dasar | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Menengah | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Lanjutan | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Menantang | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling bertahan pada layar lanjutan, lalu turun ke sepuluh kelulusan di band menantang. Kategori mengungkap kekuatan dan kelemahan yang lebih spesifik; masing-masing hanya punya lima kasus, jadi satu hasil mengubah tingkat sebesar dua puluh poin.

| Kategori | Kelulusan Ling / 5 | Kelulusan Qwen individual terbaik / 5 |
| --- | ---: | ---: |
| OCR multibahasa | **3** | 2 |
| Kalender | 5 | 5 |
| Pembacaan grafik | 5 | 5 |
| Validasi formulir | 1 | 1 |
| Overlay modal | 0 | 1 |
| Banner persetujuan | 2 | 5 |
| Oklusi dan kontras | 2 | 5 |

OCR multibahasa adalah keunggulan kategori paling jelas Ling dalam korpus kecil ini. Ia menyamai hasil kalender, grafik, tabel, dan kanban yang sempurna, tetapi tidak menyelesaikan kegagalan overlay dan validasi umum di tier hemat biaya. **Semua delapan belas tangkapan layar yang gagal pada setiap model Qwen juga gagal pada Ling.** Tujuh kelulusan uniknya terhadap salah satu referensi Qwen terdepan terjadi di tempat lain; menambahkan Ling tidak menghilangkan set kegagalan bersama itu.

## Sangat murah, dengan pertanyaan konfigurasi

Semua respons Ling memakai tarif promo Novita yang tertangkap pada 7 Oktober: **$0.021/M input, $0.0616/M output, dan $0.0042/M input ter-cache**, diiklankan sebagai diskon 72%. Usage melaporkan **20,480 prompt token ter-cache**, atau **17.0%** dari total prompt. Tagihan teramati karenanya mencerminkan promo dan kondisi cache ini. Ini bukan jaminan harga masa depan atau uji kecepatan tanpa cache.

Pada tagihan terukur, 1.000 tangkapan layar setara akan berharga sekitar **$0.054**, dengan asumsi usage token, tarif, dan kondisi cache yang sama. Itu kira-kira empat kali lebih murah dari run 32B Instruct tersimpan dan 4.5 kali lebih murah dari 30B-A3B Instruct. Request Ling yang sukses punya **median 3.46 detik** dan **p95 4.88 detik**, sementara tabel penuh mempertahankan rata-rata demi keterbandingan.

Untuk kontrak produksi persis ini, Qwen3-VL-30B-A3B Instruct mempertahankan kombinasi kelulusan ketat dan latensi terukur yang lebih baik. Ling menawarkan tagihan jauh lebih rendah dengan kelulusan kompetitif, tetapi butuh perhatian eksplisit pada kontrol penalaran, pemotongan, dan validasi output. Harganya yang rendah membuat tindak lanjut itu layak; run saat ini sudah menetapkan hasil visi hemat biaya yang berguna tanpa mengklaim konfigurasi serving-nya optimal.

## Hasil mentah dan reproduksi

[100 kasus mentah Ling dan ringkasannya](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) menyertakan teks final, stream SSE mentah lengkap, usage, provider, finish reason, latensi, metadata prompt, dan hash gambar. [Preflight terpisah](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) juga di-commit. Tangkapan layar tetap berada di korpus bersama; kredensial dan header authorization tidak ada.

[Artefak perbandingan dan audit](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) memuat semua tujuh baris, perbedaan kelulusan per kasus, rubrik terarsip, hash fixture/sumber, metadata endpoint, dan pemeriksaan regresi historis. Penilai yang tidak berubah diterapkan ke semua 700 tangkapan layar yang dinilai.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Untuk run live baru, setel `VISION_PROBE_KEY` di environment proses dan pilih tag baru agar respons yang sudah di-commit tetap utuh:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Tagar: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
