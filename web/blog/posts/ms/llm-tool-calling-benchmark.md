---
title: >
  13 LLM, 100 tugas pelayar, dua penanda aras: model manakah yang sebenarnya memilih alat yang betul?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Kami membuat penanda aras 13 LLM tempatan dan API pada 100 tugas panggilan alat agen pelayar sebenar, berbanding undian konsensus dan Claude Sonnet 4.6. Pemenangnya bergantung pada soalan yang anda ajukan.
excerpt: >
  Kami membuat penanda aras 13 model tempatan dan API pada 100 tugas panggilan alat agen pelayar sebenar, berbanding undian konsensus dan Claude Sonnet 4.6. Pemenang konsensus (Qwen 3.6-35B-A3B pada 94%) bukan pemenang padanan Sonnet (Qwen 3.6-27B pada 77%) — dan jurang itu memberitahu anda sesuatu yang berguna tentang apa bermaksud "betul" untuk panggilan alat.
titleTag: >
  13 LLM, 100 Tugas Pelayar, Dua Penanda Aras: Model Manakah Sebenarnya Memilih Alat yang Betul? - Blog WebBrain
ogTitle: >
  13 LLM, 100 Tugas Pelayar: Model Manakah Memilih Alat yang Betul?
ogDescription: >
  Membuat penanda aras 13 model pada tugas agen pelayar sebenar berbanding undian konsensus dan Claude Sonnet 4.6. Pemenang konsensus bukan pemenang padanan Sonnet.
twitterTitle: >
  13 LLM, 100 Tugas Pelayar: Model Manakah Memilih Alat yang Betul?
twitterDescription: >
  Pemenang konsensus ≠ pemenang padanan Sonnet. Data penuh dan peneroka interaktif disertakan.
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
  Entri blog kami sebelum ini menumpukan pada visi — model manakah yang paling baik membaca tangkapan skrin. Yang ini adalah tentang separuh lagi agen pelayar: **penggunaan alat dan penaakulan**. Kami menjalankan 13 model melalui 100 prompt WebBrain sebenar dan menilainya dengan dua cara: berbanding konsensus undian majoriti dan berbanding Claude Sonnet 4.6. Pemenang konsensus bukan pemenang padanan Sonnet — dan jurang itu memberitahu anda sesuatu yang berguna tentang apa bermaksud "betul" untuk panggilan alat.
---

## Persediaan

WebBrain menghantar automasi pelayar melalui panggilan alat — `click`, `type`, `scroll`, `navigate`, dan sebagainya. LLM perancang melihat deskripsi halaman dan prompt pengguna, kemudian memilih alat dan hujah-hujahnya. Kami mengumpul 100 prompt representatif daripada sesi sebenar dan menjalankannya melalui 13 model, kebanyakannya dihoskan sendiri pada perkakasan tempatan melalui llama.cpp dan vLLM, ditambah satu model API (MiniMax M2.7 melalui OpenRouter).

Setiap model menerima prompt sistem yang sama, konteks halaman yang sama, dan arahan pengguna yang sama. Kami merekodkan pilihan alat pertama, latensi, kiraan token, dan kos.

## Dua cara penilaian

Tiada kebenaran asas berlabel tangan untuk 100 prompt ini. Sebaliknya, kami menggunakan dua isyarat rujukan:

- **Undian konsensus** — untuk setiap prompt, ambil alat yang dipilih oleh majoriti kesemua 13 model. Kemudian nilai setiap model berdasarkan kekerapannya bersetuju dengan majoriti.
- **Padanan Sonnet 4.6** — gunakan Claude Sonnet 4.6 (melalui API) sebagai rujukan yang kuat. Nilai setiap model berdasarkan kekerapan pilihannya sepadan dengan pilihan Sonnet.

Tiada satu pun yang sempurna. Konsensus memberi ganjaran kepada populariti, bukan ketepatan — jika kebanyakan model membuat kesilapan yang sama, konsensus itu salah. Sonnet ialah model yang kuat tetapi tidak maksum, dan ia mungkin mempunyai keutamaan gaya yang berbeza daripada alternatif yang sama sah. Menggunakan kedua-dua penanda aras mendedahkan model yang *teguh* (bersetuju dengan majoriti) berbanding model yang *sejajar dengan rujukan yang kuat* (mengikut penaakulan Sonnet).

## Keputusan: papan pendahulu konsensus

| # | Model | Persetujuan | Kadar panggilan alat | Kadar alat sah |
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

**Kedua-dua model Qwen 3.6 sangat cemerlang di sini.** MoE 35B-A3B mendominasi konsensus pada 94%, dan model tumpat 27B mengikut rapat pada 87%. Arkitektur MoE penting untuk penerapan: 35B jumlah tetapi hanya 3B aktif bermakna ia berjalan pada perkakasan sederhana sambil menggunakan kolam parameter yang jauh lebih besar. Kuantisasi int4 Gemma 4 Intel juga berada dalam teratas. Di bawah itu, kebanyakan model berkelompok dalam julat 78–86%. Model sub-4B (0.8B dan 2B) jatuh — mereka masih *membuat* panggilan alat pada kadar tinggi, tetapi mereka memilih alat yang salah hampir separuh daripada masa.

## Keputusan: padanan Sonnet 4.6

| # | Model | Padanan (semua) | Padanan (alat sahaja) | Kadar panggilan alat |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">rujukan</span> | 100% | 100% | 92% |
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

Di sini papan pendahulu berubah susunan. **Qwen 3.6-27B** (model tumpat, bukan MoE) mengambil tempat teratas pada padanan 77%, seri dengan MiniMax — menjadikan 27B yang lebih tepat daripada dua model Qwen apabila diukur terhadap rujukan sempadan. Juara konsensus, Qwen 3.6-35B-A3B, jatuh ke tempat ke-6 pada 70%.

## Jurang yang menarik

Model yang sama boleh menduduki tempat ke-1 pada konsensus dan tempat ke-6 pada padanan Sonnet. Apa yang berlaku?

Qwen 3.6-35B-A3B ialah model yang paling disetujui oleh model lain — ia menjadi sauh konsensus. Tetapi Sonnet 4.6 kerap membuat pilihan *berbeza* yang tidak diikuti oleh MoE 35B. Model tumpat 27B mengikut Sonnet dengan lebih rapat, mungkin kerana Sonnet juga model tumpat dan mereka berkongsi corak penaakulan yang serupa untuk kes-kes samar.

<div class="callout">
<strong>Apa ini bermakna dalam amalan:</strong> jika anda membina agen pelayar yang dihoskan sendiri dan anda mahukan model yang membuat pilihan paling selamat dan paling boleh diramal, Qwen 3.6-35B-A3B ialah pilihan terbaik anda — ia yang semua model lain setujui. Jika anda mahukan model yang penaakulannya paling menyerupai model API sempadan, Qwen 3.6-27B tumpat lebih dekat dengan penaakulan Sonnet. Kedua-duanya strategi yang sah. Pilih berdasarkan sama ada anda menghargai keselamatan konsensus atau penjajaran sempadan.
</div>

## Dapatan lain

### Model Qwen sub-4B belum bersedia untuk panggilan alat

Qwen 3.5-0.8B dan 3.5-2B kedua-duanya mengekalkan kadar panggilan alat melebihi 82% — mereka *mencuba* untuk memanggil alat. Tetapi mereka memilih alat yang salah 43–53% daripada masa. Kadar panggilan alat yang tinggi dengan ketepatan rendah adalah lebih buruk daripada enggan memanggil, kerana agen bertindak dengan yakin terhadap tindakan yang salah.

### Gemma 4 sangat laju

Model Gemma 4 ialah pemenang latensi di semua bahagian. Masa respons median berada sekitar 450–630 ms pada llama.cpp — yang terpantas dalam keseluruhan ujian. Model Qwen jelas lebih lambat, dengan model tumpat 27B pada ~10.3 saat menjadi yang paling lambat jauh. Kami tidak menerapkan sebarang pengoptimuman inferens (nyahkod spekulatif, pembungkusan berterusan, penalaan kuantisasi) pada model Qwen, jadi terdapat ruang untuk menutup jurang itu. Tetapi terus dari kotak, jika anda memerlukan penghalaan alat sub-saat, Gemma 4 ialah jawapannya.

### MiniMax M2.7: kuat tetapi dengan pertukaran

MiniMax M2.7 seri untuk tempat pertama pada padanan Sonnet pada 77% dan mendapat skor baik pada konsensus. Ia memang model panggilan alat yang baik. Tetapi ia tiada keupayaan visi, dan ia model yang jauh lebih besar dari segi parameter — anda tidak boleh menghoskannya sendiri pada perkakasan pengguna. Untuk agen pelayar yang memerlukan kedua-dua penghalaan alat *dan* pemahaman tangkapan skrin, MiniMax hanya boleh mengisi salah satu peranan itu. Ia berharga $0.16 untuk keseluruhan 100 prompt melalui OpenRouter, yang murah untuk API tetapi tidak terhingga lebih mahal daripada model hos-sendiri $0.

### Nemotron Omni 30B kukuh

Nemotron Omni 30B-A3B daripada NVIDIA tidak menduduki mana-mana papan pendahulu di sini, tetapi ia pilihan pertengahan yang boleh dipercayai pada konsensus 53% dan padanan Sonnet 66%. Kadar panggilan alatnya yang lebih rendah (76%) bermakna ia lebih konservatif tentang penghalaan — ia kadang-kadang enggan memilih alat dan bukannya meneka dengan salah. Untuk kes penggunaan di mana positif palsu mahal, berhati-hati itu ada nilainya.

### Qwen 3.5-4B: kejutan terbesar dalam penanda aras

Ini keputusan yang benar-benar mengejutkan kami. Pada hanya 4B parameter, Qwen 3.5-4B mencapai persetujuan konsensus 86% dan padanan Sonnet 73% — kompetitif dengan model 7× saiznya. Ia mengatasi Qwen 9B pada kedua-dua metrik. Ia mengalahkan setiap varian Gemma 4 pada konsensus. Malah ia mengatasi MiniMax pada padanan Sonnet. Untuk jumlah VRAM yang digunakannya (≤8 GB), kualiti panggilan alatnya menakjubkan. Jika anda membina agen pelayar pada perkakasan terhad, model kecil ini layak mendapat pertimbangan serius.

### Sub-2B: Gemma 4-E2B yang terbaik dalam kalangan yang kecil

Dalam kelas berat terkecil (di bawah 2B parameter), Gemma 4-E2B jelas mengalahkan kedua-dua Qwen 3.5-0.8B dan 3.5-2B. Ia mencapai persetujuan konsensus 82% manakala dua model sub-2B Qwen hanya mencapai 43–49%. E2B juga mempunyai latensi terpantas dalam keseluruhan penanda aras. Ia tidak cukup tepat untuk dipercayai tanpa penyeliaan, tetapi jika anda memerlukan model kecil untuk penapisan awal atau penghalaan spekulatif pada perkakasan yang sangat terhad, Gemma 4-E2B ialah satu-satunya pilihan sub-2B yang layak dipertimbangkan.

## Terokai data mentah

Semua data penanda aras terbuka. Repositori itu mengandungi kedua-dua hamparan dan peneroka HTML interaktif yang membolehkan anda meneliti perbezaan setiap tugas:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Fail yang disertakan:

- `llm_browser_agent_vs_consensus.xlsx` — penanda aras konsensus penuh dengan pecahan setiap tugas
- `llm_browser_agent_vs_sonnet.xlsx` — perbandingan Sonnet 4.6 dengan pecahan setiap tugas
- `llm_browser_agent_vs_sonnet_simple.html` — papan pendahulu interaktif dan matriks setiap tugas (buka secara tempatan dalam pelayar)

## Apa yang kami lakukan dengan ini

WebBrain sudah menggunakan Qwen 3.6-35B-A3B sebagai perancang lalai untuk penerapan hos-sendiri. Penanda aras ini mengesahkan pilihan itu untuk penghalaan selamat konsensus. Kami juga meneroka pendekatan hibrid: gunakan MoE untuk penghalaan pantas pada prompt yang jelas, dan kembali kepada model tumpat 27B (atau panggilan API ke Sonnet) untuk kes samar di mana penaakulan sempadan lebih penting daripada kelajuan.

Data setiap tugas juga mendedahkan kategori prompt khusus di mana semua model tempatan menyimpang daripada Sonnet — ini calon untuk prompt sistem yang dipertingkatkan atau contoh few-shot dalam saluran paip panggilan alat.

Tag: #LLM #Benchmark #ToolCalling #BrowserAgent
