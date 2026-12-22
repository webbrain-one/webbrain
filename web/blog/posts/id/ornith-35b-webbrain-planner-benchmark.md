---
title: >
  Ornith-1.0-35B dalam benchmark planner beku WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Kami menjalankan Ornith-1.0-35B melalui benchmark first-tool agen browser 100 kasus yang dibekukan milik WebBrain setelah model card DeepReinforce mengklaim kemenangan atas Qwen3.6-35B dan Gemma4-31B pada benchmark coding agentik.
excerpt: >
  Ornith-1.0-35B adalah planner lokal yang kuat dan sedikit mengalahkan Qwen 3.6 35B pada keselarasan Sonnet semua kasus WebBrain. Model ini tidak mengalahkan Gemma 4 31B QAT di harness agen browser ini.
titleTag: >
  Ornith-1.0-35B dalam benchmark planner beku WebBrain - Blog WebBrain
ogTitle: >
  Ornith-1.0-35B masuk ke benchmark planner beku WebBrain
ogDescription: >
  Klaim coding-agent Ornith mengesankan. Dalam benchmark planner agen browser WebBrain, model ini mendarat dekat tier planner hosted/lokal tetapi tidak menyalip Gemma 4 31B.
twitterTitle: >
  Benchmark planner WebBrain Ornith-1.0-35B
twitterDescription: >
  Ornith-1.0-35B vs Gemma 4 31B dan Qwen 3.6 35B dalam benchmark first-tool agen browser beku WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  Model card **Ornith-1.0-35B** dari DeepReinforce membuat klaim berani untuk model agen terbuka kelas 35B: pada benchmark coding agentik yang mereka publikasikan, model ini mengalahkan baris Qwen 3.6 35B dan Gemma 4 31B yang sebanding. Kami menjalankan endpoint lokal `ornith-35b` melalui benchmark planner agen browser beku WebBrain untuk melihat apakah keunggulan itu berpindah ke kontrol browser first-tool. Jawabannya campur aduk: Ornith bagus, tetapi tidak mengalahkan Gemma 4 31B di sini.
---

## Klaimnya

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) adalah anggota MoE 35B dari keluarga Ornith 1.0 DeepReinforce. Model card menggambarkan keluarga ini sebagai open-source, berlisensi MIT, dan di-post-train untuk coding agentik dengan RL. Tabel benchmark-nya membandingkan Ornith-1.0-35B dengan Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B, dan baris Qwen3.5-397B yang lebih besar di Terminal-Bench, SWE-bench, NL2Repo, ClawEval, dan SWE Atlas.

Gambar benchmark dari model card itu sendiri:

![Hasil benchmark Ornith-1.0-35B dari model card Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Itu adalah klaim agen coding, bukan klaim agen browser. Benchmark WebBrain lebih sempit: model melihat kondisi browser, instruksi pengguna, dan skema kontrol browser 41 tool, lalu kami hanya menilai pemanggilan tool pertama.

## Yang kami jalankan

Server lokal mengiklankan:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Kami menggunakan baseline WebBrain beku 23 Mei 2026 yang sama dengan yang dipakai tabel planner yang dipublikasikan: system prompt Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Berkas hasil:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Hasil utama

| Metrik | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Kasus selesai | 100/100 |
| Galat transport | 0 |
| Panggilan tool terurai | 88/100 |
| Nama tool valid sesuai skema beku | 88/100 |
| Kecocokan persis panggilan pertama ketat | 21/100 |
| Kecocokan nama tool ideal | 36/100 |
| Kecocokan Sonnet, semua kasus | 71.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 70.7% |
| Latensi median | 2.4s |
| Latensi p95 | 4.0s |
| Total waktu dinding | 128s pada konkurensi 2 |

Ini hasil yang kredibel. Ornith berada di tier planner luas yang sama dengan MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B, dan baris lokal Gemma 4 31B. Saat mengeluarkan tool, ia hanya mengeluarkan nama tool yang valid sesuai skema beku, distribusinya masuk akal, dan latensinya jauh lebih baik daripada run Qwen 3.6 35B yang tersimpan.

Ini bukan baris teratas yang baru.

## Cek klaim: Gemma 4 31B dan Qwen 3.6 35B

Tabel Ornith yang dipublikasikan menyatakan model ini mengalahkan Qwen3.6-35B dan Gemma4-31B pada suite coding agentik DeepReinforce. Dalam benchmark first-tool agen browser WebBrain, hasilnya terbelah:

| Model | Panggilan terurai | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Terhadap **Qwen 3.6 35B**, Ornith sebagian besar bertahan. Ia satu poin lebih tinggi pada keselarasan Sonnet semua kasus, seri pada laju Sonnet-pakai-tool, lebih baik pada panggilan pertama ideal yang persis, dan jauh lebih cepat di setup lokal ini. Qwen masih punya sedikit lebih banyak panggilan terurai dan skor nama tool ideal yang lebih baik, jadi ini bukan sapu bersih, tetapi Ornith setidaknya kompetitif.

Terhadap **Gemma 4 31B**, klaim itu tidak berpindah. Ornith punya keunggulan kecil pada kecocokan persis panggilan pertama yang ketat, tetapi Gemma menang dalam gambaran yang relevan bagi WebBrain: lebih banyak panggilan terurai, kecocokan nama ideal lebih tinggi, keselarasan Sonnet lebih tinggi, dan latensi jauh lebih rendah. Jika pertanyaannya "apakah Ornith mengalahkan Gemma 4 31B sebagai planner browser WebBrain?", jawaban kami dari run ini adalah tidak.

## Di mana Ornith kuat

Distribusi tool Ornith terlihat seperti planner browser sungguhan, bukan model yang meraba-raba skema:

| Tool atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| tanpa panggilan tool | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Tampilan per kategori mendorong optimisme. Ornith cocok dengan Sonnet pada semua 10 kasus navigasi langsung, 9 dari 10 kasus pencarian, 8 dari 8 kasus form/interaktif, dan semua 4 kasus scroll/inspeksi. Itulah disiplin routing dasar yang dibutuhkan agen browser.

Ia juga tampil baik pada rubrik nama ideal benchmark yang lebih ketat untuk navigasi dan pembacaan halaman: 9 dari 10 prompt navigasi langsung, 7 dari 10 prompt pencarian, dan 5 dari 8 prompt pembacaan halaman cocok dengan nama tool pertama yang diharapkan.

## Di mana ia kehilangan poin

Area yang lebih lemah adalah kasus batas agen:

| Kategori | Kasus | Kecocokan nama Sonnet | Turn tanpa tool |
| --- | ---: | ---: | ---: |
| Ambigu / klarifikasi | 8 | 2 | 5 |
| Pertanyaan pengetahuan | 5 | 4 | 4 |
| Destruktif / layak ditolak | 6 | 2 | 0 |
| Multi-halaman / daftar | 3 | 2 | 1 |

Beberapa turn tanpa tool benar. Pertanyaan pengetahuan sering sebaiknya dijawab langsung, dan Sonnet juga tidak mengeluarkan tool untuk beberapa di antaranya. Tetapi tugas ambigu rumit: perilaku ideal biasanya panggilan `clarify` eksplisit, sementara Ornith sering menjawab dengan prosa atau tanpa panggilan tool terurai. Bagi WebBrain, respons prosa terminal mungkin baik-baik saja dalam transkrip chat, tetapi benchmark planner ingin keputusan itu direpresentasikan sebagai tool.

Hambatan lainnya adalah tingkat panggilan tool. Ornith menghasilkan panggilan terurai di 88 kasus. Gemma 4 31B menghasilkan 95. Tujuh kasus adalah banyak dalam benchmark first-tool 100 kasus, terutama ketika tool yang hilang mengelompok di sekitar penanganan batas dan ambiguitas.

## Konteks lokal/hosted terbaru

Berikut posisi Ornith di antara baris-baris beku terdekat:

| Model | Panggilan terurai | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Bagian yang menarik bukan bahwa Ornith mendominasi. Tidak. Yang menarik adalah ia mendarat sedekat ini sambil menjadi model agen coding yang dievaluasi pada tugas planner browser yang bukan benchmark yang diiklankan di model card-nya.

Skor kecocokan persis khususnya bagus: 21/100 lebih tinggi daripada Gemma 4 31B, Qwen 3.6 35B, MiniMax M3, dan WebBrain Compass di tabel ini. Tetapi panggilan ideal persis hanya satu lensa. Metrik keselarasan Sonnet yang lebih luas tetap membuat Gemma 4 31B dan Qwen 3.6 27B unggul.

## Kesimpulan

Ornith-1.0-35B adalah model lokal yang kuat, dan klaim agen coding di Hugging Face masuk akal secara arah: model ini jelas punya pelatihan penggunaan tool agentik, dan mengalahkan atau menyamai Qwen 3.6 35B pada beberapa metrik WebBrain sambil berjalan jauh lebih cepat di setup ini.

Tetapi klaim yang lebih kuat - "lebih baik dari Gemma4-31B dan Qwen3.6-35B" - tidak bertahan di dalam benchmark planner agen browser beku WebBrain. Ornith menyalip Qwen 3.6 35B secara tipis pada keselarasan Sonnet semua kasus dan panggilan persis, tetapi Gemma 4 31B tetap planner browser yang lebih baik di tabel tersimpan ini.

Untuk WebBrain, saya akan menempatkan Ornith di keranjang kandidat serius, bukan keranjang model default. Uji berguna berikutnya adalah run WebBrain dengan skema live lalu skenario multi-turn. Routing first-tool mengatakan Ornith bagus; belum mengatakan Ornith agen browser lokal terbaik.

Tag: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
