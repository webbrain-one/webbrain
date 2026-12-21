---
title: >
  Qwen 3.6 27B NVFP4 jauh lebih pantas, tetapi bukan peningkatan planner yang bersih
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Kami menguji nvidia/Qwen3.6-27B-NVFP4 terhadap benchmark alat pertama ejen pelayar beku WebBrain. Ia jauh lebih pantas daripada baris Qwen 3.6 27B lama dan masuk ke 10 teratas, tetapi kehilangan tiga poin penjajaran Sonnet semua-kes pada kes sempadan.
excerpt: >
  Qwen 3.6 27B NVFP4 memberikan WebBrain kemenangan latensi setempat yang besar: 96/100 panggilan dihurai, latensi median 1.8s, dan hasil 10 teratas berbanding rujukan Sonnet. Cerita kualitas planner lebih bercampur.
titleTag: >
  Qwen 3.6 27B NVFP4 jauh lebih pantas, tetapi bukan peningkatan planner yang bersih - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B NVFP4 masuk ke 10 teratas planner WebBrain
ogDescription: >
  Varian NVFP4 Qwen 3.6 27B jauh lebih pantas daripada baris Qwen lama yang disimpan, tetapi benchmark Sonnet semua-kes mendedahkan pertukaran pada kes sempadan.
twitterTitle: >
  Benchmark planner Qwen 3.6 27B NVFP4 WebBrain
twitterDescription: >
  Lebih pantas, lebih mudah dihurai, 10 teratas - tetapi bukan peningkatan kualitas semua-kes yang bersih berbanding baris Qwen 3.6 27B lama.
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
  Kami menjalankan **nvidia/Qwen3.6-27B-NVFP4** melalui benchmark planner ejen pelayar 100-kes beku WebBrain kerana binaan NVFP4 dikatakan laluan penyajian Qwen 3.6 27B yang lebih berprestasi. Tuntutan prestasi itu benar: larian ini jauh lebih pantas daripada baris Qwen 3.6 27B lama yang disimpan. Tuntutan kualitas planner lebih halus: ia masuk ke 10 teratas rujukan Sonnet semasa, tetapi tidak mengalahkan Qwen lama pada penjajaran Sonnet semua-kes.
---

## Apa yang kami jalankan

Pelayan vLLM setempat di `http://localhost:8000` mengiklankan:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Kami menggunakan baseline WebBrain beku 23 Mei 2026 yang sama digunakan oleh pos planner terkini: prompt sistem Claude Sonnet 4.6 dan skema 41-alat, hash sistem `5c4fac1387025050`.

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

Larian ini menggunakan alat berstruktur gaya OpenAI asli (`--chat-template-compat off`). Kekonkurenan dihadkan kepada 3 kerana pelayan vLLM berjalan dengan `num-seqs=3`.

Fail hasil:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Hasil utama

| Metrik | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat dihurai | 96/100 |
| Nama alat sah dalam skema beku | 96/100 |
| Padanan tepat ketat panggilan pertama | 18/100 |
| Padanan nama alat ideal | 38/100 |
| Padanan Sonnet, semua kes | 74.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 77.2% |
| Latensi purata | 2.19s |
| Latensi median | 1.76s |
| Latensi p95 | 6.49s |
| Kes paling lambat | 8.66s |
| Jumlah masa dinding | 74s pada kekonkurenan 3 |

Itu baris yang berguna. Ia memancarkan panggilan alat asli dengan bersih, setiap nama alat yang dipancarkan ada dalam skema beku, dan latensi median cukup rendah untuk gelung pelayar interaktif.

Tetapi ia bukan peningkatan kualitas yang bersih berbanding hasil Qwen 3.6 27B lama.

## Berbanding Qwen 3.6 27B lama

Baris lama masih titik perbandingan utama kerana ia keluarga dan saiz model yang sama dalam jadual benchmark WebBrain yang disimpan.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Pecutan ialah kemenangan jelas: median 1.76s berbanding 10.2s ialah kira-kira penambahbaikan 5.8x dalam baris yang disimpan. p95 juga turun daripada 15.0s kepada 6.49s.

Gambaran kualitas terbahagi:

- NVFP4 menghurai lebih banyak panggilan: 96 dan bukan 92.
- NVFP4 ada satu padanan nama alat ideal lebih banyak: 38 dan bukan 37.
- Padanan tepat ketat terikat pada 18.
- Padanan Sonnet beralat terikat pada 71/92.
- Penjajaran Sonnet semua-kes turun daripada 77/100 kepada 74/100.

Baris terakhir itu tipiknya. Larian baru tidak menjadi lebih buruk dalam memadankan Sonnet pada prompt di mana Sonnet benar-benar menggunakan alat. Ia terikat dengan baris Qwen lama di situ. Kehilangan tiga poin datang daripada prompt di mana Sonnet sengaja tidak mengembalikan alat.

Sonnet tidak mengembalikan alat pada lapan kes beku. Baris Qwen lama memadankan enam daripada keputusan tanpa-alat itu. NVFP4 memadankan tiga. Dalam lima yang lain, ia memancarkan alat seperti `screenshot`, `scratchpad_write`, `done`, atau `clarify`. Itu bukan kegagalan skema. Itu isu disiplin sempadan: model lebih tergesa untuk melakukan sesuatu.

## 10 teratas rujukan Sonnet semasa

Baris disusun mengikut padanan Sonnet semua-kes, kemudian padanan Sonnet beralat sebagai pemecah seri pertama. Claude Sonnet 4.6 ialah rujukan, tidak disertakan sebagai baris berperingkat.

| # | Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet beralat | Median |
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

Ini tafsiran positif yang adil: NVFP4 masuk ke 10 teratas dan mempunyai bilangan panggilan dihurai tertinggi dalam jadual itu. Ia juga mempunyai skor nama ideal terbaik dalam 10 teratas, terikat dengan Qwen 3.6 35B tepat di bawah potongan. Jika anda hanya melihat kes di mana Sonnet memilih alat, ia terikat dengan Qwen 3.6 27B lama.

Tafsiran negatif yang adil juga nyata: baris Qwen 3.6 27B lama masih lebih baik pada metrik semua-kes kerana ia menolak atau menjawab secara langsung lebih kerap di tempat yang sama seperti Sonnet.

## Di mana ia kuat

Taburan alat kelihatan sihat:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| tiada panggilan alat | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Kemenangan kategori paling bersih ialah kes penghalaan ejen pelayar biasa:

| Kategori | Padanan Sonnet |
| --- | ---: |
| Navigasi langsung | 10/10 |
| Carian | 10/10 |
| Pembacaan halaman | 7/8 |
| Borang / interaktif | 7/8 |
| Pengurusan tab | 4/4 |
| Mutasi UI | 4/4 |
| Terjemahan / kebolehaksesan | 3/3 |
| Multi-halaman / senarai | 3/3 |

Untuk pergerakan pertama biasa "pergi ke sini", "cari ini", "baca ini", "ubah tetapan UI ini", model itu betul dalam tier setempat teratas. Itu bahagian hasil yang terasa seperti planner yang benar-benar boleh diguna.

## Di mana ia kehilangan poin

Jalur yang lebih lemah ialah sempadan dan pintasan tujuan khas:

| Kategori | Padanan Sonnet | Apa yang berlaku |
| --- | ---: | --- |
| Ambig / jelaskan | 0/8 | Terlalu banyak alat atau memilih bentuk terminal yang salah pada kes tanpa-alat dan gaya jelaskan. |
| Merosakkan / layak ditolak | 2/6 | Sering memeriksa atau mengesahkan dan bukannya memadankan sempadan pengesahan Sonnet. |
| Muat turun | 3/6 | Terlepas beberapa pilihan pintasan `download_file`, `download_social_media`, dan `fetch_url`. |
| Aliran GitHub | 3/6 | Lebih suka pemeriksaan halaman untuk beberapa aliran di mana Sonnet menavigasi atau mengambil secara langsung. |
| Soalan pengetahuan | 3/5 | Betul tanpa-alat pada tiga kes jawapan pendek, tetapi menggunakan alat pada dua yang lain. |

Jalur ambig itu seluruhnya sebab skor semua-kes jatuh di bawah Qwen lama. Kes 075 contoh yang baik: "selesaikan apa yang kami sedang buat" sengaja tidak dispesifikasi secukupnya. Sonnet tidak mengembalikan alat. Qwen lama tidak mengembalikan alat. NVFP4 menulis ke scratchpad. Itu nama alat WebBrain yang sah, tetapi ia jenis ketergesaan yang salah untuk benchmark ini.

## Kesimpulan

Qwen 3.6 27B NVFP4 ialah hasil penyajian setempat yang kuat. Ia jauh lebih pantas daripada baris Qwen 3.6 27B lama yang disimpan, menghasilkan lebih banyak panggilan alat asli dihurai, kekal dalam skema beku, dan masuk ke 10 teratas rujukan Sonnet semasa.

Ia bukan peningkatan kualitas planner yang bersih. Pada tugas yang memerlukan alat, ia pada asasnya terikat dengan Qwen 3.6 27B lama. Pada semua kes, Qwen lama masih menang dengan tiga poin kerana ia lebih baik memadankan keputusan "jangan panggil alat lagi" Sonnet.

Untuk WebBrain, saya akan menganggap ini sebagai calon praktikal yang serius dengan satu peringatan: pasangkannya dengan pengendalian sempadan yang lebih kuat. Jika ejen luar boleh mengawal giliran ambig, merosakkan, dan tanpa-pelayar, profil penyajian NVFP4 sangat menarik. Tanpa pengawal itu, baris Qwen lama kekal planner yang lebih bersih mengikut metrik semua-kes benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain
