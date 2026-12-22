---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: tier multimodal budget baru saja direset
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Kami menguji Qwen3.8 Flash dan GLM-5.3 Flash pada 400 kasus browser-agent WebBrain. Keduanya adalah MoE multimodal raksasa dengan jalur aktif kecil, konteks sejuta token, dan harga daftar yang nyaris identik. Qwen menang dalam visi; GLM menang dalam biaya selama diskon peluncuran sementara.
excerpt: >
  Qwen3.8 Flash mencapai 79 kelulusan visi ketat dan median perencana 2.55 detik. GLM-5.3 Flash berada di 76 kelulusan visi, lebih sering mengikuti rute pertama kanonik, dan hanya berharga setengah selama promosi peluncuran 50%-nya berlangsung.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark browser - Blog WebBrain
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 tes browser-agent
ogDescription: >
  Dua MoE multimodal baru, 400 kasus WebBrain, nol error akhir. Qwen menang kualitas visi dan kecepatan teks; GLM menang biaya promosi dan latensi visi.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: tier budget baru saja direset
twitterDescription: >
  Qwen: visi 79/100 dan median perencana 2.55 dtk. GLM: visi 76/100 dan keunggulan harga 50% sementara. Arsitektur, harga, dan hasil WebBrain lengkap.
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
  **Dua rilis yang tiba dalam hitungan jam membuat daftar pendek multimodal budget lama terlihat kuno.** Qwen3.8 Flash dan GLM-5.3 Flash bukan model mungil. Keduanya adalah sistem sparse raksasa yang hanya mengeksekusi sebagian kecil bobotnya untuk setiap token, menerima teks, gambar, dan video, serta menampilkan jendela konteks sekitar sejuta token. Di OpenRouter, harga token normal mereka hampir identik. Kami mengarahkan keduanya melalui suite perencana teks 100 kasus dan suite visi produksi 100 kasus WebBrain: **400 hasil kasus akhir, nol error**. Qwen menang kualitas visi dan kecepatan teks. GLM mengikuti petunjuk tindakan pertama kanonik kami lebih sering, menjawab tangkapan layar lebih cepat, dan lebih murah hanya karena harga peluncurannya dipotong setengah sementara waktu.
---

## Putusan singkat

Keduanya adalah backend satu model yang kredibel untuk browser agent. Tidak ada yang berperilaku seperti checkpoint murahan.

| Model | Perencana teks | Visi browser | Alasan terbaik memilihnya |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 panggilan tool + 3 jawaban prosa terminal; median 2.55s | **79 kelulusan ketat**, rubrik rata-rata **94.8%** | Visi keseluruhan lebih baik dan perencanaan teks jauh lebih cepat |
| **GLM-5.3 Flash** | **100 panggilan tool**; lebih banyak rute pertama kanonik | 76 kelulusan ketat, rubrik rata-rata 93.8%; **median 5.49s** | Tangkapan layar lebih cepat dan harga promosi yang luar biasa |

Kata penting dalam harga adalah **promosional**. Pada 27 Agustus 2026, [OpenRouter mencantumkan GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) pada **$0.075 per juta token input dan $0.25 per juta token output**. Itu diskon 50% sementara yang dijadwalkan hingga 9 September 2026. Harga daftar yang dimaksud adalah $0.15/$0.50, hampir sama dengan [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) pada $0.16/$0.47.

Jadi GLM pada dasarnya bukan model setengah harga di samping Qwen. Ia model dengan harga serupa yang kini memakai stiker peluncuran setengah harga.

## Dua cara berbeda membuat model raksasa jadi murah

"Flash" dulu menyiratkan checkpoint dense kecil atau saudara hasil distilasi agresif. Kedua rilis ini mengambil rute yang lebih menarik: pertahankan kolam kapasitas besar, lalu buat komputasi aktif per token jauh lebih kecil.

| Model | Arsitektur bahasa yang diungkap | Aktif per token | Layer | Desain konteks panjang | Konteks OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | Model utama 125B, plus embedding n-gram 51B dan kepala prediksi multi-token 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE sparse 320B | **18B** | 45 | attention linear + attention sparse + IndexPool | 1,310,720 diiklankan; rute provider mentok di sekitar 1M |

Angka-angka total itu butuh konteks. "6B aktif" tidak berarti Qwen adalah unduhan 6B, dan "18B aktif" tidak membuat GLM jadi checkpoint 18B seukuran konsumen. Bobotnya tetap besar. Yang mengecil adalah **jalur panas**: parameter dan kerja attention yang disentuh saat menghasilkan setiap token. Itulah yang membuat inferensi hosted murah dan yang membuat deployment lokal tidak konvensional—meng-offload kapasitas dingin sambil menjaga jalur aktif tetap cepat—menjadi menarik.

### Qwen: 6B aktif, dengan memori dipindah keluar dari jalur panas

Rute `qwen/qwen3.8-flash` produksi didasarkan pada rilis open [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), dengan fitur produksi seperti konteks 1M default dan tool bawaan. Qwen menyebut Flash-Next pratinjau awal dari arsitektur di balik Qwen4.

48 layer-nya mengulang pola 3:1: tiga layer Gated DeltaNet diikuti satu layer Qwen Sparse Attention, dengan blok MoE setelah keduanya. DeltaNet memampatkan riwayat berjalan ke keadaan berukuran tetap; attention sparse secara berkala mengambil informasi presisi dari konteks yang lebih luas. Hanya 6B dari 125B parameter model utama teraktivasi per token.

Ide yang lebih aneh adalah **tabel embedding n-gram 51B parameter** tambahan. Qwen menyimpan pola frasa pendek yang berguna dalam struktur lookup besar yang murah diindeks dan lebih mudah di-offload daripada komputasi transformer biasa. Kapasitas bertambah tanpa memaksa setiap parameter melewati akselerator di setiap token. Ini bukan model kecil. Ini model besar yang dirancang agar sebagian besar ukurannya senyap secara komputasi.

### GLM: jalur aktif lebih besar, tapi separuh layer leluhurnya

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) adalah model multimodal native pertama dalam keluarga GLM-5. Ia punya 320B parameter total, 18B aktif per token, dan 45 layer. Z.ai membandingkannya dengan GLM-4.5 yang punya total 355B, 32B aktif, dan 92 layer: kapasitas tersimpan serupa, parameter aktif hampir separuh, dan kedalaman kira-kira separuh.

GLM juga mencampur attention linear dan sparse. Attention linear mempertahankan keadaan lokal secara murah; attention sparse menjangkau kembali konteks global. IndexPool mengurangi memori dan latensi indexer sparse itu sendiri dengan mem-pool kuncinya, sementara Manifold-Constrained Hyper-Connections memperlebar jalur residual tanpa membayar penalti penskalaan biasa. [Z.ai melaporkan](https://z.ai/blog/glm-5.3-flash) komputasi attention 3× lebih sedikit dan cache KV rata-rata 4.4× lebih kecil dibanding GLM-5.3 penuh.

Kedua arsitektur bermuara pada proposisi produk yang sama: pertahankan kapasitas total yang cukup untuk pekerjaan coding, agent, dan visual modern, tapi berhenti membayar harga model dense untuk menggunakannya.

## Harga OpenRouter: nyaris setara setelah obral

Harga OpenRouter per juta token pada 27 Agustus:

| Model | Input sekarang | Output sekarang | Baca cache sekarang | Input normal/daftar | Output normal/daftar |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Pada harga daftar, input GLM enam persen lebih murah dan outputnya enam persen lebih mahal. Untuk sebagian besar workload nyata, itu pita harga yang sama. Jarak dua-berbanding-satu saat ini adalah promosi peluncuran, bukan hukum arsitektural; keputusan anggaran yang dibuat dari kolom diskon harus menyertakan tanggal kedaluwarsa.

Run kami juga menunjukkan mengapa tarif daftar bukan seluruh tagihan. Kedua run teks melaporkan lebih dari 2.4M token prompt ter-cache karena prompt sistem dan skema tool WebBrain berulang. Qwen memancarkan lebih sedikit token completion perencana teks, sementara dua run visi memancarkan jumlah yang hampir persis sama. Campuran workload yang tepat menentukan harga daftar yang hampir identik mana yang lebih murah.

## Yang kami jalankan

Kedua ID model dilayani melalui akun OpenRouter yang sama pada 27 Agustus 2026.

**Run LLM reguler** menggunakan korpus tindakan pertama Chrome 100 kasus WebBrain di tier Full: prompt Act/Ask saat ini, skema tool kompatibel OpenAI native, temperatur 0.15, dan tanpa override reasoning-effort. Ia menangkap satu respons dan tidak menjalankan tool. `idealFirstToolCall` kanonik adalah petunjuk routing deterministik, bukan nilai keberhasilan end-to-end penuh; model yang dengan aman membaca accessibility tree sebelum mengklik bisa meleset dari petunjuk dan tetap menuntaskan tugas live dengan benar.

**Run visi** menggunakan 100 tangkapan layar browser WebBrain dan kontrak visi produksi yang tepat: prompt enam bagian yang dikirim, temperatur 0, maksimum 800 token, pemeriksaan fakta berbobot, dan gating fakta kritis. Kelulusan ketat membutuhkan cukup bukti berbobot dan setiap fakta kritis.

Dua permintaan teks Qwen dan dua permintaan visi Qwen terkena batas laju 429 upstream sementara. Keempatnya berhasil saat percobaan ulang. Setiap file kasus akhir lengkap, dan tidak ada API key yang disimpan dalam hasil.

Kami tidak menyertakan suite pemulihan multi-turn 100 kasus terpisah dalam lintasan ini.

## Visi: Qwen menang tiga, GLM menang waktu

| Model | Kelulusan ketat | Rubrik rata-rata | Median | p95 | Token output | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 daftar |

Keunggulan kualitas Qwen nyata tapi sempit: tiga kelulusan ketat dan kurang dari satu poin rubrik. Keunggulan latensi GLM lebih besar. Ia menjawab tangkapan layar sekitar tiga detik lebih cepat di median dan menjaga p95 di bawah median Qwen plus setengah detik.

Kurva kesulitan menunjukkan dari mana perbedaan tiga kelulusan itu datang:

| Pita kesulitan | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Easy | 70% | **80%** |
| Basic | **85%** | 70% |
| Intermediate | 85% | 85% |
| Advanced | 80% | 80% |
| Challenging | **75%** | 65% |

Qwen lebih kuat di sisi sulit dan jauh lebih baik di layar autentikasi: 5/5 kelulusan ketat melawan 2/5 milik GLM. GLM menang pemahaman foto 5/5 lawan 4/5, OCR multibahasa 3/5 lawan 2/5, dan hasil pencarian 5/5 lawan 4/5.

Tumpang tindih mereka berbicara banyak. Keduanya lulus 72 kasus. Hanya Qwen lulus tujuh; hanya GLM lulus empat; keduanya gagal 17. Titik buta yang sama adalah titik buta yang telah bertahan di beberapa generasi model: **keduanya mencetak 0/5 pada overlay modal dan 1/5 pada validasi formulir**. Parameter lebih banyak dan attention lebih baru tidak otomatis memperbaiki error inline kecil yang dikaitkan dengan field yang salah atau dialog yang blockernya harus dideskripsikan secara presisi.

## Perencanaan teks: Qwen lebih cepat, GLM lebih sering mengikuti petunjuk

| Model | Panggilan tool | Nama ideal atau jawaban terminal | Tepat ideal | Tree dulu | Median | p95 | Biaya teramati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 daftar |
| **Qwen3.8 Flash** | 97 + 3 prosa terminal | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Tiga respons prosa Qwen adalah pertanyaan pengetahuan di mana aksi terminal yang diharapkan adalah `done`; memperlakukannya sebagai jawaban terminal yang dapat diterima memberinya 36 hasil nama ideal atau terminal. GLM memancarkan tool terstruktur di setiap kasus dan mencapai 41 nama tool kanonik.

Total exact yang rendah membutuhkan kehati-hatian yang sama seperti setiap artikel tindakan pertama yang kami terbitkan. Banyak meleset adalah perbedaan argumen yang tidak berbahaya seperti garis miring di akhir, batas baca eksplisit, atau encoding URL yang setara. Yang lebih penting, kedua model sering memilih `get_accessibility_tree` di tempat petunjuk deterministik mengharapkan klik langsung. GLM melakukannya 48 kali dan Qwen 54 kali. Dalam loop browser live, membaca sebelum bertindak sering bijaksana; harness ini mengukur kepatuhan dispatch, bukan penyelesaian tugas akhir.

Pembedaan operasional yang lebih bersih adalah kecepatan. Median 2.55 detik Qwen sangat bagus untuk model multimodal 6B-aktif yang membawa prompt dan set tool WebBrain penuh. GLM lebih dari dua kali lebih lambat dalam teks, meski jauh lebih cepat di rute tangkapan layar yang kami uji. Penjadwalan provider, prapemrosesan visi, perilaku cache, dan arsitektur model semuanya berkontribusi; "Flash" bukan satu kelas latensi universal.

## Daftar pendek Qwen budget lama sudah usang

Lima hari lalu, [perbandingan budget Qwen enam model](/blog/qwen-budget-vision-openrouter) kami berakhir dengan Qwen3-VL-32B Instruct di 69 kelulusan ketat dan Qwen3-VL-30B-A3B Instruct di 68. Itu hasil yang bagus. Hasil itu sudah dilampaui oleh dua model serbaguna yang juga menangani perencanaan teks serius, konteks sejuta token, input gambar, dan input video.

| Model | Kelulusan visi | Rubrik rata-rata | Latensi rata-rata | Biaya / 100 kasus visi |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 daftar |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Pada harga promosi GLM saat ini, model 320B-A18B yang lebih baru **lebih murah per token daripada setiap rute Qwen di tabel budget lama itu**, sekaligus melampaui skor kelulusan ketat terbaiknya dengan tujuh. Qwen3.8 Flash biaya sekitar dua sen lebih per 100 tangkapan layar dibanding spesialis instruct lama, tapi membeli sepuluh kelulusan tambahan atas pemimpin 32B dan menggantikan keputusan pembelian khusus visi dengan generalis multimodal modern.

Tidak ada lagi alasan bagus untuk pertama-tama meraih rute Qwen3-VL budget archaic di OpenRouter. Pengecualiannya sempit dan terukur: Qwen3-VL-30B-A3B tetap pemenang latensi di 2.2 detik, dan Qwen3-VL-32B tetap opsi dua sen mutlak. Jika milidetik atau sen terakhir itu adalah kendala pengikat, pertahankan. Untuk deployment browser-agent serbaguna baru, generasi Flash saat ini memberi permukaan kapabilitas lebih besar dan visi yang secara material lebih baik tanpa meninggalkan tier budget.

## Yang mana harus Anda panggil?

- **Default hosted satu model terbaik:** Qwen3.8 Flash. Ia menang kualitas visi ketat, punya lantai kasus challenging yang lebih kuat, dan median perencana teksnya kurang dari setengah GLM.
- **Nilai terbaik selama promosi peluncuran:** GLM-5.3 Flash. Sedikit tertinggal di kualitas visi tapi lebih cepat di tangkapan layar, memancarkan tool di setiap kasus perencana, dan kini berharga setengah dari tarif daftar yang dimaksud.
- **Pilihan terbaik setelah promosi:** perlakukan mereka setara dalam harga token. Pilih Qwen untuk tingkat kena visi dan latensi teks; pilih GLM untuk latensi tangkapan layar dan kepatuhan rute pertama kanonik yang sedikit lebih baik.
- **Setup WebBrain split terbaik hari ini:** Qwen adalah perencana teks lebih cepat; GLM adalah sub-panggilan visi lebih cepat. WebBrain dapat mengonfigurasi peran-peran itu terpisah jika latensi lebih penting daripada memakai satu ID model di mana-mana.

Pelajaran yang lebih besar bersifat arsitektural. Metrik model kecil yang berguna bukan lagi angka di nama model. Qwen membawa lebih dari seratus miliar parameter model utama sambil mengaktivasi enam miliar. GLM menyimpan 320 miliar sambil mengaktivasi delapan belas. Keduanya bisa jauh lebih mampu daripada checkpoint budget 8B dan 30B kemarin tanpa membuat setiap token yang dihasilkan melintasi seluruh model.

Tier budget tidak sekadar membaik sedikit. Ia jadi jauh lebih besar, jauh lebih modern, dan—dalam kasus sementara GLM—bahkan lebih murah.

## Hasil mentah

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Harness benchmark, tangkapan layar, rubrik, dan file hasil berada di [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) dan [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tag: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
