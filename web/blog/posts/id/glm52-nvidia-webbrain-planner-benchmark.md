---
title: >
  GLM-5.2 belum menjadi referensi planner baru WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Kami menjalankan z-ai/glm-5.2 melalui rangkaian planner first-tool browser-agent WebBrain yang frozen, full, mid, dan compact di NVIDIA. Model ini seharusnya menjadi kandidat open-model frontier yang lebih kuat daripada referensi Sonnet lama, tetapi hasil planner yang sempit ini lebih berhati-hati.
excerpt: >
  GLM-5.2 menyelesaikan empat rangkaian planner WebBrain berisi 100 kasus dengan nol error transport setelah run-run yang dilanjutkan. Baris frozen berada di 69% keselarasan dengan Sonnet, 21 first call eksak, dan 36 kecocokan nama tool ideal.
titleTag: >
  GLM-5.2 belum menjadi referensi planner baru WebBrain - Blog WebBrain
ogTitle: >
  GLM-5.2 belum menjadi referensi planner baru WebBrain
ogDescription: >
  z-ai/glm-5.2 menyelesaikan rangkaian planner frozen, full, mid, dan compact WebBrain di NVIDIA, tetapi hasil first-tool-nya belum menjadikannya titik referensi WebBrain yang baru.
twitterTitle: >
  Benchmark planner WebBrain GLM-5.2
twitterDescription: >
  GLM-5.2 via NVIDIA: hasil planner first-tool WebBrain frozen/full/mid/compact, dengan 69% keselarasan Sonnet pada frozen dan tanpa klaim kecepatan serving.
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
  `z-ai/glm-5.2` adalah jenis kandidat open frontier-model yang seharusnya membuat WebBrain memberikan perhatian. Kami menjalankannya melalui set planner WebBrain yang frozen dan tier prompt Full, Mid, dan Compact saat ini dengan memakai endpoint chat-completions kompatibel-OpenAI dari NVIDIA. Ekspektasi sebelumnya tinggi: kelas model ini seharusnya lebih baik daripada referensi Sonnet lama dalam banyak pengaturan umum. Namun, di harness planner browser first-tool WebBrain, hasilnya berguna tetapi tidak menetapkan referensi.
---

## Mengapa run ini penting

[Referensi API NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) mencantumkan `z-ai/glm-5.2` sebagai Large Language Model yang tersedia melalui API chat-completions-nya. Hal itu membuatnya menjadi target yang mudah untuk pemeriksaan planner WebBrain: runner yang sama, lensa skoring first-tool yang sama, tetapi model yang seharusnya lebih dekat ke frontier daripada snapshot Sonnet lama yang kami pakai sebagai garis referensi yang stabil.

Kalimat terakhir itu penting. Kami **tidak** membaca "Sonnet match" sebagai skor kecerdasan universal. Dalam postingan-postingan ini, artinya lebih sempit: apakah model memilih nama tool pertama yang sama dengan baris Claude Sonnet 4.6 yang tersimpan dari 23 Mei 2026? Baris Sonnet itu berguna karena memberi kami trace perilaku browser-agent yang nyata dan tetap. Ia tidak sakral.

Pertanyaan di sini sederhana: bisakah GLM-5.2 menjadi titik referensi planner WebBrain yang lebih baik, atau setidaknya dengan jelas menggeser baseline lama berbentuk Sonnet?

Tidak dari run ini.

## Apa yang kami jalankan

Run frozen memakai baseline WebBrain 23 Mei 2026 yang sama dengan postingan-postingan planner terbaru: prompt sistem Claude Sonnet 4.6 dan skema 41 tool, dengan hash sistem `5c4fac1387025050`.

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

Lalu kami menjalankan tier prompt WebBrain Act saat ini dengan skema tool saat ini:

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

Ini adalah run OpenAI structured-tools native. Tidak ada fallback chat-template yang dipakai, dan payload permintaan tidak disimpan.

Satu catatan operasional: kami memakai tier gratis NVIDIA, jadi seluruh rangkaian butuh waktu lama dan memerlukan pass yang dilanjutkan. Saya tidak akan memakai run ini untuk membuat klaim kinerja serving.

File hasil di repo:

| Rangkaian | Direktori hasil |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Hasil

| Rangkaian | Kasus | Diparse / valid | First call eksak | Nama tool ideal | Kecocokan Sonnet | Kecocokan Sonnet saat Sonnet memakai tool |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Bagian paling sehat dari hasil ini adalah keandalan: keempat rangkaian yang disertakan selesai di 100/100 kasus, dan setiap first tool call yang diparse memakai nama tool yang valid untuk skema rangkaian itu.

Bacaan kualitas planner-nya lebih campur aduk. Baris frozen adalah perbandingan apple-to-apple paling bersih terhadap trace Sonnet lama, dan berada di 69/100 keselarasan nama dengan Sonnet. Itu layak dihargai, tetapi tidak cukup untuk menjadikan GLM-5.2 jangkar baru benchmark ini. Tier Full, Mid, dan Compact saat ini semuanya bertahan di kisaran yang sama, yang berguna karena menunjukkan bahwa hasilnya bukan sekadar artefak prompt frozen.

Skor exact dan ideal-name juga berhati-hati. GLM-5.2 bisa memilih browser tool yang masuk akal, tetapi tidak konsisten mendarat pada aksi pertama kanonis WebBrain dalam kasus-kasus frozen ini.

## Pembacaan hasil

Bacaan saya: GLM-5.2 tetap model penting untuk dipertahankan dalam matriks WebBrain, tetapi hasil ini tidak menggantikan referensi Sonnet lama. Model ini seharusnya lebih kuat daripada snapshot Sonnet lama itu dalam hal kapabilitas model yang lebih luas; harness ini sekadar mengajukan pertanyaan yang berbeda dan lebih sempit.

Perbandingan berikutnya yang lebih baik mungkin bukan baris Sonnet lama lainnya. Melainkan batch frontier berikutnya: ChatGPT 5.6 Sol, Claude Fable 5, dan sistem top-tier baru lainnya saat sudah praktis dijalankan melalui rangkaian yang sama. Kami mungkin juga menjalankan ulang GLM-5.2 di luar tier gratis, tempat batasan operasionalnya lebih bersih.

Untuk saat ini, kesimpulan konservasinya adalah:

> GLM-5.2 adalah kandidat planner WebBrain yang serius, tetapi belum menjadi titik referensi planner baru WebBrain.
