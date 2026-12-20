---
title: Ada yang baru di 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Telusuri enam perubahan di WebBrain 53.0.0 untuk Chrome dan Firefox, mulai dari memeriksa kutipan di halaman hingga menandai tangkapan layar dan menggunakan ulang prompt.
excerpt: Bandingkan layar lama dan baru untuk tindakan halaman, terjemahan, navigasi PDF, penandaan tangkapan layar, prompt tersimpan, dan unduhan video.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Telusuri enam perubahan di WebBrain untuk Chrome dan Firefox. Pilih tangkapan layar untuk melihat kedua versi berdampingan.
---

<section id="extension" class="grid" aria-label="Perubahan pada ekstensi">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Tindakan halaman</h2>
      <p class="origin">Panel samping · Di sebelah Riwayat</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Bilah alat chat dengan Riwayat dan Chat baru" loading="lazy">
      <figcaption>Saran halaman dulu hilang begitu percakapan dimulai.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Menu tindakan halaman terbuka di atas chat">
      <figcaption><h3>Buka menunya</h3><p>Klik ikon halaman di sebelah Riwayat untuk kembali ke alat untuk halaman ini tanpa meninggalkan chat Anda.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Tampilkan di halaman di bawah jawaban berkutip" loading="lazy">
      <figcaption><h3>Cari kutipan</h3><p>Pilih Tampilkan di halaman di bawah sebuah jawaban untuk menemukan redaksi persisnya dalam dokumen asli.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Kalimat yang cocok dan tombol Periksa klaim ini" loading="lazy">
      <figcaption><h3>Periksa sebuah klaim</h3><p>Pilih bagian yang cocok untuk membacanya dalam konteks. Gunakan Periksa klaim ini untuk bertanya tentang bukti di balik sebuah jawaban.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Dua bagian tersimpan yang dipilih untuk dibandingkan" loading="lazy">
      <figcaption><h3>Bandingkan bagian</h3><p>Simpan satu bagian dari setiap situs. Di Pilihan tersimpan, pilih dua hingga enam lalu tanyakan apa yang berbeda. Hanya kutipan terpilih dan detail sumbernya yang masuk ke perbandingan.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Pemberhentian pertama dalam tur terpandu sebuah halaman" loading="lazy">
      <figcaption><h3>Baca per bagian</h3><p>Pilih Bimbing saya melalui halaman ini untuk berpindah antar judul atau halaman PDF. Berhenti di bagian mana pun untuk menanyakannya.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Pratinjau dengan alamat tujuan dan teks di sekitarnya" loading="lazy">
      <figcaption><h3>Pratinjau sebuah tautan</h3><p>Lihat ke mana tautan mengarah dan baca teks di sekitarnya sebelum memutuskan mengikutinya.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Area terpilih grafik lalu lintas siap ditinjau" loading="lazy">
      <figcaption><h3>Jelaskan sebuah area</h3><p>Gambar kotak di sekitar grafik atau diagram. Tinjau potongannya di draf Anda sebelum mengirimnya ke model yang mendukung gambar.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Menu seleksi lama tanpa Salin dan simpan" loading="lazy">
      <figcaption>Menu seleksi dulu menawarkan pertanyaan dan penulisan ulang. Menyimpan kutipan beserta sumbernya butuh langkah terpisah.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Menu salin dan simpan untuk bagian terpilih" loading="lazy">
      <figcaption><h3>Salin beserta sumber</h3><p>Pilih teks lalu buka Lainnya → Salin & simpan. Simpan kutipan beserta sumbernya, salin Markdown, atau simpan di perangkat ini.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Terjemahan dan penulisan</h2>
      <p class="origin">Pilih teks · Terjemahkan atau Koreksi</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Kartu terjemahan lama menampilkan satu hasil" loading="lazy">
      <figcaption>Kartu itu menampilkan satu terjemahan dan kolom untuk pertanyaan lanjutan.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Dua terjemahan bahasa Inggris dengan catatan pemakaian">
      <figcaption><h3>Alternatif</h3><p>Mana yang lebih pas, "atmosphere" atau "mood"? Pilih Alternatif untuk melihat terjemahan yang berbeda dan kapan memakai masing-masing.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Terjemahan standar dengan menu Gaya" loading="lazy">
      <figcaption><h3>Terjemahan standar</h3><p>Pilih bahasa dan gaya, lalu salin hasilnya. Kembali ke gaya yang sudah Anda coba di kartu ini untuk melihat jawabannya lagi.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Tampilan kamus dengan definisi dan kalimat contoh" loading="lazy">
      <figcaption><h3>Kamus</h3><p>Untuk kata atau frasa hingga 120 karakter, pilih Kamus untuk meminta definisi dan contoh dari model Anda.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Kartu koreksi asli dengan satu penulisan ulang" loading="lazy">
      <figcaption>Koreksi dulu menyarankan perbaikan tanpa pilihan gaya penulisan.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Penulisan ulang lebih pendek untuk kalimat tentang taman" loading="lazy">
      <figcaption><h3>Revisi draf</h3><p>Buat kalimat lebih jelas, lebih pendek, lebih formal, atau lebih ramah. Di kolom teks yang didukung, draf asli Anda tetap di tempatnya sambil Anda meninjau sarannya.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Pratinjau awal">
    <div class="row">
      <h2 id="sources-title">Sumber dan PDF</h2>
      <p class="origin">Tautan tersimpan · Referensi · Penampil PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Pratinjau daftar tautan lama tanpa kotak centang" loading="lazy">
      <figcaption>Pratinjau awal memungkinkan mencari tautan dan memeriksa satu tujuan dalam satu waktu.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Tiga tautan publik dipilih dalam daftar">
      <figcaption><h3>Simpan beberapa tautan</h3><p>Pilih beberapa tautan sekaligus di Pratinjau tautan. Simpan hingga 100 tautan publik di perangkat ini dan salin daftar bacaan Anda sebagai Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Pratinjau lama dengan satu pilihan tersimpan" loading="lazy">
      <figcaption>Bagian tersimpan menyertakan tautan sumber. Tidak ada cara untuk menyalin referensi sekaligus.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Format referensi dan opsi sitasi dalam teks" loading="lazy">
      <figcaption><h3>Kutip sebuah bagian</h3><p>Salin referensi sebagai APA, MLA, BibTeX, atau Markdown. Anda juga bisa menyusun sitasi dalam teks. Periksa nama, tanggal, dan nomor halaman sebelum mengutip.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Sebuah gambar di penampil PDF lama" loading="lazy">
      <figcaption>Setelah mengikuti referensi, Anda harus mencari sendiri jalan kembali ke halaman yang sedang dibaca.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Kembali ke halaman 1 di bawah gambar di halaman 3" loading="lazy">
      <figcaption><h3>Kembali ke halaman Anda</h3><p>Ikuti gambar atau sitasi, lalu pilih Kembali ke halaman. Pada PDF teks hingga 100 halaman, WebBrain juga dapat menemukan referensi bernomor yang unik dan label gambar atau tabel berbahasa Inggris.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Penandaan tangkapan layar</h2>
      <p class="origin">Pratinjau tangkapan layar · Tandai</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Tombol Simpan sebagai di bawah tangkapan layar" loading="lazy">
      <figcaption>Anda bisa menyimpan PNG asli dan membukanya di aplikasi lain untuk menandainya.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Total yang disorot, panah, dan alamat tertutup dalam grafik">
      <figcaption><h3>Tandai sebuah salinan</h3><p>Tunjukkan lonjakan, sorot angka, atau tutup detail. Ekspor salinan PNG menyimpan suntingan Anda. Yang asli dan gambar apa pun yang sudah terlampir di chat tetap tidak berubah.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Tandai di sebelah Simpan sebagai di pratinjau" loading="lazy">
      <figcaption><h3>Buka editornya</h3><p>Jalankan /screenshot dan pilih Tandai di sebelah Simpan sebagai. Anda bisa menggambar dengan tombol panah dan membatalkan dengan Ctrl+Z atau Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Prompt tersimpan</h2>
      <p class="origin">Kotak pesan · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Saran perintah lama untuk /pr" loading="lazy">
      <figcaption>Mengetik /pr menawarkan perintah yang ada seperti progress dan print. Anda harus menempelkan sendiri prompt yang dipakai berulang.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Prompt tersimpan untuk laporan mingguan dan notulen rapat">
      <figcaption><h3>Pustaka prompt</h3><p>Simpan hingga 50 prompt di perangkat ini. Cari berdasarkan nama atau frasa di dalam prompt, lalu sisipkan satu ke draf Anda.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Saran perintah termasuk /prompts" loading="lazy">
      <figcaption><h3>Cari sebuah prompt</h3><p>Ketik /prompts untuk membuka pustaka, atau tambahkan kata pencarian seperti /prompts weekly untuk mempersempit hasil.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Menyunting instruksi laporan lalu lintas mingguan" loading="lazy">
      <figcaption><h3>Sunting instruksi</h3><p>Beri nama prompt dan simpan instruksi yang ingin Anda gunakan ulang. Anda bisa menyunting atau menghapusnya nanti.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Prompt laporan mingguan di kotak pesan" loading="lazy">
      <figcaption><h3>Tinjau sebelum mengirim</h3><p>Pilih Sisip untuk menempatkan teks di kotak pesan. Sesuaikan tanggalnya atau tambahkan pertanyaan untuk halaman saat ini, lalu kirim sendiri.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Unduhan video</h2>
      <p class="origin">Halaman video publik · Opsi unduhan</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Saran unduhan tanpa menu" loading="lazy">
      <figcaption>Saran unduhan dulu menawarkan file default dengan satu klik.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Opsi unduhan untuk video publik">
      <figcaption><h3>Kualitas dan audio</h3><p>Pilih maksimum 360p atau 720p, atau minta audionya saja. Coba menunya di pratinjau ini. Unduhan tidak akan dimulai.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Panah di sebelah saran unduhan biasa" loading="lazy">
      <figcaption><h3>Pertahankan default</h3><p>Tombol utama tetap meminta file default. Pada unggahan publik yang didukung, panah muncul saat layanan unduhan bawaan tersedia.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Perubahan pada berbagi</h2>
  <p>Bantu Tingkatkan WebBrain mati secara default. Anda bisa ikut serta saat penyiapan atau di Setelan → Lanjutan. Jika ikut serta, tangkapan layar yang memenuhi syarat disimpan tanpa masking. WebBrain melewati tangkapan saat mendeteksi kolom sensitif atau percakapan privat. <a href="/privacy">Baca kebijakan privasi</a>.</p>
  <p class="origin">Tangkapan layar Chrome ini memakai data contoh dan balasan model contoh. Layar Sumber dan PDF yang lama berasal dari pratinjau pengembangan. Menu video interaktif di sini, tetapi tidak akan mengunduh file.</p>
</section>
