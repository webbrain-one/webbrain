---
title: >
  Inkling menjadikan kebangkitan bobot terbuka Amerika benar-benar multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Kami menguji Thinking Machines Inkling melalui OpenRouter pada penanda beku perancang pelayar 100 kes WebBrain, kemudian memeriksa pemahaman imej dan audionya.
excerpt: >
  Inkling menghasilkan 96 panggilan sah dan memilih alat ideal sebanyak 45 kali, sambil mencapai 73% penjajaran dengan Sonnet. Penalaran maksimum tidak membantu, tetapi input imej dan audio yang berfungsi menjadikan keluaran bobot terbuka Amerika 975B ini luar biasa lengkap.
titleTag: >
  Penanda perancang OpenRouter Thinking Machines Inkling - Blog WebBrain
ogTitle: >
  Inkling menjadikan kebangkitan bobot terbuka Amerika multimodal
ogDescription: >
  96 panggilan sah, 45 pilihan alat ideal, 73% penjajaran Sonnet, serta probe imej dan audio yang berjaya. Ujian bebas kami terhadap Thinking Machines Inkling di OpenRouter.
twitterTitle: >
  Thinking Machines Inkling: perancang beku, ujian visi dan audio
twitterDescription: >
  96 panggilan sah, 45 pilihan alat ideal dan 73% penjajaran Sonnet. Penalaran maksimum tidak menambah baik keputusan, tetapi keluasan modalti Inkling adalah cerita sebenar.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** ialah sejenis keluaran bobot terbuka Amerika yang berbeza: 975B parameter jumlah, 41B parameter aktif, lesen Apache 2.0 yang permisif, dan input teks, imej, serta audio asli. Pada pelancarannya, ia kelihatan sebagai model bobot terbuka AS terbesar dari segi bilangan parameter jumlah, walaupun gelaran itu bergantung pada cara "Amerika" dan "terbuka" ditakrifkan. Kami menjalankan laluan OpenRouter melalui penanda tindakan pertama 100 kes beku WebBrain, mengulanginya dengan penalaran maksimum, dan menambah probe imej serta audio kecil. Keputusannya bukan juara skor perancang baharu. Ia sesuatu yang lebih menarik: model yang luas dan sangat boleh dihurai yang biasanya sampai ke keluarga alat yang betul, mengendalikan ketiga-tiga modalti input yang diiklankan, dan menjadikan kebangkitan bobot terbuka AS yang terkini terasa jauh kurang teori.
---

## Apa yang dikeluarkan oleh Thinking Machines

[Kad model Inkling](https://thinkingmachines.ai/model-card/inkling/) menerangkan model campuran pakar jarang 66 lapisan dengan **975B parameter jumlah dan 41B parameter aktif**. Setiap lapisan mengaktifkan enam daripada 256 pakar yang dirutingkan serta dua pakar kongsi, dengan hibrid perhatian setempat dan global.

| Spesifikasi Inkling | Nilai rasmi |
| --- | ---: |
| Parameter jumlah / aktif | 975B / 41B |
| Data latihan | 45T token |
| Modalti input | Teks, imej, audio |
| Modalti output | Teks |
| Panjang konteks rasmi | Sehingga 1M token |
| Lesen | Apache 2.0 |
| Keperluan penyebaran BF16 | Sekurang-kurangnya 2TB VRAM |
| Keperluan penyebaran NVFP4 | Sekurang-kurangnya 600GB VRAM |

Campuran pra-pelatihan 45T token juga merangkumi video, walaupun antara muka yang dikeluarkan menerima teks, imej, dan audio dan bukan video. Pada OpenRouter, laluan yang tersedia mendedahkan **524,288 token** konteks, bukan angka sejuta token penuh yang menjadi tajuk.

Ini perbezaan penting daripada banyak keluaran terbuka terkini. Inkling bukan sekadar model teks dengan penyesuai visi pada peta jalan. [Siaran pelancaran Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) dan API langsung mendedahkan input imej dan audio hari ini. Output audio tidak disokong; Inkling mendengar dan menjawab dalam teks.

## Profil penanda rasmi adalah luas

Thinking Machines secara eksplisit mengatakan Inkling **bukan model paling kuat pada setiap penanda**. Tuntutannya ialah keluasan: penalaran, pengodean, penggunaan komputer, penggunaan alat, visi, audio, dan kebolehan penalaan halus dalam satu checkpoint bobot terbuka.

Keputusan berdiri terpilih daripada kad model rasmi:

| Penilaian rasmi | Inkling |
| --- | ---: |
| Humanity's Last Exam, teks | 29.7 |
| Humanity's Last Exam, alat | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Nombor-nombor itu cukup kuat untuk justifikasi ujian agen bebas, tetapi tidak boleh dikelirukan dengan keputusan kami. Thinking Machines menilai dengan `effort=0.99` dan `temperature=1.0`; trajektori pengodean boleh menggunakan sehingga 256K token. WebBrain membekukan masalah tindakan pertama yang jauh lebih pendek dan lebih deterministik.

## Apa yang kami uji

Kami menggunakan id model OpenRouter yang tepat:

```text
thinkingmachines/inkling
```

Laluan itu mengiklankan input teks, imej, dan audio, alat berstruktur, kawalan penalaran, dan tetingkap konteks 524,288 token. Pada waktu ujian, [OpenRouter menyenaraikan](https://openrouter.ai/thinkingmachines/inkling) satu penyedia pada:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Main semula beku WebBrain mengandungi 100 arahan pelayar, 41 alat tersedia, dan prompt sistem yang sama digunakan dalam ujian model setempat kami yang terkini. Setiap model mesti memilih tindakan pertamanya; ia tidak mendapat trajektori pelayaran penuh untuk pulih daripada permulaan yang lemah.

Kami mengekalkan lalai harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Ini dengan sengaja bukan replikasi kerangka rasmi Thinking Machines. Ia menjawab soalan produk yang lebih sempit: **bolehkah model hos itu menghantar tindakan pelayar pertama WebBrain dengan boleh dipercayai?**

## Keputusan beku: sah dan biasanya dalam keluarga alat yang betul

| Metrik | Penalaran lalai | Penalaran maksimum |
| --- | ---: | ---: |
| Permintaan selesai | 100 / 100 | 100 / 100 |
| Ralat API | 0 | 0 |
| Panggilan dihurai | 96 | 95 |
| Panggilan sah skema | 96 | 95 |
| Tindakan ideal tepat | 16 | 18 |
| Nama alat ideal | **45** | 42 |
| Padanan nama alat Sonnet, semua kes | **73%** | 72% |
| Padanan Sonnet, kes menggunakan alat | **75.0%** | 72.8% |
| Latensi median | 1.27s | **1.23s** |
| Latensi P95 | 3.78s | **2.85s** |
| Masa dinding, keserentakan 4 | 38.68s | 38.50s |
| Caj akaun diperhatikan | $0.282 | $0.307 |

Run lalai ialah keputusan yang lebih baik. Penalaran maksimum menambah dua padanan tepat, tetapi kehilangan satu panggilan dihurai, tiga padanan nama alat ideal, satu padanan Sonnet, dan 2.2 mata peratusan pada subset yang menggunakan alat. Ia juga menghasilkan penciliran kes terburuk selama 7.84 saat.

Lebih mendedahkan, penggunaan penalaran yang dilaporkan hampir tidak berubah: kira-kira 4.55K token merentasi run lalai dan 4.57K dengan `reasoning_effort=max`. Untuk tugas penghantaran pendek ini, tetapan usaha maksimum OpenRouter tidak mencetuskan lintasan yang lebih mendalam secara bermakna, atau Inkling memang tidak memerlukannya. Dalam kedua-dua keadaan, **menaikkan pemikiran bukan peningkatan automatik di sini**.

## Mengapa 45 alat ideal tetapi hanya 16 tindakan tepat?

Metrik paling ketat kami membandingkan keseluruhan tindakan pertama, termasuk argumentnya. Inkling sering memilih alat yang diingini sambil memilih URL, pertanyaan, atau bentuk argument yang berbeza. Itu menghasilkan hit nama alat yang berguna tanpa hit tindakan tepat.

Taburan lalai model itu juga menunjukkan bias praktikal:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Itu prior agen pelayar yang munasabah. Inkling kerap memeriksa pokok kebolehcapaian sebelum bertindak dan menggunakan alat khusus `clarify` apabila permintaan tidak cukup spesifik.

Kes-kes kekaburan mendedahkan mengapa satu skor tajuk tidak dapat menceritakan keseluruhan cerita. Inkling memilih nama alat ideal kami dalam tujuh daripada lapan prompt kabur, tetapi sepadan dengan nama alat Sonnet bersejarah hanya dalam dua. Dalam beberapa kes itu, secara eksplisit meminta maklumat yang hilang daripada pengguna ialah tingkah laku produk yang lebih baik walaupun ia berbeza daripada trajektori rujukan.

Kesimpulan kami oleh itu lebih menyokong daripada angka 73% tajuk sahaja: **Inkling sangat boleh dihantar**. Baki ralat tindakan pertamanya lebih kerap berupa perselisihan argument dan dasar daripada sintaks alat yang rosak.

## Semakan konteks yang dengan sengaja sempit

Pengguna meminta kami supaya tidak mengubah ini menjadi perlumbaan model luas yang lain. Oleh itu kami hanya menyertakan dua rujukan setempat yang relevan: ThinkingCap, terbitan Qwen 3.6 27B INT4, dan Gemma 4 31B QAT.

| Metrik beku | Inkling melalui OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Dihurai / sah | **96 / 96** | 91 / 91 | 95 / 95 |
| Tindakan ideal tepat | 16 | **19** | **19** |
| Nama alat ideal | **45** | 35 | 37 |
| Padanan Sonnet, semua kes | 73% | **77%** | **77%** |
| Padanan Sonnet, kes alat | 75.0% | 76.1% | **78.3%** |
| Latensi median | 1.27s | 2.25s | **0.55s** |

Jadual ini **bukan epal dengan epal**. Inkling ialah laluan OpenRouter jauh yang diurus penyedia pada keserentakan empat. ThinkingCap dan Gemma berjalan secara setempat dalam kuantisasi berbeza, pada tahap keserentakan berbeza, melalui vLLM; run lama Gemma juga menggunakan laluan panggilan teks warisan dan bukan alat berstruktur asli.

Pengajaran berguna itu terhad tetapi jelas. Inkling tidak mengalahkan mana-mana rujukan setempat dari segi penjajaran Sonnet atau tindakan tepat. Ia mendahului kedua-duanya dari segi bilangan panggilan sah dan pemilihan alat ideal. Keunggulannya bukan sapuan penanda yang bersih, iaitu penghantaran berstruktur yang boleh dipercayai digabungkan dengan modalti dan lingkungan konteks yang jauh lebih luas.

## Visi dan audio berfungsi hari ini

Kami menambah dua semakan keupayaan kecil di luar suts teks-sahaja beku. Ini ialah ujian asap, bukan penanda gantian.

### Probe imej

Kami menghantar tangkapan skrin halaman kemasukan kata laluan dan meminta Inkling menerangkan halaman serta mengenal pasti keadaan penyekatan. Ia mengekstrak pengecam akaun dengan betul, mengenali medan kata laluan kosong, membaca ralat pengesahan, mengenal pasti kotak semak dan kawalan navigasi, dan menyimpulkan bahawa pengesahan kata laluan menyekat kemajuan.

Respons bermula selepas 7.59 saat dan selesai dalam 9.98 saat. Laluan itu melaporkan kos sekitar **$0.0062** untuk permintaan imej.

### Probe audio

Kami mensintesis mesej nonce lisan pendek yang mengandungi satu objek dan kod empat digit, menghantar WAV terus ke OpenRouter, dan meminta jawapan satu baris yang ketat. Inkling mengembalikan:

```text
OBJECT=lantern; CODE=7429
```

Kod dan objek yang tepat adalah betul. Jumlah latensi ialah 1.85 saat, pada kos dilaporkan di bawah **$0.0005**. Ini hanya probe transkripsi-dan-arahan yang bersih, tetapi ia mengesahkan bahawa laluan pengeluaran menerima dan memahami audio dan bukan sekadar mengiklakannya.

Audio ialah pembeza sebenar di sini. Baik skor perancang beku kami mahupun bilangan parameter tidak menangkap nilai sebuah model bobot terbuka yang mampu memeriksa halaman, mendengar klip, menalar, dan memanggil alat tanpa menyerahkan tugas merentasi beberapa model khusus.

## Gambaran bobot terbuka Amerika telah berubah

Untuk masa yang lama, model terbuka terbaik yang berkos rendah dan berguna secara setempat dalam ujian kami datang terutamanya daripada makmal China. Keluaran AS terkini akhirnya menjadikan pernyataan itu kurang mutlak.

Model tumpuan pengodean Poolside ialah isyarat kuat pertama. [Ujian Laguna S 2.1 kami](/blog/poolside-laguna-s-openrouter-planner-benchmark/) menemui laluan 118B-A8B yang sangat murah dengan tingkah laku perancang yang boleh dipercayai. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) menskala formula itu kepada 225B jumlah dan 23B parameter aktif. [Ujian Laguna XS kami](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) yang terdahulu jauh kurang mengagumkan, jadi ini bukan latihan bendera: keputusan masih mesti bertahan ujian bebas.

Inkling melanjutkan trend itu dalam arah berbeza. Poolside ialah padat-waktu-lari, pengodean-dahulu, dan teks-sahaja. Thinking Machines telah mengeluarkan generalis yang jauh lebih besar dengan pemahaman imej dan audio. Ia terlalu besar untuk penyebaran stesen kerja biasa, tetapi ia juga model bobot terbuka Amerika paling lengkap yang pernah kami uji.

## Kelemahan yang penting

Keluasan Inkling tidak menghilangkan pertukaran-nilai itu:

- **Penyebaran setempat ialah skala infrastruktur.** Sekurang-kurangnya 2TB VRAM untuk BF16 atau 600GB untuk NVFP4 meletakkannya jauh melepasi komputer meja, termasuk RTX 5090.
- **OpenRouter hanya mempunyai satu laluan penyedia.** Itu mengurangkan redundansi perutean dan menjadikan pengalaman hos bergantung pada satu backend.
- **Audio ialah input sahaja.** Ia boleh memahami pertuturan dan bunyi, tetapi tidak menghasilkan audio.
- **Had sejuta token rasmi bukan had hos.** OpenRouter mendedahkan 524,288 token semasa ujian kami.
- **Penalaran maksimum tidak menambah baik keputusan beku.** Tetapan lalai sedikit lebih kuat dan lebih murah.
- **Ini bukan skor tindakan pertama terbaik dalam arkib kami.** Kes Inkling berdiri pada kelengkapan dan penghantaran alat yang boleh dipercayai, bukan mahkota penanda.

Pentarifan menarik berbanding model hos barisan hadapan, tetapi bukan dalam kategori sangat murah Poolside. Penggunaan output berat pada $4.05 setiap juta token boleh bertambah. Prompt beku kami mendapat manfaat daripada bacaan cache sisi penyedia yang besar; perbezaan kredit akaun sebenar ialah $0.282 untuk lalai dan $0.307 untuk penalaran maksimum.

## Keputusan

Inkling lulus ujian yang paling penting bagi model seambisius ini: keluasan itu nyata.

Ia menyelesaikan setiap permintaan tanpa ralat API, menghasilkan 96 panggilan berstruktur sah, memilih alat ideal kami lebih kerap daripada dua rujukan setempat yang sempit, memahami tangkapan skrin UI sebenar, dan menyahkod arahan audio sintetik dengan betul. Meningkatkan usaha penalaran tidak membantu, dan penjajaran 73% Sonnet tidak menjadikannya perancang WebBrain terbaik.

Itu masih pelancaran yang kuat. Gabungan bobot Apache 2.0, 41B parameter aktif, konteks hos setengah juta token, visi, audio, dan penggunaan alat yang kukuh adalah luar biasa. Selepas keluaran Laguna Poolside yang lebih kuat, Inkling ialah bukti lanjut bahawa AI bobot terbuka Amerika tidak lagi ketiadaan dalam perbualan model serius.

Direktori keputusan beku:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
