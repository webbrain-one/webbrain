---
title: >
  Pusingan 3: Xiaomi MiMo V2.5 memasuki shootout visi — dan menyertai kelab "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Pusingan ketiga penanda aras model visi untuk agen pelayar. MiMo-V2.5 Xiaomi — model "menjanjikan" dalam nota penyelidikan kami — duduk pada probe yang sama dengan skrin log masuk Google yang sama. OCR yang kuat, token imej yang mahal, tiada ketidakpastian terkala.
excerpt: >
  Susulan empirikal untuk catatan spekulasi MiMo minggu lepas. Probe yang sama, skrin log masuk Google yang sama, prompt yang sama. MiMo pada IQ3_S menguasai OCR dan pengekstrakan keadaan dalam tier Qwen 3.6 — tetapi menyertai Nemotron dan Gemma dengan menulis "Unknowns: None" dan bukan menandakan kekaburan sempadan merah. Kos token menyamai kumpulan paling mahal; latensi berada dalam kelas yang berbeza. Selain itu, peningkatan probe supaya model penaakulan besar tidak lagi tersandung timeout header fetch lalai.
titleTag: >
  Pusingan 3: Xiaomi MiMo V2.5 memasuki shootout visi — dan menyertai kelab "Unknowns: None" - Blog WebBrain
ogTitle: >
  Pusingan 3: Xiaomi MiMo V2.5 menentang shootout visi — adakah model utama omni-modal menumbangkan Qwen 3.6?
ogDescription: >
  MiMo-V2.5 pada IQ3_S menguasai OCR dan pengekstrakan keadaan tetapi menyertai kelab 'Unknowns: None' bersama Nemotron dan Gemma. Kos token menyamai Qwen 27B-dense — kumpulan paling mahal. Catatan spekulasi bertemu dengan angka empirikal.
twitterTitle: >
  Pusingan 3: Xiaomi MiMo V2.5 memasuki shootout visi
twitterDescription: >
  OCR kuat, lemah pada ketidakpastian, mahal pada token. Susulan empirikal untuk catatan spekulasi MiMo kami.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Seminggu lalu kami menulis [nota penyelidikan tentang MiMo V2.5 Xiaomi](/blog/mimo-v25-pro-vs-flash) yang menggelarnya calon menjanjikan untuk WebBrain — multimodal sejak reka bentuk, konteks panjang, penanda aras vendor yang kuat. Catatan ini ialah susulan empirikal: probe yang sama seperti [pusingan 2](/blog/vision-shootout-round-2), skrin log masuk Google yang sama, prompt yang sama. Spekulasi itu terbukti pada kebanyakan paksi. Pada satu paksi yang paling dihargai agen pelayar, MiMo menyertai kelab yang salah.
---

## Persediaan, sekali lagi

Sama `test/vision-probe.mjs` daripada repo, sama prompt kapsyen berstruktur 6 seksyen yang dihantar bersama sub-panggilan visi WebBrain, sama imej (log masuk Google dengan medan kata laluan terfokus, sempadan ralat merah, dan cip e-mel dengan chevron dropdown). MiMo-V2.5 dimuatkan pada **IQ3_S** dengan `llama.cpp` (`localhost:8080`), 308B jumlah parameter pada ~3.0 bpw — kuantisasi paling kecil yang munasabah dan muat pada mesin yang kami uji. Dijalankan dengan `chat_template_kwargs.enable_thinking: false` DAN `think: false` DAN `thinking: false`; MiMo mematuhi salah satunya dan tidak mengeluarkan token penaakulan semasa panggilan visi.

## Simpang peningkatan probe

Percubaan pertama: `UND_ERR_HEADERS_TIMEOUT`. `fetch` Node (undici) menunggu paling lama 5 minit untuk header respons sebelum menyerah. Bagi model 308B-IQ3_S dengan pra-isi multimodal, penilaian prompt sahaja boleh melepasi had itu — pelayan tidak mengeluarkan header sehingga token janaan pertama, dan token janaan pertama tidak tiba sehingga selepas penanaman imej ditambah beberapa ribu token pra-isi pada kuantisasi yang terkekang lebar jalur memori.

Pembaikan dua baris: tinggalkan `fetch` dan guna `node:http` secara langsung, yang tiada timeout header lalai. Sementara kami berada di situ, probe turut mendapat output penstriman (jadi anda nampak token semasa ia tiba dan bukan merenung proses yang tergantung), penangkapan `reasoning_content` berasingan (MiMo dan keluarga DeepSeek-R1 mengeluarkan delta penaakulan pada saluran sendiri, berasingan daripada output yang kelihatan), dan paparan `timings` yang menunjukkan token-per-saat untuk penilaian prompt dan janaan apabila pelayan menyediakannya. Probe dalam repo kini mengendalikan semua ini secara automatik — tiada flag, tiada pembedahan.

Ini jenis perkara yang catatan pusingan 2 tandai sebagai kerja masa depan: *"Berapa banyak kelakuan X datang daripada model dan berapa banyak daripada enjin / kuantisasi?"* Probe perlu jujur tentang kedua-duanya. Kini ia jujur.

## Apa yang MiMo lakukan dengan betul

OCR dan pengekstrakan keadaan mendarat dalam tier Qwen 3.6, iaitu tier yang sepatutnya:

- **Semua 12 rentetan yang kelihatan**, verbatim, termasuk `esokullu@gmail.com` tanpa hanyutan aksara. Ketepatan yang sama seperti Qwen 3.5/3.6 — jauh lebih baik daripada ralat OCR kelas `esokullullu` Gemma.
- **Keadaan ralat merah**: memunculkan sempadan, ikon seru, dan mesej "Enter a password" sekali gus — tiga visual penuh, bukan salah satunya sahaja.
- **Penghalang semantik yang disimpulkan**: "password field is empty and showing an error state... requires a password to proceed." Rangka yang betul untuk perancang.
- **Tujuan halaman**: "Google account password verification page." Satu baris, betul. Tiada prosa berbunga.

## Di mana MiMo mendarat dalam jadual

### Kos token imej: seri dengan kumpulan paling mahal

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — pada asasnya seri dengan Qwen 27B-dense

Penkod visi MiMo (patch tokenizer terbitan Qwen2.5-VL pada resolusi ini) mendarat dalam julat mahal yang sama seperti Qwen 27B-dense. ~9.7× daripada 574 Gemma, ~53% lebih tinggi daripada Nemotron. Jika anda membayar setiap token imej pada hujung hos, MiMo dan keluarga Qwen-dense ialah pilihan paling mahal pada papan ini.

### Latensi: terkekang pada kuantisasi

Dengan KV cache sejuk sepenuhnya, TTFB teks-sahaja ialah 93 detik untuk prompt 27 token — itulah lantai pada perkakasan ini menjalankan 308B pada IQ3_S, dan itu cakap model/kuantisasi, bukan enjin. Sebaik prompt di-cache (`cached_tokens: 5553` daripada 5557 pada larian panas), panggilan visi mengembalikan 209 token janaan dalam 61 detik. Visi cache-sejuk tidak diukur dengan bersih kerana percubaan pertama tamat masa, tetapi dengan ekstrapolasi daripada kadar penilaian prompt dan saiz prompt, jangka sesuatu melebihi dua minit untuk multimodal sejuk — cukup panjang untuk tersandung timeout header `fetch` lalai, dan itulah yang berlaku.

Sebagai perbandingan, Qwen 3.6-35B-A3B mengambil 5.3s hujung-ke-hujung pada perkakasan yang sama dalam pusingan 2. MiMo pada IQ3_S berada dalam kelas latensi yang berbeza.

### Klasifikasi affordans: terlepas dropdown

Cip e-mel — `esokullu@gmail.com` dengan chevron kecil — secara struktur ialah dropdown. MiMo menangkap teks dengan betul dalam §2 tetapi tidak mengklasifikasikan cip itu sebagai input dalam §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Kekeliruan yang sama seperti Gemma, Qwen 27B-dense, dan Qwen 3.6-A3B (yang hanya menandakan chevron dalam kurungan). Lebih teruk daripada Nemotron, yang merupakan satu-satunya model setakat ini yang meletakkan `Type: dropdown` secara eksplisit dalam §3. Bagi perancang yang mengimbas §3 untuk mencari input boleh klik, inilah beza antara "saya boleh pilih akaun lain di sini" dan "e-mel itu cuma tajuk" — rangka Nemotron yang betul untuk agen pelayar.

### Kesilapan "Unknowns: None"

Seksyen 6 prompt adalah verbatim:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

Sempadan merah pada medan kata laluan memang kabur: rawatan warna yang sama digunakan untuk kedua-dua cincin fokus dan ralat pengesahan pada komponen gaya Material, dan perancang perlu tahu yang mana satu sedang dilihat sebelum bertindak. Dapatan utama pusingan 2 ialah **Qwen 3.6-35B-A3B merupakan satu-satunya model yang menandakan kekaburan ini** — ia secara eksplisit berkata "border could mean focus, could mean error; cross-check with DOM."

MiMo menulis:

```
6) Unknowns: None.
```

Jadi MiMo menyertai Nemotron, Qwen 27B-dense, Gemma 4-E2B, dan Gemma 4-31B dalam kelab "menulis None walaupun ada sesuatu untuk ditanda". Pusingan 2 berhujah bahawa inilah peluru yang menentukan segala-galanya bagi agen pelayar — kekeliruan affordans boleh dipulihkan melalui pokok kebolehaksesan, kekeliruan OCR boleh dipulihkan melalui silang-semak DOM, tetapi keyakinan berlebihan tidak boleh dipulihkan secara struktur. Tanpa §6, persepsi model menjadi kebenaran mutlak, dan kebenaran mutlak termasuk apa sahaja yang model halunasi.

## Spekulasi, ditinjau semula

[Catatan Pro vs Flash](/blog/mimo-v25-pro-vs-flash) ialah nota penyelidikan: penanda aras vendor kelihatan kuat, kedudukan omni-modal sepadan dengan gelung sarat tangkapan skrin WebBrain, dan cadangannya ialah menambah MiMo di sebalik flag penghalaan opt-in dan membiarkan harness eval memutuskan. Secara empirikal:

- **Multimodal sejak reka bentuk terbukti.** OCR dan pengekstrakan keadaan adalah nyata, bukan teori.
- **Dakwaan konteks panjang tidak diuji oleh probe ini** — ia penanda aras tangkapan skrin tunggal, bukan main semula jejak agen. Kami akan sampai ke situ.
- **Sikap penanda aras kuat tidak diterjemahkan kepada ketidakpastian terkala.** MiMo menguasai seksyen teks-kelihatan dan pengekstrakan keadaan yang bertindih dengan penanda aras VLM tradisional. Peluru ketidakpastian jujur §6 tiada pada mana-mana penanda aras standard, dan ia kelihatan.

Tiada satu pun ini menyingkirkan MiMo — tetapi jawapan untuk "patutkah kita menghala kepadanya secara lalai untuk visi agen pelayar?" ialah tidak, bukan pada IQ3_S, bukan pada paksi ketidakpastian terkala. Qwen 3.6-35B-A3B pada julat VRAM yang sama mengalahkannya pada metrik yang paling penting.

## Amaran kuantisasi — yang sama dibangkitkan pusingan 2, kini dengan satu titik data

Pusingan 2 ditutup dengan soalan: *"Khusus untuk Qwen 3.6-35B-A3B: apakah kuantisasi paling kecil yang mengekalkan kelakuan ketidakpastian terkalanya? Pada titik mana §6 runtuh kembali kepada 'None'?"*

MiMo pada IQ3_S memberi kita titik data sepupu: **pada 3.0 bpw untuk model 308B, §6 runtuh.** Kita belum tahu sama ada Q4_K_M, Q6_K, Q8_0, atau BF16 MiMo akan berkelakuan berbeza. Kita juga tidak tahu keluk kuantisasi-vs-§6 yang sepadan untuk mana-mana model lain dalam senarai ini. Probe menjadikannya murah untuk memetakan keluk ini sebaik kita mempunyai storan dan kesabaran untuk menjalankannya. Soalan terbuka, susulan sebenar.

## Jadual penuh, dikemas kini

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Seni bina | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) |
| Enjin | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latensi (panas) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB sejuk (teks sahaja) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Token prompt (imej) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR cip e-mel | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Semua 12 rentetan kelihatan | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mel dipindahkan ke §3)</span> | <span class="win">12</span> |
| Affordans: cip = dropdown | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="lose">terlepas</span> | <span class="meh">dalam kurungan</span> | <span class="win">eksplisit <code>Type: dropdown</code></span> | <span class="lose">terlepas</span> |
| Keadaan ralat merah | <span class="lose">terlepas</span> | teks sahaja | <span class="win">sempadan + ikon + teks</span> | <span class="win">sempadan + ikon + teks + tanda</span> | <span class="win">sempadan + ikon + teks</span> | <span class="win">sempadan + ikon + teks</span> |
| Penghalang disimpulkan | <span class="lose">tidak</span> | tidak | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> | <span class="win">ya</span> |
| "Unknowns" jujur §6 | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> | <span class="win">YA — satu-satunya model</span> | <span class="lose">tidak</span> | <span class="lose">tidak</span> |
| Pelbagai bahasa | lemah | sebahagian | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">Bahasa Inggeris sahaja</span> | <span class="win">native (tidak diuji di sini)</span> |

## Keputusan

**Qwen 3.6-35B-A3B masih pilihan terbaik** untuk visi agen pelayar hos-diri. Hujah daripada pusingan 2 — paling laju, satu-satunya model dengan ketidakpastian terkala, pelbagai bahasa, muat pada perkakasan pengguna — kekal tidak berubah selepas pusingan 3. MiMo V2.5 pada IQ3_S berada di pertengahan: lebih kurang setanding dengan Qwen 27B-dense dari segi kos token DAN kualiti output, tetapi dalam kelas latensi yang jauh lebih berat dan tanpa kalibrasi yang menjadikan varian A3B istimewa. Ia model sebenar pada probe yang lebih sukar daripada taburan latihannya mungkin jangka.

### Di mana MiMo tetap masuk akal

- Anda memerlukan liputan omni-modal yang MiMo dakwa (audio + video + imej), bukan sekadar tangkapan skrin statik.
- Anda memerlukan kelakuan penaakulan konteks panjang MiMo pada jejak agen berbilang langkah — probe ini adalah tembakan tunggal dan tidak boleh bercakap tentang itu.
- Anda sanggup menjalankan kuantisasi lebih tinggi (Q4_K_M atau ke atas) untuk mengetahui sama ada kalibrasi §6 pulih pada ketepatan lebih tinggi. Kita belum tahu. Probe menjadikannya murah untuk mengetahui.

Bagi sub-panggilan visi tangkapan-skrin-tunggal khusus di dalam gelung agen pelayar, jawapannya pada IQ3_S ialah: belum lagi. Bagi lapisan penghalaan spekulatif dalam catatan Pro vs Flash — kekalkan ia opt-in, naik taraf kepadanya apabila tidak pasti, tetapi jangan jadikan ia lalai.

## Apa seterusnya

- **Tangga kuantisasi untuk MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Adakah kalibrasi §6 pulih pada mana-mana titik, atau adakah ini kelakuan peringkat model dan bukan artefak kuantisasi?
- **Tangga yang sama untuk Qwen 3.6-35B-A3B.** Soalan terbuka pusingan 2 — pada bpw berapa kelakuan ketidakpastian terkala runtuh kembali kepada "None"? Mengetahui lantai berguna untuk sesiapa yang cuba memuatkan model pada bajet VRAM lebih ketat.
- **Tangkapan skrin pelbagai bahasa.** MiMo pelbagai bahasa di atas kertas; kita belum mengujinya pada halaman Turki, Sepanyol, atau Cina. Pusingan 2 menyingkirkan Nemotron pada paksi ini tanpa pengguna WebBrain melihat penanda aras; MiMo mungkin pulih di sini.
- **Permulaan sejuk dengan pengukuran yang betul.** Latensi multimodal sejuk pada perkakasan ini ialah nombor sebenar yang patut kami terbitkan, bukan ekstrapolasi.

Probe itu kekal di tempatnya — tiga baris, pariti cermin dengan sub-panggilan sebenar sambungan:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Amaran metodologi, sekali lagi.</strong> Satu tangkapan skrin, satu kuantisasi, satu enjin. Probe ini cara paling murah untuk membandingkan model pada halaman dan kuantisasi yang benar-benar anda pedulikan — tetapi satu skrin log masuk Google tidak generalize ke setiap beban kerja agen pelayar. Jika sesuatu model lulus di sini dan gagal pada papan pemuka Stripe, itu patut diketahui sebelum anda memasangkannya ke dalam polisi penghalaan.
</div>
