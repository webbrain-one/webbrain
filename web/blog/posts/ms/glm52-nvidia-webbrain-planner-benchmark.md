---
title: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Kami menjalankan z-ai/glm-5.2 melalui suite planner alat pertama ejen pelayar WebBrain yang frozen, full, mid dan compact pada NVIDIA. Ia sepatutnya calon model terbuka frontier yang lebih kuat daripada rujukan Sonnet lama, tetapi keputusan planner yang sempit ini lebih berhati-hati.
excerpt: >
  GLM-5.2 melengkapkan empat suite planner WebBrain bersaiz 100 kes dengan sifar ralat penghantaran selepas larian disambung semula. Baris frozen berada pada penjajaran Sonnet 69%, 21 panggilan pertama tepat dan 36 padanan nama alat ideal.
titleTag: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain
ogDescription: >
  z-ai/glm-5.2 melengkapkan suite planner frozen, full, mid dan compact WebBrain pada NVIDIA, tetapi keputusan alat pertamanya belum menjadikannya titik rujukan baharu WebBrain.
twitterTitle: >
  Benchmark planner WebBrain GLM-5.2
twitterDescription: >
  GLM-5.2 melalui NVIDIA: keputusan planner alat pertama WebBrain frozen/full/mid/compact, dengan penjajaran Sonnet frozen 69% dan tiada claims kelajuan perkhidmatan.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` ialah jenis calon model terbuka frontier yang sepatutnya membuat WebBrain memberi perhatian. Kami menjalankannya melalui set planner frozen WebBrain dan tier prompt Full, Mid dan Compact semasa menggunakan endpoint chat-completions serasi OpenAI NVIDIA. Jangkaan sebelumnya tinggi: model dalam kelas ini sepatutnya lebih baik daripada rujukan Sonnet lama dalam banyak tetapan umum. Namun, dalam harness planner alat pertama pelayar WebBrain, keputusannya berguna tetapi tidak menetapkan rujukan.
---

## Mengapa larian ini penting

[Rujukan API NVIDIA menyenaraikan `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) sebagai Model Bahasa Besar yang tersedia melalui API chat-completionsnya. Itu menjadikannya sasaran mudah untuk pemeriksaan planner WebBrain: runner yang sama, lensa pengskoran alat pertama yang sama, tetapi model yang sepatutnya lebih dekat ke frontier daripada snapshot Sonnet lama yang kami gunakan sebagai garis rujukan stabil.

Ayat terakhir itu penting. Kami **tidak** membaca "Sonnet match" sebagai skor kecerdasan sejagat. Dalam siaran ini, ia bermaksud sesuatu yang lebih sempit: adakah model memilih nama alat pertama yang sama seperti baris Claude Sonnet 4.6 yang disimpan dari 23 Mei 2026? Baris Sonnet itu berguna kerana ia memberikan kita trace tingkah laku ejen pelayar yang tetap dan sebenar. Ia bukan sesuatu yang keramat.

Soalan di sini mudah: bolehkah GLM-5.2 menjadi titik rujukan planner WebBrain yang lebih baik, atau sekurang-kurangnya menggantikan baseline berbentuk Sonnet lama dengan jelas?

Bukan daripada larian ini.

## Apa yang kami jalankan

Larian frozen menggunakan baseline WebBrain 23 Mei 2026 yang sama digunakan oleh siaran planner terkini: system prompt dan skema 41 alat Claude Sonnet 4.6, system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Kemudian kami menjalankan tier prompt WebBrain Act semasa dengan skema alat semasa:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Ini adalah larian native OpenAI structured-tools. Tiada fallback chat-template digunakan, dan payload permintaan tidak disimpan.

Satu nota operasi: kami menggunakan tier percuma NVIDIA, jadi set lengkap mengambil masa yang lama dan memerlukan larian sambungan semula. Saya tidak akan menggunakan larian ini untuk membuat claims prestasi perkhidmatan.

Fail keputusan dalam repo:

| Suite | Direktori keputusan |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Keputusan

| Suite | Kes | Dihurai / sah | Panggilan pertama tepat | Nama alat ideal | Padanan Sonnet | Padanan Sonnet apabila Sonnet menggunakan alat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Bahagian paling sihat dalam keputusan ini ialah kebolehpercayaan: keempat-empat suite yang disertakan selesai pada 100/100 kes, dan setiap panggilan alat pertama yang dihurai menggunakan nama alat yang sah untuk skema suite itu.

Bacaan kualiti planner lebih bercampur. Baris frozen ialah perbandingan apple-to-apple paling bersih terhadap trace Sonnet lama, dan ia berada pada penjajaran nama Sonnet 69/100. Itu agak membanggakan, tetapi tidak cukup untuk menjadikan GLM-5.2 sauh baharu bagi benchmark ini. Tier Full, Mid dan Compact semasa kekal dalam jalur yang lebih kurang sama, yang berguna kerana ia mencadangkan keputusan ini bukan sekadar artifak prompt frozen.

Skor tepat dan nama-ideal juga berhati-hati. GLM-5.2 boleh memilih alat pelayar yang munasabah, tetapi ia tidak secara konsisten mendarat pada tindakan pertama kanonik WebBrain dalam kes-kes frozen ini.

## Rumusan

Bacaan saya: GLM-5.2 kekal sebagai model penting untuk disimpan dalam matriks WebBrain, tetapi keputusan ini tidak menggantikan rujukan Sonnet lama. Ia sepatutnya lebih kuat daripada snapshot Sonnet lama itu dari segi kemampuan model yang lebih luas; harness ini sekadar menanyakan soalan yang berbeza dan lebih sempit.

Perbandingan seterusnya yang lebih baik mungkin bukan baris Sonnet lama yang lain. Ia adalah batch frontier seterusnya: ChatGPT 5.6 Sol, Claude Fable 5, dan sistem tier atas baharu lain apabila ia menjadi praktikal untuk dijalankan melalui suite yang sama. Kami mungkin juga menjalankan semula GLM-5.2 di luar tier percuma, di mana kekangan operasi lebih bersih.

Buat masa ini, kesimpulan konservatif ialah:

> GLM-5.2 ialah calon planner WebBrain yang serius, tetapi belum menjadi titik rujukan planner baharu WebBrain.
