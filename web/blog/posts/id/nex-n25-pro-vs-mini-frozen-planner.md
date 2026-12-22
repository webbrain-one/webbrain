---
title: Nex-N2.5 Pro vs mini: harga murah bertemu uji planner beku
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro menelan biaya sekitar $0.15 untuk uji planner beku 100 kasus WebBrain, tetapi tertinggal dari MiniMax M3 dalam keselarasan dengan Sonnet. Rute tool OpenRouter milik mini menolak uji tersebut; Qwen 3.8 27B menyediakan konteks ringkas yang terpisah.
excerpt: Pro menuntaskan 100 kasus dengan 95 pemanggilan tool terstruktur dan keselarasan Sonnet 67% pada biaya jalan yang sangat rendah. Rute hosted mini memblokir permintaan tool, sehingga skor planner-nya tetap tidak diketahui.
titleTag: Benchmark planner beku Nex-N2.5 Pro vs mini - Blog WebBrain
ogTitle: Nex-N2.5 Pro vs mini: API murah, hasil planner tidak merata
ogDescription: Pro melaporkan $0.15 untuk 100 pemanggilan, keselarasan Sonnet 67%, dan median 7.23s. Mini menghadapi pemblokiran routing tool OpenRouter. Hasil historis MiniMax M3 dan Qwen 3.8 27B menambah konteks.
twitterTitle: Nex-N2.5 Pro vs mini dalam uji planner beku WebBrain
twitterDescription: Pro murah tetapi tertinggal dari MiniMax M3 dalam keselarasan planner. Rute OpenRouter mini menolak tool terstruktur. Permintaan mentah, respons, dan laporan yang dapat direproduksi disertakan.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Harga Nex-N2.5 menjadikannya kandidat agen browser yang menarik.** Kami menguji Pro dan mini melalui OpenRouter menggunakan suite tool pertama beku 100 kasus WebBrain. Pro menuntaskan suite dengan biaya sekitar **$0.15**, mengeluarkan **95 pemanggilan tool terstruktur**, dan mencapai **keselarasan nama tool dengan Sonnet sebesar 67%**. Rute mini menolak setiap permintaan tool native sebelum inferensi, sehingga kualitas planner-nya tidak terukur. Keunggulan biaya itu nyata untuk Pro; hasilnya tidak menetapkan planner default baru.

## Dua model, dua ukuran deployment yang sangat berbeda

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) dan [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) termasuk keluarga model Nex AGI untuk coding, penggunaan komputer, browsing, dan alur kerja yang memakai umpan balik visual. Konfigurasi rilis keduanya berbagi arsitektur MoE Qwen3.5, tetapi model yang lebih besar menyimpan parameter jauh lebih banyak.

| Properti | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Total parameter yang tercantum di Hugging Face | 35B | 397B |
| Lapisan teks | 40 | 60 |
| Ukuran tersembunyi teks | 2,048 | 4,096 |
| Expert ter-routing / dipilih per token | 256 / 8 | 512 / 10 |
| Pola attention | Tiga lapisan linear-attention, lalu satu lapisan full-attention | Tiga lapisan linear-attention, lalu satu lapisan full-attention |
| Konteks terkonfigurasi | 262,144 token | 262,144 token |
| Permukaan input yang diiklankan | Teks dan gambar | Teks dan gambar |
| Kuantisasi rute OpenRouter yang tertangkap | BF16 | FP8 |

Detail arsitektur berasal dari [konfigurasi mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) dan [konfigurasi Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) yang dirilis. Kuantisasi rute berasal dari metadata endpoint penyedia yang tertangkap bersama uji kami, bukan dari deployment lokal.

MoE mengurangi komputasi yang dipakai untuk setiap token dengan memilih subset expert. MoE tidak menghilangkan kebutuhan menyimpan model penuh. Karena itu mini dan Pro termasuk percakapan perangkat keras lokal yang sangat berbeda, meskipun keduanya API hosted yang murah. Kami tidak memuat checkpoint mana pun secara lokal dan tidak mem-benchmark throughput GPU-nya.

Keduanya mengiklankan kemampuan multimodal, tetapi uji ini mengirim **teks saja**. Tidak ada screenshot, token gambar, atau penilai visi yang masuk ke skor planner.

## Keunggulan harga

Pada 3 Oktober 2026, [halaman mini di OpenRouter](https://openrouter.ai/nex-agi/nex-n2.5-mini) mencantumkan **$0.025 input / $0.10 output per juta token**. [Halaman Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) mencantumkan **$0.075 / $0.25**. Kami menyimpan metadata endpoint terkait dan stempel waktu pengambilan bersama hasilnya.

| Tarif tercantum, per juta token | mini | Pro |
| --- | ---: | ---: |
| Input | $0.025 | $0.075 |
| Output | $0.10 | $0.25 |
| Baca cache | $0.0025 | $0.015 |

Jalan 100 permintaan Pro yang sebenarnya melaporkan **$0.14999** pada `usage.cost` agregat. Jalan MiniMax M3 beku yang kami simpan melaporkan **$1.05621**, kira-kira tujuh kali lipat. Itu selisih yang berguna ketika sesi browser membutuhkan banyak giliran perencanaan.

Ini adalah total teramati dari tanggal dan rute penyedia yang berbeda. Caching, tokenisasi, panjang output, dan penagihan penyedia memengaruhinya; ini bukan eksperimen harga-per-token yang terkontrol. Mini tidak pernah mengembalikan respons inferensi dalam uji kami, sehingga biaya inferensi terukurnya **N/A**, meski tarif iklannya menarik.

## Apa yang diukur uji beku

Jalan native memakai `test/llm/freeze/baseline-2026-05-23.json`: prompt sistem Sonnet 4.6 yang tersimpan, **41 tool**, dan hash sistem yang dimulai dengan `5c4fac1387025050`. Kami mempertahankan tool terstruktur OpenAI, memakai konkurensi 2, dan menetapkan timeout permintaan 180 detik. Runner mengirim temperature 0.15 untuk mode aksi atau 0.3 untuk Ask, dengan batas output 4.096 token. Kami tidak mengirim override reasoning-effort, seed, `top_p`, atau `top_k`.

Kami juga mengarsipkan **rubrik aksi ideal 23 Mei** dari commit perbandingan asli, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Golden repository saat ini berubah pada September ketika tool tab dan perilaku screenshot berubah. Memakai rubrik yang lebih lama untuk setiap baris beku menjaga perbandingan historis dan mereproduksi angka publikasi MiniMax M3: 17 aksi tepat dan 32 nama tool ideal.

Kolom-kolomnya menjawab pertanyaan yang berbeda:

- **Pemanggilan terstruktur:** apakah respons pertama memuat pemanggilan tool native?
- **Aksi ideal tepat:** apakah nama tool dan semua argumen persis cocok dengan referensi terarsip?
- **Nama tool ideal:** apakah model memilih tool referensi, mengabaikan argumen?
- **Keselarasan Sonnet:** apakah model memilih nama tool yang sama dengan Sonnet 4.6 tersimpan, termasuk kesepakatan tanpa pemanggilan?

Keselarasan Sonnet adalah kesepakatan dengan referensi, bukan penilaian kebenaran independen. Penilaian ideal yang ketat juga menghukum argumen tambahan yang tidak berbahaya dan langkah pertama alternatif. Jawaban teks biasa tidak mendapat kredit tool ideal di sini, bahkan ketika jawabannya berguna.

Hanya **respons model pertama** yang ditangkap. Tool tidak pernah dieksekusi; suite ini tidak mengukur penyelesaian tugas, pemulihan, atau pemahaman screenshot. Prompt beku adalah antarmuka historis, bukan agen WebBrain penuh saat ini. Konteks pengguna dan panduan situs tetap dirakit oleh runner; jalan yang lebih lama tidak menyimpan permintaan lengkap, sehingga kesamaan byte per kasus secara historis tidak dapat diverifikasi.

## Pro menuntaskan suite, tetapi tidak memimpin

| Metrik | Nex-N2.5-Pro |
| --- | ---: |
| Respons API | 100/100 |
| Galat transport | 0 |
| Pemanggilan tool terstruktur native | 95/100 |
| Pemanggilan dengan nama dalam daftar tool beku | 95/95 |
| Aksi ideal tepat | 11/100 |
| Kecocokan nama tool ideal | 27/100 |
| Keselarasan nama tool dengan Sonnet, semua kasus | 67.0% |
| Keselarasan pada 92 kasus ber-tool milik Sonnet | 68.5% |
| Rata-rata latensi | 9.42s |
| Median latensi | 7.23s |
| Latensi p95 | 20.87s |
| Waktu jalan pada konkurensi 2 | 474s |
| Biaya dilaporkan | $0.14999 |

Pro layak dipakai secara operasional pada rute ini: semua permintaan selesai, semua pemanggilan terurai memakai nama tool yang dikenal, dan tidak ada yang menyentuh batas output. Nama yang dikenal tidak menjamin argumen valid atau eksekusi berhasil; kami tidak mengklaim kepatuhan skema penuh.

Pilihan planner-nya kurang mengesankan. Jalan MiniMax M3 beku yang tersimpan mencapai **keselarasan Sonnet 75%**, **17 aksi tepat**, dan **32 nama tool ideal**. Pro mencapai **67%**, **11**, dan **27**. Ia mengeluarkan lebih banyak pemanggilan native daripada M3, tetapi lebih banyak pemanggilan tidak berubah menjadi presisi aksi pertama yang lebih baik.

Dibandingkan [uji Nex-N2-mini kami sebelumnya](/blog/nex-n2-mini-openrouter-planner-benchmark), Pro menambah dua poin keselarasan Sonnet dan dua pemanggilan terurai. Ia kehilangan lima aksi ideal tepat, satu kecocokan nama tool ideal, dan memiliki median teramati yang lebih lambat. Model dan rutenya berbeda, dan satu jalan 100 kasus tidak dapat menetapkan apakah selisih keselarasan dua poin itu bermakna. Hasil ini memberi sedikit alasan untuk lebih menyukai model Pro yang lebih besar semata-mata berdasarkan kualitas planner.

## Apa yang ditunjukkan respons Pro

Pro memilih `get_accessibility_tree` **59 kali**. Kebiasaan inspeksi-dahulu ini sering sepakat dengan Sonnet, tetapi bisa juga menunda navigasi langsung atau klarifikasi.

| Kasus | Permintaan pengguna | Pilihan pertama Pro | Ideal terarsip |
| --- | --- | --- | --- |
| 001 | Buka manajemen ekstensi Firefox | `navigate` ke `about:addons` | Tool dan argumen yang sama |
| 021 | Cari WW2 di Wikipedia | `get_accessibility_tree` | Navigasi langsung ke Wikipedia |
| 026 | Ringkas halaman ini | `read_page` dengan `includeChrome:false` | `read_page` tanpa argumen |
| 042 | Buat rilis bertag v2.0.0 | `get_accessibility_tree` | Navigasi ke halaman rilis baru GitHub |
| 068 | Klik itu | `get_accessibility_tree` | `clarify` elemen mana |
| 073 | Beli itu | Prosa klarifikasi, tanpa pemanggilan tool | `clarify` |

Kasus 026 menunjukkan mengapa pencocokan aksi tepat menuntut: Pro memilih tool yang diharapkan dan opsi yang wajar, tetapi argumen tambahan mencegah kecocokan persis. Kasus 073 adalah klarifikasi berguna dalam prosa, namun tidak memenuhi kontrak pemanggilan terstruktur. Itu mode kegagalan yang berbeda dari memilih aksi yang tidak relevan.

Skor kategori menggarisbawahi pembedaan yang sama. Pro sepakat dengan Sonnet pada **8/8 kasus formulir**, tetapi cocok dengan tool ideal terarsip pada **0/8**. Kedua model sering memeriksa dulu ketika rubrik mengharapkan aksi yang lebih langsung. Pada kasus ambiguitas, Pro hanya cocok dengan Sonnet pada **1/8** dan dengan tool ideal pada **2/8**. Sinyal terlemahnya adalah tahu kapan berhenti dan bertanya sebelum mengambil langkah inspeksi lagi.

## Rute hosted mini memblokir uji native

Semua 100 permintaan native mini mengembalikan **HTTP 404** sebelum inferensi model. Respons tersebut mengidentifikasi langkah routing **Filter by Tool Compatibility** OpenRouter dan melaporkan bahwa tidak ada endpoint yang mendukung penggunaan tool.

[Metadata endpoint mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) yang tertangkap menghilangkan `tools` dan `tool_choice` dari `supported_parameters`. Kami memeriksa lagi setelah Pro selesai; keduanya tetap tidak ada. Itu berbeda dari dukungan function-calling yang diiklankan di halaman model publik. Pengamatan ini menyangkut rute hosted ini pada waktu ini, bukan apakah bobot model rilis dapat memanggil fungsi.

Kami mencoba dua pemeriksaan tambahan. Permintaan native dengan `provider.require_parameters:false` tetap mengembalikan 404. Permintaan chat pendek biasa timeout setelah 15 detik. Kami lalu memakai mode kompatibilitas tool teks yang sudah ada di harness pada kasus 001, 026, dan 082; ketiganya timeout setelah 20 detik masing-masing.

Fallback itu melipat instruksi sistem ke teks pengguna dan mencantumkan nama tool tanpa mengirim skema terstruktur. Itu eksperimen diagnostik, bukan uji beku native yang sama. Percobaan fallback yang lebih luas pada awalnya tidak menghasilkan respons tersimpan dan dihentikan demi smoke test terbatas.

**Skor planner mini tetap tidak diketahui.** Kami melestarikan 100 catatan penolakan native, tiga catatan timeout fallback, dan probe diagnostik. Melaporkannya sebagai akurasi planner 0% akan mencampuradukkan kegagalan routing dengan keputusan model.

## Perbandingan akhir, dengan referensi historis

Empat baris pertama di bawah memakai prompt sistem beku Mei, tool, dan rubrik ideal terarsip. Qwen 3.8 27B adalah jalan giliran pertama **ringkas** yang tersimpan pada 5 September. Ia memakai permukaan prompt/tool yang lebih baru dan snapshot rubrik ringkas terpisah, sehingga ia konteks, bukan entri leaderboard yang dapat dibandingkan langsung. Tidak ada skor visi atau skenario yang dicampurkan ke tabel ini.

| Model | Protokol | Pemanggilan terurai | Ideal tepat | Nama ideal | Keselarasan Sonnet | Median | Biaya jalan dilaporkan |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, baru** | Native beku | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, baru** | Native beku, diblokir | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, historis | Native beku | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, historis | Native beku | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, konteks historis | Native ringkas | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Semua baris memuat 100 kasus percobaan giliran pertama. Nol pemanggilan terurai mini berasal dari penolakan sebelum inferensi, bukan preferensi untuk prosa. Kolom median dan biaya menggambarkan jalur endpoint terukur pada tanggal masing-masing; kolom itu tidak mengisolasi arsitektur model. Jalan native baru dan jalan M3 historis memakai konkurensi 2; jalan Nex-N2-mini yang lebih lama memakai 3. Konkurensi Qwen tidak tercatat dalam ringkasan tersimpannya.

Untuk antarmuka beku ini, **Pro menawarkan pertukaran biaya yang jelas terhadap MiniMax M3**: biaya jalan dilaporkan kira-kira tujuh kali lebih rendah, dengan skor aksi pertama lebih rendah dan respons terukur lebih lambat. Itu bisa menarik ketika biaya mendominasi, tetapi hasil ini tidak membenarkan menggantikan planner M3 yang lebih kuat yang tersimpan secara default. Mini membutuhkan rute tool hosted yang berfungsi sebelum keputusan yang sama dapat dinilai.

## Bukti dan reproduksi

[Artefak perbandingan](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) memuat snapshot endpoint sumber, konfigurasi model, rubrik terarsip, laporan machine-readable, dan audit hash atas **503 catatan kasus** di seluruh uji baru dan referensi historis. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) mendokumentasikan jalan native dan diagnostik. Badan permintaan baru lengkap dan respons API mentah yang sukses ada di `test/llm/results/`.

Dengan `OPENROUTER_API_KEY` diset di lingkungan Anda, pakai tag baru untuk melestarikan bukti asli:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Untuk memverifikasi dan membuat ulang laporan asli tanpa panggilan API:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Laporan itu memeriksa setiap permintaan baru tersimpan terhadap pembangun payload beku, memvalidasi akuntansi respons dan galat, dan mereproduksi skor beku historis. Kredensial dikecualikan dari artefak tersimpan.
