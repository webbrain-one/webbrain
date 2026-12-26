---
title: >
  DiffusionGemma mencapai median 0.35s dalam bench perancang tempatan WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code, dan VibeThinker-3B dalam harness panggilan alat pertama yang dibekukan bagi agen penyemak imbas WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code, dan DiffusionGemma semuanya melengkapkan bench panggilan alat legacy yang dibekukan melalui laluan penyajian yang berbeza. DiffusionGemma merupakan kejutan kelajuan di bawah vLLM dan juga mengendalikan probe visi, tetapi penjanaan gaya difusinya masih memerlukan lebih banyak kerja kebolehpercayaan khusus WebBrain. VibeThinker mengesahkan amaran kad modelnya sendiri: ia bukan model panggilan alat agen penyemak imbas.
titleTag: >
  DiffusionGemma mencapai median 0.35s dalam bench perancang tempatan WebBrain - Blog WebBrain
ogTitle: >
  DiffusionGemma mencapai median 0.35s dalam bench perancang tempatan WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code, dan DiffusionGemma melengkapkan larian perancang tempatan beku WebBrain; DiffusionGemma laju tetapi belum cukup boleh dipercayai untuk WebBrain, dan VibeThinker bukan model agen panggilan alat.
twitterTitle: >
  DiffusionGemma mencapai median 0.35s dalam bench perancang tempatan WebBrain
twitterDescription: >
  Satu tinjauan penyajian tempatan praktikal ke atas empat calon perancang agen penyemak imbas baharu untuk WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Kami menarik empat calon tempatan baharu ke dalam bench WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, dan **VibeThinker-3B**. Hasil praktikalnya: Gemma dan North kedua-duanya melengkapkan larian panggilan alat pertama legacy yang dibekukan pada Q4, DiffusionGemma tidak dapat menggunakan laluan pelayan llama.cpp normal tetapi melengkapkan harness melalui vLLM pada kelajuan sangat tinggi, dan VibeThinker sepadan dengan amaran sendiri: ia tidak dilatih untuk panggilan alat atau agen autonomi. DiffusionGemma menjanjikan, tetapi belum sesuatu yang saya akan letakkan dalam laluan lalai WebBrain.
---

## Apa yang kami jalankan

Ini bukan larian papan pendahulu. Ia semakan realiti penyajian tempatan: bolehkah model-model ini berada di belakang WebBrain sebagai perancang penyemak imbas untuk tindakan pertama?

Untuk larian yang boleh dibandingkan, kami menggunakan harness panggilan alat pertama yang dibekukan:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Ia bermaksud:

- 100 prompt agen penyemak imbas satu giliran.
- Prompt sistem WebBrain Claude Sonnet 4.6 23 Mei dan skema 41 alat, dibekukan.
- Keserasian panggilan teks legacy: tiada medan `tools` asli OpenAI dihantar.
- Satu permintaan aktif pada satu masa.
- GGUF `Q4_K_M` di mana laluan GGUF wujud dan boleh dijalankan.

Nombor ketat di bawah memberi skor hanya pada tindakan pertama model. **Tepat** bermaksud nama alat dan arg sepadan dengan panggilan pertama yang dijangka. **Nama** bermaksud nama alat sepadan tetapi arg berbeza. **Panggilan dihurai** mengukur kebolehpercayaan format, bukan ketepatan.

## Keputusan

| Model | Laluan penyajian | Panggilan dihurai | Tepat | Nama | Median | p95 | VRAM diperhatikan | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Larian teks bersih |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Larian bersih dengan workaround parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB dikhaskan | Sangat laju; probe visi berfungsi |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB dikhaskan | Diberi skor, tetapi tidak disyorkan |

Dua amaran VRAM:

- Nombor llama.cpp ialah bacaan desktop yang diperhatikan pada RTX 5090, bukan pengukuran makmal terasing. Ia termasuk konteks 32k, offload GPU penuh, flash attention jika ada, KV q4, dan satu slot.
- Nombor vLLM bukan keperluan memori minimum model. Endpoint DiffusionGemma mengkhaskan hampir keseluruhan RTX 5090, dan pelayan VibeThinker dikonfigurasi dengan konteks 64k dan 8 jujukan serentak.

## Gemma 4 12B Coder

Model: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Fail tempatan:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma ialah larian llama.cpp paling bersih dalam kumpulan ini.

| Metrik | Nilai |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 94/100 |
| Padanan panggilan pertama tepat | 9/100 |
| Padanan nama alat | 26/100 |
| Latens purata | 2.34s |
| Latens median | 1.91s |
| Latens p95 | 2.81s |
| Kes paling perlahan | 40.5s |
| VRAM diperhatikan | ~8.8-9.0 GB |

Bahagian baiknya ialah kebolehpercayaan format. Di bawah laluan legacy yang dibekukan, Gemma mengeluarkan panggilan yang boleh dihurai dalam 94 kes tanpa ralat pengangkutan. Ia juga pantas: kebanyakan permintaan tiba sekitar dua saat.

Kelemahannya ialah pemilihan tindakan pertama. Ia memanggil `get_accessibility_tree` 57 kali daripada 100. Itu sering menjadi tingkah laku selamat dalam sesi penyemak imbas sebenar, tetapi penanda aras ini meminta tindakan pertama yang dijangka. Apabila pengguna secara eksplisit meminta untuk pergi ke suatu tempat, mencari sesuatu, atau membuka halaman yang diketahui, "periksa tab kosong semasa" biasanya terlalu konservatif.

Kami juga menjalankan `test/vision-probe.mjs` terhadap pelayan yang sama. Probe itu gagal dengan:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Jadi GGUF tertentu ini hanyalah calon perancang teks dalam setup semasa.

## North Mini Code

Model: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 daripada [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Fail tempatan:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North dimuatkan dengan berjaya dalam build llama.cpp semasa yang disediakan:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Tetapi ujian smoke pertama menghadapi masalah lapisan penyajian. Dengan templat asli, North menjana tindakan yang munasabah:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

Endpoint OpenAI llama.cpp menolaknya sebelum mengembalikan respons normal:

```text
The model produced output that does not match the expected peg-native format
```

Untuk larian yang boleh dibandingkan, kami memulakan semula pelayan dengan `--skip-chat-parsing` dan menambah pengekstrak tindakan mentah yang sempit untuk JSON gaya North/Cohere dalam pelari. Prompt itu kekal sebagai prompt legacy beku yang sama, dan tiada alat OpenAI berstruktur dihantar.

| Metrik | Nilai |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 93/100 |
| Padanan panggilan pertama tepat | 9/100 |
| Padanan nama alat | 24/100 |
| Latens purata | 3.30s |
| Latens median | 3.19s |
| Latens p95 | 4.02s |
| Kes paling perlahan | 5.16s |
| VRAM diperhatikan | ~19.5 GB |

North lebih perlahan dan jauh lebih berat daripada Gemma, tetapi lebih stabil daripada yang dicadangkan oleh kegagalan templat pertama. Seperti Gemma, ia sangat mengutamakan `get_accessibility_tree`: 59 daripada 93 panggilan dihurainya menggunakan alat itu. Ia mempunyai 7 jawapan tanpa alat.

Probe visi gagal dengan cara yang sama seperti Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Jadi North juga hanya teks dalam larian tempatan ini.

## DiffusionGemma

Model: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint vLLM berpangkalan pada `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Kami juga menguji GGUF Q4 daripada [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) untuk keserasian llama.cpp tempatan.

Fail tempatan:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma ialah kejutan utama.

Jangkaan ketika masuk adalah mudah: jika model dapat mengekalkan kualiti tindakan lebih kurang sama seperti Gemma 4 26B-A4B sambil berjalan jauh lebih laju, ia mengubah pertukaran agen tempatan. Itulah yang kebanyakan berlaku. Ia tidak mengalahkan larian Gemma 26B lama dari segi kualiti tindakan ketat, tetapi ia cukup hampir untuk menjadi menarik dan jauh lebih laju secara mendadak sebaik pelayan vLLM panas.

| Metrik | Nilai |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 79/100 |
| Padanan panggilan pertama tepat | 10/100 |
| Padanan nama alat | 26/100 |
| Latens purata | 0.38s |
| Latens median | 0.35s |
| Latens p95 | 0.65s |
| Kes paling perlahan | 0.88s |
| VRAM diperhatikan | ~32.0 GB dikhaskan oleh vLLM |

Smoke satu kes pertama mengambil 8.8s dan memilih `about:extensions` dan bukannya `about:addons` yang dijangka Firefox. Selepas pemanasan itu, larian penuh 100 kes selesai dalam masa dinding 37.8s, dengan kebanyakan kes antara 200ms dan 650ms. Itulah bahagian mencolok: ia berkelakuan seperti model tempatan besar, tetapi laluan vLLM yang panas terasa lebih dekat kepada penghala ringan.

Kualiti lebih bercampur. Berbanding dengan larian tersimpan Gemma 4 26B-A4B terdahulu, DiffusionGemma mempunyai:

- skor tepat yang sedikit lebih baik daripada Gemma 4 12B Coder dan North Mini Code,
- skor nama alat 26% yang sama seperti Gemma 4 12B Coder,
- kebolehuraian lebih rendah daripada Gemma 26B, dengan 21 jawapan tanpa alat,
- latens jauh lebih baik daripada setiap larian tempatan kelas besar lain dalam jadual ini.

Amaran itu penting: DiffusionGemma belum terasa cukup boleh dipercayai untuk perancang lalai WebBrain. Dalam penggunaan interaktif ia kadangkala boleh berkelakuan seolah-olah tindakan telah berlaku apabila ia sebenarnya belum diambil lagi. Hipotesis kerja kami ialah laluan penjanaan difusi merupakan sebahagian daripada mod kegagalan itu: ia kurang deterministik selangkah demi selangkah berbanding perancang autoregresif normal, dan automasi penyemak imbas menghukum jenis hanyiran keadaan itu dengan cepat. Kelajuan itu nyata; pengaliran keadaan tindakan masih perlu kerja.

Kejutan lain ialah penglihatan. Tidak seperti GGUF Q4 Gemma 4 12B Coder dan North, endpoint vLLM DiffusionGemma menerima tangkapan skrin `vision-probe.mjs` dan menghasilkan kapsyen berstruktur yang berguna tentang halaman ralat kata laluan Google. Ia mengenal pasti dengan betul tujuan halaman, teks yang kelihatan, input kata laluan berfokus, dan keadaan ralat "Enter a password". Itu menjadikannya lebih daripada sekadar keingintahuan perancang teks.

Masih terdapat pemisahan penyajian yang perlu disedari. `llama-server` dan `llama-cli` standard tidak memuatkan GGUF Q4 dalam tiga build yang kami periksa:

- build `G:\llama` era April yang sedia ada,
- `G:\llama-b9286`,
- build CUDA Windows rasmi `b9714` yang disediakan.

Semua gagal dengan ralat arkitektur yang sama:

```text
unknown model architecture: 'diffusion-gemma'
```

Itu dijangkakan buat masa ini. DiffusionGemma bukan model autoregresif normal, dan nota GGUF menunjuk kepada PR llama.cpp DiffusionGemma dan pelari `llama-diffusion-cli` khusus. Perbincangan Hugging Face untuk GGUF Unsloth juga mencatat bahawa laluan ini hanya CLI buat masa ini, tanpa sokongan `llama-server` lagi.

Jadi kami membina cabang PR itu secara tempatan:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Perintah smoke:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Ia berhasil. Ia menghasilkan jawapan satu ayat yang koheren dan memuncak pada sekitar 21.3 GB jumlah memori 5090 dalam larian smoke. CLI melaporkan sekitar 1.3s jumlah masa penjanaan untuk kanvas 256-token, menggunakan pemberhentian awal terikat entropi.

Tetapi skor WebBrain di atas datang daripada vLLM, bukan daripada laluan CLI GGUF. Bagi pengguna llama.cpp tempatan, ini masih bukan drop-in. Bagi pengguna vLLM dengan VRAM yang cukup, ia tiba-tiba menjadi salah satu calon paling menarik dalam kumpulan itu.

## VibeThinker

Model: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Kami mencuba VibeThinker dengan dua cara.

Pertama, kami menarik GGUF `Q4_K_M` dan menjalankannya melalui llama.cpp. Nombor-nombor itu dibuang. Larian Q4 menunjukkan jawapan berulang, respons tanpa henti, latens tinggi, dan tingkah laku panggilan alat yang lemah. Bagi model 3B, kuantisasi ini mungkin terlalu rugi untuk kes penggunaan ini.

Kemudian kami menjalankan semula model BF16 melalui vLLM pada port 8000. Itu memberi titik data yang lebih bersih:

| Metrik | Nilai |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 84/100 |
| Padanan panggilan pertama tepat | 2/100 |
| Padanan nama alat | 19/100 |
| Latens purata | 6.20s |
| Latens median | 4.97s |
| Latens p95 | 15.13s |
| Kes paling perlahan | 24.4s |
| VRAM diperhatikan | ~26.8 GB dikhaskan oleh vLLM |

Larian yang lebih bersih ini masih menyokong amaran hilir. Kad model VibeThinker berkata ia tidak dilatih dengan data panggilan alat atau pengaturcaraan berasaskan agen dan tidak menasihatkannya untuk panggilan fungsi, orkestrasi API, atau agen pengaturcaraan autonomi. Ia menasihati tugas gaya pengaturcaraan kompetitif sebaliknya.

Itu kelihatan di sini. VibeThinker mengeluarkan panggilan kebanyakan masa, tetapi penghalaan tindakan pertama lemah, jawapan tanpa alat biasa berlaku, dan model itu sering memilih tingkah laku pembacaan/pemeriksaan generik apabila harness mengharapkan tindakan penyemak imbas yang konkrit.

Jadi tafsiran yang adil adalah sempit: VibeThinker mungkin masih menarik untuk prompt penalaran atau pengaturcaraan kompetitif, tetapi keputusan perancang WebBrain ini tidak boleh digunakan sebagai bukti untuk atau terhadap kes penggunaan yang diniatkannya.

## Apa yang akan saya terus uji

Calon tempatan praktikal daripada kumpulan ini ialah DiffusionGemma pada vLLM, Gemma 4 12B Coder, dan North Mini Code.

Gemma lebih ringan dan lebih laju dalam lorong llama.cpp. North lebih berat, sedikit lebih perlahan, dan memerlukan workaround parser, tetapi sebaik tindakan mentah dibenarkan melalui, ia melengkapkan larian penuh dengan bersih. Kedua-duanya mempunyai skor padanan tepat yang sama, dan kedua-duanya terlebih guna `get_accessibility_tree`.

Itu mencadangkan eksperimen berguna seterusnya adalah sisi prompt, bukan sisi model:

- jadikan arahan navigasi langsung lebih kuat,
- kurangkan galakan pemeriksaan apabila tab semasa jelas tidak relevan,
- kekalkan laluan parser legacy beku untuk perbandingan sebanding,
- jalankan semula Gemma dan North selepas perubahan prompt.

DiffusionGemma ialah lorong kelajuan. Ia model paling luar biasa dalam kumpulan itu, dan larian vLLM menunjukkan mengapa orang teruja mengenainya: tingkah laku model besar dengan latens penghalaan panas sub-saat. Soalan yang tinggal ialah sama ada perubahan prompt dapat mengurangkan kadar tanpa alatnya tanpa kehilangan kelajuan itu.

VibeThinker patut kekal di luar jadual perancang agen penyemak imbas melainkan varian terlatih alat muncul.

## Perbandingan dengan larian perancang terdahulu

Untuk konteks, inilah perbandingan alat pertama ketat yang sama merentasi larian tersimpan yang pernah kami uji. Ini bukan lensa skor yang sama seperti pos penanda aras Mei, yang membandingkan model terhadap konsensus dan Sonnet. Jadual ini memainkan semula setiap hasil tersimpan terhadap panggilan pertama ideal `expected/NNN.json` semasa: tepat ialah nama plus arg, nama ialah nama alat sahaja.

| Model | Panggilan dihurai | Tepat | Nama | Latens median |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Perbandingan yang lebih berguna adalah mengikut kelas.

### Padat sederhana: Gemma 4 12B Coder lwn Qwen 3.5 9B

Gemma 4 12B Coder paling hampir dengan Qwen 3.5 9B dari segi semangat: perancang tempatan padat sederhana yang sepatutnya muat dengan selesa di bawah tingkatan model gergasi.

| Model | Panggilan dihurai | Tepat | Nama | Latens median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma menang dari segi kebolehuraian, tetapi Qwen 3.5 9B masih penghala tindakan pertama yang lebih baik dalam main semula ketat tersimpan ini. Kelemahan Gemma bukan format. Ia pemilihan tindakan: terlalu banyak panggilan `get_accessibility_tree` yang selamat tetapi generik apabila Qwen lebih kerap memilih alat yang dijangka secara langsung.

### Kelas mini: VibeThinker 3B lwn Gemma 4 E4B lwn Qwen 3.5 4B

Perbandingan model kecil ialah tempat VibeThinker perlu membuktikan ia dapat memindahkan penalaran ke penggunaan alat agen penyemak imbas. Berbanding larian kelas mini terdahulu, ia tidak dapat.

| Model | Panggilan dihurai | Tepat | Nama | Latens median |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Ini menjadikan kesimpulan VibeThinker lebih jelas. Walaupun dengan BF16/vLLM dan bukannya larian GGUF Q4 yang buruk, ia ketinggalan di belakang kedua-dua Gemma 4 E4B dan Qwen 3.5 4B dengan margin besar dari segi padanan tepat dan nama sahaja. Itu sejajar dengan amaran kad model: VibeThinker mungkin model pengaturcaraan kompetitif/penalaran, tetapi ia bukan model perancang agen penyemak imbas.

### Kelas MoE besar: North lwn Qwen 3.6 35B-A3B lwn Gemma 4 26B

North tergolong dalam tingkatan tempatan besar, di mana soalan ialah sama ada model lebih berat memberikan penghalaan yang lebih baik daripada calon MoE besar yang lebih lama.

| Model | Panggilan dihurai | Tepat | Nama | Latens median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North menjanjikan dari segi operasi kerana ia dimuatkan, muat, dan menghasilkan tindakan yang boleh dihurai selepas workaround `--skip-chat-parsing`. Tetapi ia tidak mengalahkan model tempatan besar yang lebih lama dari segi kualiti tindakan pertama. Qwen 3.6 35B-A3B kekal sebagai rujukan pemilihan tindakan tingkatan besar. Gemma 4 26B-A4B masih mempunyai kualiti penghalaan ketat yang lebih baik daripada DiffusionGemma dalam main semula tersimpan ini, tetapi DiffusionGemma ialah pencilasan kelajuan: median 0.35s berbanding 1.4s untuk Gemma 26B dan 10.3s untuk Qwen 35B.

Latens Qwen itu tidak boleh dibaca sebagai kata akhir tentang model itu. Pada sekitar sepuluh saat ia jauh lebih perlahan daripada larian sekitar satu saat Gemma 4 26B dan laluan vLLM panas sub-saat DiffusionGemma, tetapi saya masih fikir ada ruang untuk menambah baik Qwen 3.6 35B-A3B dengan konfigurasi vLLM yang lebih baik. Isyarat kualiti cukup kuat sehingga timbunan penyajian berhak mendapat lebih banyak penalaan sebelum kami menganggap jurang latens itu kekal.

Model-model baharu itu tidak mengalahkan pendahulu terdahulu dari segi ketepatan tindakan pertama yang ketat. Isyarat lebih kuat mereka adalah dari segi operasi: DiffusionGemma benar-benar laju melalui vLLM dan mampu melihat, Gemma 4 12B Coder ringan dan boleh dihurai, dan North Mini Code berat tetapi juga boleh dihurai sebaik format tindakan aslinya dibenarkan melalui. Ketiga-tiganya memerlukan kerja prompt sebelum mereka dapat mencabar larian Qwen, MiniMax, Sonnet, atau Nemotron yang lebih lama dari segi pemilihan tindakan.
