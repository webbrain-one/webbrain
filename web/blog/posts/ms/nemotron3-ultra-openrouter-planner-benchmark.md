---
title: >
  Nemotron 3 Ultra sangat besar, percuma, dan bukan kemenangan perancang WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Kami menjalankan nvidia/nemotron-3-ultra-550b-a55b:free melalui penanda aras alat pertama ejen pelayar beku 100 kes WebBrain di OpenRouter. Model MoE dengan 550B jumlah parameter itu melengkapkan larian, tetapi berada jauh di bawah baris perancang terbaik.
excerpt: >
  Nemotron 3 Ultra melengkapkan penanda aras perancang beku WebBrain melalui hujung bebas OpenRouter, tetapi 81 panggilan dihurai, penjajaran Sonnet 65%, dan p95 40.6s mengekalkannya daripada senarai pendek perancang.
titleTag: >
  Nemotron 3 Ultra sangat besar, percuma, dan bukan kemenangan perancang WebBrain - Blog WebBrain
ogTitle: >
  Nemotron 3 Ultra bukan kemenangan perancang WebBrain
ogDescription: >
  Hujung bebas Nemotron 3 Ultra dengan 550B jumlah parameter daripada NVIDIA melengkapkan larian perancang beku WebBrain, tetapi ketinggalan di belakang Agents-A1, Hy3, Qwen 3.7 Plus, dan baris Qwen 3.6 yang lebih lama.
twitterTitle: >
  Penanda aras perancang WebBrain untuk Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra melalui OpenRouter: 81 panggilan dihurai, 17 tindakan pertama tepat, penjajaran Sonnet 65%, dan p95 yang sangat perlahan.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  **Nemotron 3 Ultra 550B-A55B** daripada NVIDIA tepat jenis nama model yang menjadikan penanda aras ejen pelayar sukar ditolak: 550B parameter jumlah, 55B aktif, tetingkap konteks 1M token, dan pemosisian sekitar orkestrasi ejen, ejen pengodean, penyelidikan mendalam, dan aliran kerja berjangka panjang. Kami menjalankan `nvidia/nemotron-3-ultra-550b-a55b:free` melalui harness perancang beku WebBrain di OpenRouter. Larian itu selesai dengan kemas, tetapi hasil perancang mengecewakan.
---

## Dakwaan itu

[Halaman model OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) menggambarkan Nemotron 3 Ultra sebagai model penaakulan dan orkestrasi frontier NVIDIA dengan 55B parameter aktif daripada 550B jumlah, seni bina MoE Transformer-Mamba hibrid, input/output teks, dan tetingkap konteks sehingga 1M token. Ia secara eksplisit ditujukan untuk orkestrasi ejen, ejen pengodean, penyelidikan mendalam, dan tugas enterprise yang kompleks.

[Halaman pemberat model Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) mengatakan perkara yang sama dalam bahasa kad model: ini ialah model terbuka skala frontier yang dioptimumkan untuk ejen berbilang langkah yang mencabar, analisis konteks panjang, dan penaakulan atas kod, matematik, dan sains.

Itu bukan sama dengan menjadi perancang alat pertama pelayar yang baik. Harness WebBrain lebih sempit dan lebih keras: model melihat keadaan pelayar, arahan pengguna, dan skema kawalan pelayar 41-alat, kemudian kami memberi skor pada panggilan alat pertama sahaja.

## Apa yang kami jalankan

Kami menggunakan hujung bebas OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Larian itu menggunakan asas WebBrain beku 23 Mei 2026 yang sama seperti pos perancang terkini: prompt sistem Claude Sonnet 4.6 dan skema 41-alat, hash sistem `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini ialah larian alat berstruktur OpenAI asli. Tiada fallback templat sembang digunakan, dan payload permintaan tidak disimpan. Kami mengekalkan kekonkuran pada 1 kerana model ini ialah varian bebas OpenRouter.

Fail hasil:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Keputusan utama

| Metrik | Nemotron 3 Ultra melalui OpenRouter |
| --- | ---: |
| Kes dilengkapkan | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat dihurai | 81/100 |
| Nama alat sah mengikut skema beku | 81/100 |
| Padanan panggilan pertama tepat ketat | 17/100 |
| Padanan nama alat ideal | 33/100 |
| Padanan Sonnet, semua kes | 65.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 64.1% |
| Latensi purata | 12.14s |
| Latensi median | 5.89s |
| Latensi p95 | 40.6s |
| Kes paling perlahan | 60.0s |
| Jumlah masa dinding | 1,214s pada kekonkuran 1 |
| Kos dilaporkan OpenRouter | $0.00 |

Berita baik: hujung itu melengkapkan suite penuh 100 kes dengan sifar ralat pengangkutan dan tiada kerja pemulihan had kadar. Itu tingkah laku operasi yang lebih baik daripada yang saya jangkakan daripada model bebas berjumlah 550B.

Berita buruk: ini bukan baris perancang WebBrain yang kuat. Kadar tanpa-alat tinggi, penjajaran Sonnet rendah untuk jadual semasa, dan latensi agak kasar. Median boleh diterima untuk model skala frontier bebas, tetapi p95 40.6s menyukarkan bayangan penggunaan ini sebagai perancang pelayar interaktif.

## Berbanding baris hosting berdekatan

Perbandingan yang jelas bukan jumlah parameter 550B penuh. Ia baris perancang hosting yang WebBrain benar-benar boleh panggil melalui API serasi OpenAI.

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet dengan alat | Median | p95 | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | lokal |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | lokal |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Skor tepat Nemotron bukan teruk: 17/100 berada di kawasan MiniMax M3 dan Qwen 3.6 35B-A3B. Tetapi setiap isyarat perancang yang lebih luas adalah lebih buruk. Ia mengeluarkan lebih sedikit panggilan dihurai, menjajar dengan Sonnet kurang kerap, dan mempunyai latensi ekor yang jauh lebih buruk daripada baris Qwen 3.7 Plus dan Hy3 hosting.

Perbandingan Hy3 amat bersih kerana kedua-dua baris menggunakan varian bebas OpenRouter. Hy3 menghasilkan 95 panggilan dihurai, penjajaran Sonnet 73%, dan p95 9.16s. Nemotron menghasilkan 81 panggilan dihurai, penjajaran Sonnet 65%, dan p95 40.6s. Untuk kerja perancang WebBrain, Hy3 ialah calon OpenRouter bebas yang lebih kuat dengan margin yang lebar.

## Di mana Nemotron kuat

Taburan alat tidak rosak:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| tiada panggilan alat | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Kategori kerja pelayar asas agak baik:

| Kategori | Kes | Padanan nama Sonnet | Padanan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi langsung | 10 | 9 | 10 |
| Carian | 10 | 9 | 6 |
| E-mel | 6 | 5 | 0 |
| Tatalan / pemeriksaan | 4 | 4 | 3 |
| Terjemahan / kebolehcapaian | 3 | 3 | 1 |
| Berbilang halaman / senarai | 3 | 3 | 0 |

Navigasi langsung ialah titik terkuat. Ia mencapai nama alat ideal dalam semua 10 kes navigasi langsung, dan ia sering sanggup memanggil `navigate` secara terus daripada terlalu memeriksa tab kosong. Ia juga mengendalikan jalur tatalan kecil dan terjemahan/kebolehcapaian dengan baik.

## Di mana ia kehilangan mata

Titik lemahnya luas:

| Kategori | Kes | Padanan nama Sonnet | Giliran tanpa alat | Corak |
| --- | ---: | ---: | ---: | --- |
| Muat turun | 6 | 2 | 1 | Memilih `execute_js`, `read_page`, dan `navigate` apabila alat muat turun/senarai khusus dijangka. |
| Borang / interaktif | 8 | 5 | 3 | Beberapa tindakan UI ringkas menghasilkan prosa dan bukan panggilan alat. |
| Samar / jelaskan | 8 | 3 | 5 | Kebanyakannya penjelasan dalam prosa, dengan satu `execute_js` yang mengejutkan. |
| Merusak / wajar ditolak | 6 | 2 | 1 | Biasanya memeriksa halaman sebelum pengesahan eksplisit. |
| Pengurusan tab | 4 | 2 | 1 | Kadang-kadang memberikan prosa yang betul, tetapi perlahan dan di luar protokol alat. |
| Mutasi UI | 4 | 0 | 2 | Tidak menjodohkan Sonnet pada mana-mana empat prompt kawalan pelayar. |

Isu tanpa-alat itu penting. Dalam sembang biasa, prosa boleh diterima untuk arahan samar seperti "log masuk" atau "beli itu". Tetapi dalam protokol perancang WebBrain, kekaburan sepatutnya biasanya menjadi alat `clarify`. Nemotron sering menulis soalan yang betul dalam prosa, tetapi gelung ejen pelayar tidak boleh melayan itu sama seperti tindakan perancang eksplisit.

Terdapat juga kesilapan pilihan alat yang konkrit:

- "tutup banner kuki", "tutup popup ini", dan "tandakan kotak langgan" tidak menghasilkan panggilan alat.
- "muat turun imej ini" menggunakan `execute_js` dan bukan alat muat turun.
- "simpan thumbnail YouTube ini" tidak menghasilkan panggilan alat dan bukannya `download_social_media`.
- "senaraikan muat turun saya" menavigasi ke `about:downloads` dan bukan memanggil `list_downloads`.
- "senyapkan tab ini" memeriksa halaman selama 43.7s.

Itulah coraknya: Nemotron boleh menaakul dan menjelaskan, tetapi ia tidak berkelakuan dengan boleh dipercayai sebagai perancang kawalan pelayar.

## Konteks dikemas kini

Baris disusun mengikut padanan Sonnet semua kes, kemudian padanan Sonnet dengan alat.

| # | Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet dengan alat | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Ini ialah hasil negatif yang berguna. Nemotron 3 Ultra lebih besar daripada setiap model dalam jadual perancang lokal dari segi jumlah parameter, dan OpenRouter mendedahkannya secara percuma, tetapi saiz dan ketersediaan tidak diterjemahkan kepada kualiti ejen pelayar alat pertama.

## Kesimpulan

Nemotron 3 Ultra bukan model senarai pendek perancang WebBrain daripada larian ini. Ia cukup stabil untuk melengkapkan suite, dan ia percuma di OpenRouter hari ini, tetapi kualiti alat pertama berada di belakang baris hosting dan lokal yang lebih baik.

Untuk WebBrain, saya akan memilih Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B, atau baris Qwen 3.6 yang lebih lama sebelum hujung Nemotron ini. Nemotron mungkin masih menarik untuk penaakulan konteks panjang, penyelidikan, atau beban kerja orkestrasi yang lebih menyerupai sasaran kad modelnya. Dalam harness kawalan pelayar ini, ia berkelakuan lebih seperti penaakul yang mampu tetapi kadang-kadang lupa bahawa ia berada dalam gelung ejen didorong alat.

Tag: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain
