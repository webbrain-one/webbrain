---
title: >
  13 LLM, 100 tugas browser, dua baseline: model mana yang benar-benar memilih tool dengan tepat?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Kami membenchmark 13 LLM lokal dan API pada 100 tugas pemanggilan tool browser-agent nyata terhadap voting konsensus maupun Claude Sonnet 4.6. Pemenangnya bergantung pada pertanyaan yang Anda ajukan.
excerpt: >
  Kami membenchmark 13 model lokal dan API pada 100 tugas pemanggilan tool browser-agent nyata terhadap voting konsensus maupun Claude Sonnet 4.6. Pemenang konsensus (Qwen 3.6-35B-A3B dengan 94%) bukan pemenang kecocokan dengan Sonnet (Qwen 3.6-27B dengan 77%) — dan celah itu memberi Anda sesuatu yang berguna tentang arti “benar” dalam pemanggilan tool.
titleTag: >
  13 LLM, 100 tugas browser, dua baseline: model mana yang benar-benar memilih tool dengan tepat? - Blog WebBrain
ogTitle: >
  13 LLM, 100 tugas browser: model mana yang memilih tool dengan tepat?
ogDescription: >
  Membenchmark 13 model pada tugas browser-agent nyata terhadap voting konsensus dan Claude Sonnet 4.6. Pemenang konsensus bukan pemenang kecocokan dengan Sonnet.
twitterTitle: >
  13 LLM, 100 tugas browser: model mana yang memilih tool dengan tepat?
twitterDescription: >
  Pemenang konsensus ≠ pemenang kecocokan dengan Sonnet. Data lengkap dan explorer interaktif disertakan.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Posting blog kami sebelumnya berfokus pada visi — model mana yang paling baik membaca screenshot. Kali ini tentang separuh lain dari browser agent: **penggunaan tool dan penalaran**. Kami menjalankan 13 model melalui 100 prompt WebBrain nyata dan memberi skor dengan dua cara: terhadap konsensus suara mayoritas dan terhadap Claude Sonnet 4.6. Pemenang konsensus bukan pemenang kecocokan dengan Sonnet — dan celah itu memberi Anda sesuatu yang berguna tentang arti “benar” dalam pemanggilan tool.
---

## Setup-nya

WebBrain merutekan otomasi browser melalui panggilan tool — `click`, `type`, `scroll`, `navigate`, dan seterusnya. LLM planner melihat deskripsi halaman dan prompt pengguna, lalu memilih tool beserta argumennya. Kami mengumpulkan 100 prompt representatif dari sesi nyata dan menjalankannya melalui 13 model, sebagian besar di-self-host di perangkat keras lokal via llama.cpp dan vLLM, ditambah satu model API (MiniMax M2.7 melalui OpenRouter).

Setiap model mendapat system prompt yang sama, konteks halaman yang sama, dan instruksi pengguna yang sama. Kami mencatat pilihan tool pertama, latensi, jumlah token, dan biaya.

## Dua cara memberi skor

Tidak ada ground truth berlabel manual untuk 100 prompt ini. Sebagai gantinya kami menggunakan dua sinyal referensi:

- **Voting konsensus** — untuk setiap prompt, ambil tool yang dipilih mayoritas dari seluruh 13 model. Lalu beri skor setiap model berdasarkan seberapa sering ia setuju dengan mayoritas.
- **Kecocokan dengan Sonnet 4.6** — gunakan Claude Sonnet 4.6 (via API) sebagai referensi kuat. Beri skor setiap model berdasarkan seberapa sering pilihannya cocok dengan pilihan Sonnet.

Keduanya tidak sempurna. Konsensus memberi hadiah pada popularitas, bukan kebenaran — jika mayoritas model melakukan kesalahan yang sama, konsensusnya salah. Sonnet adalah model yang kuat tetapi tidak luput dari kesalahan, dan bisa punya preferensi gaya yang berbeda dari alternatif yang sama sahnya. Menggunakan kedua baseline memunculkan model yang *tangguh* (setuju dengan banyak orang) versus model yang *selaras dengan referensi kuat* (mengikuti penilaian Sonnet).

## Hasil: papan peringkat konsensus

| # | Model | Persetujuan | Tingkat panggilan tool | Tingkat tool valid |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Kedua model Qwen 3.6 sangat unggul di sini.** MoE 35B-A3B mendominasi konsensus dengan 94%, dan model dense 27B mengekor dekat di 87%. Arsitektur MoE penting untuk deployment: total 35B tetapi hanya 3B aktif berarti ia berjalan di perangkat keras sederhana sambil mengambil dari kumpulan parameter yang jauh lebih besar. Kuantisasi int4 Gemma 4 dari Intel juga masuk jajaran teratas. Di bawah itu, sebagian besar model bergerombol di kisaran 78–86%. Model di bawah 4B (0.8B dan 2B) ambruk — mereka tetap *melakukan* panggilan tool dengan tingkat tinggi, tetapi memilih tool yang salah hampir setengah waktu.

## Hasil: kecocokan dengan Sonnet 4.6

| # | Model | Kecocokan (semua) | Kecocokan (tool saja) | Tingkat panggilan tool |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referensi</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Di sini papan peringkat berubah susunan. **Qwen 3.6-27B** (model dense, bukan MoE) merebut posisi teratas dengan kecocokan 77%, seri dengan MiniMax — menjadikan 27B yang lebih akurat dari dua model Qwen ketika diukur terhadap referensi frontier. Juara konsensus, Qwen 3.6-35B-A3B, turun ke peringkat 6 dengan 70%.

## Celah yang menarik

Model yang sama bisa peringkat 1 pada konsensus dan peringkat 6 pada kecocokan dengan Sonnet. Apa yang terjadi?

Qwen 3.6-35B-A3B adalah model yang paling disetujui model lain — ia menjadi jangkar konsensus. Tetapi Sonnet 4.6 sering membuat pilihan yang *berbeda* yang tidak diikuti oleh MoE 35B. Model dense 27B mengikuti Sonnet lebih dekat, mungkin karena Sonnet juga model dense dan keduanya punya pola penalaran serupa untuk kasus yang ambigu.

<div class="callout">
<strong>Apa artinya secara praktis:</strong> jika Anda membangun browser agent self-hosted dan menginginkan model yang membuat pilihan paling aman dan paling mudah diprediksi, Qwen 3.6-35B-A3B adalah pilihan terbaik — itulah yang disetujui semua model lain. Jika Anda menginginkan model yang penilaiannya paling menyerupai model API frontier, Qwen 3.6-27B dense lebih dekat ke penalaran Sonnet. Keduanya strategi yang sah. Pilih berdasarkan apakah Anda menghargai keamanan konsensus atau keselarasan frontier.
</div>

## Temuan lainnya

### Model Qwen di bawah 4B belum siap untuk pemanggilan tool

Qwen 3.5-0.8B dan 3.5-2B sama-sama mempertahankan tingkat panggilan tool di atas 82% — mereka *mencoba* memanggil tool. Tetapi mereka memilih yang salah 43–53% dari waktu. Tingkat panggilan tool tinggi dengan akurasi rendah lebih buruk daripada menolak memanggil, karena agen bertindak dengan percaya diri pada aksi yang salah.

### Gemma 4 super cepat

Model Gemma 4 adalah juara latensi di seluruh lini. Waktu respons median berada di kisaran 450–630 ms pada llama.cpp — yang tercepat di seluruh tes. Model Qwen jelas lebih lambat, dengan model dense 27B di ~10.3 detik menjadi yang paling lambat jauh. Kami tidak menerapkan optimisasi inferensi (speculative decoding, continuous batching, tuning kuantisasi) pada model Qwen, jadi masih ada ruang untuk menutup celah itu. Tetapi apa adanya, jika Anda membutuhkan perutean tool di bawah satu detik, Gemma 4 jawabannya.

### MiniMax M2.7: kuat tetapi dengan trade-off

MiniMax M2.7 seri di posisi pertama untuk kecocokan dengan Sonnet pada 77% dan mencetak baik pada konsensus. Ini benar-benar model pemanggilan tool yang bagus. Tetapi ia tidak punya kemampuan visi, dan secara parameter jauh lebih besar — Anda tidak bisa me-self-host-nya di perangkat keras konsumen. Untuk browser agent yang membutuhkan perutean tool *dan* pemahaman screenshot, MiniMax hanya bisa mengisi salah satu peran itu. Ia berharga $0.16 untuk seluruh 100 prompt via OpenRouter, yang murah untuk API tetapi tak terhingga lebih mahal daripada model self-hosted yang $0.

### Nemotron Omni 30B solid

Nemotron Omni 30B-A3B dari NVIDIA tidak memuncaki papan peringkat mana pun di sini, tetapi ia pilihan kelas menengah yang andal dengan konsensus 53% dan kecocokan dengan Sonnet 66%. Tingkat panggilan tool-nya yang lebih rendah (76%) berarti ia lebih konservatif dalam merutekan — kadang ia menolak memilih tool daripada menebak salah. Untuk kasus penggunaan di mana false positive mahal, kehati-hatian itu punya nilai.

### Qwen 3.5-4B: kejutan terbesar dalam benchmark ini

Inilah hasil yang benar-benar membuat kami terkejut. Dengan hanya 4B parameter, Qwen 3.5-4B mencapai persetujuan konsensus 86% dan kecocokan dengan Sonnet 73% — kompetitif dengan model yang 7 kali lebih besar. Ia mengungguli Qwen 9B pada kedua metrik. Ia mengalahkan setiap varian Gemma 4 pada konsensus. Bahkan ia sedikit mengungguli MiniMax pada kecocokan dengan Sonnet. Untuk jumlah VRAM yang dipakai (≤8 GB), kualitas pemanggilan tool-nya luar biasa. Jika Anda membangun browser agent di perangkat keras terbatas, model mungil ini layak dipertimbangkan serius.

### Di bawah 2B: Gemma 4-E2B yang terbaik di antara yang kecil

Di kelas bobot terkecil (di bawah 2B parameter), Gemma 4-E2B jelas mengalahkan Qwen 3.5-0.8B dan 3.5-2B. Ia mencapai persetujuan konsensus 82% sementara dua model Qwen di bawah 2B hanya mampu 43–49%. E2B juga punya latensi tercepat di seluruh benchmark. Ia tidak cukup akurat untuk dipercaya tanpa pengawasan, tetapi jika Anda butuh model mungil untuk pre-filtering atau perutean spekulatif di perangkat keras yang sangat terbatas, Gemma 4-E2B adalah satu-satunya opsi di bawah 2B yang layak dipertimbangkan.

## Jelajahi data mentahnya

Semua data benchmark bersifat terbuka. Repo berisi kedua spreadsheet dan explorer HTML interaktif yang memungkinkan Anda menggali perbedaan per tugas:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

File yang disertakan:

- `llm_browser_agent_vs_consensus.xlsx` — benchmark konsensus lengkap dengan rincian per tugas
- `llm_browser_agent_vs_sonnet.xlsx` — perbandingan Sonnet 4.6 dengan rincian per tugas
- `llm_browser_agent_vs_sonnet_simple.html` — papan peringkat interaktif dan matriks per tugas (buka secara lokal di browser)

## Apa yang kami lakukan dengan ini

WebBrain sudah memakai Qwen 3.6-35B-A3B sebagai planner default untuk deployment self-hosted. Benchmark ini menegaskan pilihan itu untuk perutean yang aman secara konsensus. Kami juga menjajaki pendekatan hibrida: pakai MoE untuk perutean cepat pada prompt yang jelas, dan jatuh kembali ke model dense 27B (atau panggilan API ke Sonnet) untuk kasus ambigu ketika penilaian frontier lebih penting daripada kecepatan.

Data per tugas juga mengungkap kategori prompt tertentu tempat semua model lokal menyimpang dari Sonnet — ini kandidat untuk perbaikan system prompt atau contoh few-shot dalam pipeline pemanggilan tool.

Tag: #LLM #Benchmark #ToolCalling #BrowserAgent
