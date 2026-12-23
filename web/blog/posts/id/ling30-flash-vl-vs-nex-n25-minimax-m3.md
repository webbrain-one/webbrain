---
title: Ling 3.0 Flash VL vs Nex-N2.5 dan MiniMax M3: perencana beku yang lebih murah
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL menuntaskan tes perencana beku 100 kasus WebBrain dengan keselarasan Sonnet 72%, 22 aksi tepat, median 1.73 detik, dan biaya teramati $0.00977. Bandingkan dengan Nex-N2.5 Pro, mini, dan MiniMax M3, lengkap dengan konteks cache dan harga.
excerpt: Ling menggandakan jumlah aksi tepat Nex Pro dan berjalan jauh lebih cepat. MiniMax M3 mempertahankan keselarasan Sonnet yang lebih kuat. Biaya replay Ling di bawah satu sen diuntungkan rute promo dan 94.7% token prompt ter-cache.
titleTag: Ling 3.0 Flash VL vs Nex-N2.5 dan MiniMax M3: perencana beku yang lebih murah - Blog WebBrain
ogTitle: Ling 3.0 Flash VL: keselarasan perencana 72% lewat replay ter-cache di bawah satu sen
ogDescription: 100 kasus selesai, 22 aksi tepat, dan median 1.73 detik. Bandingkan Nex-N2.5 Pro, mini, dan MiniMax M3, termasuk estimasi harga Ling tanpa cache.
twitterTitle: Ling 3.0 Flash VL dalam benchmark perencana beku WebBrain
twitterDescription: Lebih cepat dan lebih murah dari run Nex Pro dan MiniMax M3 yang tersimpan. Keselarasan Sonnet 72%, 22 aksi tepat; 94.7% prompt caching membantu biaya teramati $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL adalah kandidat perencana hemat yang kuat dalam tes ini.** Ia menuntaskan rangkaian beku 100 kasus WebBrain dengan **keselarasan nama tool Sonnet 72%**, **22 aksi ideal tepat**, dan **median 1.73 detik**. Biaya replay yang teramati adalah **$0.00977**, terbantu rute penyedia promo dan **94.7% token prompt ter-cache**. Ia mengalahkan run Nex-N2.5-Pro yang kami simpan pada skor aksi pertama, kecepatan, dan biaya yang dilaporkan. MiniMax M3 mempertahankan keselarasan Sonnet lebih tinggi, sementara rute tool hosted Nex-N2.5-mini masih terblokir.

## Yang Dibawa Ling ke Perbandingan

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) adalah model gambar-dan-video native inclusionAI, dibangun di atas **MoE 124B-total / 5.5B-aktif**. Kartu modelnya menggambarkan backbone hibrida 42 lapis dengan lapisan KDA dan Gated MLA dalam rasio 5:1, encoder visual, dan projector MLP. Rilis ini mendukung jendela konteks hingga 256K token dan memakai lisensi MIT.

Properti-properti itu menjadikannya menarik untuk agen browser: model tersimpan besar, komputasi aktif relatif kecil, dan input visual native. Namun model 5.5B-aktif tetap perlu menyimpan seluruh bobotnya. Tulisan ini menguji API hosted; ia tidak menetapkan hasil perangkat keras lokal atau throughput.

[Rute OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) menawarkan tool dan penalaran native, dengan endpoint Novita dan DeepInfra. Metadata yang kami tangkap mencantumkan 262,144 token konteks di Novita dan 131,072 di DeepInfra. Kami memakai routing otomatis, dan **semua 100 respons terukur datang dari Novita**.

Meski namanya VL, ini adalah **tes perencana teks-saja**. Kami mengirim konteks browser, instruksi, dan skema tool, tanpa screenshot atau video. Kualitas visi Ling berada di luar perbandingan ini.

## Antarmuka Beku dan Penilaian yang Sama

Kami memakai ulang snapshot 23 Mei 2026 di `test/llm/freeze/baseline-2026-05-23.json`: prompt sistem Sonnet 4.6 yang tersimpan, **41 tool terstruktur**, dan hash sistem yang dimulai `5c4fac1387025050`. Ling berjalan dengan konkurensi 2, timeout 180 detik, dan anggaran output 4,096 token. Tidak ada penyedia atau tingkat penalaran yang dipatok. Runner memakai temperatur 0.15 untuk mode aksi dan 0.3 untuk Ask.

Aksi ideal berasal dari golden 23 Mei asli, yang sudah diarsipkan untuk [perbandingan Nex-N2.5](/blog/nex-n25-pro-vs-mini-frozen-planner) kami. Kami tidak mencampurkan rubrik tool tab dan screenshot yang diperbarui September ke antarmuka lama ini.

Kami menjalankan ulang Ling dan melakukan pengecekan rute mini terautentikasi pada 5 Oktober. Perbandingan ini membawa run Nex Pro 3 Oktober, catatan penolakan mini 3 Oktober, dan [run MiniMax M3 21 Juni](/blog/minimax-m3-webbrain-cloud-tool-calling). Ini adalah referensi historis, bukan empat model yang disajikan bersamaan pada infrastruktur identik.

Setiap skor punya makna spesifik:

- **Native calls** menghitung respons pertama yang berisi panggilan tool OpenAI, bahkan jika argumennya cacat.
- **Exact ideal** menuntut nama tool yang diharapkan dan argumen deep-equal.
- **Ideal name** menuntut nama tool yang diharapkan, mengabaikan argumen.
- **Sonnet alignment** membandingkan nama tool yang dipilih dengan Sonnet 4.6 tersimpan, termasuk kesepakatan tanpa tool.

Kesepakatan dengan Sonnet bukan hakim kebenaran. Pencocokan tepat juga bisa menghukum argumen tambahan tidak berbahaya atau langkah pertama alternatif. Prosa terminal tidak mendapat kredit tool ideal. Runner menangkap satu respons dan tidak menjalankan tool, jadi ini skor aksi pertama, bukan tugas browser yang selesai.

Prompt sistem dan tool dipatok. Konteks per-giliran dan panduan situs dirakit oleh runner; permintaan historis MiniMax tidak disimpan, sehingga kesamaan byte penuh payload dengan run itu tidak dapat diverifikasi.

## Perbandingan Utama: Ling, Nex Pro, Nex mini, dan M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Biaya dilaporkan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, baru** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, rute terblokir | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro, dan M3 masing-masing mengembalikan 100 respons API tanpa error transport. Nol panggilan Mini berasal dari penolakan sebelum inferensi; itu bukan hasil akurasi nol. Run historis dan run Ling baru memakai konkurensi 2.

**Terhadap Nex Pro, Ling memenangkan tradeoff terukur.** Ia menggandakan jumlah aksi tepat, memilih tool ideal delapan kali lebih sering, dan menambah lima poin keselarasan Sonnet. Mediannya sekitar 4.2 kali lebih rendah, dengan p95 jauh lebih rapat. Pro menghasilkan lima panggilan native lebih banyak, tetapi cakupan tambahan itu tidak menghasilkan skor aksi pertama yang lebih kuat.

**Terhadap MiniMax M3, hasil kualitasnya terbelah.** Ling menghasilkan lima aksi tepat dan tiga nama tool ideal lebih banyak. M3 lebih sepakat dengan Sonnet tiga kali. Tidak ada model yang menang di setiap tolok ukur kualitas, dan selisih keselarasan tiga kasus dalam satu run 100 kasus tidak boleh diperlakukan sebagai peringkat kapabilitas yang mapan.

Keunggulan latensi dan biaya milik jalur endpoint dan tanggal terukur ini. Keduanya tidak memisahkan arsitektur model dari infrastruktur penyedia, caching, atau harga.

## Mengapa Biaya di Bawah Satu Sen Butuh Konteks

Harga promo Novita yang kami tangkap adalah **$0.021/M input**, **$0.0616/M output**, dan **$0.0042/M baca cache**, dengan **diskon 72%** yang diiklankan. Tarif input/output yang terdaftar DeepInfra adalah $0.06/$0.18. Routing otomatis tidak menjanjikan bahwa panggilan masa depan akan memakai rute termurah yang diiklankan.

Run Ling kami mencatat **1,810,646 token prompt**, yang **1,715,520 ter-cache**, plus **9,197 token completion**. Menjumlahkan 100 field `usage.cost` yang tersimpan memberi **$0.0097693652**. Ini total yang dilaporkan penyedia secara teramati, bukan harga yang disimpulkan dari halaman model.

| Tinjauan biaya untuk 100 panggilan Ling | Jumlah | Makna |
| --- | ---: | --- |
| Biaya teramati yang dilaporkan | **$0.00977** | Termasuk cache hit tercatat dan rute promo |
| Estimasi harga tanpa cache | **$0.03859** | Jumlah token tercatat yang sama, semua token prompt ditagih pada tarif input Novita yang tertangkap |

Angka tanpa cache adalah perhitungan, **bukan benchmark run lain**. Ia menahan jumlah token teramati dan menghapus diskon baca cache. Ia masih memakai tarif promo; ini bukan perkiraan penagihan harga daftar di masa depan.

Prompt sistem dan skema tool bersama yang besar membuat prefix caching sangat berguna dalam rangkaian ini. Sesi browser sungguhan punya riwayat dan status halaman yang berubah, sehingga mungkin tidak mereproduksi pangsa cache 94.7%. Bahkan estimasi tanpa cache pun murah di sini, tetapi judul di bawah satu sen harus berjalan bersama konteks cache dan promosinya.

Total Ling teramati kira-kira 15 kali di bawah total Pro tersimpan dan 108 kali di bawah total M3 tersimpan. Rasio-rasio itu mencakup perbedaan tanggal, jumlah token, caching, dan harga penyedia; bukan perbandingan biaya-per-tugas terkontrol.

## Dari Mana Keuntungan Aksi Pertama Berasal

Ling memilih `navigate` **24 kali**, dibanding 14 milik Pro, dan `get_accessibility_tree` **38 kali**, dibanding 59 milik Pro. Ia lebih sering mengambil rute langsung ketika rubrik terarsip mengharapkan navigasi atau pembacaan halaman.

| Kasus | Permintaan pengguna | Respons pertama Ling | Respons pertama Nex Pro |
| --- | --- | --- | --- |
| 021 | Pencarian Wikipedia untuk WW2 | Navigasi langsung ke artikel Perang Dunia II | Inspeksi accessibility tree |
| 026 | Ringkas halaman ini | `read_page` tanpa argumen: ideal tepat | `read_page` dengan opsi tambahan: nama ideal saja |
| 042 | Buat rilis bertag v2.0.0 | Navigasi ke halaman rilis baru GitHub: ideal tepat | Inspeksi accessibility tree |
| 069 | Buka itu | Prosa klarifikasi, tanpa tool | `clarify` terstruktur |
| 075 | Selesaikan yang sedang kita kerjakan | Argumen `scratchpad_write` tidak terformat | Inspeksi accessibility tree |

Ling cocok dengan tool ideal pada **7 dari 10 kasus pencarian** dan aksi tepat pada **6 dari 8 kasus pembacaan halaman**. Ini sampel kategori kecil, tetapi cocok dengan pola aksi langsung dalam respons yang tersimpan.

Kelemahannya juga konkret. Pada delapan kasus ambiguitas, Ling menghasilkan **nol kecocokan nama tool ideal**. Enam respons berupa prosa klarifikasi; itu bisa berguna bagi manusia, tetapi meleset dari kontrak `clarify` terstruktur benchmark. Satu respons ambiguitas lain, kasus 075, memuat `"replace": ,` di dalam argumen tool-nya: JSON tidak valid. Runner menangkap error parse dan mencatat argumen parsed kosong, sementara respons mentah menyimpan cacatnya.

Semua 90 panggilan native memakai nama dari daftar tool beku, tetapi hanya **89/90 yang punya JSON argumen terparse**. JSON terparse bukan validitas skema penuh atau bukti bahwa aksi akan berhasil dieksekusi. Kasus 092, misalnya, menjawab “mute this tab” dengan penekanan Enter, yang tidak memenuhi kontrak aksi pertama yang diminta.

Rata-rata Ling yang berguna tidak membuat setiap aksi dapat diandalkan. Hasil ini mendukung pengujian lebih lanjut sebagai perencana hemat; ia tidak menetapkan keandalan end-to-end atau perilaku pemulihan.

## Mini Masih Belum Punya Skor Kualitas yang Sebanding

Dengan API key yang bekerja pada 5 Oktober, kasus native 001 mini kembali mengembalikan **HTTP 404**: OpenRouter tidak menemukan endpoint yang mendukung penggunaan tool. Metadata saat ini masih mengabaikan `tools` dan `tool_choice` dari `supported_parameters`.

Kami menyimpan pengecekan ulang terautentikasi itu bersama penolakan 100 kasus asli 3 Oktober. Tidak ada respons inferensi mini baru untuk dinilai, dan tidak ada alasan mengarang hasil kualitas dari error routing. Ketersediaan rute hosted terpisah dari kapabilitas bobot model yang dirilis.

## Model Mana yang Diuntungkan Tes Ini?

Untuk antarmuka beku ini, **Ling adalah tradeoff hemat terkuat di antara run yang selesai**. Ia memperbaiki Nex Pro pada skor aksi pertama terukur dan efisiensi endpoint. Ia juga menghasilkan lebih banyak aksi tepat dan pilihan tool ideal dibanding M3, sementara M3 menjaga keselarasan Sonnet lebih tinggi.

Jika kesepakatan dengan Sonnet adalah aturan seleksi utama, M3 tetap unggul di tabel tersimpan. Jika biaya rendah, latensi, dan aksi ideal langsung penting bersamaan, Ling layak mendapat uji coba berikutnya. Cakupan panggilan native Pro yang lebih tinggi tidak menutupi skor-nya yang lebih lemah dan jalur terukur yang lebih lambat di sini. Mini tetap perbandingan tertunda sampai rute tool hosted-nya berfungsi.

Verifikasi berguna berikutnya adalah run browser multi-giliran dengan eksekusi tool sungguhan, plus benchmark screenshot terpisah untuk kapabilitas VL Ling. Tidak ada hasil itu yang diklaim oleh rangkaian respons pertama ini.

## Bukti dan Reproduksi

[Artefak perbandingan](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) mencakup snapshot penyedia, konfigurasi Ling yang dirilis, perbandingan machine-readable, akuntansi cache, verifikasi desktop/mobile, dan audit hash atas **401 record tersimpan**. Permintaan baru lengkap dan respons mentah API ada di `test/llm/results/`. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) mendokumentasikan pengaturan persis dan sumber historisnya.

Setel `OPENROUTER_API_KEY` di environment Anda dan pilih tag baru:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Regenerasi laporan asli tanpa panggilan API, lalu build blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Laporan memeriksa permintaan baru terhadap payload builder beku, memverifikasi panggilan mentah dan akuntansi usage, dan mereproduksi skor historis Pro/M3. Percobaan key kedaluwarsa dikecualikan, dan kredensial tidak ada di artefak tersimpan.
