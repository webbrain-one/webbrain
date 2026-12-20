---
title: >
  Dua jurang AI semakin mengecil: bobot terbuka Amerika dan model frontier China
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Ujian perencana WebBrain yang diperingkat konsensus dan peka kos terhadap tiga belas model OpenRouter daripada OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot, dan Tencent.
excerpt: >
  DeepSeek V4 Flash dan Tencent HY3 memimpin konsensus tindakan pertama kami tanpa model referensi, sementara Gemini 3.6 Flash mencapai 100-dari-100 pada panggilan sah dan Poolside Laguna XS menjadi penantang bobot terbuka Amerika yang sangat murah. Cangkokan Vision NVFP4 GLM-5.2 yang telah dirilis mengubah cerita modalitinya, dan Qwen 3.6 27B tetap menjadi pilihan praktis RTX 5090 kami.
titleTag: >
  Benchmark bobot terbuka dan model frontier AS-China - Blog WebBrain
ogTitle: >
  Dua jurang AI semakin mengecil: benchmark perencana tiga belas model kami
ogDescription: >
  Tiga belas model OpenRouter, 1,300 panggilan yang sebanding, tanpa hakim model referensi: kualitas konsensus, latensi, modaliti, arsitektur, jumlah parameter, dan kos uji sebenar.
twitterTitle: >
  Ujian perencana tiga belas model: dua jurang AI semakin mengecil
twitterDescription: >
  DeepSeek dan HY3 memimpin konsensus; Gemini sangat bersih secara operasional; Laguna XS memperkuat bobot terbuka AS; Qwen 27B tetap pilihan RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Dua jurang mengecil serentak.** Rilis bobot terbuka Amerika daripada Thinking Machines dan Poolside akhirnya membuat perbualan tentang model murah yang boleh dihost sendiri tidak lagi berat sebelah. Di ranah frontier, lab-lab China meletakkan model seperti Kimi K3 dan GLM-5.2 jauh lebih dekat ke wilayah operasional yang diduduki Claude, Gemini, Grok, dan GPT. Kami menguji tiga belas rute OpenRouter pada payload perencana pelayar WebBrain 100 kasus yang sama, lalu memeringkatnya tanpa memperlakukan Sonnet 5—atau model tunggal lain—sebagai hakim. Hasilnya menggembirakan, rumit, dan jauh lebih berguna daripada leaderboard satu angka: perencana teks murah China memimpin konsensus tindakan pertama, Gemini 3.6 Flash sangat bersih, Poolside Laguna XS dengan parameter aktif kecil adalah hasil nilai Amerika yang nyata, Kimi K3 hampir menyamai keandalan dispatch Sonnet 5, dan Qwen 3.6 27B masih model yang akan kami pasang di stesen kerja RTX 5090 tunggal.
---

## Versi ringkas

Kami menghantar **1,300 permintaan yang sebanding**—100 setiap model—melalui payload perencana Chrome WebBrain yang sama. Ketiga belas set hasil selesai tanpa galat API akhir. Alih-alih mengukur “keselarasan dengan Claude Sonnet 5”, kami membandingkan tindakan pertama ternormal setiap model dengan dua belas model lainnya pada setiap kasus.

Temuan utama:

- **DeepSeek V4 Flash 0731 berada di peringkat pertama berdasarkan konsensus sesama untuk tindakan persis**, diikuti oleh Tencent HY3. Keduanya adalah perencana teks-sahaja yang sangat murah pada rute yang kami uji, jadi ini bukan peringkat agen pelayar yang lengkap.
- **Claude Sonnet 5 tetap dispatcher paling bersih** menurut pengukuran harness yang lebih sederhana: 98 tindakan sah secara skema dan 47 pilihan nama tool ideal, keduanya terbaik dalam kelompok ini. Ia juga menelan kos $7.22 untuk replay ini kerana tiada pembacaan cache prompt yang dilaporkan.
- **Gemini 3.6 Flash adalah kejutan operasional.** Model ini mengeluarkan 100 panggilan sah secara skema, berada di peringkat keempat dalam konsensus sesama persis, dan mempertahankan median 1.96 detik sambil menerima teks, imej, video, audio, dan fail.
- **Poolside Laguna XS 2.1 adalah kejutan bobot terbuka Amerika.** Model teks 33B/3B-aktif ini berada di peringkat ketujuh, bertindak balas dengan median 1.15 detik, dan berkos $0.073 untuk replay tersebut. Presisi argumennya masih perlu diperbaiki, tetapi ini bukan lagi baris kebaruan.
- **Kimi K3 tetap bukti terkuat bahawa jurang frontier China semakin mengecil.** Model ini menghasilkan 97 panggilan sah dan 44 pilihan tool ideal, mendekati 98 dan 47 milik Sonnet, sambil bersetuju dengan keluarga tool Sonnet pada 86 kasus. Model ini lambat di sini, dan harga senarai OpenRouter yang diuji tidak murah.
- **MiniMax M3 tetap generalis bernilai ala Claude dengan keseimbangan terbaik menurut kami**, meskipun bukan model terdekat dengan Sonnet pada pengukuran tindakan pertama yang sempit ini. Model ini menggabungkan konteks 1M, input imej dan video, MoE 23B-aktif, latensi median 2.85 detik, dan kos replay $0.504.
- **GPT-5.6 membutuhkan ujian dua giliran, bukan penolakan.** Luna dan terutamanya Terra sering memilih `get_accessibility_tree`, langkah pengamatan berhati-hati yang dihukum oleh harness hanya-tindakan-pertama ini. Pengalaman empiris kami dengan GPT-5.6 di luar harness ini cukup kuat; sekadar menghapus baris-baris tree akan tetap memperkenalkan bias seleksi.
- **Qwen 3.6 27B tetap pilihan RTX-5090-tunggal kami.** Ini satu-satunya model tumpat 27B dalam kelompok ini, boleh dikuantisasi secara realistik ke GPU konsumen 32GB, mendukung visi dan video, serta menghindari kos API per token. Baris OpenRouter-nya saat ini memiliki kekasaran skema, jadi penerapan lokal tetap diuntungkan oleh validasi argumen.

Kesimpulan-kesimpulan itu bersifat spesifik-penerapan. Perencana teks-sahaja, agen cloud multimodal, dan agen satu-GPU privat adalah produk yang berbeza. Satu peringkat global menyembunyikan lebih banyak daripada yang diungkapkannya.

## Apa sebenarnya ketiga belas model itu

“Sumber terbuka” sering digunakan secara longgar dalam perbincangan model. Kami memakai **bobot terbuka** untuk checkpoint yang boleh dimuat turun dan memisahkan model tertutup yang dihost. Jumlah parameter di bawah berasal daripada kad model lab-lab tersebut apabila diungkapkan; em dash bermaksud pembangun belum menerbitkan jumlah yang boleh dipercayai untuk model persis itu.

| Model | Lab / akses | Arkitektur | Parameter jumlah / aktif | Input pada rute yang diuji |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, imej, fail |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, bobot terbuka | MoE perhatian jarang | 428B / ~23B | Teks, imej, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, AS, tertutup | Tidak diungkapkan | — / — | Teks, imej, fail |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, AS, tertutup | Tidak diungkapkan | — / — | Teks, imej, video, audio, fail |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, imej, fail |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, AS, bobot terbuka | MoE perhatian campuran | 33B / 3B | **Teks sahaja** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, bobot terbuka | MoE + MLA + DSA | 744B / 40B | **Teks sahaja pada rute yang diuji** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, bobot terbuka | MoE | 284B / 13B | **Teks sahaja** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, AS, pratonton dihost; bobot menyusul | MoE | 276B / 12B | Teks, imej, audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, bobot terbuka | **Tumpat** | 27B / 27B | Teks, imej, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, bobot terbuka | MoE | 2.8T / 104B | Teks dan imej pada rute ini; checkpoint rasmi adalah multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, AS, tertutup | Tidak diungkapkan | — / — | Teks, imej, fail |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, bobot terbuka | MoE | 295B + 3.8B MTP / 21B | **Teks sahaja** |

Tabel parameter menjelaskan mengapa “kecil” boleh menyesatkan. Laguna XS hanya mengaktifkan 3B parameter daripada checkpoint 33B. Inkling Small adalah MoE 276B-total meskipun hanya mengaktifkan 12B parameter. DeepSeek mengaktifkan 13B daripada 284B, HY3 mengaktifkan 21B daripada 295B, dan MiniMax M3 mengaktifkan sekitar 23B daripada 428B. Kimi K3 berada di kelas infrastruktur yang berbeza dengan jumlah 2.8 triliun dan 104B aktif. Qwen adalah pencilan ke arah sebaliknya: seluruh 27B parameter tumpat ikut serta, tetapi model penuh itu cukup ringkas sehingga inferensi lokal satu-mesin menjadi praktis setelah kuantisasi.

Tabel itu juga menunjukkan mengapa DeepSeek dan HY3 tidak dapat sekadar dinyatakan sebagai dua model pelayar terbaik. Rute yang mereka uji menerima keadaan halaman tekstual dan skema tool tetapi tidak dapat memeriksa tangkapan layar. Laguna XS juga teks-sahaja. Rute OpenRouter GLM-5.2 yang diuji adalah teks-sahaja, meskipun checkpoint Vision NVFP4 yang dirilis mengubah cerita penerapannya yang lebih luas. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi, dan rute GPT-5.6 memiliki permukaan input yang lebih luas. **Benchmark ini tidak mengirimkan imej, video, audio, atau fail ke model mana pun**, jadi multimodalitas adalah konteks produk, bukan keunggulan yang dinilai.

## Apa yang kami jalankan

Ini adalah rangkaian perencana tingkat-**penuh**, tidak beku, seperti adanya pada commit `7182c21f`: 100 kasus tindakan pertama Chrome per model, 48 tool Act yang tersedia, panggilan tool terstruktur native, dan tiada badan permintaan tersimpan. [Audit replay Ling 3.1 6 Oktober](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) mengoreksi jumlah tool sebelumnya iaitu 41; sumber yang di-pin mengekspor 48 tool untuk kasus-kasus mode Act ini.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Commit tersebut penting. Kami menjalankan sepuluh model asli pada commit `7182c21f`, lalu melakukan fast-forward repositori dari `origin/main`. Ketika menambahkan Laguna XS, Grok, dan Gemini, kami mendeteksi bahawa sumber prompt/tool Chrome telah berubah. Karena itu kami menjalankan ulang ketiganya di worktree `7182c21f` terpisah dan hanya memakai direktori hasil `-7182` itu dalam perbandingan tiga belas model. Berkas mentah menyimpan metadata run; kami tidak mencampurkan sampel pasca-pull ke dalam peringkat.

“Tidak beku” juga penting. Posting WebBrain sebelumnya memakai baseline beku Mei 2026 dan sering melaporkan kesepakatan dengan referensi Sonnet yang tersimpan. Run ini memakai satu commit kode yang di-pin, bukan snapshot beku historis itu. Run ini tepat untuk membandingkan ketiga belas run payload-sama ini satu sama lain, bukan untuk menyambungkan persentasenya ke tabel beku lama.

Akhirnya, ini adalah ujian tindakan pertama. Ujian ini bertanya apakah model men-dispatch tool pembuka dan argumen yang tepat. Ujian ini tidak membiarkan model menjelajah selama dua puluh giliran, pulih dari pengamatan berhati-hati, menafsirkan tangkapan layar, mengeksekusi kode, atau merevisi rencana setelah melihat hasil tool. Itu semua bukan catatan kaki; semuanya memengaruhi GPT-5.6, model multimodal, dan spesialis agen horizon panjang secara material.

## Peringkat konsensus, bukan peringkat Sonnet

Untuk setiap kasus, kami membandingkan satu model dengan masing-masing daripada dua belas model lainnya. Skor utama adalah pangsa daripada **1,200 perbandingan berpasangan** itu di mana kedua model memilih tindakan penuh ternormal yang sama: nama tool ditambah argumen ternormal. Skor sekunder membandingkan hanya nama tool.

Ini adalah konsensus leave-one-out. Sonnet menyumbang satu suara sesama ketika model lain dinilai, sama seperti setiap model lainnya, dan tidak dapat menilai dirinya sendiri. Tiada model yang diistimewakan sebagai referensi.

| Peringkat | Model | Konsensus tindakan persis | Konsensus nama tool | Sah skema / dikeluarkan | Tool ideal | Ideal persis | Median | p95 | Kos replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Konsensus bukan kebenaran dasar. Dua belas model boleh berbagi kebiasaan lemah yang sama, dan model yang benar-benar lebih baik boleh tidak bersetuju kerana alasan yang baik. Karena itu tabel tetap mempertahankan kolom tool-ideal dan ideal-persis deterministik daripada harness. Meski begitu, konsensus adalah jawaban yang jauh lebih baik untuk “apa pikiran kolektif model-model ini?” daripada diam-diam menjadikan Sonnet 5 sebagai konstitusi.

Sinyal kesepakatan itu bukan derau. Ketiga belas model memilih keluarga tool yang sama pada **30 daripada 100 kasus**. Paling tidak sepuluh daripada tiga belas bersetuju pada 73 kasus. Hanya satu kasus memiliki keluarga tool teratas yang didukung oleh lima model atau kurang, dan tiada kasus yang seri untuk plurality. Rata-rata plurality adalah 10.89 model daripada tiga belas.

Beberapa kesepakatan keluarga tool berpasangan sangat kuat:

| Pasangan | Keluarga tool sama |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Itulah hasil frontier inti. Kimi K3 dan Sonnet 5 secara independen memilih tool pertama yang sama pada 86 daripada 100 prompt. Grok dan DeepSeek juga memilih keluarga tool yang sama 86 kali, meskipun tindakan ternormal persis mereka hanya cocok 47 kali. Konsensus keluarga tool dan presisi argumen adalah kemampuan yang berbeza.

## DeepSeek dan HY3 memimpin; Gemini mengubah posisi tengah

DeepSeek V4 Flash adalah kejutan kos-performa paling bersih. Model ini memimpin konsensus tindakan persis, mengeluarkan 90 panggilan sah, mencocokkan 39 nama tool ideal, dan selesai dengan median 1.56 detik. Replay 100 panggilan penuh berkos lima sen. Maksimum 39.63 detik-nya adalah pencilan ekor tunggal; p95 tetap di 5.24 detik.

HY3 adalah hasil peringkat kedua yang lebih stabil. Model ini tertinggal 3.5 poin konsensus daripada DeepSeek, memilih 41 tool ideal, dan tidak memiliki keluaran tidak sah secara skema. Pada $0.246 untuk replay, model ini tetap cukup murah untuk diletakkan di belakang retry atau verifier.

Sonnet naik ke peringkat ketiga ketika tiga model sesama baru bergabung ke kolam konsensus. Model ini tetap memiliki baris dispatch sederhana terkuat: 98 panggilan sah dan 47 pilihan tool ideal. Gemini 3.6 Flash mendarat tepat di belakangnya di peringkat keempat dengan tingkat panggilan 100/100 satu-satunya dalam kelompok, median 1.96 detik, dan p95 3.71 detik.

GLM-5.2 bergerak ke peringkat kelima berdasarkan konsensus persis tetapi mempertahankan jumlah ideal-persis terbaik dalam kelompok iaitu 20. Model ini cepat dengan median 1.73 detik dan p95 4.44 detik yang ketat. Tiga panggilan gagal validasi skema kerana filter aksesibiliti mengandung tanda kutip nyasar—`visible"`—yang merupakan cacat generasi kecil dengan konsekuensi produksi besar jika pemanggil tidak memvalidasi argumen.

DeepSeek dan HY3 berbagi kelemahan penting: **rute yang mereka uji adalah teks-sahaja**. Mereka boleh merencanakan berdasarkan URL, pohon aksesibiliti, teks halaman terekstrak, dan keadaan tool sebelumnya, tetapi tidak dapat menjadi satu-satunya model WebBrain ketika aplikasi kanvas, carta, pohon aksesibiliti yang rusak, atau tangkapan layar mengandung informasi penentu. Gemini boleh. Rute GLM yang diuji tidak boleh, tetapi checkpoint Vision NVFP4-nya yang terpisah membuat keterbatasan itu kurang struktural daripada yang tampak pertama.

## Gemini 3.6 Flash dan Grok 4.5

[Halaman model Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) menggambarkan Gemini 3.6 Flash sebagai model produksi dengan jendela input 1,048,576 token, input teks/imej/video/audio/PDF, pemanggilan fungsi, keluaran terstruktur, thinking, dan computer use pratonton. Sampel OpenRouter kami memvalidasi sisi dispatch secara sangat bersih: 100 panggilan dikeluarkan, 100 panggilan sah secara skema, 36 pilihan tool ideal, 14 ideal persis, dan tanpa galat API.

Gemini tetap memilih `get_accessibility_tree` terlebih dahulu pada 59 kasus. Pada 41 kasus tindakan langsungnya, model ini memilih tool ideal 36 kali—87.8%. Empat puluh enam daripada 59 panggilan pengamatannya cocok dengan plurality sesama. Profil itu lebih menyerupai model cepat yang kebijakan defaultnya mengutamakan penyegaran keadaan sebelum bertindak daripada router yang lemah. Evaluasi dua giliran boleh memperbaiki kualitas tampilannya secara material, seperti yang kami harapkan untuk GPT-5.6.

[Grok 4.5](https://x.ai/news/grok-4-5) berbeza. Model ini berada di peringkat kesepuluh pada konsensus persis tetapi kedua pada konsensus nama tool dengan 79.7%. Model ini biasanya bersetuju tentang **jenis tindakan** apa yang diambil, lalu berbeza pada argumennya. Rute tersebut menghasilkan 94 panggilan sah, 36 nama tool ideal, 17 ideal persis, median 2.61 detik, dan kos replay $2.274. Empat puluh lima daripada 49 panggilan accessibility-tree-nya cocok dengan plurality sesama. Ini adalah perencana frontier yang koheren dan cepat, tetapi skor argumen tindakan pertama ini tidak mendukung penempatannya di dekat puncak.

## Kimi K3 adalah hasil tentang jurang frontier

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) sangat besar: 2.8T parameter jumlah, 104B aktif, 93 lapis, dan arsitektur konteks 1M. Rute tersebut menyelesaikan 97 daripada 100 kasus dengan panggilan tool sah, memilih tool ideal 44 kali, dan bersetuju dengan keluarga tool Sonnet pada 86 kasus.

Sonnet tetap memimpin pada metrik dispatch dasar—98 panggilan sah dan 47 tool ideal—dan lebih daripada tiga detik lebih cepat pada median dalam sampel ini. Median 7.54 detik dan p95 26.15 detik Kimi adalah yang paling lambat dalam kelompok. Tetapi kesenjangan kualitas tidak lagi bersifat kategorial. Pada tugas ini, Kimi tampak seperti sesama multimodal frontier dengan profil serving yang lebih buruk, bukan tingkatan model yang terpisah.

Kos perlu kata-kata yang cermat. **Kos replay teramati** Kimi adalah $1.563 versus $7.222 milik Sonnet, tetapi itu tidak berarti Kimi memiliki harga senarai yang lebih rendah. Pada waktu uji, OpenRouter mencantumkan Kimi pada $3/$15 per juta token input/output, sedangkan Sonnet 5 memiliki harga perkenalan $2/$10. Run Kimi melaporkan 91% token prompt sebagai pembacaan cache; Sonnet tidak melaporkan apa pun. Tagihan beban kerja menguntungkan Kimi kerana rute tersebut meng-cache input skema tool yang berulang, bukan kerana harga token kepalanya lebih rendah.

Pembedaan itu justru alasan kami menyertakan baik harga maupun kos teramati.

## MiniMax M3: tetap generalis bernilai ala Claude dengan keseimbangan terbaik

Pandangan produk subjektif kami tetap mendukung MiniMax M3 sebagai **generalis bernilai ala Claude** paling menarik dalam set ini. Itu tidak sama dengan mengklaim ia memenangkan tabel ini.

Data tindakan pertama terukur tidak menjadikan M3 model terdekat dengan Sonnet 5. Mereka memilih keluarga tool yang sama pada 69 kasus dan tindakan ternormal yang sama pada 49. Kimi, GLM, HY3, dan DeepSeek semuanya memiliki kesepakatan keluarga tool yang lebih tinggi dengan Sonnet dalam run ini.

Kasus M3 lebih luas:

- 428B parameter jumlah tetapi hanya sekitar 23B aktif per token;
- input teks, imej, dan video pada rute yang diuji;
- sekitar satu juta token konteks;
- latensi median 2.85 detik;
- 89 panggilan dikeluarkan, 86 sah secara skema;
- kos replay teramati $0.504.

Tiga kegagalan skema mencegah rekomendasi tanpa syarat: enum `extract_data` yang tidak sah, opsi `clarify` bernilai objek di mana string diperlukan, dan key `press_keys` yang tidak sah. Itu semua boleh diperbaiki dengan validasi dan retry. Yang lebih penting, M3 memberikan permukaan kemampuan jauh lebih luas daripada para pemimpin teks-sahaja sambil berkos sekitar sepertiga daripada replay teramati Kimi dan mengembalikan respons mediannya 2.6 kali lebih cepat.

Jadi kata-kata yang berbasis bukti adalah: **M3 bukan pemenang konsensus dan bukan yang terdekat dengan Sonnet pada tindakan pertama, tetapi tetap menjadi keseimbangan terbaik kami secara keseluruhan antara perilaku agen ala Claude, multimodalitas, latensi, konteks, dan kos hosted.** Trajektori yang lebih panjang, kualitas prosa, kerja visual, dan perilaku pemulihan membutuhkan benchmark yang berbeza.

## GPT-5.6 sedang berhati-hati, bukan sekadar gagal

Peringkat mentah menempatkan GPT-5.6 Luna dan Terra di dasar. Bukan begitu rasanya dalam penggunaan yang lebih luas. Dalam kerja harian empiris kami sendiri, GPT-5.6 berperforma sangat baik—sering kali sangat baik—setelah ia boleh memeriksa keadaan, menerima hasil tool, dan melanjutkan trajektori. Pengamatan itu anekdotal, bukan skor benchmark, tetapi merupakan konteks penting untuk menafsirkan harness yang berhenti tepat pada permintaan pertama model akan keadaan tambahan.

| Rute GPT-5.6 | `get_accessibility_tree` dahulu | Kasus tindakan langsung | Tool ideal di antara tindakan langsung | Ideal persis di antara tindakan langsung |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Tindakan pertama ideal rangkaian ini tidak pernah `get_accessibility_tree`; rangkaian ini mengharapkan model bertindak daripada keadaan yang sudah ada dalam prompt. GPT-5.6 sering tetap meminta snapshot aksesibiliti yang baru. Model lain sering bersetuju: langkah pengamatan Luna cocok dengan plurality sesama pada 43 daripada 54 panggilan tree-nya. Terra cocok pada 46 daripada 80. Gemini cocok pada 46 daripada 59, dan Grok cocok pada 45 daripada 49. Kehati-hatian tree-first bukan keunikan OpenAI; desain ujian ini secara sistematis memberi hadiah kepada model yang bertindak segera.

Akankah angkanya membaik jika kami menanggalkan baris-baris itu? Secara mekanis, ya: tingkat tool ideal Luna menjadi 69.6% pada 46 kasus ketika ia memilih tindakan langsung, dan Terra menjadi 60% pada 20. Tetapi itu berarti **memilih kasus setelah melihat jawaban model**. Itu memberi hadiah kepada cakupan rendah dan tidak mengungkap apa yang akan dilakukan kedua model setelah menerima tree.

Tindak lanjut yang benar adalah evaluasi dua giliran yang mentoleransi pengamatan:

1. terima `get_accessibility_tree` sebagai langkah baca sementara;
2. kembalikan hasil tree deterministik atau nyata;
3. nilai tindakan berikutnya, latensi total, token total, dan apakah pengamatan tambahan itu mengubah keputusan.

Ada juga ketidakcocokan API yang layak diungkapkan. [Panduan reasoning OpenAI](https://developers.openai.com/api/docs/guides/reasoning) menyatakan bahawa model reasoning mencapai kecerdasan dan performa yang lebih baik melalui Responses API daripada Chat Completions, dan menganjurkan penerusan reasoning items lintas panggilan fungsi. Kami menguji rute `openai/gpt-5.6-luna-pro` dan `openai/gpt-5.6-terra-pro` yang kompatibel dengan Chat Completions di OpenRouter, tanpa override effort reasoning yang eksplisit, dan berhenti pada tindakan pertama. Peringkat rendah itu nyata untuk **slot ini**; itu bukan bukti bahawa GPT-5.6 berperforma buruk dalam agen lengkap atau dalam stack langsung OpenAI. Pengalaman empiris kami menunjuk ke arah sebaliknya.

Luna tetap menarik. OpenAI memposisikan tier Luna untuk kerja bervolume tinggi yang efisien, dan rute OpenRouter-nya hanya berkos $0.228 untuk seluruh 100 panggilan. Jika ujian dua giliran mengubah pengamatan berhati-hati itu menjadi tindakan yang baik, Luna boleh menjadi salah satu perencana hosted paling ekonomis dalam set ini.

## Keandalan: pengiriman API yang sempurna bukan pengiriman tool yang sempurna

Ketiga belas set hasil yang sebanding menyelesaikan setiap permintaan HTTP tanpa galat API akhir. Itu sangat bersih. Dispatch pada tingkat tool kurang seragam.

| Model | Tanpa tool dikeluarkan | Panggilan tidak sah skema | Cacat utama |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Kebanyakan `filter` aksesibiliti berkutip atau tidak terformat; satu key tidak sah |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Nilai enum/opsi/key tidak sah |
| GLM-5.2 | 11 | 3 | Tanda kutip nyasar dalam filter aksesibiliti |
| Poolside Laguna XS 2.1 | 11 | 1 | Key `press_keys` tidak sah |
| Inkling Small | 16 | 0 | — |

“Tanpa tool” bukan kegagalan API. Artinya model menjawab dalam prosa atau berhenti tanpa men-dispatch tindakan terstruktur. Bergantung pada prompt, itu boleh menjadi perilaku batas yang masuk akal. Tindakan yang tidak sah secara skema adalah hal berbeza: niatnya mungkin jelas bagi manusia, tetapi agen yang ketat tidak dapat mengeksekusinya dengan aman.

Sembilan kegagalan validasi Qwen adalah peringatan operasional terbesar dalam rangkaian ini. Sebagian besar merupakan varian daripada filter aksesibiliti `visible` yang diberi tanda kutip, mengisyaratkan satu perbaikan sisi adapter yang ringkas boleh memulihkan sebahagian besar baris itu. Sampai perbaikan itu wujud, agen harus memvalidasi, menormalisasi hanya nilai yang tidak ambigu, dan me-retry dan bukannya meneruskan argumen tidak terformat ke pelayar.

## Kos: harga senarai dan harga beban kerja menceritakan kisah yang berbeza

Ini adalah harga senarai OpenRouter yang kelihatan pada waktu uji, diikuti oleh jumlah `usage.cost` sebenar dalam respons yang tersimpan. Harga boleh berubah, dan routing penyedia atau kebijakan cache juga boleh berubah walaupun slug model tidak berubah.

| Model | Input / output per 1M token | Token prompt dilaporkan ter-cache | Kos 100 panggilan sebenar |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 perkenalan | **0%** | **$7.222** |

Ketiga belas replay yang sebanding berkos **$17.065 secara keseluruhan**. Sonnet sendiri menyumbang 42.3% daripada tagihan itu. DeepSeek memberikan skor konsensus persis tertinggi dengan 0.7% daripada kos teramati Sonnet, tetapi rasio itu sangat bergantung pada pangsa pembacaan cache DeepSeek sebesar 96.8% dan sifar milik Sonnet.

Pelajaran kos yang praktis lebih sempit:

- DeepSeek sangat murah untuk perancangan teks dengan skema berulang pada rute ini.
- Laguna XS hampir sama mencolok: replay kedua termurah, median 1.15 detik, dan baris konsensus yang benar-benar kompetitif.
- Harga senarai rendah HY3 berhasil walaupun tanpa manfaat cache terlapor yang besar.
- Luna adalah rute bajet yang kredibel jika aliran pengamatan dua giliran memvalidasi perilakunya.
- Gemini menggabungkan hasil panggilan sah 100/100 yang satu-satunya dengan multimodalitas input penuh pada kos beban kerja pertengahan jadual.
- M3 menempati posisi tengah yang berguna: murah, multimodal, dan lebih pantas daripada Kimi.
- Grok pantas dan koheren pada tingkat keluarga tool, tetapi replay $2.274-nya tidak membeli konsensus tindakan persis tahap teratas di sini.
- Tagihan teramati Kimi jauh lebih rendah daripada Sonnet, tetapi harga senarainya lebih tinggi di bawah harga perkenalan sementara Sonnet.
- Qwen lokal mempunyai kos perkakasan dan elektrik, tetapi tiada bil token API termeter dan tiada laluan data sisi penyedia.

## GLM-5.2 Vision adalah kemenangan ekosistem yang sebenar

Rute `z-ai/glm-5.2` di OpenRouter dalam ujian ini adalah teks-sahaja. Tetapi [checkpoint GLM-5.2-Vision-NVFP4 Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) lebih penting daripada catatan kaki spekulatif “visi mungkin tiba”. Ia adalah artefak bahasa-visi yang telah dirilis dan boleh dirujuk, yang memasang menara MoonViT-3d Kimi-K2.6 ke atas tulang belakang teks GLM-5.2 beku melalui projector PatchMerger 49.5M parameter yang baharu dilatih. Kad model menyatakan bahawa baik tulang belakang GLM 744B-total/40B-aktif mahupun menara visi tidak diubah.

Itu adalah kemenangan signifikan bagi ekosistem GLM. Checkpoint itu mempunyai contoh mesej multimodal OpenAI yang standard, konteks maksimum 1M, lesen MIT, dan fail penerapan SGLang/Baseten yang sedia. Ia menunjukkan bahawa tulang belakang penalaran teks-sahaja yang kuat boleh memperoleh penglihatan tanpa melatih semula keseluruhan model.

Penerapannya masih berskala infrastruktur: lebih kurang **466GB**, khusus Blackwell sahaja, dengan 8×B200 untuk konteks 1M atau 4×B200 untuk 256K. Ia bukan rute OpenRouter yang kami nilai, bukan model RTX-5090 tunggal, dan kami belum menjalankan benchmark visinya. Justeru, ia tidak menerima kredit numerik dalam jadual.

DeepSeek V4 Flash dan HY3 kalah keluasan produk berbanding GLM dalam hal ini: rute yang mereka uji adalah teks-sahaja dan kami tiada checkpoint visi rilis yang setara untuk ditunjuk. Kaedah GLM mengisyaratkan bahawa cangkokan visi tulang-belakang-beku yang serupa mungkin boleh secara teknikal bagi mereka. Itu inferens, bukan kemampuan yang sudah dihantar. Sehingga checkpoint dan evaluasi wujud, GLM memiliki kelebihan ekosistem ini.

## Bobot terbuka Amerika kembali masuk perbualan

Laguna XS 2.1 menjadikan klaim bobot terbuka Amerika jauh lebih konkret. [Kad model Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) menggambarkan MoE 33B-total, 3B-aktif dengan 40 lapis, 256 pakar ditambah seorang pakar bersama, konteks 262K, kuantisasi yang boleh dimuat turun, dan operasi lokal pada Mac dengan RAM 36GB. Dalam run payload-sama kami, ia berada di peringkat ketujuh dalam konsensus persis, menghasilkan 88 panggilan sah secara skema, bertindak balas dengan median 1.15 detik, dan berkos $0.073.

Itu baris yang sangat cekap. Ia hanyalah pakar pengodean teks-ke-teks, memilih tool ideal 31 kali, dan mencapai hanya lima tindakan ideal persis. Satu argumen `press_keys` tidak sah secara skema. Jadi Laguna XS bukan model pelayar universal atau juara presisi argumen. Namun begitu, ia adalah model bobot terbuka Amerika ringkas pertama dalam kohort ini yang serentak kompetitif, pantas, wajar secara lokal, dan hampir percuma dihost.

Inkling Small berada di peringkat kesebelas dalam konsensus persis, mengeluarkan 84 panggilan tool, dan bukan juara skor. Kepentingannya ialah permukaan kemampuan yang berbeza: pratonton bobot terbuka 276B-total/12B-aktif dengan input teks, imej, dan audio, latensi median 1.05 detik pada rute hosted yang diuji, dan kos replay $0.243. Thinking Machines berkata akan merilis bobot penuh selepas pengujian selesai.

Ia juga tidak berdiri sendiri. [Uji Inkling saiz penuh](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) kami sebelumnya memvalidasi input imej dan audio dan menemukan model yang luas dan sangat mudah diurai. [Uji Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) Poolside menunjukkan model pengodean Amerika 118B-A8B yang luar biasa murah, manakala [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) memperbaiki sebahagian besar masalah no-tool milik S pada 225B-A23B.

Baris Laguna S dan M.1 yang lama berasal daripada rangkaian beku dan tidak boleh disisipkan secara numerik ke dalam jadual konsensus ini. Laguna XS berbeza: kami menjalankannya semula pada payload `7182c21f` yang sama persis yang dipakai di sini, jadi kedudukan peringkat ketujuhnya boleh dibandingkan secara langsung. Enam bulan lalu, perbualan agen bobot terbuka murah didominasi oleh Qwen, MiniMax, Tencent, DeepSeek, StepFun, dan Z.ai. Thinking Machines dan Poolside kini memberikan pembangun AS pilihan yang boleh dimuat turun dan kredibel pada pelbagai skala dengan pertukaran modaliti yang berbeza.

Jurang itu mengecil. Ia **belum tertutup**. Model bobot terbuka China memegang dua posisi pertama dan enam daripada sembilan teratas, manakala Kimi menyediakan baris frontier multimodal bobot terbuka yang paling kuat. Tetapi Poolside kini mempunyai model Amerika $0.073 yang duduk di antara MiniMax M3 dan Kimi K3 dalam konsensus sesama persis. Itu sukar dibayangkan dalam pasaran agen murah hanya beberapa generasi model yang lalu.

## Model frontier China menutup jurang yang berbeza

Jurang kedua ialah antara lab China dan API frontier AS tertutup terkemuka. Ujian ini membekalkan tiga jenis bukti yang berbeza:

1. **Kimi K3 hampir menyamai keandalan dispatch Sonnet** dan bersetuju dengan tool pertamanya pada 86% kes sambil kekal bobot terbuka dan multimodal.
2. **GLM-5.2 mendahului semua model dalam jumlah ideal-persis**, berada di peringkat kelima dalam konsensus sesama, dan kini mempunyai jalur rilis ke visi yang kredibel—walaupun rute OpenRouter yang diuji di sini adalah teks-sahaja dan mempunyai tiga kegagalan skema.
3. **DeepSeek V4 Flash dan HY3 mengubah kesepakatan perencana yang kuat menjadi inferensi berharga komoditi**, sekali lagi dengan keterbatasan teks-sahaja.

Itu konvergensi, bukan kesetaraan. Sonnet masih mempunyai jumlah nama tool ideal terbaik. Gemini ialah satu-satunya model dengan 100 panggilan sah dan berada di peringkat keempat; Grok pantas dan mempunyai konsensus keluarga tool 79.7%. GPT-5.6 kurang terukur oleh reka bentuk satu giliran ini dan berperforma jauh lebih baik dalam penggunaan berbilang langkah empiris kami. Visi, audio, trajektori computer-use, pemulihan pengodean, sempadan keselamatan, prosa berbilang bahasa, dan keandalan penyedia boleh membalikkan pilihan penerapan.

Walaupun begitu, “model China lebih murah tetapi jelas setingkat di belakang” bukan lagi default yang berguna. Dalam perancangan tindakan pertama, rute bobot terbuka China terkemuka ialah setara dengan pertukaran modaliti dan serving yang berbeza. Kimi K3 dan GLM-5.2 menjadikan jurang frontier kelihatan lebih sempit; DeepSeek dan HY3 menjadikan ekonomi lebih sukar bagi setiap pesaing hosted.

## Apa yang akan kami deploy untuk setiap pekerjaan

| Keperluan penerapan | Pilihan kami daripada kumpulan ini | Sebab |
| --- | --- | --- |
| Perencana hosted keadaan teks paling murah | **DeepSeek V4 Flash** | Konsensus persis tertinggi, median 1.56s, replay $0.050 |
| Alternatif teks-sahaja yang konservatif | **Tencent HY3** | Peringkat konsensus kedua, 41 tool ideal, skema bersih, harga senarai rendah |
| Keandalan dispatch multimodal tertutup | **Claude Sonnet 5** | 98 panggilan sah dan 47 pilihan tool ideal |
| Gelung multimodal tertutup yang pantas | **Gemini 3.6 Flash** | 100 panggilan sah, peringkat konsensus keempat, median 1.96s, modaliti input luas |
| Frontier multimodal bobot terbuka | **Kimi K3** | 97 panggilan sah, 44 tool ideal, 86% kesepakatan tool dengan Sonnet |
| Generalis bernilai ala Claude paling seimbang | **MiniMax M3** | Imej/video, konteks 1M, 23B aktif, latensi dan kos teramati yang baik |
| Perencana teks/pengodean bobot terbuka AS yang ringkas | **Poolside Laguna XS 2.1** | 33B/3B aktif, median 1.15s, replay $0.073, kuantisasi lokal |
| Visi bobot terbuka pada skala infrastruktur | **GLM-5.2 Vision NVFP4** | Cangkokan visi rilis yang sebenar, tetapi memerlukan 4–8 GPU B200 dan tidak dinilai di sini |
| Rute pratonton berkemampuan audio | **Inkling Small** | Teks, imej, dan audio dengan jejak MoE 276B-total/12B-aktif; bobot menyusul |
| Rute bervolume tinggi untuk diuji semula dalam dua giliran | **GPT-5.6 Luna** | Harga senarai sangat rendah; tindakan langsung sering wajar selepas pengamatan berhati-hati disingkirkan |
| Satu RTX 5090, privat dan luar talian | **Qwen 3.6 27B terkuantisasi** | 27B tumpat, multimodal, penerapan lokal praktis kelas 32GB |

Baris terakhir wajar diberi penekanan. **Qwen 3.6 27B masih model terbaik dalam set ini untuk dijalankan pada mesin RTX 5090 konsumen.** Hasil Qwen baharu ini menggunakan OpenRouter, bukan GPU lokal kami, jadi latensinya bukan perbandingan perkakasan. Cadangan perkakasan juga bertitik tolak daripada [run perencana Qwen 3.6 27B NVFP4 lokal](/blog/qwen36-27b-nvfp4-planner-benchmark/) kami sebelumnya, di mana model itu mencapai median 1.76 detik dengan tool terstruktur native.

Model ini tidak sempurna. Baris rangkaian penuh hosted mempunyai sembilan panggilan tidak sah secara skema, dan model tumpat 27B memerlukan kuantisasi kelas 4-bit, bukan BF16, untuk meninggalkan ruang berguna pada GPU 32GB bagi KV cache dan konkurensi. Tetapi tiada MoE 284B–2.8T dalam jadual ini yang menjadi alternatif satu-kad yang realistik. Qwen melepaskan sedikit kualitas frontier hosted demi privasi, kebolehan luar talian, kos marginal yang boleh diramalkan, multimodalitas, dan penerapan yang benar-benar boleh dimiliki oleh seorang individu.

## Kesimpulan akhir

Benchmark ini tidak menghasilkan satu pemenang universal. Ia menghasilkan peta yang jauh lebih menarik.

DeepSeek V4 Flash dan Tencent HY3 memimpin konsensus tindakan pertama tanpa model referensi, tetapi rute yang mereka uji adalah teks-sahaja. Claude Sonnet 5 masih pemimpin tool ideal dengan kos replay teramati tertinggi. Gemini 3.6 Flash berada di tempat keempat dengan baris keabsahan 100-panggilan yang sempurna dan multimodalitas luas. GLM-5.2 kelima, memimpin tindakan ideal-persis, dan memperoleh kelebihan ekosistem besar daripada cangkokan Vision NVFP4 Baseten yang dirilis. Kimi K3 cukup dekat dengan Sonnet pada perilaku dispatch sehingga menjadikan konvergensi frontier China konkret, walaupun ia lebih lambat dan tidak murah pada harga senarai. MiniMax M3 masih generalis multimodal bernilai ala Claude paling seimbang menurut kami.

Perilaku tree-first yang berhati-hati GPT-5.6 menuntut ujian dua giliran yang adil sebelum sesiapa menarik kesimpulan kemampuan yang luas. Ini bukan basa-basi diplomatik: GPT-5.6 berperforma sangat baik dalam penggunaan berbilang langkah empiris kami, dan OpenAI secara eksplisit menganjurkan Responses API melebihi Chat Completions untuk kecerdasan dan performa model reasoning yang lebih baik. Hasil tindakan pertama mengenal pasti ketidakpadanan kebijakan harness yang wajar diuji, bukan vonis terhadap keluarga model.

Kesimpulan geopolitiknya harus sama presisinya. **Ekosistem bobot terbuka Amerika dan China semakin rapat** kerana Laguna XS kini berada di peringkat ketujuh sebagai perencana teks $0.073 dengan 33B/3B-aktif dan Inkling membekalkan keluasan multimodal. Ekosistem China masih memimpin jadual perencana tertentu ini dan mempunyai frontier multimodal bobot terbuka yang lebih kuat. Pada masa yang sama, **lab-lab China sedang menutup jurang model frontier**: Kimi K3 menghampiri keandalan tindakan Sonnet, manakala GLM, DeepSeek, dan Tencent menjadikan perancangan yang kuat jauh lebih murah. Baris tempat keempat Gemini yang cemerlang dan konsensus keluarga tool Grok yang tinggi menunjukkan bahawa medan tertutup AS tidak berdiri diam.

Untuk sistem hosted, pilih berdasarkan modaliti, latensi, perilaku cache, dan keandalan tool—bukan kewarganegaraan atau satu angka benchmark. Untuk stesen kerja konsumen, jawapannya lebih ringkas: **Qwen 3.6 27B masih model paling meyakinkan di sini untuk satu RTX 5090.** Ia bukan rute terbesar atau berpoin tertinggi. Ia adalah model yang kemampuan, modaliti, pemilikan, dan keperluan perkasasannya bertemu dalam mesin yang benar-benar boleh diletakkan orang di bawah meja.

## Hasil mentah

Direktori hasil yang di-commit ialah:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Peringkat tanpa model referensi yang diturunkan, jumlah token, persentil latensi, dan jumlah kos disimpan dalam:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Tiada badan permintaan atau kunci API yang disimpan dalam fail-fail itu.

Tag: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
