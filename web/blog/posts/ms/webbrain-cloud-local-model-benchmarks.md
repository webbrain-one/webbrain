---
title: >
  WebBrain Compass kini aktif, dan inilah model tempatan yang kami akan benchmark seterusnya
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass kini aktif dalam cabang main terbaru, jadi anda boleh mencuba WebBrain tanpa menjalankan LLM tempatan atau membawa kunci API sendiri. Laluan hosting mempunyai had permintaan, tetapi ia memadai untuk melihat bagaimana browser agent terasa. Seterusnya: benchmark untuk VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B, dan Cohere North-Mini-Code 30B merentas jalur VRAM tempatan yang praktikal.
excerpt: >
  WebBrain Compass kini aktif dalam cabang main terbaru, yang bermakna anda boleh mencuba WebBrain tanpa LLM tempatan atau akses API. Ia mempunyai had permintaan, tetapi berguna untuk pandangan pertama. Kami juga menyusun set benchmark model tempatan seterusnya mengikut jalur perkakasan: VRAM 4-12GB, 12-24GB, dan 24-64GB.
titleTag: >
  WebBrain Compass kini aktif, plus senarai benchmark model tempatan seterusnya - Blog WebBrain
ogTitle: >
  WebBrain Compass kini aktif, plus senarai benchmark model tempatan seterusnya
ogDescription: >
  Cuba WebBrain daripada cabang main terbaru tanpa LLM tempatan atau kunci API, kemudian ikuti benchmark seterusnya kami untuk model tempatan praktikal mengikut tahap VRAM.
twitterTitle: >
  WebBrain Compass kini aktif
twitterDescription: >
  Tiada LLM tempatan atau kunci API diperlukan untuk pandangan pertama yang terhad. Seterusnya: benchmark model tempatan mengikut tahap VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Dua kemas kini. Pertama: **WebBrain Compass kini aktif** dalam cabang `main` terbaru, jadi anda boleh mula menggunakan WebBrain tanpa LLM tempatan dan tanpa membawa akses API sendiri. Ia terhad kepada sejumlah kecil permintaan hosting, tetapi itu memadai untuk melihat gelung produk, menguji aliran browser-agent, dan memutuskan sama ada anda mahu menyambungkan model tempatan atau berasaskan API anda sendiri. Kedua: lintasan benchmark seterusnya kami akan menumpukan pada model tempatan terbaik untuk perkakasan yang sebenarnya dimiliki orang, dikumpulkan mengikut VRAM.
---

## WebBrain Compass kini aktif

Sehingga kini, mencuba WebBrain secara serius bermakna mempunyai salah satu daripada dua perkara: pelayan model tempatan, atau kunci API untuk penyedia model hosting. Itu masih setup terbaik untuk penggunaan berterusan, tetapi terlalu banyak geseran untuk pandangan pertama.

Laluan awan baharu menghapuskan penghalang larian pertama itu. Muat turun dan pasang cabang `main` terbaru dari [repo GitHub WebBrain](https://github.com/webbrain-one/webbrain), kemudian jalankan WebBrain seperti biasa. Anda boleh menggunakan laluan WebBrain Compass terbina dalam untuk sejumlah terhad permintaan tanpa mengkonfigurasi LLM tempatan atau penyedia API luaran.

Ini bukan bertujuan sebagai tahap hosting tanpa had. Intinya lebih ringkas: anda patut boleh memasang WebBrain, mencuba browser agent, dan melihat sama ada aliran kerja masuk akal sebelum menghabiskan masa pada setup model.

<div class="callout">
<strong>Laluan disyorkan:</strong> pasang dari cabang <code>main</code> terbaru, cuba permintaan WebBrain Compass yang terhad dahulu, kemudian tukar kepada model tempatan atau berasaskan API apabila anda bersedia untuk penggunaan lebih berat.
</div>

## Apa yang kami benchmark seterusnya

Set benchmark seterusnya adalah mengenai deployment tempatan yang praktikal. "Model terbaik" bukan satu kategori. Model yang cemerlang pada kad 48GB mungkin tidak relevan bagi seseorang dengan GPU komputer riba, dan model kecil yang cukup pantas untuk menyenangkan mungkin terlalu lemah untuk perancangan browser-agent yang lebih sukar.

Jadi kami mengumpulkan calon seterusnya mengikut jalur VRAM anggaran.

## VRAM 4GB hingga 12GB

| Model | Sebab ia dalam senarai |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Ini calon model kecil yang paling mungkin bertindak melebihi beratnya. Dakwaan daripada komuniti ringkas: ia mengalahkan model berhampiran kelas saiznya dan mencabar model yang jauh lebih besar, dengan versi sebelumnya sudah menunjukkan prestasi benchmark matematik yang kukuh. Bagi WebBrain, soalan sama ada penalaran itu membawa kepada pemilihan tool dan kawalan browser. |

Bergunanya model 3B bukan hanya kerana ia muat. Ia boleh jadi cukup pantas untuk menjadikan gelung browser-agent terasa interaktif pada perkakasan yang akan menjadikan model 12B+ menyusahkan. Jika VibeThinker-3B kekal kukuh dalam pemanggilan tool, ia menjadi calon lalai yang serius untuk penggunaan tempatan peringkat entrada.

## VRAM 12GB hingga 24GB

| Model | Sebab ia dalam senarai |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Dibina di atas asas yang sudah kukuh, diselaraskan ke arah pengekodan, penolakan dikurangkan, dan diterbitkan dengan sasaran tetingkap konteks 262k. Rantau Fable menjadikannya sangat menarik untuk kerja gaya agent di mana model perlu menyimpan keadaan tugas yang panjang dan niat edit dalam memori. |

Ini kemungkinan tahap paling penting untuk pengguna WebBrain dengan satu GPU pengguna. Coders 12B yang baik boleh jadi cukup besar untuk menalar halaman yang berselerak dan cukup kecil untuk dijalankan secara tempatan tanpa menjadikan setiap aksi sebagai masa menunggu.

## VRAM 24GB hingga 64GB

| Model | Sebab ia dalam senarai |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B sudah menjadi salah satu keluarga model tempatan terbuka paling berfungsi untuk kes penggunaan kami. Varian diffusion menarik kerana orang melaporkan throughput sangat tinggi pada perkakasan pengguna. Jika kelajuan itu kekal sambil mengekalkan kualiti tool, ia boleh mengubah pertukaran agent tempatan. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Model pengekodan 30B baharu daripada makmal yang konsisten serius tentang kod dan retrieval. Ini calon "tolak siling pengekodan tempatan": bukan untuk setup terkecil, tetapi sangat berbaloi diuji untuk pengguna yang mahu perancangan tempatan dan perilaku edit kod yang lebih kukuh. |

Tahap ini tempat model tempatan mula bersaing dengan laluan model hosting kecil dari segi kualiti sambil mengekalkan profil privasi dan latensi perkakasan anda sendiri. Soalan benchmark bukan hanya "model mana yang mendapat skor tertinggi?" Ia juga "model mana yang memberikan kualiti aksi terbaik per saat?"

## Apa yang tidak kami uji dahulu

Senarai cadangan yang lebih luas oleh 0xSero juga menyebut GLM-5.2-REAP untuk setup multi-GPU yang sangat besar. Kami sengaja mengecualikannya daripada lintasan benchmark tempatan WebBrain pertama ini.

Itu bukan penghakiman terhadap model. Itu keputusan skop. Apabila setup memerlukan sesuatu seperti beberapa GPU workstation atau sistem kecil berkelompok, ia berhenti menjawab soalan yang paling ramai pengguna WebBrain tanya: apa yang patut saya jalankan secara tempatan pada perkakasan yang sudah saya ada?

## Bagaimana kami akan memberi skor

Lintasan pertama akan menggunakan piawai asas yang sama seperti catatan browser-agent terkini kami: prompt dan skema tool beku, pemilihan tool untuk aksi pertama, kebolehan parse, latensi, dan mod kegagalan. Kami peduli tentang perilaku model yang bertahan apabila bertemu gelung browser sebenar, bukan sekadar dakwaan leaderboard.

Bagi setiap model, soalan utama adalah:

- Adakah ia memanggil tool secara boleh dipercayai, atau jatuh kembali kepada prosa pembantu sembang?
- Adakah ia memilih aksi browser pertama yang betul?
- Adakah ia mengeluarkan argumen yang boleh diparse setiap kali?
- Adakah ia kekal cukup pantas supaya agent masih terasa boleh guna?
- Adakah ia menolak kerja browser biasa lebih kerap daripada yang sepatutnya?

Laluan awan memberikan semua orang cara bergeseran rendah untuk mencuba WebBrain hari ini. Lintasan benchmark tempatan sepatutnya menjadikan keputusan seterusnya lebih jelas: apabila anda bersedia untuk bergerak melepasi permintaan hosting yang terhad, model mana yang patut anda jalankan pada perkakasan anda sendiri?
