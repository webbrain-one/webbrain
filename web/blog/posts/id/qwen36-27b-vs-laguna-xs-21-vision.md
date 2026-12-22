---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: LLM lokal mana yang lebih baik?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B dan Laguna XS 2.1 menempuh rute yang sangat berbeda menuju AI multimodal lokal. Kami membandingkan arsitektur, hasil planner WebBrain, pertukaran perangkat keras, dan checkpoint vision eksperimental baru Laguna.
excerpt: >
  Qwen tetap menjadi model multimodal lokal siap pakai yang lebih aman, tetapi jembatan vision MoonViT baru Laguna XS 2.1 mengubah MoE 3B-aktif milik Poolside menjadi penantang serius—dan membawa model open-weight Amerika dan Tiongkok jauh lebih dekat ke head-to-head.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: LLM lokal mana yang lebih baik? - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: model lokal mana yang menang?
ogDescription: >
  Multimodalitas dense native versus MoE 3B-aktif dengan jembatan vision MoonViT baru: arsitektur, data benchmark WebBrain, dan putusan deployment lokal.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen masih VLM lokal yang lebih aman hari ini. Jembatan vision baru Laguna membuat MoE 3B-aktif Amerika menjadi penantang serius.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Selama ini, Qwen 3.6 27B adalah jawaban mudah.** Ia dense, multimodal native, secara realistis dapat dikuantisasi untuk RTX 5090, dan sudah berhasil disajikan dalam uji planner lokal kami. Laguna XS 2.1 lebih cepat dan lebih murah dalam perbandingan hosted kami yang lebih baru, tetapi model upstream hanya teks. [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) yang baru mengubah bentuk keputusan itu: Laguna kini menjadi penantang multimodal lokal yang nyata, meskipun paket vision-nya masih eksperimental dan belum menjadi rilis serving drop-in.
---

## Jawaban singkat

Jika Anda ingin satu model lokal teruji untuk teks, tangkapan layar, dan video **hari ini**, pilih [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Ia memiliki integrasi multimodal native, instruksi serving yang matang, dan jalur NVFP4 praktis untuk RTX 5090 32GB.

Jika Anda paling peduli pada kecepatan, efisiensi agentik, dan potensi naik model coding open-weight Amerika yang kini bisa diberi penglihatan, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) tiba-tiba menjadi penantang kuat. Arsitektur MoE-nya adalah keuntungan besar: model menyimpan 33B parameter tetapi hanya mengaktifkan 3B per token, sehingga dapat memakai komputasi per token jauh lebih sedikit daripada Qwen dense. Benchmark teks payload-identik kami sudah menempatkan Laguna di depan pada konsensus peer aksi-eksak, latensi median, dan biaya replay hosted.

Tetapi ini bukan benchmark vision baru. Baris Laguna yang kami ukur adalah **non-vision**: rute OpenRouter yang diuji hanya menerima teks, dan rangkaian itu tidak mengirim gambar ke model mana pun. Checkpoint baru mengubah permukaan kapabilitas Laguna, bukan skor historis. Inferensi gambar end-to-end dan kesetaraan NVFP4 untuk paket vision juga masih tertunda.

Maka putusan kami adalah:

- **Model multimodal lokal siap pakai terbaik:** Qwen 3.6 27B.
- **Arsitektur terbaik untuk potensi kecepatan mentah:** Laguna XS 2.1 Vision.
- **Calon pemenang setelah serving dan validasi agen visual:** benar-benar terbuka.

## Dua arsitektur yang sangat berbeda

Model-model ini menempati percakapan deployment lokal yang serupa, tetapi tidak memakai komputasi dengan cara yang sama.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Kerangka bahasa | Transformer hibrida dense | Transformer Mixture-of-Experts |
| Parameter total / aktif | 27B / 27B | 33B / 3B per token |
| Kedalaman bahasa | 64 lapis | 40 lapis |
| Ukuran tersembunyi | 5,120 | 2,048 |
| Pencampuran sekuens | Tiga lapis attention linier Gated DeltaNet untuk setiap lapis attention penuh | Tiga lapis attention jendela-geser 512 token untuk setiap lapis attention global |
| Tata letak expert | Tidak ada; setiap parameter bahasa adalah bagian dari model dense | 256 expert routed plus satu expert shared; delapan expert routed dipilih per token |
| Konteks native | 262,144 token | 262,144 token |
| Jalur vision | Encoder vision Qwen 27 lapis, 1.152 dimensi, terintegrasi | Menara MoonViT 27 lapis, 1.152 dimensi dari Kimi K2.6 yang dibekukan plus projector PatchMerger terlatih |
| Jembatan vision-ke-bahasa | Terintegrasi ke arsitektur generasi bersyarat Qwen yang dirilis | 30.679.808 parameter BF16 baru terlatih yang memetakan fitur visual tergabung 4.608 dimensi ke ruang token 2.048 dimensi Laguna |
| Permukaan input rilis | Teks, gambar, dan video | Paket image-text eksperimental; integrasi serving dan validasi gambar final tertunda |
| Bentuk lisensi | Apache 2.0 | Kerangka OpenMDW-1.1 plus ketentuan Modified MIT Kimi K2.6 untuk menara vision |

[Kartu model Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) menjelaskan model bahasa dense 27B dengan 64 lapis. Pola berulangannya adalah tiga lapis Gated DeltaNet diikuti satu lapis attention penuh bergate. Hibrida itu memangkas biaya pemrosesan sekuens panjang tanpa merutekan token melalui expert feed-forward yang berbeda. Setiap token tetap memakai kerangka dense 27B.

Multimodalitas Qwen adalah bagian dari arsitektur model yang dirilis. Encoder vision 27 lapis-nya memakai keadaan tersembunyi 1.152 dimensi, patch 16 piksel, penggabung spatial 2x2, dan keluaran 5.120 dimensi yang cocok dengan kerangka bahasa. ID token gambar dan video, perilaku prosesor, dan contoh serving sudah terhubung ke checkpoint.

[Laguna XS 2.1 dari Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) menyerang efisiensi dari arah lain. Ia menyimpan total 33B parameter tetapi hanya mengaktifkan 3B per token. Tiga puluh dari 40 lapis-nya memakai jendela geser 512 token; sepuluh memakai attention global. 256 expert routed memberi model spesialisasi tersimpan jauh lebih besar daripada yang disiratkan komputasi aktifnya.

**Desain MoE itu adalah nilai plus, terutama untuk kecepatan.** Qwen harus menjalankan kerangka dense 27B untuk setiap token; Laguna merutekan setiap token melalui subset kecil expert dan hanya mengaktifkan 3B parameter. Dengan mesin serving yang punya routing dan kernel MoE yang efisien, Laguna seharusnya membutuhkan komputasi model bahasa jauh lebih sedikit per token yang dihasilkan dan dapat memberi latensi lebih rendah atau throughput lebih tinggi. Pengukuran hosted kami konsisten dengan keuntungan arsitektur itu: Laguna mencapai median 1.15 detik versus 2.23 detik milik Qwen, dengan p95 yang jauh lebih ketat.

Angka latensi itu berasal dari rute cloud, bukan GPU fisik yang sama. Menurut pandangan kami, perbedaan itu bisa menjadi lebih besar pada satu RTX 5090 begitu Laguna memiliki runtime lokal teroptimasi: Qwen harus mengeksekusi model bahasa dense 27B untuk setiap token yang dihasilkan, sementara router Laguna mengaktifkan sekitar 3B. Head-to-head lokal juga akan menghilangkan penjadwalan penyedia cloud, batching, jaringan, dan perbedaan rute. Itu adalah harapan arsitektural, bukan hasil yang telah kami ukur; paket Laguna Vision masih membutuhkan jalur serving 5090 end-to-end-nya.

Checkpoint vision WebBrain yang baru membiarkan kerangka Laguna itu dibekukan. Ia juga membekukan menara MoonViT 27 lapis dari [Kimi K2.6 Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). Satu-satunya komponen baru terlatih adalah projector 30.68M parameter: normalisasi lapis, penggabung patch 2x2, lalu dua transformasi linier dengan GELU untuk mengubah fitur MoonViT menjadi token Laguna. Projector itu dilatih pada 100.000 contoh, dengan hingga 512 token gambar tergabung di dalam sekuens pelatihan 2.048 token.

Pembedaan itu penting. Qwen adalah rilis multimodal terintegrasi. Laguna Vision adalah cangkok modular: kerangka teks Amerika yang efisien, menara vision Tiongkok, dan jembatan kompak hasil latihan WebBrain di antara keduanya.

## Apa yang sebenarnya dikatakan benchmark WebBrain

[Benchmark frontier model open Amerika-Tiongkok kami](/blog/american-chinese-open-model-frontier-gap-benchmark) mengirim 100 kasus aksi-pertama WebBrain yang sama ke tiga belas rute OpenRouter. Skor utama membandingkan aksi ternormalisasi setiap model dengan kedua belas peer; tidak ada satu model referensi pun yang bertindak sebagai hakim.

Berikut baris Qwen dan Laguna yang dapat dibandingkan langsung:

| Metrik | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Konsensus peer aksi-eksak | **41.3%** | 38.1% |
| Konsensus peer nama-tool | 73.5% | **74.3%** |
| Valid skema / panggilan dikeluarkan | **88 / 89** | 83 / 92 |
| Pilihan nama-tool ideal | 31 | **36** |
| Aksi ideal eksak | 5 | **17** |
| Latensi median | **1.15s** | 2.23s |
| Latensi p95 | **2.15s** | 19.36s |
| Biaya replay 100 panggilan teramati | **$0.073** | $0.670 |
| Input pada rute yang diuji | **Hanya teks** | Teks, gambar, video |

Ini adalah keputusan yang terbelah.

Laguna lebih cepat, lebih murah, lebih andal secara skema, dan tiga peringkat lebih tinggi dalam konsensus aksi-eksak: ketujuh versus kesembilan. Qwen memilih tool ideal benchmark lebih sering dan menghasilkan lebih banyak aksi ideal eksak. Qwen juga punya sembilan panggilan tidak-valid-skema, sebagian besar filter aksesibilitas cacat, sementara Laguna punya satu argumen `press_keys` yang tidak valid.

Tabel itu mungkin justru meremehkan keuntungan kecepatan lokal Laguna. Ia membandingkan dua rute cloud yang di-hosting secara independen, sehingga tidak dapat memisahkan arsitektur dari infrastruktur penyedia. Pada perangkat keras RTX 5090 yang identik dengan kernel NVFP4 sama matangnya, kami memperkirakan MoE 3B-aktif Laguna akan semakin menjauh dari Qwen dense 27B dalam kecepatan generasi token. Kualifikasi yang diperlukan sama pentingnya: jalur lokal Qwen sudah berfungsi, sementara pengukuran Laguna itu belum dijalankan.

Uji Laguna referensi-Sonnet-terbekukan kami yang lebih awal lebih negatif: 65% keselarasan Sonnet semua-kasus, enam aksi pertama eksak, dan tiga nama tool cacat. Putusan itu adil untuk rute dan harness itu, tetapi tidak pernah merupakan hasil vision. Model Laguna upstream adalah teks-ke-teks, endpoint tidak mengekspos input gambar, dan uji aksi-pertama tidak mengukur pemahaman tangkapan layar. Jalur ulang tiga belas model yang lebih baru juga tetap hanya-teks untuk Laguna, tetapi hasil konsensus peer-nya menunjukkan bahwa model itu lebih kompetitif daripada yang disiratkan pembingkaian satu-referensi awal.

Maka pembacaan yang adil bukan 'Laguna mengalahkan Qwen.' Ini: **kerangka teks Laguna sudah memiliki kualitas planner dan efisiensi yang cukup untuk ikut dalam percakapan, sementara Qwen mempertahankan paket multimodal yang lebih matang dan lebih presisi.** Menambahkan jalur vision menghilangkan cacat struktural terbesar Laguna.

## Mengapa checkpoint vision mengubah segalanya

Agen browser tidak dapat hidup hanya dengan teks. Pohon aksesibilitas dan teks halaman terekstrak melewatkan kanvas, grafik, keadaan error visual, kontrol terpilih, hubungan tata letak, dan antarmuka dengan semantik buruk. Rute Laguna hanya-teks bisa menjadi planner yang efisien, tetapi tidak bisa menjadi satu-satunya model lokal WebBrain.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) mengubah persamaan produk itu. Repositori kini berisi:

- kerangka Poolside Laguna XS 2.1 NVFP4 yang dipatok persis;
- menara vision MoonViT 416.9M parameter yang dibekukan;
- projector PatchMerger 30.68M parameter final yang dilatih pada 100.000 contoh;
- sidik jari dan provenance dapat-dibaca-mesin untuk artefak yang dikemas.

Dalam istilah arsitektural, jembatan yang hilang kini ada. Laguna tidak lagi didiskualifikasi dari daftar pendek model lokal multimodal hanya karena checkpoint upstream tidak dapat melihat.

Itu **tidak** berarti pekerjaan selesai. Kartu model sengaja belum menerbitkan perintah serving. Konfigurasi multimodal, integrasi prosesor dan serving, kesetaraan NVFP4, pemuatan GPU tunggal, dan validasi inferensi gambar final masih terbuka. Resep serving target saat ini adalah konfigurasi Blackwell RTX PRO 6000 96GB, bukan jalur workstation Qwen 32GB yang sudah didemonstrasikan. OCR halus, kontrol kecil, grounding GUI, dan kalibrasi halusinasi juga membutuhkan evaluasi lebih luas.

'Mengubah segalanya' karena itu berarti **Laguna telah bergerak dari tidak lengkap secara struktural menjadi layak secara teknis sebagai model browser penuh**. Itu tidak berarti checkpoint pengembangan yang belum tervalidasi sudah mengalahkan Qwen.

## Mana yang harus Anda jalankan?

| Prioritas Anda | Pilihan lebih baik sekarang | Alasan |
| --- | --- | --- |
| Satu model multimodal privat pada RTX 5090 | **Qwen 3.6 27B NVFP4** | Jalur serving lokal teruji, dukungan gambar/video native, dan median 1.76s dalam run planner lokal kami sebelumnya |
| Kecepatan token yang diharapkan tertinggi pada RTX 5090 yang sama | **Laguna XS 2.1 Vision, setelah dioptimasi** | Hanya 3B parameter bahasa aktif per token; kemungkinan memperlebar keunggulan kecepatan cloud, tetapi belum diukur secara lokal |
| Komputasi aktif terendah untuk teks dan coding | **Laguna XS 2.1** | Hanya 3B dari 33B parameter aktif per token; kuantisasi upstream dan jalur Mac 36GB terdokumentasi |
| Vision browser lokal eksperimental pada perangkat keras Blackwell lebih besar | **Laguna XS 2.1 Vision NVFP4** | Kerangka agentik efisien plus penglihatan MoonViT, jika Anda dapat membantu menyelesaikan dan memvalidasi integrasi serving |
| Pemahaman visual dan video matang | **Qwen 3.6 27B** | Multimodalitas native, terdokumentasi, dan di-benchmark oleh Qwen di seluruh tugas gambar, spasial, dokumen, agen visual, dan video |
| Efisiensi teks hosted WebBrain terukur terbaik | **Laguna XS 2.1** | Konsensus aksi-eksak lebih tinggi, latensi median dan p95 lebih rendah, dan biaya replay teramati lebih rendah dalam run payload-identik |
| Presisi aksi-ideal WebBrain terbaik dari keduanya | **Qwen 3.6 27B** | 36 nama tool ideal dan 17 ideal eksak versus 31 dan 5 milik Laguna |

Pembedaan perangkat keras itu penting. MoE 3B-aktif tidak berarti hanya 3B parameter yang perlu disimpan. Laguna tetap membawa kerangka 33B, dan menara vision, projector, KV cache, mesin serving, serta panjang konteks semuanya mengonsumsi memori. Tetapi begitu paketnya residen, jumlah parameter aktif yang rendah adalah keuntungan komputasi dan kecepatan yang nyata. Kuantisasi dan desain runtime sadar-MoE menentukan seberapa besar keuntungan teoretis itu muncul pada mesin tertentu.

## Open-weight Amerika dan Tiongkok hampir head-to-head

Gambaran geopolitik telah berubah cepat. Dalam benchmark tiga belas model kami, model open-weight Tiongkok masih memegang dua posisi teratas dan enam dari sembilan teratas. Qwen tetap rekomendasi RTX-5090-tunggal terbaik kami karena ia menggabungkan kepemilikan, multimodalitas, dan deployment praktis lebih baik daripada apa pun lain dalam set itu.

Laguna XS 2.1 memperkecil sisi Amerika dari kesenjangan bahkan sebelum vision: model 33B/3B-aktif menempati peringkat ketujuh, merespons dalam 1.15 detik pada median, dan berharga tujuh sen untuk replay. Memberi kerangka itu jalur yang kredibel menuju pemahaman visual membuat model Poolside menjadi pesaing nyata alih-alih spesialis hanya-teks yang cerdik.

Model open-weight Amerika dan Tiongkok kini hampir head-to-head dalam percakapan agen lokal: Qwen unggul dalam kematangan multimodal terintegrasi dan kesiapan GPU konsumen; Laguna menantang dalam efisiensi komputasi aktif, latensi, biaya hosted, dan spesialisasi agentik. Jika paket vision Laguna melewati gerbang serving dan kualitas visual yang tersisa, pilihan akan jatuh pada beban kerja dan perangkat keras alih-alih kesenjangan kapabilitas kategoris.

Ada juga kerumitan yang berguna: Laguna Vision sendiri melintasi batas negara. Poolside memasok kerangka bahasa Amerika, Moonshot memasok menara MoonViT Tiongkok, dan WebBrain memasok projector dan pengemasan. Kemajuan open-weight menjadi kompetitif dan kolaboratif pada saat yang sama.

## Garis bawah

**Qwen 3.6 27B masih lebih baik bagi kebanyakan orang hari ini.** Itulah model yang dipilih ketika Anda ingin VLM lokal teruji dan terintegrasi pada GPU kelas 32GB dan tidak dapat menghabiskan waktu menyelesaikan stack serving.

**Laguna XS 2.1 kini menjadi penantang kuat yang sejati.** Arsitektur MoE-nya bukan sekadar trik ukuran: mengaktifkan 3B alih-alih 27B parameter bahasa memberinya jalur nyata untuk mengalahkan Qwen dalam latensi dan throughput. Baris planner payload-identik-nya sudah lebih cepat dan lebih murah daripada Qwen, dan projector MoonViT baru menghilangkan alasan terbesar kami sebelumnya tidak dapat merekomendasikannya sebagai model browser lengkap.

Uji penentu berikutnya bukan lagi jalur ulang aksi-pertama hanya-teks. Ia adalah benchmark agen visual end-to-end terkendali pada paket NVFP4 jadi: tangkapan layar, OCR, grafik, editor kaya, grounding spasial, validitas panggilan-tool, latensi, dan memori pada perangkat keras lokal nyata. Sampai saat itu, Qwen memenangkan keputusan deployment—tetapi Laguna telah membuat balapan menjadi nyata.

Tag: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
