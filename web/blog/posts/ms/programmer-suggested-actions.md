---
title: >
  WebBrain kini membaca stack anda: tindakan yang dicadangkan untuk halaman pakej, Q&A, isu, CI dan ralat
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Buka halaman npm, PyPI, crates.io, Go, RubyGems atau Packagist dan panel sisi WebBrain kini menawarkan tindakan sekali klik: ringkaskan pustaka, semak versi dan nasihat keselamatannya, serta cari contoh penggunaan sebenar. Soalan Stack Overflow, isu dan larian Actions GitHub, serta mana-mana stack trace mendapat tindakan sendiri.
excerpt: >
  Pil tindakan cadangan WebBrain kini merangkumi menegak programmer. Satu klik merangkumkan pakej bersama lesen, populariti dan kesihatan penyelenggaraannya, menyemak versi terhadap GitHub Advisory Database, mengambil jawapan paling banyak undi di Stack Overflow, merangkumkan isu GitHub, menjelaskan larian CI yang gagal, atau menyahkod stack trace — semuanya hanya-baca.
titleTag: >
  WebBrain kini membaca stack anda: tindakan yang dicadangkan untuk halaman pakej, Q&A, isu, CI dan ralat - Blog WebBrain
ogTitle: >
  WebBrain membaca stack anda: tindakan pakej, Q&A, isu, CI dan ralat
ogDescription: >
  Ringkasan pustaka sekali klik, semakan kerentanan GitHub Advisory, jawapan Stack Overflow, penjelasan isu GitHub dan CI, serta penyahkodan stack trace — dalam Chrome dan Firefox.
twitterTitle: >
  WebBrain kini membaca stack anda
twitterDescription: >
  Halaman npm/PyPI/crates/pkg.go.dev, Stack Overflow, isu dan larian Actions GitHub, serta stack trace kini mendapat tindakan hanya-baca sekali klik. Chrome dan Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Tindakan untuk kertas ilmiah ialah satu bahagian daripada [isu #335](https://github.com/webbrain-one/webbrain/issues/335); ini ialah bahagian programmer.** Buka halaman pakej di npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems atau Packagist dan panel sisi kini menawarkan **Ringkaskan pustaka ini**, **Semak versi & kerentanan**, dan **Cari contoh penggunaan**. Soalan Stack Overflow atau Stack Exchange mendapat **Jelaskan Q&A ini** dengan jawapan paling banyak undi. Isu GitHub mendapat **Ringkaskan isu & repro ini**, dan larian GitHub Actions mendapat **Jelaskan bina yang gagal ini**. Mana-mana halaman yang teksnya kelihatan seperti stack trace mendapat **Jelaskan ralat ini**. Setiap satunya ialah tindakan Ask hanya-baca yang menamakan endpoint JSON percuma yang tepat, jadi model setempat yang kecil pun boleh menjalankannya — dan tiada satu pun yang memasang, menjalankan, mengomentar, atau menjalankan semula apa-apa bagi pihak anda.
---

## Pola yang sama, khalayak baharu

Satu tindakan cadangan hanyalah tiga perkara: kenali halaman daripada URL-nya, putuskan apa yang paling ingin dilakukan seseorang di sini, dan berikan model satu prompt yang menamakan alat serta endpoint yang tepat. Menegak ilmiah melakukan itu untuk kertas; yang ini melakukannya untuk tempat yang benar-benar dikunjungi pembangun — registri pakej, laman Q&A, penjejak isu, log CI, dan sesekali dinding teks stack trace berwarna merah.

## Pakej: apa dia, adakah dia selamat, bagaimana saya gunakannya

| Pil | Apa yang dilakukannya |
| --- | --- |
| **Ringkaskan pustaka ini** | Membaca metadata registri dan README lalu melaporkan apa yang pakej itu lakukan, titik masuk dan permukaan API-nya, versi terkini dan kadar rilisannya, lesen, populariti (muat turun atau bintang), kebergantungan utama, dan kesihatan penyelenggaraannya. |
| **Semak versi & kerentanan** | Membandingkan versi terkini dengan yang ada pada halaman, kemudian menanya [GitHub Advisory Database](https://github.com/advisories) percuma untuk nasihat keselamatan bersama tahap keterukan dan versi yang dibaiki. Jika GitHub tiada apa-apa, ia berkata "tiada nasihat ditemui," bukan "semestinya selamat." |
| **Cari contoh penggunaan** | Mengambil snippet import dan panggilan yang boleh disalin-tampal daripada README dan dokumentasi projek itu sendiri, dengan mencatat versi yang disasarkan setiap satu dan menanda panggilan yang tamat umur. |

Ia merangkumi **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (melalui deps.dev), **RubyGems**, dan **Packagist**. Setiap prompt mengekod secara tetap API sebenar ekosistem itu dan label ekosistem GitHub Advisory Database yang sepadan (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`), jadi agen tidak perlu meneka — pengajaran yang sama daripada tindakan kertas, apabila meneka bentuk API menghasilkan rentetan 400. Carian nasihat itu sengaja berupa **GET** ke `api.github.com/advisories`, kerana mod Ask memperlakukan POST sebagai mutasi dan akan menolaknya; itulah juga sebab OSV.dev, yang endpoint soalannya hanya POST, tidak digunakan di sini.

## Q&A, isu, dan CI

- **Jelaskan Q&A ini** (Stack Overflow dan rangkaian Stack Exchange yang lebih luas): membaca soalan dan jawapan, serta mengambil jawapan berperingkat daripada [Stack Exchange API](https://api.stackexchange.com) supaya penyelesaian yang diterima atau paling banyak undi, amaran-amarannya, dan alternatif yang lebih baik sampai dengan kemas. Ia memetakan setiap hos kepada id laman API-nya (`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, atau subdomain `*.stackexchange.com`).
- **Ringkaskan isu & repro ini** (isu GitHub): menyatakan semula laporan, langkah repro dan persekitarannya, kelakuan dijangka berbanding sebenar, triaj semasa, dan kod mana yang akan disentuh oleh sesuatu pembaikan — dengan isu berstruktur daripada GitHub API. Ia tidak mengomentar, melabel, atau menutup apa-apa.
- **Jelaskan bina yang gagal ini** (larian GitHub Actions): membaca log kerja yang gagal, menetapkan langkah yang gagal dan baris ralatnya, menjelaskan punca yang mungkin, dan mencadangkan perubahan konfigurasi atau kod. Jika log itu diruntuhkan, ia menyebut bahagian mana yang tidak dapat dibacanya.

## Mana-mana stack trace akan dijelaskan

Sesetengah ralat tidak berada di laman yang mesra — ia berupa halaman penuh rangka `TypeError: … is not a function` dan `at … (file:line:col)`. Isyarat stack trace pada teks halaman menambah **Jelaskan ralat ini**, yang mengenal pasti pengecualian itu dan rangka paling dalam dalam projek, menjelaskan punca akar, dan memberi langkah pembaikan yang konkrit. Halaman prosa biasa tidak pernah mencetuskannya.

## Hanya-baca, dan jujur tentang liputan

Setiap tindakan berjalan dalam mod Ask dan mengatakannya: tiada pemasangan, tiada `npm add`, tiada komen, tiada larian semula, tiada push. Dan apabila sesuatu sumber tidak lengkap — senarai nasihat kosong, log CI yang diruntuhkan, trace terpotong — prompt itu menyuruh model melaporkannya secara jujur bukannya mendakwa keselamatan atau kelengkapan. Oleh sebab prompt menamakan endpoint yang tepat, model setempat yang kecil boleh melaksanakan keseluruhan aliran tanpa perancang sempadan.

## Ketersediaan

Chrome dan Firefox, dalam WebBrain 50.9.0 ke atas. Ini ialah bahagian programmer daripada [isu #335](https://github.com/webbrain-one/webbrain/issues/335); bahagian ilmiah keluar lebih dahulu, dan bahagian pelajar, guaman, kewangan, perubatan, serta paten dirancang seterusnya dengan pola yang sama.
