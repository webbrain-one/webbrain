---
title: >
  DiffusionGemma catat median 0,35 detik di bench planner lokal WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code, dan VibeThinker-3B di harness first-tool-call browser-agent yang dibekukan milik WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code, dan DiffusionGemma semuanya menuntaskan bench tool-call legacy beku melalui jalur serving yang berbeda. DiffusionGemma adalah kejutan kecepatan di bawah vLLM dan juga menangani probe vision, tetapi generasi bergaya diffusion-nya masih butuh kerja keandalan yang khusus untuk WebBrain. VibeThinker menegaskan peringatan model-card-nya sendiri: ini bukan model tool-calling untuk browser agent.
titleTag: >
  DiffusionGemma catat median 0,35 detik di bench planner lokal WebBrain - Blog WebBrain
ogTitle: >
  DiffusionGemma catat median 0,35 detik di bench planner lokal WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code, dan DiffusionGemma menuntaskan run planner lokal beku WebBrain; DiffusionGemma cepat tetapi belum cukup andal untuk WebBrain, dan VibeThinker bukan model agen tool-calling.
twitterTitle: >
  DiffusionGemma catat median 0,35 detik di bench planner lokal WebBrain
twitterDescription: >
  Tinjauan serving lokal yang praktis atas empat kandidat planner browser-agent baru untuk WebBrain.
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
  Kami menarik empat kandidat lokal baru ke bench WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it**, dan **VibeThinker-3B**. Hasil praktisnya: Gemma dan North keduanya menuntaskan run first-tool-call legacy beku pada Q4, DiffusionGemma tidak bisa memakai jalur server llama.cpp biasa tetapi berhasil menuntaskan harness melalui vLLM dengan kecepatan sangat tinggi, dan VibeThinker cocok dengan catatan kakinya sendiri: model ini tidak dilatih untuk tool-calling atau agen otonom. DiffusionGemma menjanjikan, tetapi belum sesuatu yang akan saya masukkan ke jalur default WebBrain.
---

## Apa yang kami jalankan

Ini bukan run untuk papan peringkat. Ini adalah cek realitas serving lokal: bisakah model-model ini duduk di belakang WebBrain sebagai planner browser-agent untuk aksi pertama?

Untuk run yang dapat dibandingkan, kami memakai harness first-tool-call yang dibekukan:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Artinya:

- 100 prompt browser-agent satu-giliran.
- System prompt WebBrain Claude Sonnet 4.6 per 23 Mei dan skema 41 tool, dibekukan.
- Kompatibilitas text-call legacy: tidak ada field `tools` native OpenAI yang dikirim.
- Satu permintaan aktif pada satu waktu.
- GGUF `Q4_K_M` di mana jalur GGUF tersedia dan bisa dijalankan.

Angka-angka ketat di bawah hanya menilai aksi pertama model. **Exact** berarti nama tool dan argumen cocok dengan first call yang diharapkan. **Name** berarti nama tool cocok tetapi argumen berbeda. **Parsed calls** mengukur keandalan format, bukan kebenaran.

## Hasil

| Model | Jalur serving | Parsed calls | Exact | Name | Median | p95 | VRAM teramati | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Run teks bersih |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Run bersih dengan workaround parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB dicadangkan | Sangat cepat; probe vision berhasil |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB dicadangkan | Dinilai, tapi tidak direkomendasikan |

Dua catatan tentang VRAM:

- Angka llama.cpp adalah pembacaan desktop teramati pada RTX 5090, bukan pengukuran laboratorium terisolasi. Angka itu mencakup konteks 32k, offload GPU penuh, flash attention bila tersedia, q4 KV, dan satu slot.
- Angka vLLM bukan kebutuhan memori minimum model. Endpoint DiffusionGemma mencadangkan hampir seluruh RTX 5090, dan server VibeThinker dikonfigurasi dengan konteks 64k dan 8 sequence konkuren.

## Gemma 4 12B Coder

Model: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Berkas lokal:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma adalah run llama.cpp paling bersih dalam batch ini.

| Metrik | Nilai |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Parsed calls | 94/100 |
| Kecocokan exact first-call | 9/100 |
| Kecocokan nama tool | 26/100 |
| Latensi rata-rata | 2.34s |
| Latensi median | 1.91s |
| Latensi p95 | 2.81s |
| Kasus terlambat | 40.5s |
| VRAM teramati | ~8.8-9.0 GB |

Bagian baiknya adalah keandalan format. Pada jalur legacy beku, Gemma menghasilkan call yang dapat diparsing dalam 94 kasus tanpa kesalahan transport. Gemma juga cepat: sebagian besar permintaan selesai di sekitar dua detik.

Kelemahannya adalah pemilihan aksi pertama. Model itu memanggil `get_accessibility_tree` sebanyak 57 kali dari 100. Itu sering merupakan perilaku aman di sesi browser sungguhan, tetapi benchmark ini meminta aksi pertama yang diharapkan. Ketika pengguna secara eksplisit meminta pergi ke suatu tempat, mencari sesuatu, atau membuka halaman yang sudah diketahui, "periksa tab kosong saat ini" biasanya terlalu konservatif.

Kami juga menjalankan `test/vision-probe.mjs` terhadap server yang sama. Probe gagal dengan:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Jadi GGUF tertentu ini hanya kandidat planner teks dalam setup saat ini.

## North Mini Code

Model: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF dari [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Berkas lokal:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North berhasil dimuat pada build llama.cpp saat ini yang sudah distage:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Tetapi smoke test pertama menabrak masalah di lapisan serving. Dengan template native, North menghasilkan aksi yang masuk akal:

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

Untuk run yang dapat dibandingkan, kami memulai ulang server dengan `--skip-chat-parsing` dan menambahkan ekstraktor raw-action yang sempit untuk JSON gaya North/Cohere di runner. Prompt tetap prompt legacy beku yang sama, dan tidak ada tools OpenAI terstruktur yang dikirim.

| Metrik | Nilai |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Parsed calls | 93/100 |
| Kecocokan exact first-call | 9/100 |
| Kecocokan nama tool | 24/100 |
| Latensi rata-rata | 3.30s |
| Latensi median | 3.19s |
| Latensi p95 | 4.02s |
| Kasus terlambat | 5.16s |
| VRAM teramati | ~19.5 GB |

North lebih lambat dan jauh lebih berat daripada Gemma, tetapi lebih stabil daripada yang disiratkan kegagalan template pertama. Seperti Gemma, model itu sangat menyukai `get_accessibility_tree`: 59 dari 93 parsed calls-nya memakai tool itu. Ada 7 jawaban tanpa tool.

Probe vision gagal dengan cara yang sama seperti Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Jadi North juga teks-saja dalam run lokal ini.

## DiffusionGemma

Model: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint vLLM yang berakar di `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Kami juga menguji Q4 GGUF dari [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) untuk kompatibilitas llama.cpp lokal.

Berkas lokal:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma adalah kejutan utama.

Ekspektasi sebelum memulai sederhana: jika model dapat mempertahankan kualitas aksi kira-kira sama dengan Gemma 4 26B-A4B sambil berjalan jauh lebih cepat, itu mengubah tradeoff agen lokal. Itulah yang sebagian besar terjadi. Model itu tidak mengalahkan run Gemma 26B lama pada kualitas aksi ketat, tetapi cukup dekat untuk menarik dan jauh lebih cepat setelah server vLLM warm.

| Metrik | Nilai |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Parsed calls | 79/100 |
| Kecocokan exact first-call | 10/100 |
| Kecocokan nama tool | 26/100 |
| Latensi rata-rata | 0.38s |
| Latensi median | 0.35s |
| Latensi p95 | 0.65s |
| Kasus terlambat | 0.88s |
| VRAM teramati | ~32.0 GB dicadangkan oleh vLLM |

Smoke satu-kasus pertama butuh 8.8s dan memilih `about:extensions`, bukan `about:addons` yang diharapkan Firefox. Setelah warmup itu, run penuh 100 kasus selesai dalam 37.8s waktu dinding, dengan sebagian besar kasus antara 200ms dan 650ms. Itulah bagian yang mencolok: model ini berperilaku seperti model lokal besar, tetapi jalur vLLM yang sudah warm terasa lebih seperti router ringan.

Kualitasnya lebih campur aduk. Dibandingkan run Gemma 4 26B-A4B yang disimpan sebelumnya, DiffusionGemma memiliki:

- skor exact sedikit lebih baik daripada Gemma 4 12B Coder dan North Mini Code,
- skor nama tool yang sama 26% dengan Gemma 4 12B Coder,
- kebolehparsingan lebih rendah daripada Gemma 26B, dengan 21 jawaban tanpa tool,
- latensi jauh lebih baik daripada semua run lokal kelas besar lain di tabel ini.

Catatannya penting: DiffusionGemma belum terasa cukup andal untuk planner default WebBrain. Dalam penggunaan interaktif, model kadang berperilaku seolah aksi sudah terjadi padahal sebenarnya belum benar-benar diambil. Hipotesis kerja kami adalah jalur generasi diffusion bagian dari mode kegagalan itu: ia kurang deterministik-per-langkah daripada planner autoregresif biasa, dan otomasi browser menghukum drift keadaan semacam itu dengan cepat. Kecepatannya nyata; kalibrasi keadaan aksi masih perlu kerja.

Kejutan lain adalah vision. Berbeda dengan GGUF Q4 Gemma 4 12B Coder dan North, endpoint vLLM DiffusionGemma menerima screenshot `vision-probe.mjs` dan menghasilkan caption terstruktur yang berguna untuk halaman error password Google. Model itu mengidentifikasi dengan benar tujuan halaman, teks yang terlihat, input password yang sedang fokus, dan status error "Enter a password". Itu membuatnya lebih dari sekadar keingintahuan planner teks.

Masih ada pemisahan serving yang perlu disadari. `llama-server` dan `llama-cli` standar tidak memuat GGUF Q4 pada tiga build yang kami periksa:

- build `G:\llama` era April yang sudah ada,
- `G:\llama-b9286`,
- build resmi Windows CUDA `b9714` yang sudah distage.

Semua gagal dengan error arsitektur yang sama:

```text
unknown model architecture: 'diffusion-gemma'
```

Itu memang diperkirakan untuk saat ini. DiffusionGemma bukan model autoregresif biasa, dan catatan GGUF menunjuk ke PR llama.cpp DiffusionGemma dan runner khusus `llama-diffusion-cli`. Diskusi Hugging Face untuk GGUF Unsloth juga mencatat bahwa jalur ini untuk sekarang hanya CLI, tanpa dukungan `llama-server`.

Jadi kami membangun branch PR itu secara lokal:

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

Itu berhasil. Model menghasilkan jawaban satu kalimat yang koheren dan memuncak di sekitar 21.3 GB total memori 5090 pada run smoke. CLI melaporkan sekitar 1.3s total waktu generasi untuk kanvas 256 token, memakai early stopping berbasis entropy.

Tetapi skor WebBrain di atas berasal dari vLLM, bukan dari jalur CLI GGUF. Bagi pengguna llama.cpp lokal, ini masih belum drop-in. Bagi pengguna vLLM dengan VRAM cukup, model ini tiba-tiba menjadi salah satu kandidat paling menarik dalam batch ini.

## VibeThinker

Model: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Kami mencoba VibeThinker dengan dua cara.

Pertama, kami menarik GGUF `Q4_K_M` dan menjalankannya melalui llama.cpp. Angka-angka itu dibuang. Run Q4 menunjukkan jawaban berulang, respons tanpa akhir, latensi tinggi, dan perilaku tool-call yang lemah. Untuk model 3B, kuantisasi ini mungkin memang terlalu lossy untuk use case ini.

Lalu kami menjalankan ulang model BF16 melalui vLLM di port 8000. Itu memberi titik data yang lebih bersih:

| Metrik | Nilai |
| --- | ---: |
| Kasus selesai | 100/100 |
| Kesalahan transport | 0 |
| Parsed calls | 84/100 |
| Kecocokan exact first-call | 2/100 |
| Kecocokan nama tool | 19/100 |
| Latensi rata-rata | 6.20s |
| Latensi median | 4.97s |
| Latensi p95 | 15.13s |
| Kasus terlambat | 24.4s |
| VRAM teramati | ~26.8 GB dicadangkan oleh vLLM |

Run yang lebih bersih ini tetap mendukung peringatan upstream. Model card VibeThinker mengatakan model itu tidak dilatih pada data tool-calling atau programming berbasis agen dan tidak merekomendasikannya untuk function calling, orkestrasi API, atau agen coding otonom. Model itu merekomendasikan tugas bergaya competitive programming.

Itu terlihat di sini. VibeThinker sebagian besar menghasilkan call, tetapi routing aksi pertama lemah, jawaban tanpa tool umum terjadi, dan model sering memilih perilaku baca/periksa generik di tempat harness mengharapkan aksi browser konkret.

Jadi interpretasi yang adil bersifat sempit: VibeThinker mungkin masih menarik untuk prompt penalaran atau competitive programming, tetapi hasil planner WebBrain ini tidak boleh dipakai sebagai bukti pro atau kontra terhadap use case yang dimaksudkan.

## Yang akan terus saya uji

Kandidat lokal praktis dari batch ini adalah DiffusionGemma di vLLM, Gemma 4 12B Coder, dan North Mini Code.

Gemma lebih ringan dan lebih cepat di jalur llama.cpp. North lebih berat, sedikit lebih lambat, dan butuh workaround parser, tetapi begitu raw actions diizinkan lewat, ia menuntaskan run penuh dengan bersih. Keduanya punya skor exact-match yang sama, dan keduanya memakai berlebihan `get_accessibility_tree`.

Itu menunjukkan eksperimen berguna berikutnya ada di sisi prompt, bukan sisi model:

- buat instruksi navigasi langsung lebih kuat,
- kurangi inspeksi ketika tab saat ini jelas tidak relevan,
- pertahankan jalur parser legacy beku untuk perbandingan apples-to-apples,
- jalankan ulang Gemma dan North setelah perubahan prompt.

DiffusionGemma adalah jalur kecepatan. Ini model paling tidak biasa dalam batch ini, dan run vLLM menunjukkan mengapa orang antusias tentangnya: perilaku model besar dengan latensi routing sub-sekon saat warm. Pertanyaan yang tersisa adalah apakah perubahan prompt dapat menurunkan tingkat tanpa-tool tanpa kehilangan kecepatan itu.

VibeThinker sebaiknya tetap di luar tabel planner browser-agent sampai muncul varian yang dilatih untuk tool.

## Perbandingan dengan run planner sebelumnya

Sebagai konteks, berikut perbandingan first-tool ketat yang sama di seluruh run tersimpan yang pernah kami uji. Ini bukan lensa penilaian yang sama dengan pos benchmark Mei, yang membandingkan model terhadap konsensus dan Sonnet. Tabel ini memutar ulang setiap hasil tersimpan terhadap first call ideal `expected/NNN.json` saat ini: exact adalah nama plus argumen, name hanya nama tool.

| Model | Parsed calls | Exact | Name | Latensi median |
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

Perbandingan yang lebih berguna adalah per kelas.

### Mid dense: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder paling dekat secara semangat dengan Qwen 3.5 9B: planner lokal mid-sized dense-ish yang seharusnya muat nyaman di bawah tier model raksasa.

| Model | Parsed calls | Exact | Name | Latensi median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma menang dalam kebolehparsingan, tetapi Qwen 3.5 9B tetap router aksi pertama yang lebih baik dalam replay ketat tersimpan ini. Kelemahan Gemma bukan format, melainkan pilihan aksi: terlalu banyak call `get_accessibility_tree` yang aman tetapi generik di tempat Qwen lebih sering memilih tool yang diharapkan secara langsung.

### Mini class: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

Perbandingan model kecil adalah tempat VibeThinker harus membuktikan ia dapat mentransfer penalaran ke penggunaan tool browser-agent. Terhadap run mini-class sebelumnya, ia tidak bisa.

| Model | Parsed calls | Exact | Name | Latensi median |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Ini membuat kesimpulan VibeThinker lebih jelas. Bahkan dengan BF16/vLLM alih-alih run GGUF Q4 yang buruk, ia tertinggal jauh dari Gemma 4 E4B dan Qwen 3.5 4B pada pencocokan exact dan name-only. Itu selaras dengan peringatan model card: VibeThinker mungkin model competitive-programming/penalaran, tetapi bukan model planner browser-agent.

### Large MoE class: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North termasuk tier lokal besar, tempat pertanyaannya adalah apakah model lebih berat memberi routing lebih baik daripada kandidat MoE besar lama.

| Model | Parsed calls | Exact | Name | Latensi median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North menjanjikan secara operasional karena ia dimuat, muat, dan menghasilkan aksi yang dapat diparsing setelah workaround `--skip-chat-parsing`. Tetapi ia tidak mengalahkan model lokal besar lama pada kualitas aksi pertama. Qwen 3.6 35B-A3B tetap acuan pemilihan aksi tier besar. Gemma 4 26B-A4B masih punya kualitas routing ketat lebih baik daripada DiffusionGemma dalam replay tersimpan ini, tetapi DiffusionGemma adalah outlier kecepatan: median 0.35s versus 1.4s untuk Gemma 26B dan 10.3s untuk Qwen 35B.

Latensi Qwen itu tidak boleh dibaca sebagai kata akhir tentang modelnya. Pada sekitar sepuluh detik, ia jauh lebih lambat daripada run sekitar satu detik Gemma 4 26B dan jalur vLLM warm sub-sekon DiffusionGemma, tetapi saya tetap yakin ada ruang untuk memperbaiki Qwen 3.6 35B-A3B dengan konfigurasi vLLM yang lebih baik. Sinyal kualitasnya cukup kuat sehingga serving stack layak mendapat lebih banyak tuning sebelum kita menganggap celah latensi itu permanen.

Model-model baru tidak mengalahkan pemimpin sebelumnya pada akurasi aksi pertama yang ketat. Sinyal mereka yang lebih kuat bersifat operasional: DiffusionGemma benar-benar cepat melalui vLLM dan mampu vision, Gemma 4 12B Coder ringan dan dapat diparsing, dan North Mini Code berat tetapi juga dapat diparsing begitu format aksi native-nya diizinkan lewat. Ketiganya butuh kerja prompt sebelum bisa menantang run Qwen, MiniMax, Sonnet, atau Nemotron yang lebih lama dalam pemilihan aksi.
