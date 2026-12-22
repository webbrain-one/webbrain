---
title: >
  Jev dan SafeSocial hadir di WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 menambahkan Jev untuk keputusan browser cepat yang opsional dan SafeSocial, pengklasifikasi gambar Instagram lokal buatan kami sendiri berukuran 13.6 MB. Hasil kami sengaja beragam: Jev tidak membuat beban kerja kami lebih cepat, sementara model SafeSocial yang jauh lebih kecil bekerja dengan baik untuk tugasnya yang sempit.
excerpt: >
  WebBrain 36.8.0 menambahkan dua fitur model kecil yang sangat berbeda. Jev adalah sidecar browser berupa pengklasifikasi plus LLM yang tidak menghasilkan percepatan berarti dalam pengujian kami. SafeSocial adalah pengklasifikasi lokal 13.6 MB buatan kami sendiri yang tersedia publik dan tampil mengejutkan bagus untuk penyaringan Instagram dari momen ke momen.
titleTag: >
  Jev dan SafeSocial di WebBrain 36.8.0 - Blog WebBrain
ogTitle: >
  Jev dan SafeSocial hadir di WebBrain 36.8.0
ogDescription: >
  Dua tambahan model kecil, dua hasil yang sangat berbeda: Jev tidak mempercepat beban kerja agen browser kami, sementara SafeSocial membuat filter Instagram lokal yang ringkas menjadi praktis.
twitterTitle: >
  Jev dan SafeSocial di WebBrain 36.8.0
twitterDescription: >
  Jev adalah sidecar pengklasifikasi plus LLM. SafeSocial adalah pengklasifikasi gambar Instagram lokal berukuran 13.6 MB. Kami merilis keduanya, dan cerita performanya tidak sama.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 merilis dua fitur opsional yang sama-sama memakai model kecil agar sistem yang lebih besar tetap fokus: **Jev** membantu memilih operasi browser, sementara **SafeSocial** mengklasifikasi gambar Instagram di perangkat Anda. Keduanya terdengar seperti variasi dari ide yang sama. Dalam praktiknya, keduanya memberi kami pelajaran berguna: model kecil bisa sangat baik ketika pertanyaannya sempit, tetapi menambahkannya ke loop browser umum tidak otomatis membuat loop itu lebih cepat.
---

## Dua model kecil, dua pekerjaan yang sangat berbeda

Judul untuk 36.8.0 mudah dirangkum: **Jev dan SafeSocial kini tersedia di WebBrain.** Cerita yang lebih menarik adalah bahwa keduanya menyelesaikan masalah yang hampir berlawanan.

Jev duduk di samping agen browser utama. Ia melihat tampilan halaman yang terbatas dan terstruktur, lalu dapat mengklasifikasi operasi berikutnya yang didukung: klik, isi, pilih, centang, gulir, tunggu, atau kemungkinan penyelesaian. Model yang lebih besar tetap tersedia untuk penalaran, input visual, kontrol yang tidak didukung, pembuatan teks, dan verifikasi. Dengan kata lain, Jev bukan otak pengganti. Ia adalah lapisan pengambilan keputusan cepat di sekelilingnya.

SafeSocial jauh lebih sempit. Ia melihat gambar Instagram atau poster video dan menjawab sekumpulan kecil pertanyaan klasifikasi: apakah ini terlihat seperti romansa dan kecemburuan, kemewahan dan status, perjalanan dan gaya hidup, FOMO sosial, atau kategori perbandingan sosial lain yang dipilih? Jika skor melewati ambang yang dikonfigurasi, WebBrain dapat mengaburkan, menyembunyikan, meredupkan, atau memperingatkan sebelum Anda memutuskan untuk menampilkan gambar tersebut.

Perbedaan itu penting. Sebuah pengklasifikasi tidak perlu memahami seluruh tugas jika batas keputusannya jelas. Bagi agen browser, biasanya perlu.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev berdiri di samping pengklasifikasi transformer yang jauh lebih besar dalam meme perbandingan yang humoristis" loading="lazy">
  <figcaption>Kadang pengklasifikasi kecil adalah alat yang tepat. Kadang halaman itu masih menjadi masalah agen browser.</figcaption>
</figure>

## Jev: pengklasifikasi plus LLM

Cara paling sederhana memahami integrasi Jev kami adalah **pengklasifikasi + LLM**.

Status browser diubah menjadi inventaris ringkas dari kontrol yang teramati. Jev mengklasifikasi operasi berikutnya dan, bila perlu, kontrol target dari inventaris itu. Jika operasi yang dipilih adalah mengisi sebuah kolom, model bahasa tetap menyiapkan nilai teksnya. Jika halaman membutuhkan pemahaman visual, iframe, canvas, unggah berkas, widget keyboard arbitrer, atau aksi di luar himpunan yang didukung, WebBrain kembali ke model utama. Target yang dipilih juga diikat ke status dokumen yang teramati dan diperiksa ulang sebelum eksekusi.

Susunan ini menarik karena satu alasan: sebagian besar langkah browser bukan penulisan bebas. Pada halaman yang stabil, “klik tombol yang terlihat ini” adalah pertanyaan yang jauh lebih kecil daripada “menalar atas transkrip browser, skema tool, dan tangkapan layar secara keseluruhan, lalu keluarkan pemanggilan tool yang valid.” Seorang spesialis dapat menjawab pertanyaan kecil itu dengan ruang keluaran yang lebih kecil.

Tetapi sidecar harus membayar keberadaannya sendiri. WebBrain tetap harus mengamati halaman, menyusun status terbatas, membuat permintaan Jev, memvalidasi hasilnya, dan memutuskan apakah model utama diperlukan. Pada alur kerja yang sering berganti halaman, meminta tangkapan layar, membutuhkan verifikasi, atau kembali ke model utama, langkah-langkah tambahan itu bisa mendominasi.

## Hasil performa yang jujur

Di sinilah pengalaman kami berbeda dari antusiasme terhadap integrasi Jev di komunitas.

Proyek [Browser Use Jev Ultrafast](https://github.com/browser-use/jev-ultrafast) melaporkan waktu tugas median 25% lebih rendah dalam perbandingan Google Flights yang kecil dan sepadan: dari 9.450 detik menjadi 7.092 detik. Mereka juga melaporkan penurunan besar pada panggilan protokol browser, dari median 1,092 menjadi 101. [Catatan performa](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) sangat jelas soal batasannya: enam kali jalan bergantian, satu tugas, satu profil Chrome, tiga pasangan, dan tidak ada klaim bahwa ini adalah benchmark agen yang luas. [Diskusi komunitas di X](https://x.com/Layton_Gott/status/2101031818413650111) menangkap janji dasar yang sama: Jev bisa membuat agen browser jauh lebih cepat ketika loop dibentuk di sekitar aksi terindeks dan model pembantu yang kecil.

Kami tidak mendapatkan peningkatan performa itu dari Jev di WebBrain.

Itu bukan klaim bahwa Jev lambat, atau bahwa hasil Browser Use salah. Itu laporan tentang beban kerja dan arsitektur kami. Di WebBrain, model utama sering harus menangani lebih dari sekadar pemilihan aksi yang bersih: tangkapan layar, interpretasi halaman, nilai yang bergantung pada tugas, gerbang keamanan, pemulihan halaman kedaluwarsa, bukti penyelesaian, dan situs yang tidak cocok dengan jalur kontrol terstruktur yang sempit. Jev berguna ketika ia dapat dengan yakin mengambil satu langkah kecil yang didukung. Ia kurang berguna ketika sistem sudah membayar biaya pengamatan dan tetap membutuhkan model utama segera setelahnya.

Jadi rekomendasi 36.8.0 saat ini bersahaja: aktifkan Jev jika Anda ingin bereksperimen dengan sidecar aksi cepat dan memiliki konfigurasi TypeSafe yang tersedia, tetapi jangan menyalakannya dengan mengharapkan pengganda kecepatan yang terjamin. Ukur tugas Anda sendiri. Hasilnya bisa berubah seiring membaiknya representasi status, kebijakan fallback, dan cakupan aksi.

## SafeSocial: model kecil yang cocok dengan pertanyaannya

SafeSocial punya cerita performa yang jauh lebih ramah karena pekerjaannya sengaja kecil.

  Ia adalah **pengklasifikasi gambar multilabel lokal yang opsional**, bukan penyedia chat. SafeSocial adalah model buatan kami sendiri: kami membangun pengklasifikasi pemicu untuk kasus penggunaan perbandingan sosial di WebBrain, lalu menerbitkannya di [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) agar proyek lain juga bisa memakainya. Mengaktifkannya mengunduh model EfficientNet-Lite0 berukuran 13.6 MB dari Hugging Face satu kali dan menyimpannya di browser. Klasifikasi gambar berjalan di perangkat. Fitur ini mati secara default, dan hanya bekerja pada gambar Instagram serta gambar sampul video.

  Ini pembeda penting dari checkpoint fitur privat. Integrasi browser adalah milik kami, tetapi model tersedia sebagai artefak mandiri. Jika Anda sedang membangun filter feed, ekstensi browser, alat analisis batch, atau eksperimen lokal-first lain, Anda tidak perlu mereproduksi UI WebBrain untuk mencoba pengklasifikasinya. Mulailah dengan [model SafeSocial publik](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), lalu buat keputusan Anda sendiri soal label, ambang, dan penyajiannya.

Kategori saat ini dirancang di sekitar pemicu perbandingan sosial:

- Romansa dan kecemburuan
- FOMO sosial
- Kemewahan dan status
- Perjalanan dan gaya hidup
- Perbandingan tubuh dan kecantikan
- Pencapaian dan keberhasilan
- Popularitas
- Eksklusivitas dan akses

Anda memilih kategori mana yang penting bagi Anda, menyesuaikan ambang skor, dan memilih apa yang terjadi saat cocok. Gambar yang difilter selalu bisa ditampilkan. Pengklasifikasi ini bukan jaminan keselamatan; skornya adalah estimasi model, dan fitur ini sengaja eksperimental.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Pengaturan SafeSocial WebBrain yang menampilkan pengklasifikasi gambar Instagram lokal opsional, kategori, dan ambang skor" loading="lazy">
  <figcaption>SafeSocial bersifat opt-in, dapat dikonfigurasi, dan lokal setelah unduhan model satu kali.</figcaption>
</figure>

Modelnya hanya sekitar 13.6 MB, tetapi bagian penting bukan ukuran berkasnya sendiri. Yang penting adalah bahwa model ini mengajukan pertanyaan dengan ruang jawaban yang kecil, tepat saat gambar masuk ke feed Anda. Ia tidak perlu menulis paragraf, menavigasi situs, menyimpulkan tujuan multi-langkah, atau memutuskan apakah sebuah tugas sudah selesai. Ia perlu menghasilkan label yang cukup berguna dengan cepat.

Untuk keputusan Instagram dari momen ke momen itu, pengklasifikasi sederhana ini terbukti mengejutkan efektif di tangan kami. Itulah jenis hasil yang kami inginkan dari fitur opsional: cukup kecil untuk diabaikan jika Anda tidak membutuhkannya, cukup lokal untuk menjaga klasifikasi tetap di perangkat Anda, dan cukup fokus sehingga kami bisa menjelaskan apa yang dilakukannya.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Feed Instagram dengan gambar yang dilembutkan oleh SafeSocial dan tombol Tampilkan gambar" loading="lazy">
  <figcaption>Ketika SafeSocial cocok dengan kategori yang dipilih, gambar dilembutkan dan bisa ditampilkan secara eksplisit.</figcaption>
</figure>

## Mengapa kontrasnya berguna

Jev dan SafeSocial sama-sama contoh dari satu naluri rekayasa yang luas: merutekan keputusan sempit ke model yang lebih kecil, alih-alih meminta model serbaguna melakukan segalanya.

Nalurinya sehat, tetapi ekonominya berbeda.

Pada SafeSocial, pengklasifikasi menggantikan keputusan yang jika tidak akan membutuhkan perhatian Anda. Ia berjalan di tepi feed, dengan sekumpulan label tetap dan model lokal yang cukup kecil untuk diunduh satu kali. Tidak perlu membangunkan LLM umum untuk setiap gambar.

Pada Jev, pengklasifikasi disisipkan ke dalam loop agen yang lebih besar. Ia bisa mengurangi beban pada model utama, tetapi juga menambahkan keputusan jarak jauh, jalur ekstraksi status, validasi, dan fallback. Ia menang ketika biaya-biaya itu lebih kecil daripada kerja penalaran yang ia hindari. Ia kalah, atau sekadar impas, ketika alur kerja didominasi oleh penalaran visual, perpindahan halaman, atau verifikasi.

Ini juga alasan mengapa “model kecil” bukan kategori performa dengan sendirinya. Pertanyaan yang tepat adalah:

1. Apa tepatnya batas keputusan itu?
2. Seberapa sering model kecil bisa menjawab tanpa fallback?
3. Apakah menyiapkan dan memvalidasi inputnya berbiaya lebih kecil daripada kerja yang ia gantikan?
4. Apa yang terjadi ketika ia tidak yakin?

SafeSocial punya jawaban jelas untuk keempatnya saat ini. Jev masih menjadi eksperimen aktif untuk beban kerja agen browser kami yang lebih luas.

## Apa yang diharapkan di 36.8.0

Kedua fitur bersifat opsional.

Gunakan Jev ketika Anda ingin menguji jalur browser pengklasifikasi-plus-LLM pada tugas Anda sendiri. Biarkan model utama tetap bertanggung jawab atas bagian yang membutuhkan penalaran, pemahaman visual, kontrol yang tidak didukung, dan pemeriksaan penyelesaian yang independen.

Gunakan SafeSocial ketika Anda ingin penyangga yang dapat dikonfigurasi terhadap tema perbandingan Instagram tertentu. Ia mulai dalam keadaan mati, mengunduh model kecilnya hanya ketika Anda menyiapkannya, mengklasifikasi secara lokal, dan membiarkan Anda menampilkan apa pun yang ia filter.

Pelajaran yang lebih besar dari rilis ini menyenangkan dan tidak glamor: kami merilis kedua fitur, mengukur keduanya secara jujur, dan mendapatkan dua jawaban berbeda. Jev mungkin menjadi lebih cepat untuk WebBrain ketika jalurnya menyempit dan lebih banyak loop browser bisa dilayani oleh keputusan terstruktur. SafeSocial sudah menunjukkan seberapa jauh pengklasifikasi sederhana yang fokus bisa melangkah ketika pertanyaannya cukup kecil.

Itu tempat yang bagus untuk memulai.

Tag: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
