---
title: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Kami menjalankan z-ai/glm-5.2 melalui suite planner first-tool browser-agent WebBrain yang frozen, full, mid dan compact pada NVIDIA. Ia sepatutnya menjadi kandidat model terbuka frontier yang lebih kuat daripada rujukan Sonnet lama, tetapi keputusan planner yang sempit ini lebih berhati-hati.
excerpt: >
  GLM-5.2 melengkapkan empat suite planner WebBrain 100 kes dengan sifar ralat pengangkutan selepas larian yang disambung semula. Baris frozen berada pada 69% penjajaran dengan Sonnet, 21 first call tepat dan 36 padanan nama tool ideal.
titleTag: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 belum menjadi rujukan planner baharu WebBrain
ogDescription: >
  z-ai/glm-5.2 melengkapkan suite planner frozen, full, mid dan compact WebBrain pada NVIDIA, tetapi keputusan first-tool-nya belum menjadikannya titik rujukan WebBrain yang baharu.
twitterTitle: >
  Penanda aras planner WebBrain GLM-5.2
twitterDescription: >
  GLM-5.2 melalui NVIDIA: keputusan planner first-tool WebBrain frozen/full/mid/compact, dengan 69% penjajaran Sonnet frozen dan tanpa tuntutan kelajuan perkhidmatan.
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
  `z-ai/glm-5.2` ialah jenis kandidat model terbuka frontier yang sepatutnya membuat WebBrain memberi perhatian. Kami menjalankannya melalui set planner WebBrain yang frozen dan tahap prompt Full, Mid dan Compact semasa menggunakan hujung chat-completions serasi-OpenAI NVIDIA. Jangkaan sebelumnya tinggi: kelas model ini sepatutnya lebih baik daripada rujukan Sonnet lama dalam banyak tetapan umum. Namun, dalam harness planner browser first-tool WebBrain, hasilnya berguna tetapi tidak menetapkan rujukan.
---

## Mengapa larian ini penting

[Rujukan API NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) menyenaraikan `z-ai/glm-5.2` sebagai Large Language Model yang tersedia melalui API chat-completionsnya. Itu menjadikannya sasaran mudah untuk pemeriksaan planner WebBrain: pelari yang sama, kanta pengiraan skor first-tool yang sama, tetapi model yang sepatutnya lebih dekat ke frontier daripada snapshot Sonnet lama yang kami gunakan sebagai garis rujukan stabil.

Kalimat terakhir itu penting. Kami **tidak** membaca "Sonnet match" sebagai skor kecerdasan universal. Dalam catatan-catatan ini, ia bermaksud sesuatu yang lebih sempit: adakah model memilih nama tool pertama yang sama seperti baris Claude Sonnet 4.6 yang disimpan dari 23 Mei 2026? Baris Sonnet itu berguna kerana ia memberikan kami jejak tingkah laku browser-agent yang tetap dan nyata. Ia bukan sesuatu yang keramat.

Soalan di sini mudah: bolehkah GLM-5.2 menjadi titik rujukan planner WebBrain yang lebih baik, atau sekurang-kurangnya menggantikan baseline lama berbentuk Sonnet dengan jelas?

Bukan daripada larian ini.

## Apa yang kami jalankan

Larian frozen menggunakan baseline WebBrain 23 Mei 2026 yang sama dipakai oleh catatan planner terkini: prompt sistem Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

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

Kemudian kami menjalankan tahap prompt WebBrain Act semasa dengan skema tool semasa:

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

Ini ialah larian OpenAI structured-tools native. Tiada fallback chat-template digunakan, dan payload permintaan tidak disimpan.

Satu nota operasi: kami menggunakan tier percuma NVIDIA, jadi set lengkap mengambil masa yang lama dan memerlukan larian sambungan semula. Saya tidak akan menggunakan larian ini untuk membuat tuntutan prestasi perkhidmatan.

Fail keputusan dalam repo:

| Suite | Direktori keputusan |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Keputusan

Bahagian paling sihat dalam keputusan ini ialah kebolehpercayaan: keempat-empat suite yang disertakan selesai pada 100/100 kes, dan setiap first tool call yang dihurai menggunakan nama tool yang sah untuk skema suite itu.

Bacaan kualiti planner lebih bercampur. Baris frozen ialah perbandingan apple-to-apple paling bersih terhadap jejak Sonnet lama, dan ia berada pada 69/100 penjajaran nama dengan Sonnet. Itu agak memuaskan, tetapi tidak cukup untuk menjadikan GLM-5.2 sauh baharu penanda aras ini. Tahap Full, Mid dan Compact semasa semuanya kekal dalam lingkungan yang lebih kurang sama, yang berguna kerana ia mencadangkan keputusan ini bukan sekadar artifak prompt frozen.

Skor exact dan ideal-name juga berhati-hati. GLM-5.2 boleh memilih browser tool yang munasabah, tetapi tidak konsisten mendarat pada tindakan pertama kanonik WebBrain dalam kes-kes frozen ini.

## Bacaan

Bacaan saya: GLM-5.2 kekal sebagai model penting untuk disimpan dalam matriks WebBrain, tetapi keputusan ini tidak menggantikan rujukan Sonnet lama. Ia sepatutnya lebih kuat daripada snapshot Sonnet lama itu dari segi keupayaan model yang lebih luas; harness ini hanya bertanya soalan yang berbeza dan lebih sempit.

Perbandingan seterusnya yang lebih baik mungkin bukan lagi baris Sonnet lama. Ia ialah kelompok frontier seterusnya: ChatGPT 5.6 Sol, Claude Fable 5 dan sistem tier atas baharu lain apabila ia menjadi praktikal untuk dijalankan melalui suite yang sama. Kami mungkin juga menjalankan semula GLM-5.2 di luar tier percuma, tempat kekangan operasi lebih bersih.

Buat masa ini, kesimpulan konservatif ialah:

> GLM-5.2 ialah kandidat planner WebBrain yang serius, tetapi belum menjadi titik rujukan planner baharu WebBrain.
