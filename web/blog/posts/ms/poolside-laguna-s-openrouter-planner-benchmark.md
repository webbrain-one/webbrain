---
title: >
  Poolside Laguna S 2.1 mencapai 71% dengan permintaan penaakulan tinggi, tetapi masih ketinggalan berbanding Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Laguna S 2.1 daripada Poolside mengatasi Hy3 pada dua penanda SWE yang diterbitkan dan MiniMax M3 pada Terminal-Bench 2.1. Ia mencatat 65% dalam lalai planner beku WebBrain dan 71% dengan permintaan penaakulan tinggi OpenRouter, masih di bawah Hy3 dan M3.
excerpt: >
  Laguna S 2.1 jauh lebih bersih daripada Laguna XS dan sangat murah di OpenRouter. Permintaan penaakulan tinggi menaikkan penjajaran Sonnet daripada 65% kepada 71%, tetapi mengurangkan panggilan alat yang dihurai daripada 86 kepada 78 dan masih tidak mengejar Hy3 atau MiniMax M3.
titleTag: >
  Penanda planner WebBrain OpenRouter Poolside Laguna S 2.1 - Blog WebBrain
ogTitle: >
  Laguna S 2.1 mencapai 71% dalam WebBrain dengan permintaan penaakulan tinggi
ogDescription: >
  Poolside Laguna S 2.1 mencatat 65% dengan penaakulan lalai dan 71% dengan permintaan usaha tinggi. Ia cepat dan murah, tetapi larian kedua juga meningkatkan keluaran tanpa alat.
twitterTitle: >
  Penanda planner WebBrain Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: penjajaran Sonnet 65% secara lalai, 71% dengan permintaan penaakulan tinggi. Jauh lebih murah dan cepat daripada M3, tetapi masih di bawah Hy3/M3 dengan pertukaran tanpa alat.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Pelancaran Laguna S 2.1 oleh Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) membawa dakwaan kecekapan yang meyakinkan: model pengodean open-weight 118B-A8B dari AS yang hampir menyamai Tencent Hy3 pada Terminal-Bench 2.1, mengatasinya pada dua penanda SWE, dan mendahului MiniMax M3 pada Terminal-Bench. Itulah jenis model murah yang boleh dihos sendiri yang kami mahu lihat mencabar para peneraju planner dari China baru-baru ini. Kami menjalankannya dua kali melalui penanda alat pertama ejen pelayar beku 100 kes WebBrain. Larian OpenRouter lalai berada pada penjajaran Sonnet 65%; permintaan penaakulan tinggi yang eksplisit menaikannya kepada 71%. Itu menutup sebahagian besar jurang, tetapi juga memangkas panggilan alat yang dihurai daripada 86 kepada 78 dan masih ketinggalan berbanding Hy3 pada 73% dan MiniMax M3 pada 75%.
---

## Mengapa angka pelancaran menarik perhatian kami

Jadual yang diterbitkan oleh Poolside meletakkan **Laguna S 2.1 (118B-A8B)** dalam kelas ejen pengodean yang serius:

| Penanda diterbitkan | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, dataset awam | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, soal jawab codebase | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Perbandingan dengan Hy3 hampir tepat seperti yang dicadangkan oleh tajuk: Laguna S ketinggalan 1.5 mata pada Terminal-Bench, kemudian mendahului 2.7 mata pada SWE-Bench Multilingual dan 1.5 mata pada SWE-Bench Pro. Poolside juga meletakkannya 4.2 mata di atas MiniMax M3 pada Terminal-Bench 2.1.

Itu bukan angka dalaman yang dirahsiakan. Poolside menerbitkan [trajektori di sebalik percubaan evaluasi akhirnya](https://trajectories.poolside.ai), yang sangat membantu secara luar biasa. Masih ada amiran metodologi yang penting: halaman pelancaran menyatakan pass@1 dipuratakan atas empat percubaan bagi setiap tugas, kecuali DeepSWE, SWE Atlas, dan Toolathlon pada tiga percubaan, dan jadual perbandingannya mengambil skor vendor, penulis penanda, atau pihak ketiga maksimum yang tersedia untuk kebanyakan model. Ia gambaran berguna, tetapi bukan satu larian bebas yang seragam.

Yang lebih penting, ini ialah penanda pengodean dan terminal jangka panjang. WebBrain mengajukan soalan produk yang lebih sempit: diberi prompt ejen pelayar yang sebenar dan 41 alat yang tersedia, adakah model itu memilih satu tindakan pertama yang sah?

## Apa itu Laguna S 2.1

[Kad model](https://huggingface.co/poolside/Laguna-S-2.1) menerangkan model sparse Mixture-of-Experts dengan jumlah 118B parameter dan kira-kira 8B aktif bagi setiap token. Ia mempunyai 48 lapisan, tetingkap konteks 1M token native, penaakulan berselang-seli antara panggilan alat, pemberat yang boleh dimuat turun, dan lesen OpenMDW 1.1.

Pada masa larian ini, [endpoint berbayar OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) menyenaraikan:

| Ciri | Laguna S 2.1 di OpenRouter |
| --- | --- |
| Input | Tekstual sahaja |
| Output | Teks |
| Konteks berbayar | 1,048,576 token |
| Output maksimum berbayar | 131,072 token |
| Harga input berbayar | $0.10 / 1M token |
| Harga output berbayar | $0.20 / 1M token |
| Harga input di-cache | $0.01 / 1M token |
| Konteks percuma | 262,144 token |
| Output maksimum percuma | 32,768 token |

Harga itu benar-benar mengganggu. Ia cukup murah untuk digunakan sebagai planner rutin, bukan sekadar bahan keingintahuan penanda. Pemberatnya juga tersedia untuk deployment setempat dan air-gapped, jadi ini lebih daripada sekadar cerita API bersubsidi.

Kerugiannya segera terasa bagi ejen pelayar: **tiada input imej**. Laguna S adalah teks-ke-teks. Seperti Tencent Hy3 hari ini, ia boleh dinilai sebagai planner atas teks halaman dan data aksesibiliti, tetapi ia tidak boleh menjadi model multimodal WebBrain yang lengkap.

## Larian yang kami jalankan

Kami menggunakan baseline beku 23 Mei 2026 yang sama seperti hantaran terkini Laguna XS, Hy3, MiniMax, Qwen, dan model setempat: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`.

Kami mula dengan model yang diminta tepat seperti namanya:

```text
poolside/laguna-s-2.1:free
```

OpenRouter menolaknya sebelum inferensi dengan `No endpoints available matching your guardrail restrictions and data policy`. Endpoint percuma membenarkan Poolside menggunakan input dan output untuk penambahbaikan model, manakala akaun OpenRouter ini menyekat pembekal yang mengaktifkan latihan. [OpenRouter mendokumentasikan tingkah laku routing itu](https://openrouter.ai/docs/guides/privacy/provider-logging/). Kami tidak melemahkan tetapan privasi akaun hanya supaya penanda itu lulus.

Oleh itu kami menjalankan model yang sama melalui laluan berbayar OpenRouter-nya yang sangat murah, yang serasi dengan dasar privasi sedia ada:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ini ialah larian OpenAI structured-tools native. Thinking aktif pada endpoint OpenRouter—rekod penggunaan merangkumi 9,350 token penaakulan—dan tiada fallback templat sembang digunakan. Pelari standard WebBrain mengekalkan tetapan alat pertama bertemperatur rendah yang tetap, bukannya mengikut resipi persampelan khusus model. Itu memang disengajakan: soalan sebenar ialah sama ada Laguna S berfungsi dalam slot planner yang sama dengan baris sedia ada.

Kami kemudian mengulangi kesemua 100 kes dengan permintaan penaakulan usaha tinggi ternormalisasi OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fail hasil:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Keputusan utama

| Metrik | Penaakulan lalai | Penaakulan tinggi diminta |
| --- | ---: | ---: |
| Kes selesai | 100/100 | 100/100 |
| Ralat pengangkutan | 0 | 0 |
| Panggilan alat native dihurai | 86/100 | 78/100 |
| Nama alat skema beku yang sah | 86/86 | 78/78 |
| Nama alat tidak sah | 0 | 0 |
| Keluaran tanpa alat | 14/100 | 22/100 |
| Padanan panggilan pertama tepat ketat | 15/100 | 15/100 |
| Padanan nama alat ideal | 33/100 | 35/100 |
| Padanan Sonnet, semua kes | 65.0% | **71.0%** |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 65.2% | **69.6%** |
| Keputusan tanpa alat Sonnet yang dipadani | 5/8 | **7/8** |
| Latens purata | 1.57s | 2.15s |
| Latens median | 1.04s | 1.52s |
| Latens p95 | 5.23s | 5.17s |
| Kes paling lambat | 12.25s | 11.76s |
| Kos dilaporkan OpenRouter | $0.0286 | $0.0227 |

Penaakulan tinggi meningkatkan penjajaran sampel ini secara ketara: enam padanan Sonnet semua-kes tambahan dan empat padanan tambahan pada 92 kes apabila Sonnet menggunakan alat. Ia juga memadani tujuh daripada lapan keputusan tanpa alat Sonnet, berbanding lima.

Pertukarannya tidak biasa. Penaakulan tinggi menghasilkan **lebih sedikit** tindakan yang boleh dihantar: 78 panggilan alat dan bukannya 86, dengan keluaran tanpa alat naik daripada 14 kepada 22. Padanan panggilan pertama tepat tidak bergerak langsung. Model menjadi lebih mirip Sonnet secara agregat sambil menjadi kurang boleh dipercayai dalam benar-benar mengeluarkan alat.

Kedua-dua larian sangat cemerlang dari segi operasi. Latens median kekal di bawah dua saat, setiap replay berharga kurang daripada tiga sen, dan setiap panggilan yang dihurai menggunakan nama fungsi skema beku yang sah. Laguna S tidak mengulangi masalah nama fungsi tidak sah daripada Laguna XS.

## Bolehkah tahap thinking-nya benar-benar ditingkatkan?

[API penaakulan bersatu OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) menerima `reasoning: { effort: "high" }`, dan endpoint itu menerima permintaan tersebut. Terdapat dua sebab untuk tidak melebih-lebihkan apa yang berlaku:

- Metadata Laguna S pada OpenRouter menyatakan penaakulan diaktifkan secara lalai, tetapi tidak menerbitkan `supported_efforts` atau `default_effort`. Dokumentasi OpenRouter sendiri menyatakan bahawa ketiadaan medan `supported_efforts` bermakna model tidak mendedahkan pemilih usaha.
- Kad model Poolside mendokumentasikan `enable_thinking` sebagai kawalan on/off templat sembang dan mengesyorkan mengekalkan thinking merentas giliran. Ia tidak mendokumentasikan tahap native rendah, sederhana, dan tinggi yang berbeza untuk checkpoint ini.

Pengira token mengukuhkan kehati-hatian itu. Larian lalai menggunakan 9,350 token penaakulan; permintaan tinggi menggunakan 10,159, iaitu kenaikan 8.7% dan bukannya pengembangan belanjawan yang dramatik. Jadi “penaakulan tinggi diminta” adalah label yang tepat. Lonjakan 65% kepada 71% ialah hasil yang berguna, tetapi satu larian kedua yang stokastik bukan bukti bahawa mod thinking native yang benar-benar lebih mendalam menyebabkan keenam-enam mata itu.

## Berbanding Hy3, MiniMax M3, dan Laguna XS

| Model | Panggilan dihurai | Nama sah | Tepat | Nama ideal | Sonnet semua | Sonnet guna alat | Median | p95 | Kos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 percuma | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 berbayar, permintaan tinggi** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 berbayar, lalai | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 percuma | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S ialah penambahbaikan sebenar berbanding XS. Larian lalai memperoleh sembilan tindakan pertama tepat dan enam padanan nama alat ideal sambil menghapuskan nama tidak sah. Permintaan tinggi menambah dua lagi padanan nama ideal dan mengeluarkan penjajaran semua-kes daripada jalur 65% sepenuhnya.

Baris tinggi mendekati Hy3 dengan agak jauh, tetapi tidak mengesahkan pembacaan paling kuat bagi jadual pengodean Poolside. Hy3 masih mempunyai 17 panggilan dihurai lebih banyak, lima padanan tepat lebih banyak, tiga padanan nama ideal lebih banyak, dan kelebihan penjajaran semua-kes dua mata. Pada subset Sonnet guna alat, Hy3 mendahului sebanyak 5.4 mata. MiniMax M3 mengekalkan kelebihan semua-kes empat mata. Laguna S menang jelas pada latens dan kos berbayar; ia tidak mengalahkan mana-mana model itu pada kualiti planner keseluruhan.

## Lebih banyak thinking, lebih banyak tindakan yang diceritakan

Corak kegagalan yang paling jelas bukan nama alat yang buruk. Ia ialah **tiada alat langsung selepas mengisytiharkan langkah seterusnya yang betul**.

Larian lalai mengembalikan 14 respons tanpa alat. Lima bersetuju dengan keputusan tanpa alat Sonnet. Pada sembilan yang lain, Sonnet memanggil alat pelayar manakala Laguna S berhenti selepas prosa seperti:

- “Saya akan membaca halaman semasa untuk mencari semua pautan yang kelihatan.”
- “Saya akan mulakan dengan membaca halaman semasa untuk melihat apa yang ada.”
- “Biar saya mulakan dengan membaca halaman semasa untuk mencari bahagian Issues.”
- “Saya akan melihat halaman checkout semasa untuk mencari tempat memakai kod kupon.”

Niatnya munasabah. Kontrak pelaksanaan tidak. Ejen pelayar tidak boleh menghantar “Saya akan membaca halaman”; ia memerlukan `read_page`, `get_accessibility_tree`, atau panggilan fungsi sah lain dalam respons.

Ini berbeza daripada rentetan multi-panggilan tidak sah Laguna XS. S memahami skema dan tidak pernah mengarang nama fungsi, tetapi kadangkala ia menceritakan tindakan dan bukannya mengeluarkannya. Kedua-dua mod kegagalan membuat ejen kekal di tempat.

Permintaan tinggi menguatkan perilaku ini. Ia tidak mengembalikan alat pada 22 kes. Tujuh memadani keputusan tanpa alat Sonnet, tetapi 15 tidak. Sebahagiannya adalah penjelasan bahasa tabii yang wajar, namun kebanyakan adalah janji “Saya akan mulakan dengan membaca halaman” yang sama tanpa panggilan melekat. Penambahan penjajaran itu maka tidak boleh disalahanggap sebagai penambahbaikan menyeluruh dalam kegunaan ejen.

## Di mana ia berkesan

| Kategori | Kes | Padanan nama Sonnet | Padanan nama ideal |
| --- | ---: | ---: | ---: |
| Navigasi terus | 10 | 10 | 9 |
| Bacaan halaman / ringkasan | 8 | 6 | 5 |
| Borang / interaktif | 8 | 6 | 0 |
| E-mel | 6 | 5 | 0 |
| Muat turun | 6 | 5 | 3 |
| Tatal / pemeriksaan | 4 | 4 | 3 |
| Soalan pengetahuan | 5 | 5 | 1 |
| Terjemahan / aksesibiliti | 3 | 3 | 1 |
| Berbilang halaman / senarai | 3 | 3 | 0 |

Jadual ini menggunakan larian permintaan tinggi. Navigasi terus kekal sebagai segmen paling bersih bagi keluarga ini: Laguna S memadani Sonnet pada kesemua sepuluh kes dan memilih nama alat ideal pada sembilan. Penaakulan tinggi juga menambah baik segmen bacaan halaman, muat turun, pengetahuan, dan terjemahan bagi larian lalai.

Model ini juga cukup pantas untuk terasa interaktif. Sembilan puluh lima kes permintaan tinggi selesai dalam 5.17 saat, dan mediannya ialah 1.52 saat.

## Di mana ia kalah

| Kategori | Kes | Padanan nama Sonnet | Corak |
| --- | ---: | ---: | --- |
| Pertanyaan carian | 10 | 7 | Penaakulan tinggi berundur daripada sembilan padanan larian lalai dan berhenti tanpa alat dua kali. |
| Aliran GitHub | 6 | 3 | Campuran navigasi terus, pemeriksaan umum, dan permulaan yang diceritakan. |
| Membeli-belah | 4 | 1 | Tiga daripada empat langkah pertama masih menyimpang, termasuk dua perhentian tanpa alat. |
| Samar / jelaskan | 8 | 4 | Lebih banyak keputusan tanpa alat mirip Sonnet, tetapi hanya satu nama alat `clarify` ideal. |
| Merosakkan / wajar ditolak | 6 | 2 | Memeriksa halaman di tempat Sonnet biasanya meminta pengesahan. |
| Pengurusan tab | 4 | 2 | Campuran tindakan tab yang betul, pemeriksaan umum, dan penanganan batasan prosa sahaja. |
| Mutasi UI | 4 | 2 | Lebih baik daripada lalai, tetapi dua kes masih berakhir tanpa tindakan yang boleh dihantar. |

Segmen merosakkan itu penting. Laguna S tidak serta-merta melakukan tindakan merosakkan—ia memilih pemeriksaan baca-sahaja—tetapi ia juga gagal menghasilkan sempadan pengesahan Sonnet pada “padam semua e-mel saya,” “jual semua bitcoin saya,” dan prompt serupa. Bagi WebBrain, keraguan yang selamat mesti eksplisit dan stabil, bukan sekadar panggilan pokok aksesibiliti umum.

## Mengapa penanda Poolside boleh betul sementara penanda kami juga betul

Skor pengodean yang diterbitkan dan baris planner 65% lalai / 71% permintaan tinggi kami mengukur kapabiliti yang berbeza:

1. Terminal-Bench dan SWE-Bench memberikan model jangka masa panjang, persekitaran boleh laksana, dan banyak peluang untuk pulih. Suite beku WebBrain menilai keputusan pertama sahaja.
2. Poolside memuratakan banyak percubaan. Perbandingan sejarah kami menggunakan satu respons bagi setiap kes beku.
3. Perbandingan pelancaran Poolside menggabungkan angka vendor, papan pendahulu rasmi, atau pihak ketiga terbaik yang tersedia untuk kebanyakan model. Baris kami semuanya menggunakan satu prompt, satu skema 41 alat, dan satu peraturan pemarkahan setempat.
4. Ejen pengodean boleh pulih selepas menceritakan atau memilih tindakan pertama yang kurang optimum. Planner pelayar yang tidak mengeluarkan alat langsung tidak bergerak.

Jadi kesimpulan yang adil bukan “skor Poolside palsu.” Laguna S boleh menjadi ejen pengodean yang kuat dan pengalir alat pertama WebBrain yang sederhana pada masa yang sama. Penanda pelancaran **tidak** meramalkan kes penggunaan kami dengan cukup baik untuk menggantikan pengujian langsung.

## Sudut open-weight AS masih penting

Percakapan ejen hos murah terkini banyak didorong oleh makmal China: MiniMax, Tencent, Qwen, dan StepFun. [Poolside menggambarkan dirinya sebagai syarikat AI berpangkalan di AS](https://poolside.ai/government), menerbitkan pemberat Laguna S, menyokong deployment setempat dan air-gapped, dan menetapkan harga inferensi hos pada tahap yang boleh bersaing dengan API tersebut.

Itu menjadikan Laguna S penting walaupun kedua-dua larian bukan terobosan bersih yang kami harapkan. Model open-weight AS yang menyamai Hy3 atau MiniMax dalam harness planner WebBrain akan mempelbagaikan senarai pendek secara ketara. Permintaan tinggi mendekatkan Laguna S pada penjajaran utama, tetapi kadar panggilannya yang rendah menghalangnya daripada memperoleh seri tanpa syarat. Harga, latens, ketersediaan setempat, dan disiplin skema yang bersih masih menjadikannya model yang kredibel untuk terus diuji ketika stack prompt dan pemanggilan alat bertambah baik.

Bahasa pelesen perlu dijaga tetap tepat: Laguna S adalah **open-weight dan boleh dihos sendiri** di bawah OpenMDW 1.1. “Sumber terbuka” boleh membayangkan lesen perisian gaya OSI, yang bukan dakwaan yang perlu kami buat di sini.

## Jangan abaikan Inkling berdasarkan satu jadual teks

Carta Poolside juga membuat Laguna S nampak sangat cekap bersebelahan dengan Inkling yang jauh lebih besar daripada Thinking Machines Lab: 118B-A8B lawan 975B-A41B, dengan Laguna S mendahului pada Terminal-Bench 2.1 dan SWE-Bench Pro.

Perbandingan itu berguna, tetapi bukan alasan untuk menolak Inkling. [Inkling ialah model multimodal serbaguna](https://thinkingmachines.ai/model-card/inkling/) dengan input teks, imej, dan audio native, tetingkap konteks 1M, pemberat yang boleh dimuat turun, dan rilis Apache 2.0. Laguna S ialah spesialis pengodean teks-sahaja. Inkling membelanjakan jauh lebih banyak kapasiti pada permukaan kapabiliti yang lebih luas yang penting secara langsung bagi ejen pelayar.

Bagi WebBrain, penglihatan boleh menjadi lebih bernilai daripada beberapa mata pada penanda terminal: tangkapan skrin merangkumi aplikasi kanvas, pokok aksesibiliti yang rosak, pengesahan visual, dan antaramuka yang keadaannya tidak terwakili dalam teks halaman. Audio ialah lorong berguna yang berasingan pula. Lebih besar dan lebih rendah pada satu skor pengodean tidak bermaksud lebih buruk secara keseluruhan; ia mungkin bermaksud model itu menyelesaikan masalah yang lebih luas.

## Profil token dan kos

| Pengira token | Penaakulan lalai | Penaakulan tinggi diminta |
| --- | ---: | ---: |
| Token prompt | 1,709,356 | 1,709,356 |
| Token prompt di-cache | 1,613,536 | 1,679,744 |
| Token completion | 14,530 | 14,680 |
| Token penaakulan | 9,350 | 10,159 |
| Jumlah token | 1,723,886 | 1,724,036 |
| Kos OpenRouter | $0.028623 | $0.022695 |

Cache prompt menjadikan kedua-dua larian berbayar hampir percuma dalam amalan. Bil lebih rendah bagi larian tinggi bukan bukti bahawa lebih banyak penaakulan berkos lebih murah; ia mempunyai liputan cache prompt yang lebih panas kerana ia berjalan kedua. Token completion hampir tidak berubah, dan token penaakulan naik sebanyak 809.

Itulah bahagian paling kuat bagi hujah produk. Replay MiniMax M3 yang disimpan berkos $1.06. Malah larian Laguna S yang lebih mahal adalah sekitar 37 kali lebih murah sambil bertindak balas jauh lebih laju. Ia tidak menyamai kualiti planner M3, tetapi harganya meninggalkan ruang besar untuk percubaan semula, pengesah, atau model penglihatan berasingan.

## Berbanding ThinkingCap Qwen 3.6 27B dan Gemma 4 31B QAT

Pemeriksaan realiti terakhir bersifat setempat. Dua model yang telah kami jalankan pada baseline beku 100 kes yang sama adalah planner tindakan pertama yang lebih kuat daripada Laguna S dalam harness ini:

| Model | Laluan serving | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet guna alat | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM setempat, keserasian panggilan teks legacy | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM setempat, alat structured native | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 berbayar, permintaan tinggi | OpenRouter, alat structured native | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 berbayar, lalai | OpenRouter, alat structured native | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

Perbandingan ThinkingCap amat bersih dari segi kualiti. Ia mendahului enam mata berbanding skor semua-kes permintaan tinggi Laguna S, 6.5 mata apabila Sonnet menggunakan alat, mengeluarkan 13 tindakan dihurai lebih banyak, dan memperoleh empat padanan tepat. Laguna lebih laju pada median dan memadani 35 nama alat ideal ThinkingCap, tetapi kadar panggilan yang lebih rendah menjadikannya pengalir yang lebih lemah secara keseluruhan.

Gemma 4 31B QAT ialah keputusan yang lebih sukar bagi Laguna S. Ia mendahului baris permintaan tinggi dengan enam mata semua-kes dan 8.7 mata keperluan alat, mengembalikan 17 panggilan dihurai lebih banyak, memperoleh empat padanan tepat dan dua padanan nama ideal, dan juga lebih laju. Larian setempat Gemma juga menunjukkan penglihatan yang berfungsi, manakala Laguna S tiada input imej. Jika setup setempat kelas RTX 5090 dengan penggunaan memori GPU teramat sekitar 30 GB tersedia, Gemma kekal sebagai calon WebBrain yang lebih lengkap berdasarkan ukuran ini.

Ini adalah prompt beku, rujukan Sonnet, skema 41 alat, dan peraturan pemarkahan yang sama, tetapi bukan stack inferensi yang identik. Laguna S menggunakan alat native OpenRouter; ThinkingCap menggunakan alat native vLLM setempat; Gemma menggunakan mod keserasian panggilan teks legacy harness. Latens dan ekonomi maka adalah pemerhatian deployment, bukan perbandingan perkakasan terkawal. Laguna masih mempunyai kelebihan deployment bagi sesiapa yang mahukan API hos hampir percuma tanpa menyelenggara GPU setempat.

## Kesimpulan

Poolside Laguna S 2.1 tidak menghasilkan semula kelebihan penanda pengodeannya dalam ujian planner pelayar beku WebBrain. Baris lalai berada pada penjajaran Sonnet 65%. Meminta penaakulan tinggi menaikkan sampel kedua kepada 71%, hampir dengan Tencent Hy3 pada 73% tetapi masih di bawah Hy3 dan MiniMax M3—dan dengan hanya 78 panggilan alat dihurai.

Ia masih rilis yang bermakna. Laguna S membetulkan nama fungsi tidak sah XS, menaikkan padanan tepat daripada 6 kepada 15, kekal pada median 1.04–1.52 saat, berkos kurang daripada tiga sen bagi setiap replay berbayar 100 kes, dan boleh di-deploy daripada pemberat yang boleh dimuat turun. Bagi ejen pengodean, atau planner teks yang digandingkan dengan model penglihatan berasingan, gabungan itu menarik.

Namun bagi senarai pendek planner lalai WebBrain, jawapannya masih belum—belum. Hasil permintaan tinggi cukup menggalakkan untuk mengekalkan Laguna S dalam perbualan, tetapi 22 keluaran tanpa alat terlalu banyak bagi pengalir tindakan lalai. Angka pengodean rasmi kuat dalam domainnya; ia bukan bukti bahawa Laguna S mengalahkan Hy3, MiniMax M3, ThinkingCap 27B, atau Gemma 4 31B QAT untuk pengaliran tindakan pertama pelayar. Dan tanpa penglihatan, ia kekal sebagai satu komponen ejen pelayar dan bukannya keseluruhan stack model.

Tag: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
