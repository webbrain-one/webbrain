---
title: >
  Qwen3.8 Flash lwn GLM-5.3 Flash: peringkat multimodal bajet telah diset semula
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Kami menguji Qwen3.8 Flash dan GLM-5.3 Flash pada 400 kes ejen pelayar WebBrain. Kedua-duanya ialah MoE multimodal gergasi dengan laluan aktif yang kecil, konteks sejuta token, dan harga senarai yang hampir sama. Qwen menang dalam visi; GLM menang dari segi kos di bawah diskaun pelancaran sementara.
excerpt: >
  Qwen3.8 Flash mencapai 79 kelulusan visi ketat dan median perancang 2.55 saat. GLM-5.3 Flash mencatat 76 kelulusan visi, lebih kerap mengikuti laluan pertama kanonik, dan hanya berkos separuh selagi promosi pelancarannya 50% berlangsung.
titleTag: >
  Qwen3.8 Flash lwn GLM-5.3 Flash penanda aras ejen pelayar - Blog WebBrain
ogTitle: >
  Qwen3.8 Flash lwn GLM-5.3 Flash: 400 ujian ejen pelayar
ogDescription: >
  Dua MoE multimodal baharu, 400 kes WebBrain, sifar ralat akhir. Qwen menang kualiti visi dan kelajuan teks; GLM menang kos promosi dan latensi visi.
twitterTitle: >
  Qwen3.8 Flash lwn GLM-5.3 Flash: peringkat bajet baru-baru ini diset semula
twitterDescription: >
  Qwen: 79/100 visi dan median perancang 2.55s. GLM: 76/100 visi dan kelebihan harga 50% sementara. Arkitektur, harga, dan hasil penuh WebBrain.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Dua pelancaran yang tiba dalam beberapa jam menjadikan senarai pendek multimodal bajet lama kelihatan kuno.** Qwen3.8 Flash dan GLM-5.3 Flash bukan model kecil. Ia ialah sistem jarang yang sangat besar yang hanya melaksanakan sebahagian kecil beratnya untuk setiap token, menerima teks, imej, dan video, serta mendedahkan tetingkap konteks sekitar sejuta token. Pada OpenRouter, harga token biasa mereka hampir identik. Kami menghantar kedua-duanya melalui suite perancang teks 100 kes WebBrain dan suite visi pengeluaran 100 kes: **400 hasil kes akhir, sifar ralat**. Qwen menang kualiti visi dan kelajuan teks. GLM lebih kerap mengikuti petua tindakan pertama kanonik kami, menjawab tangkapan skrin dengan lebih cepat, dan lebih murah hanya kerana harga pelancarannya dipotong separuh buat sementara.
---

## Keputusan ringkas

Kedua-duanya ialah backend satu model yang boleh dipercayai untuk ejen pelayar. Tiada seorang pun berkelakuan seperti checkpoint murahan.

| Model | Perancang teks | Visi pelayar | Sebab terbaik untuk memilihnya |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 panggilan alat + 3 jawapan prosa terminal; median 2.55s | **79 kelulusan ketat**, purata rubrik **94.8%** | Visi keseluruhan lebih baik dan perancangan teks jauh lebih cepat |
| **GLM-5.3 Flash** | **100 panggilan alat**; lebih banyak laluan pertama kanonik | 76 kelulusan ketat, purata rubrik 93.8%; **median 5.49s** | Tangkapan skrin lebih cepat dan harga promosi luar biasa |

Perkataan harga yang penting ialah **promosi**. Pada 27 Ogos 2026, [OpenRouter menyenaraikan GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) pada **$0.075 setiap sejuta token input dan $0.25 setiap sejuta token output**. Ia ialah diskaun 50% sementara yang dijadualkan sehingga 9 September 2026. Harga senarai yang dimaksudkan ialah $0.15/$0.50, hampir sama dengan [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) pada $0.16/$0.47.

Jadi GLM bukan secara asasnya model separuh harga berbanding Qwen. Ia ialah model berharga serupa yang kini memakai pelekat pelancaran separuh harga.

## Dua cara berbeza menjadikan model gergasi murah

"Flash" dahulu membayangkan checkpoint tumpat kecil atau saudara terikan secara agresif. Dua pelancaran ini mengambil laluan yang lebih menarik: kekalkan kolam kapasiti yang besar, kemudian jadikan pengiraan aktif setiap token jauh lebih kecil.

| Model | Arkitektur bahasa yang didedahkan | Aktif setiap token | Lapisan | Reka bentuk konteks panjang | Konteks OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | model utama 125B, ditambah penyematan n-gram 51B dan kepala ramalan berbilang token 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE jarang 320B | **18B** | 45 | perhatian linear + perhatian jarang + IndexPool | 1,310,720 diiklankan; laluan penyedia memuncak hampir 1M |

Jumlah-jumlah ini memerlukan konteks. “6B aktif” tidak bermakna Qwen ialah muat turun 6B, dan “18B aktif” tidak menjadikan GLM checkpoint saiz pengguna 18B. Beratnya masih besar. Yang menjadi kecil ialah **laluan panas**: parameter dan kerja perhatian yang disentuh semasa menjana setiap token. Itulah yang menjadikan inferens hosted murah dan yang menjadikan deployment lokal tidak konvensional—mengalihkan kapasiti sejuk sambil mengekalkan laluan aktif yang cepat—menarik.

### Qwen: 6B aktif, dengan memori dipindahkan keluar dari laluan panas

Laluan pengeluaran `qwen/qwen3.8-flash` berasaskan pelancaran terbuka [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), dengan ciri pengeluaran seperti konteks 1M lalai dan alat terbina dalam. Qwen memanggil Flash-Next pratonton awal arkitektur di sebalik Qwen4.

48 lapisannya mengulang corak 3:1: tiga lapisan Gated DeltaNet diikuti satu lapisan Qwen Sparse Attention, dengan blok MoE selepas kedua-duanya. DeltaNet memampatkan sejarah berjalan kepada keadaan saiz tetap; perhatian jarang secara berkala mendapatkan maklumat tepat daripada konteks yang lebih luas. Hanya 6B daripada 125B parameter model utama diaktifkan setiap token.

Idea yang lebih aneh ialah **jadual penyematan n-gram tambahan 51B parameter**. Qwen menyimpan corak frasa pendek yang berguna dalam struktur carian besar yang murah untuk diindeks dan lebih mudah dialihkan berbanding pengiraan transformer biasa. Kapasiti bertambah tanpa memaksa setiap parameter melalui pemecut pada setiap token. Ini bukan model kecil. Ia model besar yang direka supaya kebanyakan saiznya senyap dari segi pengiraan.

### GLM: laluan aktif lebih besar, tetapi separuh lapisan nenek moyangnya

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) ialah model multimodal asli pertama dalam keluarga GLM-5. Ia mempunyai 320B parameter jumlah, 18B aktif setiap token, dan 45 lapisan. Z.ai membandingkannya dengan jumlah 355B GLM-4.5, 32B aktif, dan 92 lapisan: kapasiti simpanan serupa, hampir separuh parameter aktif, dan kira-kira separuh kedalaman.

GLM juga mencampurkan perhatian linear dan jarang. Perhatian linear mengekalkan keadaan setempat dengan murah; perhatian jarang menjangkau ke belakang untuk konteks global. IndexPool mengurangkan memori dan latensi pengindeks jarang itu sendiri dengan mengumpulkan kuncinya, manakala Manifold-Constrained Hyper-Connections memperluaskan laluan sisa tanpa membayar penalti penskalaan biasa. [Laporan Z.ai](https://z.ai/blog/glm-5.3-flash) menunjukkan pengiraan perhatian 3× lebih sedikit dan cache KV purata 4.4× lebih kecil daripada GLM-5.3 penuh.

Kedua-dua arkitektur sampai pada proposisi produk yang sama: kekalkan jumlah kapasiti yang cukup untuk kerja pengodean, ejen, dan visual moden, tetapi berhenti membayar harga model tumpat untuk menggunakannya.

## Harga OpenRouter: hampir sama selepas jualan

Harga OpenRouter setiap sejuta token pada 27 Ogos:

| Model | Input sekarang | Output sekarang | Baca cache sekarang | Input senarai biasa | Output senarai biasa |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Pada harga senarai, input GLM enam peratus lebih murah dan output enam peratus lebih mahal. Untuk kebanyakan beban kerja sebenar, itu adalah julat harga yang sama. Jurang dua-kepada-satu semasa ialah promosi pelancaran, bukan hukum arkitektur; keputusan bajet yang dibuat daripada lajur diskaun harus menyertakan tarikh luput.

Larian kami juga menunjukkan mengapa harga senarai bukan keseluruhan bil. Kedua-dua larian teks melaporkan lebih 2.4M token prompt cache kerana prompt sistem WebBrain dan skema alat berulang. Qwen memancarkan lebih sedikit token penyempurnaan perancang teks, manakala dua larian visi memancarkan hampir tepat nombor yang sama. Campuran beban kerja yang tepat menentukan harga senarai yang hampir identik mana yang lebih murah.

## Apa yang kami jalankan

Kedua-dua ID model dilayan melalui akaun OpenRouter yang sama pada 27 Ogos 2026.

**Larian LLM biasa** menggunakan korpus tindakan pertama Chrome 100 kes WebBrain pada tier Full: prompt Act/Ask semasa, skema alat serasi OpenAI asli, suhu 0.15, dan tiada ganti usaha penaakulan. Ia menangkap satu respons dan tidak melaksanakan alat. `idealFirstToolCall` kanonik ialah petua penghalaan deterministik, bukan gred kejayaan hujung-ke-hujung penuh; model yang membaca pokok kebolehcapaian dengan selamat sebelum mengklik boleh terlepas petua dan masih menyelesaikan tugas langsung dengan betul.

**Larian visi** menggunakan 100 tangkapan skrin pelayar WebBrain dan kontrak visi pengeluaran yang tepat: prompt enam bahagian yang dihantar, suhu 0, maksimum 800 token, pemeriksaan fakta pemberat, dan penggerbang fakta kritikal. Kelulusan ketat memerlukan kedua-dua bukti pemberat yang mencukupi dan setiap fakta kritikal.

Dua permintaan teks Qwen dan dua permintaan visi Qwen terkena had kadar hulu 429 sementara. Keempat-empat berjaya pada percubaan semula. Setiap fail kes akhir adalah lengkap, dan tiada kunci API disimpan dalam hasil.

Kami tidak menyertakan suite pemulihan berbilang giliran 100 kes yang berasingan dalam laluan ini.

## Visi: Qwen menang dengan tiga, GLM menang masa

| Model | Kelulusan ketat | Purata rubrik | Median | p95 | Token output | Kos diperhatikan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 list |

Kelebihan kualiti Qwen adalah nyata tetapi sempit: tiga kelulusan ketat dan kurang sedikit daripada satu mata rubrik. Kelebihan latensi GLM lebih besar. Ia menjawab tangkapan skrin kira-kira tiga saat lebih awal pada median dan mengekalkan p95 di bawah median Qwen-tambah-setengah-saat.

Lengkung kesukaran menunjukkan dari mana perbezaan tiga kelulusan datang:

| Jalur kesukaran | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Mudah | 70% | **80%** |
| Asas | **85%** | 70% |
| Sederhana | 85% | 85% |
| Lanjut | 80% | 80% |
| Mencabar | **75%** | 65% |

Qwen lebih kuat di bahagian sukar dan jauh lebih baik pada skrin pengesahan: 5/5 kelulusan ketat berbanding 2/5 GLM. GLM menang pemahaman foto 5/5 kepada 4/5, OCR berbilang bahasa 3/5 kepada 2/5, dan hasil carian 5/5 kepada 4/5.

Pertindihan mereka mengungkap sesuatu. Kedua-duanya lulus 72 kes. Qwen sahaja lulus tujuh; GLM sahaja lulus empat; kedua-duanya gagal 17. Titik buta berkongsi adalah sama yang telah bertahan beberapa generasi model: **kedua-duanya mencatat 0/5 pada tindan modal dan 1/5 pada pengesahan borang**. Lebih parameter dan perhatian baharu tidak secara automatik membaiki ralat inline kecil yang dikaitkan dengan medan yang salah atau dialog yang penghalangnya mesti diterangkan dengan tepat.

## Perancangan teks: Qwen lebih cepat, GLM mengikuti petua lebih kerap

| Model | Panggilan alat | Nama ideal atau jawapan terminal | Ideal tepat | Pokok dahulu | Median | p95 | Kos diperhatikan |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 list |
| **Qwen3.8 Flash** | 97 + 3 prosa terminal | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Tiga respons prosa Qwen ialah soalan pengetahuan di mana tindakan terminal yang dijangka ialah `done`; melayan mereka sebagai jawapan terminal yang boleh diterima memberinya 36 hasil nama-ideal-atau-terminal. GLM memancarkan alat berstruktur pada setiap kes dan mencapai 41 nama alat kanonik.

Jumlah tepat yang rendah memerlukan berhati-hati yang sama seperti setiap artikel tindakan pertama yang kami terbitkan. Banyak terlepas ialah perbezaan hujah tidak berbahaya seperti garis miring akhir, had baca eksplisit, atau penyulitan URL yang setara. Yang lebih penting, kedua-dua model sering memilih `get_accessibility_tree` di mana petua deterministik mengharapkan klik serta-merta. GLM melakukannya 48 kali dan Qwen 54 kali. Dalam gelung pelayar langsung, membaca sebelum bertindak sering bijak; kekang ini mengukur kesesuaian penghantaran, bukan penyelesaian tugas akhir.

Perbezaan operasi yang lebih bersih ialah kelajuan. Median 2.55 saat Qwen adalah cemerlang untuk model multimodal 6B-aktif yang membawa prompt dan set alat WebBrain penuh. GLM lebih daripada dua kali lebih lambat pada teks, walaupun ia jauh lebih cepat pada laluan tangkapan skrin yang kami uji. Penjadualan penyedia, prapemprosesan visi, tingkah laku cache, dan arkitektur model semuanya menyumbang; “Flash” bukan satu kelas latensi sejagat.

## Senarai pendek Qwen bajet lama telah lapuk

Lima hari lalu, [perbandingan bajet Qwen enam model](/blog/qwen-budget-vision-openrouter) kami berakhir dengan Qwen3-VL-32B Instruct pada 69 kelulusan ketat dan Qwen3-VL-30B-A3B Instruct pada 68. Itu adalah hasil yang baik. Mereka telah pun dilampaui oleh dua model serbaguna yang juga mengendalikan perancangan teks yang serius, konteks sejuta token, input imej, dan input video.

| Model | Kelulusan visi | Purata rubrik | Purata latensi | Kos / 100 kes visi |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 list |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Pada harga promosi GLM semasa, model 320B-A18B yang lebih baharu adalah **lebih murah setiap token daripada setiap laluan Qwen dalam jadual bajet lama itu**, sambil mengalahkan skor kelulusan ketat terbaiknya dengan tujuh. Qwen3.8 Flash berkos kira-kira dua sen lebih setiap 100 tangkapan skrin berbanding specialist instruct lama, tetapi memperoleh sepuluh kelulusan tambahan melebihi pemimpin 32B dan menggantikan keputusan pembelian visi-sahaja dengan generalis multimodal moden.

Tiada lagi sebab yang baik untuk memilih terlebih dahulu laluan bajet Qwen3-VL arkhaik pada OpenRouter. Pengecualian adalah sempit dan boleh diukur: Qwen3-VL-30B-A3B kekal pemenang latensi pada 2.2 saat, dan Qwen3-VL-32B kekal pilihan dua sen mutlak. Jika milisaat atau sen terakhir itu adalah kekangan pengikat, kekalkan mereka. Untuk deployment ejen pelayar umum baharu, generasi Flash semasa memberi anda permukaan keupayaan yang lebih besar dan visi yang jauh lebih baik tanpa meninggalkan peringkat bajet.

## Yang mana satu anda patut panggil?

- **Default hosted tunggal terbaik:** Qwen3.8 Flash. Ia menang kualiti visi ketat, mempunyai lantai kes mencabar yang lebih kuat, dan median perancang teksnya kurang daripada separuh GLM.
- **Nilai terbaik semasa promosi pelancaran:** GLM-5.3 Flash. Ia sedikit ketinggalan pada kualiti visi tetapi lebih cepat pada tangkapan skrin, memancarkan alat pada setiap kes perancang, dan kini berkos separuh harga senarai yang dimaksudkan.
- **Pilihan selepas promosi:** layan mereka sebagai hampir sama pada harga token. Pilih Qwen untuk kadar kena visi dan latensi teks; pilih GLM untuk latensi tangkapan skrin dan kesesuaian laluan pertama kanonik yang sedikit lebih baik.
- **Setup WebBrain berpecah terbaik hari ini:** Qwen ialah perancang teks yang lebih cepat; GLM ialah sub-panggilan visi yang lebih cepat. WebBrain boleh mengkonfigurasi peranan itu secara berasingan jika latensi lebih penting daripada menggunakan satu ID model di mana-mana.

Pelajaran yang lebih besar adalah arkitektur. Metrik model kecil yang berguna bukan lagi nombor dalam nama model. Qwen membawa lebih seratus bilion parameter model utama sambil mengaktifkan enam bilion. GLM menyimpan 320 bilion sambil mengaktifkan lapan belas. Kedua-duanya boleh jauh lebih mampu daripada checkpoint bajet 8B dan 30B semalam tanpa menjadikan setiap token yang dijana merentas keseluruhan model.

Peringkat bajet bukan sekadar menjadi sedikit lebih baik. Ia menjadi jauh lebih besar, jauh lebih moden, dan—dalam kes sementara GLM—juga lebih murah.

## Hasil mentah

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Kekang penanda aras, tangkapan skrin, rubrik, dan fail hasil berada di [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) dan [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
