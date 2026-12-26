---
title: >
  Jev dan SafeSocial tiba dalam WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 menambah Jev untuk keputusan pelayar pantas yang pilihan dan SafeSocial, pengelas imej Instagram setempat 13.6 MB hasil binaan kami sendiri. Keputusan kami sengaja bercampur: Jev tidak menjadikan beban kerja kami lebih pantas, manakala model SafeSocial yang jauh lebih kecil berfungsi dengan baik untuk tugas sempitnya.
excerpt: >
  WebBrain 36.8.0 menambah dua ciri model kecil yang sangat berbeza. Jev ialah sidecar pelayar pengelas-tambah-LLM yang tidak menghasilkan pecutan bermakna dalam ujian kami. SafeSocial ialah pengelas setempat awam 13.6 MB hasil binaan kami sendiri yang berprestasi mengejutkan baik dalam penapisan Instagram saat demi saat.
titleTag: >
  Jev dan SafeSocial dalam WebBrain 36.8.0 - Blog WebBrain
ogTitle: >
  Jev dan SafeSocial tiba dalam WebBrain 36.8.0
ogDescription: >
  Dua penambahan model kecil, dua hasil yang sangat berbeza: Jev tidak mempercepatkan beban kerja ejen pelayar kami, manakala SafeSocial menjadikan penapis Instagram setempat yang padat sesuatu yang praktikal.
twitterTitle: >
  Jev dan SafeSocial dalam WebBrain 36.8.0
twitterDescription: >
  Jev ialah sidecar pengelas ditambah LLM. SafeSocial ialah pengelas imej Instagram setempat 13.6 MB. Kami melancarkan kedua-duanya, dan cerita prestasinya tidak sama.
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
  WebBrain 36.8.0 membawa dua ciri pilihan yang kedua-duanya menggunakan model kecil untuk mengekalkan tumpuan sistem yang lebih besar: **Jev** membantu memilih operasi pelayar, manakala **SafeSocial** mengelas imej Instagram pada peranti anda. Kedengarannya seperti variasi pada idea yang sama. Dalam amalan, mereka mengajar kami satu pelajaran berguna: model kecil boleh menjadi hebat apabila soalan itu sempit, tetapi menambah satunya kepada gelung pelayar umum tidak secara automatik menjadikan gelung itu lebih pantas.
---

## Dua model kecil, dua tugas yang sangat berbeza

Tajuk utama untuk 36.8.0 mudah diringkaskan: **Jev dan SafeSocial kini tersedia dalam WebBrain.** Cerita yang lebih menarik ialah mereka menyelesaikan masalah yang hampir bertentangan.

Jev berada di sisi ejen pelayar utama. Ia melihat paparan halaman yang berstruktur dan bersempadan, dan boleh mengelas operasi seterusnya yang disokong: klik, isi, pilih, tandakan, tatal, tunggu, atau kemungkinan penyiapan. Model yang lebih besar kekal tersedia untuk penalaran, input visual, kawalan yang tidak disokong, penjanaan teks, dan pengesahan. Dengan kata lain, Jev bukan otak pengganti. Ia ialah lapisan keputusan pantas di sekelilingnya.

SafeSocial jauh lebih sempit. Ia melihat imej Instagram atau poster video dan menjawab sekumpulan kecil soalan pengelasan: adakah ini kelihatan seperti romantis dan cemburu, kemewahan dan status, perjalanan dan gaya hidup, FOMO sosial, atau kategori perbandingan sosial terpilih yang lain? Jika skor melepasi ambang yang dikonfigurasikan, WebBrain boleh mengaburkan, menyembunyikan, memalapkan, atau memberi amaran sebelum anda memutuskan sama ada untuk menampakkan imej itu.

Perbezaan itu penting. Sebuah pengelas tidak perlu memahami keseluruhan tugas jika sempadan keputusannya jelas. Ejen pelayar biasanya perlu.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev berdiri di sisi sebuah pengelas transformer yang jauh lebih besar dalam sebuah meme perbandingan yang lucu" loading="lazy">
  <figcaption>Kadang-kadang pengelas kecil itulah alat yang tepat. Kadang-kadang halaman itu masih masalah ejen pelayar.</figcaption>
</figure>

## Jev: sebuah pengelas ditambah sebuah LLM

Cara paling mudah untuk memikirkan integrasi Jev kami ialah **pengelas + LLM**.

Keadaan pelayar ditukar kepada inventori padat kawalan yang diperhatikan. Jev mengelas operasi seterusnya dan, jika perlu, kawalan sasaran daripada inventori itu. Jika operasi yang dipilih ialah mengisi satu medan, model bahasa masih menyediakan nilai teks. Jika halaman memerlukan pemahaman visual, iframe, kanvas, muat naik fail, widget papan kekunci sewenang-wenangnya, atau tindakan di luar set yang disokong, WebBrain kembali kepada model utama. Sasaran yang dipilih juga diikat kepada keadaan dokumen yang diperhatikan dan disemak sekali lagi sebelum pelaksanaan.

Susunan ini menarik atas satu sebab: kebanyakan langkah pelayar bukanlah penulisan terbuka. Pada halaman yang stabil, "klik butang yang kelihatan ini" ialah soalan yang jauh lebih kecil daripada "menalar keseluruhan transkrip pelayar, skema alat, dan tangkapan skrin, kemudian mengeluarkan panggilan alat yang sah." Seorang specialist boleh menjawab soalan kecil itu dengan ruang output yang lebih kecil.

Tetapi sidecar itu perlu membayar untuk kewujudannya sendiri. WebBrain masih perlu memerhati halaman, membina keadaan bersempadan, membuat permintaan Jev, mengesahkan hasil, dan memutuskan sama ada model utama diperlukan. Pada alur kerja yang kerap menukar halaman, meminta tangkapan skrin, memerlukan pengesahan, atau kembali kepada model utama, langkah-langkah tambahan itu boleh mendominasi.

## Hasil prestasi yang jujur

Di sinilah pengalaman kami berbeza daripada keterujaan sekitar integrasi Jev dalam komuniti.

[Projek Browser Use Jev Ultrafast](https://github.com/browser-use/jev-ultrafast) melaporkan masa tugas median 25% lebih rendah dalam satu perbandingan Google Flights kecil yang seiras: daripada 9.450 saat kepada 7.092 saat. Ia juga melaporkan pengurangan besar dalam panggilan protokol pelayar, daripada median 1,092 kepada 101. [Nota prestasi](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) luar biasa jelas tentang sempadannya: enam larian berselang-seli, satu tugas, satu profil Chrome, tiga pasangan, dan tiada dakwaan bahawa ini penanda aras ejen yang luas. [Perbincangan komuniti di X](https://x.com/Layton_Gott/status/2101031818413650111) menangkap janji asas yang sama: Jev boleh menjadikan ejen pelayar jauh lebih pantas apabila gelung itu dibentuk sekitar tindakan berindeks dan sebuah model pembantu kecil.

Kami tidak memperoleh peningkatan prestasi daripada Jev dalam WebBrain.

Itu bukan dakwaan bahawa Jev perlahan, atau bahawa hasil Browser Use itu salah. Ia satu laporan tentang beban kerja dan seni bina kami. Dalam WebBrain, model utama sering perlu mengendalikan lebih daripada pemilihan tindakan yang kemas: tangkapan skrin, tafsiran halaman, nilai yang bergantung pada tugas, pagar keselamatan, pemulihan halaman lapuk, bukti penyiapan, dan laman yang tidak muat dengan jalur kawalan berstruktur yang sempit. Jev berguna apabila ia boleh mengambil langkah kecil yang disokong dengan yakin. Ia kurang berguna apabila sistem sudah membayar untuk pemerhatian dan masih memerlukan model utama serta-merta selepas itu.

Maka, saranan semasa 36.8.0 adalah bersahaja: dayakan Jev jika anda ingin bereksperimen dengan sidecar tindakan pantas dan mempunyai konfigurasi TypeSafe tersedia, tetapi jangan mendayakannya dengan mengharapkan pengganda kelajuan terjamin. Ukur tugas anda sendiri. Hasilnya mungkin berubah apabila representasi keadaan, polisi fallback, dan liputan tindakan bertambah baik.

## SafeSocial: model kecil yang padan dengan soalan

SafeSocial mempunyai cerita prestasi yang jauh lebih mesra kerana tugasnya sengaja kecil.

  Ia ialah **pengelas imej setempat berbilang label yang pilihan**, bukan penyedia sembang. SafeSocial ialah model hasil binaan kami sendiri: kami membina pengelas pemicu untuk kes penggunaan perbandingan sosial WebBrain, kemudian menerbitkannya di [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) supaya projek lain boleh menggunakannya juga. Mendayakannya memuat turun model EfficientNet-Lite0 13.6 MB daripada Hugging Face sekali dan menyimpannya dalam pelayar. Pengelasan imej berjalan pada peranti. Ia dimatikan secara lalai, dan ia hanya beroperasi pada imej Instagram dan imej kulit video.

  Ini satu perbezaan penting daripada checkpoint ciri peribadi. Integrasi pelayar itu adalah milik kami, tetapi model itu tersedia sebagai artefak berdiri sendiri. Jika anda sedang membina penapis suapan, sambungan pelayar, alat analisis kelompok, atau eksperimen setempat-dahulu yang lain, anda tidak perlu menghasilkan semula UI WebBrain untuk mencuba pengelas itu. Mulakan dengan [model SafeSocial awam](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), kemudian buat keputusan anda sendiri tentang label, ambang, dan paparan.

Kategori semasa direka bentuk sekitar pemicu perbandingan sosial:

- Romantis dan cemburu
- FOMO sosial
- Kemewahan dan status
- Perjalanan dan gaya hidup
- Perbandingan badan dan kecantikan
- Pencapaian dan kejayaan
- Populariti
- Eksklusiviti dan akses

Anda pilih kategori yang penting bagi anda, laraskan ambang skor, dan pilih apa yang berlaku pada padanan. Imej yang ditapis sentiasa boleh ditampakkan. Pengelas itu bukan jaminan keselamatan; skornya ialah anggaran model, dan ciri itu sengaja eksperimental.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Tetapan SafeSocial WebBrain yang menunjukkan pengelas imej Instagram setempat pilihan, kategori, dan ambang skor" loading="lazy">
  <figcaption>SafeSocial ialah opt-in, boleh dikonfigurasikan, dan setempat selepas muat turun model sekali sahaja.</figcaption>
</figure>

Modelnya hanya sekitar 13.6 MB, tetapi bahagian penting bukan saiz fail semata-mata. Bahagian pentingnya ialah model itu mengajukan soalan dengan ruang jawapan yang kecil, pada saat imej memasuki suapan anda. Ia tidak perlu menulis perenggan, menavigasi laman, menyimpulkan matlamat berbilang langkah, atau memutuskan sama ada tugas selesai. Ia perlu menghasilkan label yang berguna dengan pantas.

Bagi keputusan Instagram saat demi saat itu, pengelas ringkas telah terbukti agak berkesan dalam tangan kami. Itulah jenis hasil yang kami mahu daripada ciri pilihan: cukup kecil untuk diabaikan jika anda tidak memerlukannya, cukup setempat untuk mengekalkan pengelasan pada peranti anda, dan cukup fokus sehingga kami boleh menjelaskan apa yang dilakukannya.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Suapan Instagram dengan imej yang dilunakkan oleh SafeSocial dan butang Show image" loading="lazy">
  <figcaption>Apabila SafeSocial sepadan dengan kategori terpilih, imej dilunakkan dan boleh ditampakkan secara eksplisit.</figcaption>
</figure>

## Mengapa kontras ini berguna

Jev dan SafeSocial kedua-duanya contoh naluri kejuruteraan luas yang sama: menghantar keputusan sempit kepada model yang lebih kecil berbanding meminta model serbaguna melakukan segalanya.

Naluri itu munasabah, tetapi ekonominya berbeza.

Bagi SafeSocial, pengelas itu menggantikan keputusan yang jika tidak akan memerlukan perhatian anda. Ia berjalan di tepi suapan, dengan set label tetap dan model setempat yang cukup kecil untuk dimuat turun sekali. Tiada keperluan untuk membangunkan LLM umum untuk setiap imej.

Bagi Jev, pengelas itu disisipkan ke dalam gelung ejen yang lebih besar. Ia boleh mengurangkan beban pada model utama, tetapi ia juga menambah keputusan jauh, jalur pengekstrakan keadaan, pengesahan, dan fallback. Ia menang apabila kos itu lebih kecil daripada kerja penalaran yang dielakkannya. Ia kalah, atau sekadar balik modal, apabila alur kerja didominasi penalaran visual, peralihan halaman, atau pengesahan.

Ini juga sebab "model kecil" bukan kategori prestasi dengan sendirinya. Soalan yang betul ialah:

1. Apakah sempadan keputusan yang tepat?
2. Berapa kerap model kecil boleh menjawab tanpa fallback?
3. Adakah menyediakan dan mengesahkan inputnya menelan kos lebih rendah daripada kerja yang digantikannya?
4. Apakah yang berlaku apabila ia tidak pasti?

SafeSocial mempunyai jawapan jelas untuk keempat-empatnya pada hari ini. Jev masih eksperimen aktif untuk beban kerja ejen pelayar kami yang lebih luas.

## Apa yang diharapkan dalam 36.8.0

Kedua-dua ciri adalah pilihan.

Guna Jev apabila anda ingin menguji jalur pelayar pengelas-tambah-LLM pada tugas anda sendiri. Kekalkan model utama sebagai pihak yang bertanggungjawab untuk bahagian yang memerlukan penalaran, pemahaman visual, kawalan tidak disokong, dan semakan penyiapan bebas.

Guna SafeSocial apabila anda ingin penampan yang boleh dikonfigurasikan terhadap tema perbandingan Instagram terpilih. Ia bermula dalam keadaan lumpuh, memuat turun model kecilnya hanya apabila anda menyiapkannya, mengelas secara setempat, dan membenarkan anda menampakkan apa sahaja yang ditapisnya.

Pelajaran yang lebih besar daripada rilis ini tidak glamor secara menyenangkan: kami melancarkan kedua-dua ciri, mengukurnya dengan jujur, dan mendapat dua jawapan berbeza. Jev mungkin menjadi lebih pantas untuk WebBrain apabila jalurnya menjadi lebih sempit dan lebih banyak gelung pelayar boleh dilayan oleh keputusan berstruktur. SafeSocial sudah menunjukkan seberapa jauh pengelas ringkas dan fokus boleh pergi apabila soalan itu cukup kecil.

Itu tempat yang baik untuk bermula.

Tag: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
