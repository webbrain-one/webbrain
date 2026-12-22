---
title: >
  Dua cara memberi model terbuka mata: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Kami menjalankan probe visi UI WebBrain beku yang sama terhadap Thinking Machines Inkling Small di OpenRouter dan hybrid GLM-5.2 Vision penuh pada empat GPU RTX PRO 6000 Blackwell di RunPod.
excerpt: >
  Kedua model membaca seluruh 12 string target dan menemukan penghambat sign-in yang sebenarnya. Inkling Small lebih cepat dan lebih akurat pada isyarat fokus dan status error; derivatif GLM-5.2 Vision self-hosted membuktikan bahwa graft visi pihak ketiga dapat membuat backbone kelas 744B yang teks-first benar-benar berguna pada screenshot.
titleTag: >
  Benchmark UI Inkling Small vs GLM-5.2 Vision - Blog WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: uji UI beku yang sama
ogDescription: >
  Multimodalitas native bertemu graft visi terbuka: satu screenshot, satu prompt beku, OpenRouter vs empat GPU RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision pada screenshot UI yang sama
twitterDescription: >
  Keduanya 12/12 pada string terlihat. Inkling menang pada detail status visual; graft visi pihak ketiga GLM tetap lolos uji browser-agent inti.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Ini adalah perbandingan dua jalur yang sangat berbeda menuju multimodalitas.** Thinking Machines melatih Inkling Small sebagai model teks-gambar-audio native: MoE dengan 276B parameter total dan 12B aktif. Rilis GLM-5.2 asli hanya teks, tetapi bobot terbuka memungkinkan Baseten memasang menara visi MoonViT milik Kimi K2.6 melalui projektor kecil yang dilatih; checkpoint komunitas kemudian memadatkan model penuh cukup untuk dilayani pada empat GPU RTX PRO 6000 Blackwell 96 GB. Kami mengirim kepada keduanya screenshot sign-in Google yang persis sama, system prompt, pesan pengguna, temperature, dan batas output yang sama. Keduanya membaca halaman itu. Inkling Small menghasilkan deskripsi status browser yang lebih baik, sementara GLM-5.2 Vision memberi hasil yang paling berdampak bagi ekosistem: graft terbuka itu benar-benar bekerja.
---

## Versi singkat

Screenshot berisi tantangan kata sandi Google dengan dua belas string target, chip akun, kolom kata sandi kosong, border validasi merah, ikon peringatan merah, tombol `Next` yang tampak aktif, dan chevron kecil yang membuat chip akun bisa diklik.

Kedua model:

- membaca **seluruh 12/12 string target**, termasuk alamat email;
- mengidentifikasi tujuan halaman;
- membaca pesan validasi `Enter a password` secara persis;
- mengenali ikon peringatan;
- menyimpulkan bahwa kata sandi kosong adalah penghambat sebenarnya;
- tidak mengarang teks yang terlihat;
- melewatkan affordance dropdown pada chip akun; dan
- menjawab `Unknowns: None`, meski masing-masing telah melewatkan setidaknya satu detail bermakna.

Inkling Small lebih baik pada sisa status visual. Model itu melaporkan border input merah dan memperlakukan kolom kata sandi sebagai terfokus dengan benar. GLM melewati border dan menandai kolom sebagai tidak terfokus. Inkling juga mengembalikan hasil jauh lebih cepat pada route hosted yang diuji.

| Metrik screenshot beku | Inkling Small | Hybrid GLM-5.2 Vision |
| --- | --- | --- |
| String terlihat | **12 / 12** | **12 / 12** |
| OCR email | Benar | Benar |
| Chip akun dikenali sebagai dropdown | Terlewat | Terlewat; menyebutnya kolom email |
| Nilai kata sandi | Benar kosong | Benar kosong |
| Status fokus kata sandi | **Benar** | Salah |
| Status error merah | **Border + ikon + teks persis** | Ikon + teks persis; border terlewat |
| Penghambat sebenarnya | Benar | Benar |
| Teks terlihat yang dikarang | 0 | 0 |
| Ketidakpastian jujur | Gagal: `None` | Gagal: `None` |
| Waktu ke token pertama | **3.60s** | 15.64s |
| Total waktu respons | **5.13s** | 21.63s |

Itu kemenangan Inkling Small pada fixture ini. Ini bukan leaderboard visi universal, dan kolom latensi sangat tidak sebanding: Inkling berjalan lewat route OpenRouter yang dikelola penyedia, sedangkan GLM berjalan pada deployment RunPod khusus sekali-pakai kami. Hasil yang berguna adalah bentuk kemampuannya, bukan mahkota kecepatan sintetis hosted-versus-self-hosted.

## Yang benar-benar kami uji

### Inkling Small: multimodalitas native

[Thinking Machines mendeskripsikan Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) sebagai **MoE 276B total, 12B aktif** yang dilatih dengan resep serupa dan stack post-training scalable yang sama dengan Inkling 975B. Pratinjau resmi melaporkan hasil untuk tugas teks, visi, dan audio. Arsitektur Inkling yang lebih luas bebas-encoder dalam arti menara spesialis yang lazim: patch gambar dan representasi audio masuk ke model autoregresif bersama, bukan diboltkan pada model teks yang sudah jadi.

Kami menguji persis id model OpenRouter:

```text
thinkingmachines/inkling-small
```

[OpenRouter mencantumkan route tersebut](https://openrouter.ai/thinkingmachines/inkling-small) dengan 276B total / 12B parameter aktif dan jendela konteks 524K. Ini adalah uji route hosted; bukan deployment bobot self-hosted.

### GLM-5.2 Vision: komponen terbuka yang dikomposisi setelah pelatihan

Route GLM hampir kebalikan secara arsitektural.

[Rilis GLM-5.2-Vision dari Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) dimulai dengan **backbone teks GLM-5.2 744B total / 40B aktif**, membekukannya, membekukan menara visi MoonViT 27 lapis dari Kimi K2.6, dan hanya melatih **projektor PatchMerger 49.5M parameter** di antaranya. Hasilnya menerima gambar meski checkpoint GLM-5.2 upstream Z.ai murni teks.

Kami pertama mencoba memakai rilis NVFP4 murni itu. Deployment 256K yang tervalidasi membutuhkan empat GPU B200, dan build FP8 penuh membutuhkan delapan B200 atau delapan H200. Topologi itu tidak tersedia bagi kami saat menjalankan uji.

Sebagai gantinya, kami memakai checkpoint komunitas yang dipublikasikan:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Model card-nya](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) mendeskripsikan rakitan 753B penuh dengan seluruh 256 expert utuh. Checkpoint menyimpan 64 expert prioritas tertinggi per layer dalam NVFP4, 192 expert sisanya dalam format NF3 kustom, dan layer non-expert dalam BF16 yang disajikan sebagai MXFP8. Checkpoint berukuran sekitar 342 GB dan punya resep tervalidasi empat kartu untuk GPU SM120 96 GB.

Pembedaan itu cukup penting untuk dinyatakan terang-terangan:

> Hasil kami adalah untuk **hybrid MXFP8 + NVFP4 + NF3 komunitas**, bukan checkpoint NVFP4 murni resmi Baseten.

Menara visi dan projektor berasal dari rilis Baseten, tetapi numerik bobot teks dan runtime serving berbeda. Run NVFP4 murni di B200 nanti bisa menghasilkan latensi berbeda dan, berpotensi, jawaban berbeda.

## Probe beku

Kami memakai ulang `test/vision-probe.mjs` dan fixture persis dari ronde visi kami sebelumnya:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Prompt memaksa enam bagian pendek:

1. tujuan halaman;
2. string terlihat yang persis;
3. input beserta status nilai/fokus/disablenya;
4. sinyal status seperti error dan overlay;
5. penghambat; dan
6. ketidakpastian yang jujur.

Kedua permintaan menggunakan:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Ini lebih sempit daripada MMMU, CharXiv, atau benchmark computer-use penuh. Ia mengajukan pertanyaan produk yang tidak ditanyakan suite itu: **bisakah model mengubah satu screenshot browser menjadi deskripsi status yang ringkas dan literal seperti yang dibutuhkan agen perencana?**

## Dua jawaban

Baris-baris penting Inkling Small:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Itulah rantai status visual yang penting: nilai kosong, fokus, border merah, ikon peringatan, pesan persis, penghambat.

GLM-5.2 Vision menulis:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM mendapatkan status semantik tetapi kehilangan dua detail visual. Input ditampilkan dengan label mengambang aktif dan outline fokus/error merah, jadi `focused: no` adalah keputusan yang salah. Respons itu juga sama sekali melewati border merah. Meski begitu, observasi `Next` berguna: tombolnya secara visual aktif, tetapi klik tidak dapat maju selama kata sandi kosong.

Tidak ada model yang memahami pengenal akun sebagai dropdown. Inkling menyebutnya pil akun; GLM menyebutnya kolom email. Keduanya membaca `esokullu@gmail.com` dengan sempurna, tetapi tidak satu pun mengubah chevron kecil ke bawah menjadi affordance yang bisa ditindaklanjuti. Bagi agen browser, OCR dan pengenalan affordance adalah kemampuan terpisah. Membaca label tidak memberi tahu perencana bahwa klik akan membuka pemilihan akun.

## Mengapa kegagalan parsial GLM tetap kemenangan nyata

Mudah sekali mereduksi ini menjadi “Inkling menang 5.1 detik versus 21.6 detik.” Itu melewatkan bagian yang menarik.

Inkling Small dilatih untuk memahami gambar. GLM-5.2 tidak. Kemampuan visinya ada karena beberapa komponen yang dirilis secara independen dapat digabungkan:

1. Z.ai merilis bobot teks GLM-5.2.
2. Moonshot merilis menara visi MoonViT yang kuat bersama Kimi K2.6.
3. Baseten melatih dan merilis projektor kecil yang menyambungkan dua model beku itu.
4. Seorang maintainer komunitas mengemas ulang model penuh menjadi checkpoint hybrid empat-GPU dan menyediakan runtime kustom.

Sistem akhir membaca setiap string, menginterpretasi error validasi, dan mengidentifikasi penghambat yang benar pada probe beku WebBrain pertamanya. Ia melakukannya tanpa melatih ulang bersama backbone bahasa raksasa dan encoder visi.

Itu argumen kuat untuk bobot terbuka sebagai properti ekosistem, bukan sekadar centang unduhan. Route GLM-5.2 OpenRouter asli tetap murni teks, tetapi keluarga model tidak lagi praktis terbatas pada teks bagi operator yang mau men-deploy derivatifnya. Route umum yang sama pada akhirnya bisa memberi rilis teks-only dari DeepSeek atau Tencent visi yang berguna, meskipun “pasang menara dan latih projektor” bukan jaminan mutu. Alignment, tokenisasi, data, pelatihan projektor, kernel inferensi, dan evaluasi tetap penting.

## Apa yang ditunjukkan Inkling Small

Inkling Small adalah hasil produk yang lebih bersih.

Parameter aktifnya kurang dari setengah GLM dan jumlah parameter totalnya kira-kira sepertiga, namun ia mempertahankan pembacaan status visual yang lebih kuat pada halaman ini. Itu tidak membuktikan kecil mengalahkan besar; itu menunjukkan mengapa jumlah parameter adalah proksi yang buruk ketika jalur pelatihan multimodal berbeda. Pelatihan gambar native memberi Inkling pembacaan yang lebih baik atas fokus dan isyarat validasi berkode warna dibandingkan graft GLM pasca-hoc yang particular ini.

Ini juga memperkuat cerita bobot terbuka Amerika. Rilis Laguna terbaru dari Poolside membuat model terbuka AS jauh lebih kredibel dalam perencanaan teks murah. Thinking Machines kini menambahkan kemampuan gambar dan audio native pada level generalist yang jauh lebih luas. Inkling Small tetap raksasa menurut standar perangkat keras konsumen, tetapi 12B aktif adalah target serving yang bermakna, dan tabel benchmark resmi menempatkannya mengejutkan dekat dengan Inkling penuh pada beberapa evaluasi penalaran dan multimodal.

Tetap ada catatan. Kami menguji route pratinjau hosted, bukan bobot lokal. Satu screenshot tidak dapat menetapkan ketahanan OCR, penalaran grafik, kinerja UI multibahasa, atau perilaku pada crop gambar. Model itu juga melewatkan chevron akun dan gagal pada instruksi ketidakpastian prompt.

## Catatan deployment dari run GLM

Sisi self-hosted bukan endpoint terkelola satu perintah. Kami men-deploy di **RunPod Secure Cloud** menggunakan empat GPU NVIDIA RTX PRO 6000 Blackwell Server Edition masing-masing 96 GB.

Boot pertama mencakup:

- mengunduh 213 file checkpoint, sekitar 342 GB;
- memasang plugin `glm52_vision` kecil dari repositori checkpoint;
- memuat sekitar 84.93 GiB bobot per GPU;
- membuat pool KV FP8 508,955 token pada panjang maksimum model 250K; dan
- mengompilasi dan menghangatkan kernel NF3, MXFP8, sparse-attention, dan kolektif kustom.

Image visi GHCR prebuilt penerbit menolak pull anonim selama run kami. Karena itu kami memakai runtime dasar publik `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` dan memasang plugin visi repositori di dalam Pod. Setelah endpoint sehat, ia mengekspos API `/v1/chat/completions` standar yang kompatibel dengan OpenAI.

Kami menyimpan hasilnya secara lokal, menghentikan beban kerja GPU, dan menghapus Pod benchmark beserta volume 500 GB-nya. Ini deployment khusus sekali-pakai, jadi kami sengaja tidak menyajikan tagihan setup-nya seolah harga model per-request yang sebanding.

## Kegagalan berulang: kelengkapan yang percaya diri

Kedua jawaban ditutup dengan:

```text
6) Unknowns: None.
```

Tetapi tidak ada jawaban yang lengkap. Keduanya melewatkan chevron chip email, dan GLM juga melewatkan border merah dan status fokus. Inilah tepatnya mengapa prompt visi WebBrain meminta unknowns: agen perencana harus tahu kapan interpretasi visual tidak pasti.

Model-model itu justru memperlakukan `Unknowns` sebagai kotak yang harus dicentang. Perilaku itu lebih berbahaya daripada sekadar miss OCR karena tidak memberi perencana hilir alasan apa pun untuk memeriksa silang DOM atau accessibility tree. Karena itu agen produksi harus terus menggabungkan visi dengan pembacaan halaman terstruktur alih-alih memperlakukan caption screenshot yang percaya diri sebagai ground truth.

## Putusan

**Inkling Small menang pada screenshot beku ini.** Ia menyamai recall teks terlihat GLM yang sempurna, menangkap lebih banyak penanganan error, mendapatkan status fokus dengan benar, dan kembali jauh lebih cepat pada route yang kami uji.

**GLM-5.2 Vision tetap lolos uji yang berarti.** Derivatif terbuka pihak ketiga memberi backbone kelas 744B teks-first pemahaman screenshot yang bekerja. Hybrid komunitas tidak sepresisi Inkling Small secara visual di sini, tetapi cukup akurat untuk membantu perencana browser: teks persis, tujuan halaman benar, error benar, penghambat benar, tanpa label karangan.

Kesimpulan yang lebih luas mengejutkan dalam arti baik bagi kedua sisi ekosistem model terbuka. Rilis Amerika menjadi benar-benar kompetitif dan multimodal secara native. Backbone terbuka Tiongkok semakin cukup kuat—dan cukup terbuka—untuk menjadi platform bagi kemampuan yang tidak diekspos route API aslinya. Jaraknya menyempit, tetapi route-nya penting: pelatihan multimodal native menghasilkan jawaban yang lebih baik hari ini; komposisi terbuka membuat jawaban yang mengejutkan itu mungkin sama sekali.

Artefak mentah:

- [Hasil Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Evaluasi Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Hasil GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Evaluasi GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Catatan deployment GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Batasan metodologi.</strong> Satu screenshot adalah probe, bukan benchmark visi umum. Ia berguna karena fixture ini sekaligus menguji OCR persis, status formulir, validasi berkode warna, penghambat semantik, dan chevron kecil yang bisa ditindaklanjuti. Halaman berbeda bisa membalikkan peringkat yang sempit. Hasil ini mendukung routing dan uji lanjutan; ia tidak menetapkan hierarki multimodal universal.
</div>
