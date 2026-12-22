---
title: >
  Dari 16K ke 50K Tangkapan Layar Browser: Fine-Tuning LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Bagaimana WebBrain mengubah model vision-language 450M milik Liquid AI menjadi spesialis browser menggunakan dataset pertama berisi 16,646 contoh yang ditinjau, dataset kedua berisi 50,000 contoh yang tertarget, LoRA, dan uji 100 kasus held-out.
excerpt: >
  Model 450M mentah memulai dari hampir nol pada kontrak browser ketat WebBrain. Dua putaran data membawanya ke 44/100 pada paket WebGPU yang diterapkan—di atas hasil LFM 3B dan masuk ke pita yang sama dengan model Qwen dan Gemma yang jauh lebih besar.
titleTag: >
  Fine-Tuning LFM2.5-VL-450M untuk Tugas Browser - Blog WebBrain
ogTitle: >
  Dari 16K ke 50K tangkapan layar: membangun WebBrain VL 2 450M
ogDescription: >
  Catatan yang dapat direproduksi tentang data, pelatihan LoRA, validasi, ekspor ONNX, dan benchmark browser di balik model vision WebGPU 450M milik WebBrain.
twitterTitle: >
  Kisah fine-tuning di balik WebBrain VL 2 450M
twitterDescription: >
  Model dasar: hampir nol kelulusan ketat. Dataset pertama: 30/100. Dataset 50K: 36/100 di PyTorch dan 44/100 di paket WebGPU yang diterapkan.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Hasil benchmark pertama cukup buruk sehingga berguna.** LFM2.5-VL-450M lepasan mampu memulihkan fragmen state browser, tetapi hampir tidak pernah memenuhi kontrak enam bagian tangkapan layar WebBrain yang presisi. Kami mempertahankan model yang kecil dan mengubah datanya. Putaran pelatihan pertama dengan target sekitar 20K menghasilkan 16,646 contoh yang diterima. Putaran kedua memperluas korpus menjadi tepat 50,000 tangkapan layar dan menyasar kegagalan yang tersisa. Hasil yang diterapkan kini meluluskan 44 dari 100 kasus held-out yang sama—dan berjalan di dalam browser melalui WebGPU.
---

## Mengapa memulai dengan LFM2.5-VL-450M?

Cara yang jelas untuk meningkatkan kualitas vision adalah menggunakan model yang lebih besar. Untuk fallback lokal WebBrain, jawaban itu tidak lengkap. Model harus dapat diunduh ke dalam ekstensi, muat berdampingan dengan beban kerja browser utama, menyimpan tangkapan layar di perangkat, dan berjalan pada implementasi WebGPU konsumen.

[LFM2.5-VL-450M dari Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) memberi kami bentuk awal yang berguna: checkpoint multimodal yang benar-benar kecil, arsitektur yang dapat diekspor untuk inferensi browser, dan keluarga model yang dirancang untuk diadaptasi. Checkpoint mentah belum bagus pada kontrak respons kami yang khusus. Itulah eksperimennya.

Targetnya sengaja sempit. Diberikan viewport browser 1280×720, hasilkan enam bagian untuk agen otomasi browser:

1. tujuan halaman dan tugas saat ini;
2. teks persis yang terlihat;
3. kontrol dan input yang dapat ditindaklanjuti;
4. sinyal state, pilihan, pemuatan, atau validasi;
5. penghalang seperti modal, lapisan persetujuan, dan tantangan keamanan;
6. hal yang tidak diketahui, teks yang tidak terbaca, dan ketidakpastian.

Tujuannya bukan mengajarkan seluruh computer vision kepada model 450M, melainkan membuatnya jauh lebih baik pada satu panggilan produksi ini.

## Gerbang evaluasi yang tidak berubah

Kami membekukan rangkaian 100 kasus sebelum memilih checkpoint final. Rangkaian itu mencakup layar autentikasi, hasil pencarian, checkout, validasi, modal, pesan toast, state pemuatan, spanduk persetujuan, dashboard, grafik, tabel, email, kanban, kalender, peta, foto, OCR multibahasa, oklusi, tantangan keamanan, dan kalibrasi ketidakpastian.

[Rangkaian ini publik di GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Gambar pelatihan dan validasi diperiksa terhadap tumpang tindih persis dan perseptual dengan 100 kasus tersebut. Benchmark dijalankan hanya setelah pemilihan checkpoint; ia tidak digunakan sebagai loss pelatihan atau oracle early stopping.

Pemisahan itu penting. Tanpa itu, "44/100" bisa sekadar berarti model menghafal uji rilis kami.

## Putaran pertama: target 20K, 16,646 contoh diterima

Korpus pertama direncanakan sebagai dataset GUI browser sekitar 20K. Pemeriksaan lisensi, deduplikasi, validasi struktural, dan peninjauan label menyisakan **16,646 baris yang diterima**:

| Sumber | Baris diterima | Peran |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Tata letak dan teks halaman web yang luas |
| Farama Foundation MiniWoB++ | 4,592 | Tugas dan kontrol browser yang ringkas |
| docling-project/ScreenParse | 2,493 | Penguraian layar dan struktur GUI |
| **Total** | **16,646** | Korpus pelatihan beku pertama |

Setiap tangkapan layar dipasangkan dengan system prompt produksi WebBrain dan respons guru enam bagian. Respons itu sama pentingnya dengan gambar: model bisa mengenali layar login namun tetap gagal di WebBrain jika mengarang label, melewatkan penghalang, atau mengabaikan bagian yang disyaratkan.

Fine-tune LoRA pertama ini menggeser hasil lini rilis dari **0/100 kelulusan ketat dan rubrik rata-rata 4.17%** menjadi **30/100 dan 70.06%** pada jalur evaluasi PyTorch/Transformers yang sama. Itu belum siap produksi, tetapi membuktikan bahwa basis kecil memiliki kapasitas spesifik tugas yang substansial.

## Putaran kedua: pertahankan baris yang berguna, sasar kegagalannya

Korpus 50K tidak membuang putaran pertama. Ia mempertahankan 16,646 contoh yang ditinjau dan menambahkan **33,354 tangkapan layar GUI browser yang tertarget**, menghasilkan tepat 50,000 baris unik:

| Komponen | Baris |
| --- | ---: |
| Korpus putaran pertama yang ditinjau | 16,646 |
| Korpus sintetis GUI browser yang tertarget | 33,354 |
| **Total** | **50,000** |

"Sintetis" di sini tidak berarti generator gambar melukis situs web secara kira-kira. Kami menghasilkan antarmuka browser HTML/CSS yang terkontrol dan merendernya sebagai tangkapan layar di browser sungguhan. Itu memberi kami pengetahuan presisi tentang label, state, penghalang, kontrol yang dinonaktifkan, overlay, kontras, dan string multibahasa yang hadir di setiap adegan.

Campuran yang tertarget berkonsentrasi pada mode kegagalan yang terungkap oleh putaran pertama: 8,000 contoh OCR multibahasa, 4,500 formulir, 3,500 state modal dan persetujuan, 3,500 tabel, 2,500 adegan autentikasi, 2,500 state pemuatan, 2,500 dashboard, 2,500 kalender, 1,500 contoh oklusi dan kontras, ditambah observasi browser umum.

Label guru dihasilkan terutama oleh `qwen/qwen3.6-35b-a3b`, dengan 366 label diterima dari varian Q4 lokal. Filter struktural dan grounding menolak keluaran yang tidak valid, tetapi label guru masih bisa mengandung kesalahan OCR atau halusinasi; kartu dataset mengatakannya secara eksplisit.

Pembagian final berisi **46,879 baris pelatihan dan 3,121 baris validasi**, dikelompokkan berdasarkan tugas/situs dan dide-duplikasi berdasarkan identitas gambar.

[Dataset 50K dipublikasikan di Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), dengan provenance per baris, metadata pembagian, identifikator guru, dan pemeriksaan kebocoran yang terdokumentasi di kartu datasetnya.

## Melatih kurang dari satu persen model

Putaran kedua menggunakan fine-tuning LoRA tersupervisi pada satu RTX 4090 dengan VRAM 24 GB:

| Pengaturan | Nilai |
| --- | --- |
| Checkpoint dasar | LiquidAI/LFM2.5-VL-450M |
| Total parameter | 452,847,616 |
| Parameter LoRA yang dapat dilatih | 4,128,768, sekitar 0.91% |
| Konfigurasi LoRA | rank 16, alpha 32, dropout 0.05 |
| Ukuran batch efektif | 16 |
| Presisi | BF16 |
| Panjang pelatihan | satu epoch, 2,929 langkah |
| Puncak VRAM | 23,272 MiB |

Loss validasi terus membaik sampai akhir. Evaluator pascapelatihan deterministik mengukur 0.326301 pada langkah 2,500 dan 0.324976 pada langkah 2,929, jadi kami memilih checkpoint final alih-alih berhenti lebih awal.

Hanya adapter-nya yang kecil. Setelah digabungkan, model yang dirilis tetap berada di kelas 453M parameter yang sama seperti basisnya; menambah lebih banyak contoh pelatihan mengubah bobot, bukan jumlah parameter.

## Apa yang berubah di kedua putaran

Perbandingan lini yang paling bersih menggunakan evaluator PyTorch/Transformers yang sama:

| Checkpoint | Contoh pelatihan | Kelulusan ketat | Rubrik rata-rata | Galat |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M lepasan | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

Putaran data pertama menghasilkan peningkatan dramatis. Putaran kedua menghasilkan perbaikan yang lebih kecil tetapi nyata pada rangkaian held-out yang sama: enam kelulusan penuh tambahan dan 4.93 poin rubrik rata-rata. Itu kurva fine-tuning yang lazim. Setelah model kecil mempelajari tugas secara luas dan tata bahasa keluarannya, lebih banyak data sebagian besar memperbaiki kasus tepi yang sulit, bukan menciptakan kembali lompatan pertama.

[Benchmark model kecil](/blog/tiny-vision-models-qwen38-reference/) sebelumnya melaporkan checkpoint 450M mentah pada 1/100 dan 21.6% melalui MLX. Itu tumpukan inferensi dan decoding yang berbeda dari baris PyTorch lini rilis di atas, jadi kami tidak mengurangkan satu angka dengan angka lainnya. Kedua pengukuran menceritakan kisah praktis yang sama: model tanpa fine-tuning jauh di bawah checkpoint khusus browser.

## Hasil WebGPU yang diterapkan

Kesuksesan pelatihan tidak cukup jika ekspor ke browser runtuh. Kami menggabungkan adapter, mengekspor model ke ONNX, mempertahankan embeddings dan vision encoder dalam FP16 untuk menjaga detail teks kecil dan GUI, dan mengkuantisasi decoder yang digabungkan ke Q4 simetris.

Paket yang diterapkan lulus uji asap Transformers.js/WebGPU yang sungguhan dan menghasilkan hasil gerbang rilis ini:

| Penerapan | Kelulusan ketat | Rubrik rata-rata | Penyelesaian enam bagian | Galat |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Hasil kelulusan ketat untuk webbrain-vl-2, tiga ukuran Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Baris WebGPU yang diterapkan ditampilkan berdampingan dengan hasil benchmark model ringkas yang sama yang digunakan dalam perbandingan kami yang diperluas.*

Kuantisasi biasanya tidak menjanjikan kualitas lebih tinggi. Generasi autoregresif dapat bergeser seiring format numerik, kernel runtime, dan perilaku decoding, dan dalam rangkaian ini pergeseran itu kebetulan melewati lebih banyak ambang ketat. Kami memublikasikan kedua baris alih-alih berpura-pura satu runtime adalah properti universal dari checkpoint.

[Model gabungan](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) dan [paket ONNX siap WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) keduanya tersedia di Hugging Face.

## Spesialis 450M versus model yang jauh lebih besar

Model 450M yang di-fine-tune melakukan sesuatu yang tidak diprediksi oleh ukuran mentahnya. Hasil 44/100 yang diterapkan berada di pita kelulusan ketat yang sama dengan Qwen 3.5 2B pada 39/100 dan Gemma 4 E4B pada 41/100. Qwen dan Gemma mempertahankan skor rubrik rata-rata yang lebih tinggi, jadi klaim yang tepat adalah kesetaraan spesifik tugas, bukan keunggulan universal.

![Diagram sebar performa versus parameter untuk webbrain-vl-2, Qwen 3.5, gemma4-e4b, dan lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Dengan parameter di sumbu X dan kelulusan ketat di sumbu Y, model 450M khusus browser duduk terpisah di kiri atas. Gemma E4B ditampilkan pada kelas efektif 4B-nya.*

Hasil terhadap LFM2.5-VL-3B lebih dramatis. Jalannya 3B MLX mencetak 0/100 kelulusan ketat dan rubrik rata-rata 7.76% karena berulang kali mengabaikan kontrak enam bagian bernomor yang disyaratkan. WebBrain V2 mengikuti kontrak itu jauh lebih andal dan mencetak 44/100 meskipun memiliki sekitar seperujuh jumlah parameter.

Itu **tidak** membuktikan bahwa 450M umumnya model vision yang lebih kuat daripada LFM 3B. Itu membuktikan sesuatu yang lebih berguna untuk rekayasa produk: di bawah prompt observasi browser dan penilai yang presisi milik WebBrain, spesialis yang lebih kecil jauh lebih efektif daripada checkpoint lepasan yang lebih besar.

Apresiasi untuk Liquid AI. Fine-tuning hanya bisa mengungkap kapasitas dan kemampuan adaptasi yang memang ada di fondasinya. LFM2.5-VL-450M memberi kami cukup dari keduanya untuk membangun spesialis browser yang berguna tanpa mengubah ekstensi menjadi perangkat inferensi multi-gigabita.

## Tumpukan WebBrain yang jauh lebih murah

WebBrain dapat memisahkan perencanaan dan vision alih-alih membayar API multimodal untuk setiap giliran:

1. Jalankan loop utama teks-dan-alat melalui perencana hosting murah seperti [Poolside Laguna S 2.1 di OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Rutekan sebagian kecil panggilan yang benar-benar membutuhkan piksel ke WebBrain VL 2 450M secara lokal melalui WebGPU.
3. Tetap perkuat observasi berdampak tinggi dengan DOM, aksesibilitas, dan state bawaan browser.

Ekonominya menarik. Replay perencana Laguna S high-reasoning 100 kasus yang kami simpan melaporkan **$0.0227**, sementara replay perencana GPT-5.6 Luna Pro 100 kasus yang terpisah melaporkan **$0.228**—sekitar sepuluh kali lipat. Pengujian itu menggunakan revisi benchmark yang berbeda dan tidak boleh diperlakukan sebagai perbandingan penagihan yang terkontrol, tetapi keduanya menunjukkan skala tingkatan anggaran yang tersedia. Harga OpenRouter dan perilaku cache juga dapat berubah.

Sisi vision lokal tidak menambah tagihan token gambar jarak jauh setelah unduhan model. Itu membuat wajar menjalankan WebBrain dengan API teks-saja yang murah dan fallback tangkapan layar lokal yang privat dengan biaya perencana teramati kira-kira satu orde besaran lebih rendah daripada rute hosting yang sudah ekonomis seperti Luna, tanpa melepaskan pemulihan visual sepenuhnya.

Jika Anda dapat menjalankan model multimodal lokal yang kuat atau lebih menyukai API vision frontier, pilihan-pilihan itu tetap sangat baik. Poinnya adalah bahwa pilihan itu bukan lagi satu-satunya cara yang koheren untuk memberi agen browser mata.

## Apa yang diajarkan eksperimen ini

Parameter yang lebih besar adalah prior tujuan umum yang kuat. Data yang lebih baik adalah prior spesifik produk yang kuat.

Model 450M lepasan tidak cukup bagus untuk kontrak tangkapan layar WebBrain. 16,646 contoh diterima pertama mengajarkannya tugas itu. Korpus 50K memperluas state browser yang sulit dan memperbaiki hasil held-out lagi. Ekspor ONNX mempertahankan—dan dalam jalannya rilis ini sedikit memperbaiki—perilaku pada runtime yang benar-benar akan dijalankan pengguna.

Itulah kekuatan fine-tuning: bukan membuat 450M setara secara universal dengan 4B, melainkan membuat 450M sangat bagus pada pekerjaan presisi yang dibutuhkan sistem Anda.

Tag: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
