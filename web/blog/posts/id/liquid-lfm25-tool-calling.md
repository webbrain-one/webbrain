---
title: >
  Liquid LFM 2.5-8B-A1B dan tool calling di browser: di mana MoE on-device terbaru ini cocok
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Kami menambahkan LFM 2.5-8B-A1B dari Liquid AI (MoE dengan total 8.3B / aktif 1.5B) ke benchmark tool calling agen browser kami. Terhadap Claude Sonnet 4.6 ia mengalahkan kedua Qwen kecil, tapi kalah dari Gemma 4-E2B. Plus: bug drift skema tool yang mengubah cara kami menilai segalanya, dan mengapa ketimpangan lisensi (tebing pendapatan $10M milik LFM vs Apache 2.0 polos milik Gemma 4) membuat pilihan distilasi jatuh ke Gemma.
excerpt: >
  LFM 2.5-8B-A1B yang baru dirilis Liquid AI (total 8.3B / aktif 1.5B, MoE sparse) bergabung ke benchmark agen browser kami. Ia mengalahkan kedua Qwen kecil dan berada dalam jangkauan Gemma 4-E2B terhadap Claude Sonnet 4.6 — tapi untuk slot distilasi model kecil, Apache 2.0 polos tetap menang atas lisensi LFM dengan tebing pendapatan $10M. Juga: bug drift skema tool yang kami temukan dan perbaikan freeze yang kami rilis.
titleTag: >
  Liquid LFM 2.5-8B-A1B dan tool calling di browser: di mana MoE on-device terbaru ini cocok - Blog WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B dan tool calling di browser: di mana posisinya
ogDescription: >
  MoE on-device 8B / aktif 1.5B dari Liquid AI di benchmark agen browser kami — dan bug metodologi yang ia singkap.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B dan tool calling di browser: di mana posisinya
twitterDescription: >
  MoE on-device 8B / aktif 1.5B vs Sonnet 4.6. Plus: bug drift skema tool yang mengubah secara retroaktif cara kami menilai semua benchmark berikutnya.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Kami menambahkan **LFM 2.5-8B-A1B** dari Liquid AI — model sparse Mixture-of-Experts on-device yang baru mereka rilis — ke benchmark tool calling agen browser kami. Terhadap Claude Sonnet 4.6 ia mengalahkan kedua Qwen kecil (0.8B dan 2B) dan mendarat dalam jangkauan Gemma 4-E2B, meski hanya mengaktifkan 1.5B parameter per token. Run yang sama juga memunculkan bug metodologi yang mengubah secara retroaktif cara kami menilai semua benchmark berikutnya: ketika skema tool WebBrain drifting antar run, skor “vs Sonnet” menjadi tidak adil. Kami memperbaikinya dengan membekukan skema itu.
---

## Apa itu LFM 2.5-8B-A1B?

Liquid AI merilis [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) pada 28 Mei 2026 — beberapa hari sebelum benchmark ini. Ini adalah MoE sparse hibrida yang dibangun untuk deployment on-device: **total 8.3B parameter, 1.5B aktif per token** (penanda “A1B” di namanya menandakan kira-kira 1B aktif). Arsitekturnya memasangkan tulang punggung LFM2 milik Liquid (24 layer: 18 blok konvolusi pendek berpintu “LIV” dan 6 blok grouped-query-attention) dengan FFN MoE sparse per layer mulai layer ke-3 — 32 expert per layer dengan routing top-4 lewat gating normalized-sigmoid. Jendela konteksnya 131,072 token. Pretraining: 38T token, plus post-training RL skala besar yang secara eksplisit menargetkan kepatuhan pada instruksi, penggunaan tool, matematika, dan penalaran berbasis pengetahuan.

Lab ini tumbuh dari riset liquid-neural-networks di MIT dan membangun seri LFM di sekitar efisiensi di edge — ponsel, laptop, NPU — alih-alih mengejar akurasi skala frontier. Varian 8B-A1B juga secara eksplisit adalah model *reasoning*: ia menghasilkan chain of thought yang eksplisit sebelum jawaban akhirnya. Detail ini ternyata penting bagi bagaimana model berperilaku pada tugas browser. Bobot terbuka ada di [Hugging Face](https://huggingface.co/LiquidAI). Kami menguji lewat paket Ollama `maternion/lfm2.5` di `localhost:11434` — harness yang sama dengan sisa benchmark kami.

Yang menarik perhatian kami: Liquid AI mengklaim lini 2.5 unggul atas model kecil sekelasnya pada IFEval dan IFBench, dan mereka menyorot penggunaan tool sebagai tujuan pelatihan RL kelas satu. Tool calling di browser adalah ujian yang lebih ketat — model harus memilih tool yang tepat dari skema besar dan meneruskan argumen yang valid. Kami ingin melihat apakah klaim pelatihan penggunaan tool itu bertahan ketika skemanya adalah tool WebBrain sungguhan.

## Bug yang kami temukan (dan apa yang kami ubah)

Run pertama LFM 2.5 terlihat buruk sekali — kecocokan 34% dengan Sonnet, peringkat paling buncit di antara 14 model. Kami hampir menuliskannya begitu saja ketika menyadari sesuatu yang mencurigakan: system prompt dan daftar tool yang dilihat LFM 2.5 bukan yang sama dengan yang dilihat Sonnet seminggu sebelumnya.

Skema tool WebBrain tinggal di `src/chrome/src/agent/tools.js` dan berevolusi antar rilis. Di antara run baseline 23 Mei (yang ditetapkan Sonnet) dan run LFM 30 Mei, dua tool dihapus (`execute_js`, `download_file`) dan tiga ditambahkan (`drag_drop`, `hover`, `wait_for_stable`). System prompt juga berubah. Jadi 8 dari 100 pilihan Sonnet adalah tool yang bahkan tidak bisa diakses LFM 2.5. Menilai “kecocokan dengan Sonnet” terhadap skema yang berbeda tidak valid.

Kami memperbaiki ini dengan menambahkan mode **frozen baseline** ke runner benchmark: snapshot system prompt dan array tool dari run Sonnet, diputar ulang persis sama untuk setiap perbandingan. Runner kini menerima `--freeze freeze/baseline-2026-05-23.json` dan mengunci skemanya. Menjalankan ulang LFM 2.5 di bawah frozen baseline:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Pembekuan ini bukan kosmetik.</strong> Menambahkannya menaikkan LFM 2.5 dari <strong>34% → 40%</strong> kecocokan dengan Sonnet. Enam poin persentase kembali hanya dari memberi model daftar tool dan system prompt yang sama dengan yang dilihat referensi. Itulah besarnya galat metodologi yang kami jalankan sebelumnya, dan ia akan ikut terpatri di semua perbandingan berikutnya. Setiap benchmark yang kami publikasikan mulai titik ini memakai frozen baseline.
</div>

## Bagaimana LFM 2.5 dibandingkan

Di bawah frozen baseline, LFM 2.5 mendarat di kecocokan 40% dengan Sonnet, 38% pada metrik yang lebih ketat “cocok ketika Sonnet memilih tool” (yang mengecualikan 8 kasus saat Sonnet tidak mengembalikan tool), dan tingkat pemanggilan tool 83%. Ini posisinya di papan peringkat:

| # | Model | Kecocokan vs Sonnet | Kecocokan (hanya tool) | Tingkat pemanggilan tool | Kelas |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referensi</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B dense |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B dense |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B aktif |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B aktif |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B dense |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B efektif |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B efektif |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B aktif |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">baru</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B aktif** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B dense |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B dense |

## Perbandingan yang tepat: berdasarkan compute aktif / efektif

Peringkat mentah (12 dari 14) menyesatkan karena kolom “total parameter” melakukan hal yang sangat berbeda pada model-model ini. LFM 2.5-8B-A1B punya bobot tersimpan 8.3B tetapi hanya 1.5B yang menyala per token. Seri E Gemma 4 memakai MatFormer + Per-Layer Embeddings sehingga “2.3B efektif” benar-benar merupakan biaya runtime meski jejak tersimpannya lebih besar. Model-model kecil Qwen 3.5 adalah dense biasa. Perbandingan yang jujur adalah berdasarkan *parameter aktif atau efektif saat inference*:

| Model | Aktif / efektif | Tersimpan | Kecocokan vs Sonnet | Tingkat pemanggilan tool |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B efektif | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (dense) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B aktif | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (dense) | 0.8B | 0.8B | 37.0% | 90% |

Pada pita 1–2.5B parameter aktif, Gemma 4-E2B tetap juara agen browser yang jelas di 63% — tidak ada yang mendekati di kelas berat ini. LFM 2.5 berada kedua di antaranya pada 40%, mengalahkan kedua Qwen kecil dengan 3–4 poin pada compute aktif yang sebanding. Perlu dicatat: LFM 2.5 punya jejak *tersimpan* terbesar di kelompok ini (8.3 GB bobot pada fp16, atau sekitar 4.6 GB pada int4), jadi ia kecil saat runtime tapi tidak kecil di disk — trade-off MoE.

Klaim Liquid AI bahwa lini 2.5 disetel untuk penggunaan tool sebagian didukung data. Tingkat pemanggilan tool 83% berada di antara Qwen kecil “yakin memanggil tool tapi salah” (89–90%) dan 92% Sonnet yang lebih terukur. Model ini sudah belajar *menggapai* tool pada laju yang tepat. Yang kurang adalah pada *pemilihan* tool — mengambil tool yang tepat untuk tugas penggerakan DOM tertentu. Kami menduga sebagian ini karena pelatihan reasoning-only: model CoT-first membakar token untuk menimbang sebelum bertindak, yang pada benchmark satu tembakan bisa terlihat seperti “tidak ada panggilan tool” padahal keputusan dasarnya akan benar di giliran kedua.

## Di mana LFM 2.5 berbeda dari Sonnet

Melihat rincian per tugas, divergensinya sistematis, bukan acak. LFM 2.5 punya bias preferensi tool yang jelas dibanding Sonnet:

- **Kurang memakai `get_accessibility_tree`:** 18 pilihan vs 32 milik Sonnet. Accessibility tree adalah tool kanonik “lihat struktur halaman sebelum bertindak”, dan Sonnet menggapainya lebih sering daripada tool lain mana pun.
- **Kurang memakai `navigate`:** 14 vs 23 milik Sonnet. LFM 2.5 kadang pindah ke `new_tab` atau `research_url` di tempat Sonnet cukup menavigasi tab aktif.
- **Terlalu memakai `read_page` dan `research_url`:** 13 + 9 vs 5 + 0 milik Sonnet. Sonnet tidak pernah memilih `research_url` pada 100 kasus ini. LFM 2.5 menggapai tool pembaca konten sebagai respons default.
- **Lebih sering mengembalikan tanpa tool:** 17 kasus LFM 2.5 hanya mengeluarkan teks, vs 8 milik Sonnet. Tiga belas di antaranya tumpang tindih dengan kasus ketika Sonnet memilih tool sungguhan.

Ini terbaca lebih seperti “model punya teori berbeda soal apa yang harus dilakukan lebih dulu” daripada “model tidak bisa menalar aksi browser”. Instingnya adalah membaca konten sebelum bertindak atasnya; insting Sonnet adalah memeriksa struktur halaman lebih dulu. Keduanya strategi yang koheren. Hanya saja berbeda.

## Di mana LFM 2.5 cocok untuk WebBrain

Dengan 1.5B parameter aktif per token, LFM 2.5-8B-A1B duduk di ceruk yang berguna untuk inference on-device: biaya runtime sebanding dengan Gemma 4-E2B (2.3B efektif), bobot terbuka, dirancang sejak hari pertama untuk laptop dan NPU, dan disetel untuk penggunaan tool. Kami pernah [menulis sebelumnya](/blog/llm-tool-calling-benchmark) soal keinginan menghadirkan inference di dalam browser pada rilis WebBrain mendatang lewat WebGPU, dan masalah pemilihan model untuk jalur itu secara fundamental berbeda dari pertanyaan “model terbaik di GPU tangguh”. Anda menginginkan sesuatu yang *compute per token*-nya tetap rendah, muat di anggaran memori browser yang tersedia, dan turun secara anggun ketika mesin pengguna sedang terbebani. Dari kacamata itu, MoE yang hanya mengaktifkan 1.5B dalam satu waktu persis arsitektur yang Anda mau — Anda membayar biaya pemuatan bobot sekali, lalu berlari murah.

Untuk routing tool murni pada tugas browser hari ini, Gemma 4-E2B tetap pilihan model kecil di 63%. LFM 2.5 adalah runner-up di kelas compute-nya pada 40%, dan model ini benar-benar baru — ini pengukuran WebBrain pertama yang kami punya padanya. Fokus Liquid AI pada deployment on-device juga berarti cerita inference (kuantisasi, jalur NPU mobile, latensi deterministik) digarap lebih serius oleh mereka dibanding lab yang mengincar serving skala cloud. Itu penting untuk use case kami.

Dua hal konkret yang akan kami coba berikutnya: (1) menyetel system prompt WebBrain agar mendorong pemilihan tool ke periksa-dulu alih-alih baca-dulu — perubahan itu saja mungkin memulihkan beberapa poin tanpa melatih ulang apa pun; (2) menjalankan ulang dengan loop agen multi-giliran alih-alih penilaian satu tembakan, karena model reasoning CoT kemungkinan kurang dihargai oleh evaluasi “panggilan tool pertama”.

## Kesimpulan: tetap Gemma 4-E2B untuk distilasi

Bagi siapa pun yang memilih model kecil untuk *dijadikan landasan* — didistilasi, di-fine-tune, dikirim di dalam extension atau aplikasi — keputusannya saat ini tidak ketat. Gemma 4-E2B adalah pilihan yang lebih baik, dan bukan hanya karena jarak 23 poin pada tool calling browser (63% vs 40% terhadap Sonnet).

Perizinan juga penting. Gemma 4 dirilis di bawah [Apache 2.0 polos](https://ai.google.dev/gemma/terms) — perubahan nyata dari generasi Gemma sebelumnya yang memakai lisensi custom terbatas. Tidak ada ambang pendapatan, tidak ada syarat penggunaan, tidak ada kewajiban untuk kembali dan menegosiasikan ulang. Anda bisa mem-fine-tune Gemma 4, mendistribusikan ulang turunannya secara komersial, dan bahkan bersaing dengan produk Google sendiri tanpa meminta siapa pun.

LFM 2.5 dirilis di bawah [LFM Open License v1.0](https://www.liquid.ai/lfm-license), yang berasal dari Apache-2.0 tetapi menambahkan satu klausul berkonsekuensi: penggunaan komersial gratis *hanya selama pendapatan tahunan Anda di bawah $10M USD*. Lewati ambang itu dan izin komersial berakhir — Anda harus menghubungi `sales@liquid.ai` untuk lisensi berbayar. Dari sisi Liquid ini sangat masuk akal. Mereka tidak punya anggaran “riset sebagai loss leader” seperti Google, dan lantai $10M dikalibrasi agar penghobi, peneliti, dan startup pra-pendapatan bisa memakai model secara gratis sambil memonetisasi ekor enterprise. Itu model bisnis yang wajar untuk lab muda.

Tetapi kalau Anda startup atau proyek open-source yang memutuskan model mana untuk didistilasi ke target hardware sendiri, tebing $10M itu adalah masalah diri-anda-di-masa-depan yang layak dipikirkan. Jika proyek Anda sukses dan melewati ambang itu tiga tahun dari sekarang, Anda akan berada di posisi harus menegosiasikan ulang di tengah jalan atau menulis ulang stack Anda ke basis lain. Gemma 4 tidak punya risiko itu — lisensi yang Anda mulai adalah lisensi yang Anda pertahankan.

Jadi: LFM 2.5 adalah arsitektur on-device yang menarik dari lab yang layak dipantau, dan kami akan menguji ulang lini ini seiring ia berevolusi. Untuk slot model kecil WebBrain hari ini, kami tetap bersama Gemma 4-E2B.

## Reprodusibilitas

Frozen baseline (system prompt + array tool dari run Sonnet 23 Mei, 41 tool, hash sistem `5c4fac1387025050`) dan patch runner ada di repo. Untuk mereproduksi hasil LFM 2.5 ini terhadap instance Ollama Anda sendiri:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Anda seharusnya melihat banner seperti:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Jika banner itu tidak muncul, run tersebut memakai skema live (yang drifting) dan angkanya tidak dapat dibandingkan.

Semua data dan explorer interaktif:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — spreadsheet dan matriks HTML per tugas
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — snapshot yang dikunci runner

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
