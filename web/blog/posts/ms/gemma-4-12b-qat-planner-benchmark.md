---
title: >
  Gemma 4 12B QAT cukup laju untuk WebBrain, tetapi Qwen 3.5 9B masih memilih laluan sedikit lebih baik
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Kami menguji google/gemma-4-12B-it-qat-w4a16-ct melalui vLLM dengan harness browser-agent first-tool-call beku WebBrain pada concurrency 8, kemudian menjalankan vision probe yang sama seperti dalam pos model tempatan sebelumnya.
excerpt: >
  Gemma 4 12B QAT muncul sebagai planner WebBrain tempatan yang sangat laju: 92/100 panggilan dihurai, 14% tepat, 33% padanan nama tool, median 0.43s setiap permintaan, dan vision probe yang berfungsi tetapi tidak sempurna.
titleTag: >
  Penanda aras planner WebBrain Gemma 4 12B QAT - Blog WebBrain
ogTitle: >
  Gemma 4 12B QAT ialah planner WebBrain tempatan yang laju
ogDescription: >
  Perlarian Gemma 12B QAT mengalahkan hasil Gemma 4 12B Coder Fable5 Composer 2.5 yang lebih lama, tetapi Qwen 3.5 9B masih mempunyai kelebihan kecil dari segi kualiti pemilahan laluan.
twitterTitle: >
  Penanda aras planner WebBrain Gemma 4 12B QAT
twitterDescription: >
  92 panggilan dihurai, 14 tindakan pertama tepat, median 0.43s, dan vision probe bercampur untuk Gemma 4 12B QAT pada vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Kami menjalankan **google/gemma-4-12B-it-qat-w4a16-ct** melalui harness planner first-tool-call beku WebBrain pada pelayan vLLM tempatan yang sedang berjalan di port 8000. Keputusan ini ialah lapisan tengah yang berguna: jauh lebih laju daripada perlarian Gemma 4 12B Coder Fable5 Composer 2.5 yang lebih lama dan lebih kuat dalam pemilahan laluan, tetapi masih setapak di belakang Qwen 3.5 9B dari segi kualiti tindakan pertama yang ketat.
---

## Apa yang kami jalankan

Pelayan vLLM aktif melaporkan:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Perintah planner ialah harness legacy beku yang sama digunakan dalam pos Gemma 4 31B QAT terkini, dengan satu perbezaan operasi penting: perlarian ini menggunakan concurrency 8 kerana instans vLLM ini pada masa ini dikonfigurasi untuk membenarkan lapan permintaan selari.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Itu bermakna 100 prompt browser-agent satu giliran, prompt sistem WebBrain Claude Sonnet 4.6 dan skema 41-tool pada 23 Mei, keserasian panggilan teks legacy, tanpa medan `tools` OpenAI asli, dan sehingga lapan permintaan aktif pada satu masa.

Perlarian semula bersih melengkapkan semua 100 kes tanpa ralat pengangkutan dalam 7.7 detik masa dinding. Nombor latensi di bawah masih latensi respons setiap kes, bukan masa dinding dibahagi 100.

Fail keputusan:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Keputusan

| Metrik | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan dihurai | 92/100 |
| Padanan tepat panggilan pertama | 14/100 |
| Padanan nama tool | 33/100 |
| Latensi purata | 0.52s |
| Latensi median | 0.43s |
| Latensi p95 | 0.73s |
| Kes paling lambat | 2.70s |
| Masa dinding penanda aras | 7.7s pada concurrency 8 |

Model ini tegas: hanya lapan jawapan tanpa tool, dan tiada permintaan gagal dalam perlarian akhir. Ia masih mempunyai tabiat planner tempatan yang biasa, iaitu membaca halaman secara berlebihan sebelum bertindak: `get_accessibility_tree` ialah tool pertama dalam 43 kes.

## Jadual model tempatan berdekatan

Ini lapisan perbandingan paling berguna untuk perlarian 12B QAT. Jadual ini menggunakan pengskoran `idealFirstToolCall` ketat yang sama seperti penanda aras QAT sebelumnya, ditambah penyelarasan nama tool rujukan Sonnet yang digunakan papan pendahulu tempatan lama.

| Model | Laluan serving | Panggilan dihurai | Tepat | Nama | Padanan Sonnet | Sonnet guna tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Bacaan bersih:

- Berbanding **Qwen 3.5 9B**, Gemma 4 12B QAT lebih laju dan mempunyai dua panggilan dihurai lebih banyak, tetapi Qwen masih menang kualiti tindakan ketat dengan margin kecil: +1 padanan tepat, +2 padanan nama tool, dan +3 mata rujukan Sonnet.
- Berbanding **Gemma 4 12B Coder Fable5 Composer 2.5**, model QAT ialah planner browser-agent yang lebih baik: +5 padanan tepat, +7 padanan nama tool, +6 mata rujukan Sonnet, dan latensi median kira-kira 4.4 kali lebih rendah.
- Berbanding **Gemma 4 31B QAT**, model 12B jelas lapisan yang lebih kecil. Ia lebih laju dalam perlarian concurrency-8 ini, tetapi model 31B masih mempunyai kelebihan kualiti sebenar: +5 padanan tepat, +4 padanan nama tool, dan +10 mata rujukan Sonnet.

Jadi checkpoint 12B QAT bukan pemimpin pemilahan laluan tempatan baharu. Ia planner Gemma kecil yang lebih baik.

## Apa yang diubah oleh concurrency 8

Perlarian ini sengaja dimuat sepenuhnya. Dengan `--concurrency 8`, harness mengekalkan sehingga lapan permintaan chat-completion sedang berjalan, sebab itulah replay 100 kes selesai dalam 7.7 detik dan sebab penggunaan GPU kelihatan lebih tinggi daripada gelung browser WebBrain biasa.

Itu berguna untuk ujian throughput, tetapi bukan cara satu tab sambungan interaktif biasanya berkelakuan. Untuk rasa produk, latensi median setiap kes lebih penting: 0.43s di sini selesa untuk interaksi. Untuk penentuan saiz pelayan, masa dinding penting: vLLM boleh menelan replay beku dengan sangat cepat apabila membuat batch prompt selari.

## Vision probe

Skrin shot pengesahan kata laluan Google tetap yang sama dihantar melalui `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Masa:

| Metrik vision probe | Nilai |
| --- | ---: |
| TTFT | 1.90s |
| Jumlah masa | 3.49s |
| Token prompt | 595 |
| Token completion | 176 |

Apa yang betul:

- halaman pengesahan kata laluan akaun Google,
- medan kata laluan dan nilainya yang kosong,
- kotak semak "Show password",
- tindakan "Try another way" dan "Next",
- keadaan ralat kata laluan merah dan teks "Enter a password".

Apa yang terlepas:

- Ia membaca `esokullu@gmail.com` secara salah sebagai `ewakullu@gmail.com`.
- Ia masih menulis `Blockers: None`, walaupun medan kata laluan kosong pada skrin pengesahan jelas menghalang kemajuan.

Itu menjadikan hasil vision berguna untuk kesedaran keadaan halaman, tetapi tidak cukup bersih untuk pemilahan laluan yang sensitif terhadap pengenal. Berbanding perlarian vision Qwen 3.5 9B sebelumnya, endpoint Gemma 12B QAT jauh lebih murah dari segi token imej dan lebih laju hujung ke hujung, tetapi OCR UI dan klasifikasi account-chip Qwen masih lebih kuat. Berbanding Gemma 4 31B QAT, jumlah masa hampir sama, tetapi model 12B kehilangan string akaun.

## Apa yang diubah ini

Gemma 4 12B QAT kini ialah hasil Gemma tempatan yang akan saya guna apabila model 31B terlalu besar dan build 12B Coder yang lama menjadi alternatif. Ia jauh lebih baik daripada perlarian Coder itu untuk pemilahan laluan tindakan pertama dan cukup laju sehingga gelung browser patut terasa serta-merta.

Ia tidak menggantikan Qwen 3.5 9B sebagai planner tempatan kecil dengan profil pemilahan laluan yang lebih bersih. Qwen masih membuat pilihan tool pertama sedikit lebih baik dalam replay tersimpan ini. Sebab memilih Gemma 4 12B QAT ialah kelajuan, konsistensi keluarga Gemma, dan jalur vision low-token yang berfungsi. Sebab memilih Qwen 3.5 9B ialah kelakuan affordance/OCR yang lebih baik dan kelebihan kecil tetapi nyata dalam kualiti tindakan pertama.
