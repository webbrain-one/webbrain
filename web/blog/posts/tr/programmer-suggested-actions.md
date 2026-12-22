---
title: >
  WebBrain artık stack'inizi okuyor: paket sayfaları, Q&A, issue'lar, CI ve hatalar için önerilen aksiyonlar
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Bir npm, PyPI, crates.io, Go, RubyGems veya Packagist sayfası açın ve WebBrain'in yan paneli artık tek tıkla aksiyonlar sunuyor: kütüphaneyi özetleme, sürümlerini ve güvenlik uyarılarını kontrol etme ve gerçek kullanım örnekleri bulma. Stack Overflow soruları, GitHub issue'ları ve Actions çalıştırmaları ve her stack trace kendi aksiyonlarını alıyor.
excerpt: >
  WebBrain'in önerilen aksiyon pilleri artık bir programcı dikeyini kapsıyor. Tek tıkla bir paketi lisansı, popülaritesi ve bakım sağlığıyla özetler, sürümleri GitHub Advisory Database'e karşı kontrol eder, en çok oy alan Stack Overflow yanıtını çeker, bir GitHub issue'ını özetler, başarısız bir CI çalıştırmasını açıklar veya bir stack trace'i çözümler — hepsi salt okunur.
titleTag: >
  WebBrain artık stack'inizi okuyor: paket sayfaları, Q&A, issue'lar, CI ve hatalar için önerilen aksiyonlar - WebBrain Blogu
ogTitle: >
  WebBrain stack'inizi okuyor: paket, Q&A, issue, CI ve hata aksiyonları
ogDescription: >
  Tek tıkla kütüphane özetleri, GitHub Advisory güvenlik açığı kontrolleri, Stack Overflow yanıtları, GitHub issue ve CI açıklamaları ve stack trace çözümleme — Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık stack'inizi okuyor
twitterDescription: >
  npm/PyPI/crates/pkg.go.dev sayfaları, Stack Overflow, GitHub issue'ları ve Actions çalıştırmaları ve stack trace'ler artık tek tıkla salt okunur aksiyonlar alıyor. Chrome ve Firefox.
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
  **Bilimsel makale aksiyonları [#335 numaralı issue](https://github.com/webbrain-one/webbrain/issues/335)'un bir parçasıydı; bu ise programcılar parçası.** npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems veya Packagist'te bir paket sayfası açın ve yan panel artık **Bu kütüphaneyi özetle**, **Sürümleri ve güvenlik açıklarını kontrol et** ve **Kullanım örneklerini bul** seçeneklerini sunuyor. Bir Stack Overflow veya Stack Exchange sorusu, en çok oy alan yanıtla birlikte **Bu Q&A'i açıkla** seçeneğini alıyor. Bir GitHub issue **Bu issue'ı ve yeniden üretimi özetle** seçeneğini alıyor, bir GitHub Actions çalıştırması ise **Bu başarısız derlemeyi açıkla** seçeneğini alıyor. Metni bir stack trace'e benzeyen her sayfa **Bu hatayı açıkla** seçeneğini alıyor. Bunların her biri, tam ücretsiz JSON endpoint'ini adıyla belirten salt okunur bir Ask aksiyonudur; bu yüzden küçük bir yerel model bile çalıştırabilir — ve hiçbiri sizin adınıza bir şey kurmaz, çalıştırmaz, yorum yapmaz veya yeniden çalıştırmaz.
---

## Aynı desen, yeni kitle

Önerilen bir aksiyon yalnızca üç şeyden oluşur: sayfayı URL'sinden tanımak, bir insanın burada en çok ne yapmak istediğine karar vermek ve modele tam araçları ve endpoint'leri adıyla söyleyen bir prompt vermek. Bilimsel dikey bunu makaleler için yapıyordu; bu ise geliştiricilerin gerçekten indiği yerler için yapıyor — paket kayıt siteleri, Q&A siteleri, issue takipleri, CI logları ve ara sıra stack trace metninden kırmızı bir duvar.

## Paketler: nedir, güvenli mi, nasıl kullanırım

| Pil | Ne yapar |
| --- | --- |
| **Bu kütüphaneyi özetle** | Kayıt sitesi metadata'sını ve README'yi okur; paketin ne yaptığını, giriş noktalarını ve API yüzeyini, son sürümü ve yayın sıklığını, lisansını, popülaritesini (indirme veya yıldız), ana bağımlılıklarını ve bakım sağlığını bildirir. |
| **Sürümleri ve güvenlik açıklarını kontrol et** | Son sürümü sayfada görünen sürümle karşılaştırır, ardından ücretsiz [GitHub Advisory Database](https://github.com/advisories)'te önem derecesi ve düzeltilen sürümle güvenlik uyarılarını sorgular. GitHub'da bir şey yoksa "kesinlikle güvenli" demez, "uyarı bulunamadı" der. |
| **Kullanım örneklerini bul** | README'den ve projenin kendi dokümanlarından kopyalanabilir import ve çağrı parçacıklarını çeker, her birinin hedeflediği sürümü not eder ve kullanımdan kaldırılmış çağrıları işaretler. |

**npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (deps.dev üzerinden), **RubyGems** ve **Packagist**'i kapsıyor. Her prompt o ekosistemin gerçek API'sini ve eşleşen GitHub Advisory Database ekosistem etiketini (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`) sabit kodlar, böylece ajan tahmin etmek zorunda kalmaz — makale aksiyonlarından çıkan aynı ders: API şeklini tahmin etmek bir dizi 400 üretmişti. Uyarı araması bilinçli olarak `api.github.com/advisories` adresine bir **GET**'tir, çünkü Ask modu bir POST'u mutasyon sayar ve reddederdi; sorgu endpoint'i yalnızca POST olan OSV.dev de bu yüzden burada kullanılmıyor.

## Q&A, issue'lar ve CI

- **Bu Q&A'i açıkla** (Stack Overflow ve daha geniş Stack Exchange ağı): soruyu ve yanıtları okur ve sıralanmış yanıtları [Stack Exchange API](https://api.stackexchange.com)'den çeker; böylece kabul edilen veya en çok oy alan çözüm, çekinceleri ve daha iyi alternatifler temiz biçimde gelir. Her host'u kendi API site id'sine eşler (`stackoverflow`, `superuser`, `serverfault`, `askubuntu` veya `*.stackexchange.com` alt alan adı).
- **Bu issue'ı ve yeniden üretimi özetle** (GitHub issue'ları): raporu, yeniden üretim adımlarını ve ortamı, beklenen ile gerçek davranışı, güncel triyajı ve bir düzeltmenin hangi kodlara dokunacağını GitHub API'sinden yapılandırılmış issue ile birlikte yeniden anlatır. Yorum yapmaz, etiketlemez, bir şeyi kapatmaz.
- **Bu başarısız derlemeyi açıkla** (GitHub Actions çalıştırmaları): başarısız işin logunu okur, hatalı adımı ve hata satırını sabitler, olası nedeni açıklar ve yapılandırma veya kod değişikliği önerir. Log katlanmışsa, okuyamadığı kısmı söyler.

## Her stack trace açıklanır

Bazı hatalar arkadaş canlısı bir sitede yaşamaz — `TypeError: … is not a function` ve `at … (file:line:col)` kareleriyle dolu bir sayfadır. Sayfa metni üzerindeki bir stack trace sinyali **Bu hatayı açıkla** seçeneğini ekler; bu, istisnayı ve projedeki en derin kareyi tanımlar, kök nedeni açıklar ve somut düzeltme adımları verir. Normal bir düz yazı sayfası bunu asla tetiklemez.

## Salt okunur ve kapsama konusunda dürüst

Her aksiyon Ask modunda çalışır ve bunu söyler: kurulum yok, `npm add` yok, yorum yok, yeniden çalıştırma yok, push yok. Ve bir kaynak eksik olduğunda — boş bir uyarı listesi, katlanmış bir CI logu, kesilmiş bir trace — prompt modele güvenliği veya bütünlüğü iddia etmek yerine bunu açıkça bildirmesini söyler. Promptlar tam endpoint'leri adıyla belirttiği için, küçük bir yerel model bir sınır planlayıcıya gerek kalmadan tüm akışı yürütebilir.

## Kullanılabilirlik

Chrome ve Firefox'ta, WebBrain 50.9.0 ve sonrasında. Bu, [#335 numaralı issue](https://github.com/webbrain-one/webbrain/issues/335)'un programcılar parçası; bilimsel parça önce yayınlandı ve öğrenciler, hukuk, finans, tıp ve patentler parçaları aynı desenle sırada planlanıyor.
