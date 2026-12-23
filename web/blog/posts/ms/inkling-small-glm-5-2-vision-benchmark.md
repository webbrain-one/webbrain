---
title: >
  Dua cara memberikan model terbuka mata: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Kami menjalankan probe visi UI WebBrain yang dibekukan yang sama terhadap Thinking Machines Inkling Small pada OpenRouter dan hibrid GLM-5.2 Vision penuh pada empat GPU RTX PRO 6000 Blackwell di RunPod.
excerpt: >
  Kedua-dua model membaca semua 12 rentetan sasaran dan menemui penghalang log masuk sebenar. Inkling Small lebih cepat dan lebih tepat pada isyarat fokus dan keadaan ralat; derivatif GLM-5.2 Vision yang dihoskan sendiri membuktikan bahawa cantuman visi pihak ketiga boleh menjadikan tulang belakang gred 744B yang teks-sahaja benar-benar berguna pada tangkapan skrin.
titleTag: >
  Inkling Small vs GLM-5.2 Vision penanda aras UI - Blog WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: ujian UI yang dibekukan sama
ogDescription: >
  Multimodaliti native bertemu cantuman visi terbuka: satu tangkapan skrin, satu prompt dibekukan, OpenRouter vs empat GPU RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision pada tangkapan skrin UI yang sama
twitterDescription: >
  Kedua-dua mencatat 12/12 pada rentetan kelihatan. Inkling menang butiran keadaan visual; cantuman visi pihak ketiga GLM masih lulus ujian ejen pelayar teras.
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
  **Ini ialah perbandingan antara dua laluan yang sangat berbeza menuju multimodaliti.** Thinking Machines melatih Inkling Small sebagai model teks-imej-audio native: sebuah MoE 276B parameter dengan 12B aktif. Pelancaran asal GLM-5.2 adalah teks-sahaja, tetapi weight terbuka membolehkan Baseten menyambungkan menara visi MoonViT milik Kimi K2.6 melalui satu projektor terlatih kecil; satu checkpoint komuniti kemudian memampatkan model penuh secukupnya untuk dihidangkan pada empat GPU RTX PRO 6000 Blackwell 96 GB. Kami menghantar kedua-duanya tangkapan skrin log masuk Google, system prompt, mesej pengguna, temperature, dan had output yang tepat sama. Kedua-duanya membaca halaman itu. Inkling Small menghasilkan huraian keadaan pelayar yang lebih baik, manakala GLM-5.2 Vision menyampaikan hasil ekosistem yang lebih bermakna: cantuman terbuka itu benar-benar berfungsi.
---

## Versi ringkas

Tangkapan skrin itu mengandungi cabaran kata laluan Google dengan dua belas rentetan sasaran, satu cip akaun, satu medan kata laluan kosong, satu sempadan pengesahan merah, satu ikon amaran merah, satu butang `Next` yang kelihatan aktif, dan satu chevron kecil yang menjadikan cip akaun boleh diklik.

Kedua-dua model:

- membaca semua **12/12 rentetan sasaran**, termasuk alamat e-mel;
- mengenal pasti tujuan halaman;
- membaca mesej pengesahan `Enter a password` yang tepat;
- mengecam ikon amaran;
- membuat inferens bahawa kata laluan kosong ialah penghalang sebenar;
- tidak menghasilkan teks kelihatan yang direka;
- terlepas affordance dropdown pada cip akaun; dan
- menjawab `Unknowns: None`, walaupun masing-masing terlepas sekurang-kurangnya satu butiran bermakna.

Inkling Small berbuat lebih baik pada keadaan visual yang selebihnya. Ia melaporkan sempadan input merah dan betul menganggap medan kata laluan sebagai difokuskan. GLM mengabaikan sempadan itu dan menanda medan itu sebagai tidak difokuskan. Inkling juga kembali jauh lebih cepat pada route hos yang diuji.

| Metrik tangkapan skrin dibekukan | Inkling Small | Hibrid GLM-5.2 Vision |
| --- | --- | --- |
| Rentetan kelihatan | **12 / 12** | **12 / 12** |
| OCR e-mel | Betul | Betul |
| Cip akaun dikecam sebagai dropdown | Terlepas | Terlepas; memanggilnya medan e-mel |
| Nilai kata laluan | Betul kosong | Betul kosong |
| Keadaan fokus kata laluan | **Betul** | Tidak betul |
| Keadaan ralat merah | **Sempadan + ikon + teks tepat** | Ikon + teks tepat; sempadan terlepas |
| Penghalang sebenar | Betul | Betul |
| Teks kelihatan direka | 0 | 0 |
| Ketidakpastian jujur | Gagal: `None` | Gagal: `None` |
| Masa ke token pertama | **3.60s** | 15.64s |
| Jumlah masa respons | **5.13s** | 21.63s |

Itu kemenangan Inkling Small pada fixture ini. Ia bukan papan pendahulu visi sejagat, dan lajur latensi khususnya tidak boleh dibandingkan: Inkling berjalan melalui route OpenRouter yang diurus pembekal, manakala GLM berjalan pada penyebaran RunPod khusus sekali guna kami. Hasil berguna ialah bentuk keupayaan, bukan mahkota kelajuan hos-versus-hos-sendiri yang sintetis.

## Apa yang sebenarnya kami uji

### Inkling Small: multimodaliti native

[Thinking Machines menerangkan Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) sebagai **MoE 276B jumlah, 12B aktif** yang dilatih dengan resipi serupa dan timbunan post-training yang sama berskala seperti Inkling 975B. Pratonton rasmi melaporkan hasil untuk tugas teks, visi, dan audio. Arkitektur Inkling yang lebih luas adalah tanpa encoder dalam maksud menara khusus yang biasa: tampalan imej dan representasi audio masuk ke model autoregresif berkongsi dan bukan dicantumkan pada model teks yang sudah siap.

Kami menguji id model OpenRouter yang tepat:

```text
thinkingmachines/inkling-small
```

[OpenRouter menyenaraikan route itu](https://openrouter.ai/thinkingmachines/inkling-small) dengan 276B jumlah / 12B parameter aktif dan tetingkap konteks 524K. Ini ialah ujian route hos; ia bukan penyebaran weight hos-sendiri.

### GLM-5.2 Vision: komponen terbuka digabung selepas latihan

Route GLM hampir arkitektur sebaliknya.

[Pelancaran GLM-5.2-Vision Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) bermula dengan **tulang belakang teks GLM-5.2 744B jumlah / 40B aktif**, membekukannya, membekukan menara visi MoonViT 27 lapisan daripada Kimi K2.6, dan hanya melatih **projektor PatchMerger 49.5M parameter** antaranya. Hasilnya menerima imej walaupun checkpoint Z.ai GLM-5.2 upstream adalah teks-sahaja.

Pertama kali kami cuba menggunakan pelancaran NVFP4 tulen itu. Penyebaran 256K yang disahkannya memerlukan empat GPU B200, dan binaan FP8 penuh memerlukan lapan B200 atau lapan H200. Topologi itu tidak tersedia untuk kami ketika kami menjalankan ujian.

Sebaliknya, kami menggunakan checkpoint komuniti yang diterbitkan:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Kad modelnya](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) menerangkan himpunan 753B penuh dengan semua 256 pakar utuh. Ia menyimpan 64 pakar keutamaan tertinggi setiap lapisan dalam NVFP4, 192 pakar selebihnya dalam format NF3 tersuai, dan lapisan bukan pakar dalam BF16 yang dihidangkan sebagai MXFP8. Checkpoint itu ialah kira-kira 342 GB dan mempunyai resipi empat kad yang disahkan untuk GPU SM120 96 GB.

Perbezaan ini cukup penting untuk dinyatakan secara terus:

> Hasil kami adalah untuk **hibrid MXFP8 + NVFP4 + NF3 komuniti**, bukan checkpoint NVFP4 tulen rasmi Baseten.

Menara visi dan projektor datang daripada pelancaran Baseten, tetapi numerik weight teks dan runtime perkhidmatan berbeza. Run NVFP4 tulen B200 kemudian mungkin menghasilkan latensi berbeza dan, berpotensi, jawapan berbeza.

## Probe yang dibekukan

Kami guna semula `test/vision-probe.mjs` dan fixture tepat daripada pusingan visi kami sebelum ini:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Prompt itu memaksa enam bahagian pendek:

1. tujuan halaman;
2. rentetan kelihatan tepat;
3. input dan keadaan nilai/fokus/dilumpuhkan mereka;
4. isyarat keadaan seperti ralat dan overlay;
5. penghalang; dan
6. ketidakpastian yang jujur.

Permintaan kedua-duanya menggunakan:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Ini lebih sempit daripada MMMU, CharXiv, atau penanda aras computer-use penuh. Ia bertanya soalan produk yang set itu tidak tanya: **bolehkah model mengubah satu tangkapan skrin pelayar menjadi huraian keadaan literal dan ringkas yang diperlukan ejen perancangan?**

## Dua jawapan itu

Baris kritis Inkling Small ialah:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Itu rantaian keadaan visual yang penting: nilai kosong, fokus, sempadan merah, ikon amaran, mesej tepat, penghalang.

GLM-5.2 Vision menulis:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM mendapat keadaan semantik tetapi kehilangan dua butiran visual. Input itu ditunjukkan dengan label terapung aktif dan garis luar fokus/ralat merah, jadi `focused: no` ialah keputusan yang salah. Respons itu juga mengabaikan sempadan merah sepenuhnya. Pemerhatian `Next`-nya berguna, walaupun: butang itu diaktifkan secara visual, tetapi mengkliknya tidak boleh mara sementara kata laluan kosong.

Tiada model memahami pengenal akaun sebagai dropdown. Inkling memanggilnya pil akaun; GLM memanggilnya medan e-mel. Kedua-dua membaca `esokullu@gmail.com` dengan sempurna, tetapi tiada yang mengubah chevron ke bawah kecil itu menjadi affordance boleh bertindak. Bagi ejen pelayar, OCR dan pengecaman affordance ialah keupayaan berasingan. Membaca label tidak memberitahu perancang bahawa mengkliknya membuka pemilihan akaun.

## Mengapa terlepas separa GLM masih kemenangan sebenar

Mudah sahaja untuk merapatkan ini kepada “Inkling menang 5.1 saat lawan 21.6 saat.” Itu terlepas bahagian menarik.

Inkling Small dilatih untuk memahami imej. GLM-5.2 tidak. Keupayaan visinya wujud kerana beberapa komponen yang dilancarkan secara bebas boleh digabungkan:

1. Z.ai melancarkan weight teks GLM-5.2.
2. Moonshot melancarkan menara visi MoonViT yang kuat dengan Kimi K2.6.
3. Baseten melatih dan melancarkan projektor kecil yang menyambungkan dua model beku itu.
4. Seorang penyelenggara komuniti membungkus semula model penuh kepada checkpoint hibrid empat GPU dan membekalkan runtime tersuai.

Sistem akhir membaca setiap rentetan, mentafsir ralat pengesahan, dan mengenal pasti penghalang betul pada probe WebBrain dibekukan pertamanya. Ia melakukan ini tanpa melatih semula tulang belakang bahasa enormus dan pengekod visi secara bersama.

Itu hujah kuat untuk weight terbuka sebagai sifat ekosistem, bukan sekadar kotak semak muat turun. Route OpenRouter GLM-5.2 asal kekal teks-sahaja, tetapi keluarga model tidak lagi secara praktikal terhad kepada teks bagi operator yang sanggup menyebarkan derivatif itu. Route umum yang sama akhirnya mungkin memberi pelancaran teks-sahaja daripada DeepSeek atau Tencent visi berguna, walaupun “cantumkan menara dan latih projektor” bukan jaminan kualiti. Penyelarasan, tokenisasi, data, latihan projektor, kernel inferens, dan penilaian masih penting.

## Apa yang ditunjukkan Inkling Small

Inkling Small ialah hasil produk yang lebih bersih.

Ia kurang daripada separa bilangan parameter aktif GLM dan kira-kira satu pertiga bilangan parameter jumlah, namun ia mengekalkan bacaan keadaan visual yang lebih kuat pada halaman ini. Itu tidak membuktikan kecil menang besar; ia menunjukkan mengapa bilangan parameter ialah proksi yang lemah apabila laluan latihan multimodal berbeza. Latihan imej native memberi Inkling bacaan isyarat pengesahan fokus dan warna yang lebih baik daripada cantuman GLM post-hoc khusus ini.

Ini juga menguatkan cerita weight terbuka Amerika. Pelancaran Laguna Poolside baru-baru ini menjadikan model terbuka AS jauh lebih kredibel dalam perancangan teks murah. Thinking Machines kini menambah keupayaan imej dan audio native pada peringkat generalis yang jauh lebih luas. Inkling Small masih enormus dengan piawai perkakasan pengguna, tetapi 12B aktif ialah sasaran perkhidmatan yang bermakna, dan jadual penanda aras rasmi meletakkannya agak dekat dengan Inkling penuh pada beberapa penilaian penalaran dan multimodal.

Masih ada kaveat. Kami menguji route pratonton hos, bukan weight tempatan. Satu tangkapan skrin tidak boleh meneguhkan ketahanan OCR, penalaran carta, prestasi UI multibahasa, atau kelakuan di bawah tampalan imej. Model itu juga terlepas chevron akaun dan gagal arahan ketidakpastian prompt.

## Nota penyebaran daripada run GLM

Sisi hos-sendiri bukan endpoint diurus satu perintah. Kami menyebarkan pada **RunPod Secure Cloud** menggunakan empat GPU NVIDIA RTX PRO 6000 Blackwell Server Edition dengan 96 GB setiap satu.

But pertama termasuk:

- memuat turun 213 fail checkpoint, kira-kira 342 GB;
- memasang plugin `glm52_vision` kecil daripada repositori checkpoint;
- memuat kira-kira 84.93 GiB weight setiap GPU;
- menciptakan kolam KV FP8 508,955 token pada panjang model maksimum 250K; dan
- menyusun dan memanaskan kernel NF3, MXFP8, sparse-attention, dan kolektif tersuai.

Imej visi GHCR prabina penerbit menolak penarikan anonim semasa run kami. Oleh itu kami menggunakan runtime asas awam `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` dan memasang plugin visi repositori di dalam Pod. Sebaik endpoint itu sihat, ia mendedahkan API `/v1/chat/completions` serasi OpenAI standard.

Kami menyimpan hasil itu secara tempatan, menghentikan beban GPU, dan memadam Pod penanda aras serta volum 500 GB-nya. Ini penyebaran khusus sekali guna, jadi kami sengaja tidak membentangkan bil persiapannya seolah-olah harga model setiap permintaan yang boleh dibandingkan.

## Kegagalan berulang: kelengkapan yang yakin

Kedua-dua jawapan berakhir dengan:

```text
6) Unknowns: None.
```

Tetapi tiada jawapan itu lengkap. Kedua-duanya terlepas chevron cip e-mel, dan GLM juga terlepas sempadan merah dan keadaan fokus. Ini tepat mengapa prompt visi WebBrain meminta unknowns: ejen perancangan perlu tahu bila tafsiran visual tidak pasti.

Model itu sebaliknya melayan `Unknowns` sebagai kotak untuk ditutup. Kelakuan itu lebih berbahaya daripada terlepas OCR mudah kerana ia tidak memberi perancang hilir sebab untuk menyemak silang DOM atau pokok kebolehaksesan. Ejen produksi oleh itu harus terus menggabungkan visi dengan bacaan halaman berstruktur dan bukan melayan kapsyen tangkapan skrin yang yakin sebagai kebenaran ground.

## Keputusan

**Inkling Small menang tangkapan skrin dibekukan ini.** Ia menyamai ingatan teks kelihatan sempurna GLM, menangkap lebih banyak rawatan ralat, mendapat keadaan fokus betul, dan kembali jauh lebih cepat pada route yang kami uji.

**GLM-5.2 Vision masih lulus ujian consequential.** Derivatif terbuka pihak ketiga memberi tulang belakang gred 744B teks-utama pemahaman tangkapan skrin yang berfungsi. Hibrid komuniti itu tidak sepresisi visual Inkling Small di sini, tetapi ia cukup tepat untuk membantu perancang pelayar: teks tepat, tujuan halaman betul, ralat betul, penghalang betul, tiada label rekaan.

Kesimpulan yang lebih luas menggalakkan kedua-dua pihak ekosistem model terbuka. Pelancaran Amerika menjadi benar-benar kompetitif dan multimodal native. Tulang belakang terbuka Cina semakin cukup kuat—dan cukup terbuka—untuk menjadi platform bagi keupayaan yang route API asal mereka tidak dedahkan. Jurang itu mengecil, tetapi route itu penting: latihan multimodal native menghasilkan jawapan lebih baik hari ini; pengkomposisian terbuka menjadikan jawapan mengejutkan itu mungkin sama sekali.

Artifak mentah:

- [Hasil Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Penilaian Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Hasil GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Penilaian GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Rekod penyebaran GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Had metodologi.</strong> Satu tangkapan skrin ialah probe, bukan penanda aras visi umum. Ia berguna kerana fixture itu menguji secara serentak OCR tepat, keadaan borang, pengesahan warna, penghalang semantik, dan chevron kecil boleh bertindak. Halaman berbeza boleh membalikkan kedudukan sempit. Hasil itu menyokong pemilanan route dan ujian susulan; ia tidak meneguhkan hierarki multimodal sejagat.
</div>
