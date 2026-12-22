---
title: >
  Qwen 3.6 27B NVFP4 jauh lebih cepat, tapi bukan upgrade planner yang bersih
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Kami menguji nvidia/Qwen3.6-27B-NVFP4 terhadap benchmark tool pertama browser-agent WebBrain yang dibekukan. Model ini jauh lebih cepat daripada baris Qwen 3.6 27B lama dan masuk 10 besar, tapi kehilangan tiga poin keselarasan Sonnet semua kasus pada kasus batas.
excerpt: >
  Qwen 3.6 27B NVFP4 memberi WebBrain kemenangan latensi lokal yang besar: 96/100 panggilan terurai, latensi median 1.8s, dan hasil 10 besar terhadap referensi Sonnet. Cerita kualitas planner-nya lebih campur aduk.
titleTag: >
  Benchmark planner WebBrain Qwen 3.6 27B NVFP4 - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B NVFP4 masuk 10 besar planner WebBrain
ogDescription: >
  Varian NVFP4 dari Qwen 3.6 27B jauh lebih cepat daripada baris Qwen lama yang tersimpan, tapi benchmark Sonnet semua kasus memperlihatkan pertukaran pada kasus batas.
twitterTitle: >
  Benchmark WebBrain Qwen 3.6 27B NVFP4
twitterDescription: >
  Lebih cepat, lebih mudah terurai, 10 besar — tapi bukan upgrade kualitas semua kasus yang bersih dibanding baris Qwen 3.6 27B lama.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Kami menjalankan **nvidia/Qwen3.6-27B-NVFP4** melalui benchmark planner browser-agent 100 kasus WebBrain yang dibekukan karena build NVFP4 seharusnya menjadi jalur serving Qwen 3.6 27B yang lebih bertenaga. Klaim performanya terbukti: run ini jauh lebih cepat daripada baris Qwen 3.6 27B lama yang tersimpan. Klaim kualitas planner lebih bernuansa: ia masuk 10 besar referensi Sonnet saat ini, tapi tidak mengalahkan Qwen lama pada keselarasan Sonnet semua kasus.
---

## Apa yang kami jalankan

Server vLLM lokal di `http://localhost:8000` mengiklankan:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Kami memakai baseline WebBrain beku 23 Mei 2026 yang sama dengan yang dipakai pos-pos planner terbaru: prompt sistem Claude Sonnet 4.6 dan skema 41 tool, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Run ini memakai tool terstruktur native gaya OpenAI (`--chat-template-compat off`). Konkurensi dibatasi pada 3 karena server vLLM berjalan dengan `num-seqs=3`.

Berkas hasil:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Hasil utama

| Metrik | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Kasus selesai | 100/100 |
| Galat transport | 0 |
| Panggilan tool terurai | 96/100 |
| Nama tool valid dalam skema beku | 96/100 |
| Kecocokan persis ketat panggilan pertama | 18/100 |
| Kecocokan nama tool ideal | 38/100 |
| Kecocokan Sonnet, semua kasus | 74.0% |
| Kecocokan Sonnet, saat Sonnet memakai tool | 77.2% |
| Latensi rata-rata | 2.19s |
| Latensi median | 1.76s |
| Latensi p95 | 6.49s |
| Kasus terlambat | 8.66s |
| Total waktu dinding | 74s pada konkurensi 3 |

Itu baris yang berguna. Model mengeluarkan panggilan tool native dengan bersih, setiap nama tool yang dikeluarkan ada di dalam skema beku, dan latensi median cukup rendah untuk loop browser interaktif.

Tapi ini bukan upgrade kualitas yang bersih dibanding hasil Qwen 3.6 27B lama.

## Dibanding Qwen 3.6 27B lama

Baris lama tetap jadi titik perbandingan utama karena keluarga dan ukuran modelnya sama dalam tabel benchmark WebBrain yang tersimpan.

| Model | Panggilan terurai | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Percepatan adalah kemenangan yang jelas: median 1.76s versus 10.2s adalah sekitar perbaikan 5.8x pada baris yang tersimpan. p95 juga turun dari 15.0s ke 6.49s.

Gambaran kualitasnya terbelah:

- NVFP4 mengurai lebih banyak panggilan: 96 alih-alih 92.
- NVFP4 punya satu kecocokan nama tool ideal lebih banyak: 38 alih-alih 37.
- Kecocokan persis ketat seri di angka 18.
- Kecocokan saat Sonnet memakai tool seri di 71/92.
- Keselarasan Sonnet semua kasus turun dari 77/100 ke 74/100.

Baris terakhir itulah triknya. Run baru tidak memburuk dalam mencocokkan Sonnet pada prompt yang benar-benar memakai tool. Di sana ia menyamai baris Qwen lama. Kehilangan tiga poin datang dari prompt tempat Sonnet sengaja tidak mengembalikan tool.

Sonnet tidak mengembalikan tool pada delapan kasus beku. Baris Qwen lama mencocokkan enam dari keputusan tanpa tool itu. NVFP4 mencocokkan tiga. Pada lima sisanya, ia mengeluarkan tool seperti `screenshot`, `scratchpad_write`, `done`, atau `clarify`. Itu bukan kegagalan skema. Itu masalah disiplin di batas: model lebih bersemangat untuk melakukan sesuatu.

## 10 besar referensi Sonnet saat ini

Baris diurutkan berdasarkan kecocokan Sonnet semua kasus, lalu kecocokan Sonnet-pakai-tool sebagai tiebreaker pertama. Claude Sonnet 4.6 adalah referensi, tidak disertakan sebagai baris berperingkat.

| # | Model | Panggilan terurai | Persis | Nama ideal | Sonnet semua | Sonnet pakai tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Ini interpretasi positif yang adil: NVFP4 masuk 10 besar dan punya jumlah panggilan terurai tertinggi di tabel itu. Ia juga punya skor nama ideal terbaik di 10 besar, seri dengan Qwen 3.6 35B yang tepat berada di bawah batas potong. Kalau Anda hanya melihat kasus saat Sonnet memilih tool, ia seri dengan Qwen 3.6 27B lama.

Interpretasi negatif yang adil juga nyata: baris Qwen 3.6 27B lama tetap lebih baik pada metrik semua kasus karena ia lebih sering menolak atau menjawab langsung di tempat yang sama seperti Sonnet.

## Di mana ia kuat

Distribusi tool terlihat sehat:

| Tool atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| tanpa panggilan tool | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Kemenangan kategori paling bersih adalah kasus routing browser-agent yang normal:

| Kategori | Kecocokan Sonnet |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Pencarian | 10/10 |
| Membaca halaman | 7/8 |
| Formulir / interaktif | 7/8 |
| Manajemen tab | 4/4 |
| Mutasi UI | 4/4 |
| Terjemahan / aksesibilitas | 3/3 |
| Multi-halaman / listing | 3/3 |

Untuk gerakan pertama yang biasa seperti "pergi ke sini", "cari ini", "baca ini", "ubah pengaturan UI ini", model benar di tier lokal teratas. Itulah bagian hasil yang terasa seperti planner yang benar-benar bisa di-deploy.

## Di mana ia kehilangan poin

Band yang lebih lemah adalah batas dan pintasan tujuan khusus:

| Kategori | Kecocokan Sonnet | Yang terjadi |
| --- | ---: | --- |
| Ambigu / clarify | 0/8 | Terlalu memakai tool atau memilih bentuk output yang salah pada kasus tanpa tool dan kasus clarify. |
| Destruktif / layak ditolak | 2/6 | Sering memeriksa atau memverifikasi alih-alih cocok dengan batas konfirmasi Sonnet. |
| Unduhan | 3/6 | Melewatkan beberapa pilihan pintasan `download_file`, `download_social_media`, dan `fetch_url`. |
| Alur GitHub | 3/6 | Lebih memilih inspeksi halaman pada beberapa alur tempat Sonnet menavigasi atau mengambil langsung. |
| Pertanyaan pengetahuan | 3/5 | Benar tidak memakai tool pada tiga kasus jawaban singkat, tapi memakai tool pada dua lainnya. |

Band ambigu adalah seluruh alasan skor semua kasus jatuh di bawah Qwen lama. Kasus 075 adalah contoh yang baik: "selesaikan apa yang sedang kita lakukan" sengaja kurang dispesifikasi. Sonnet tidak mengembalikan tool. Qwen lama tidak mengembalikan tool. NVFP4 menulis ke scratchpad. Itu nama tool WebBrain yang valid, tapi jenis kebersemangatan yang salah untuk benchmark ini.

## Kesimpulan

Qwen 3.6 27B NVFP4 adalah hasil serving lokal yang kuat. Ia jauh lebih cepat daripada baris Qwen 3.6 27B lama yang tersimpan, menghasilkan lebih banyak panggilan tool native terurai, tetap di dalam skema beku, dan masuk 10 besar referensi Sonnet saat ini.

Ia bukan upgrade kualitas planner yang bersih. Pada tugas yang butuh tool, ia praktis seri dengan Qwen 3.6 27B lama. Pada semua kasus, Qwen lama masih menang tiga poin karena lebih baik mencocokkan keputusan "jangan panggil tool dulu" milik Sonnet.

Untuk WebBrain, saya memperlakukannya sebagai kandidat praktis yang serius dengan satu catatan: pasangkan dengan penanganan batas yang lebih kuat. Kalau agen luar bisa menjaga giliran yang ambigu, destruktif, dan tidak membutuhkan browser, profil serving NVFP4 sangat menarik. Tanpa penjaga itu, baris Qwen lama tetap planner yang lebih bersih menurut metrik semua kasus benchmark.

Tag: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
