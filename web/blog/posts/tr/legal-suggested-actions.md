---
title: >
  Hukukçular için WebBrain: kararlar, dava dosyaları, kanunlar ve tasarılar için önerilen işlemler
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Bir mahkeme kararını, bir dava dosyasını, bir kanunu veya bir tasarıyı açın ve WebBrain'ın yan paneli artık tek tıkla hukuki işlemler sunuyor: davayı özetleme, emsal ve benzer kararları bulma, dayandığı kaynakları çıkarma, dava dosyasını ve süreleri özetleme, bir kanunun güncel metnini kontrol etme ya da bir tasarıyı ve durumunu özetleme.
excerpt: >
  WebBrain'ın önerilen işlem baloncukları artık bir hukuk dikeyini kapsıyor. Kararlarda Bu davayı özetle, Emsal bul ve Önemli atıfları çıkar işlemlerini alırsınız; dava dosyaları bir süre özeti alır; kanunlar ve tasarılar güncel metin ve durum özetleri alır — hepsi salt okunur, "hukuki tavsiye değildir" uyarısıyla.
titleTag: >
  Hukukçular için WebBrain: kararlar, dava dosyaları, kanunlar ve tasarılar için önerilen işlemler - WebBrain Blogu
ogTitle: >
  Hukukçular için WebBrain: dava, dosya, kanun ve tasarı işlemleri
ogDescription: >
  Tek tıkla dava özetleri, emsal araması, atıf çıkarma, dava dosyası süreleri, kanun güncelliği ve tasarı durumu — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık hukuku sizinle okuyor
twitterDescription: >
  Mahkeme kararları, dava dosyaları, kanunlar ve tasarılar artık tek tıkla özetleme, emsal, atıf, süre ve durum işlemleri alıyor. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[#335 sayılı issue](https://github.com/webbrain-one/webbrain/issues/335)'un dördüncü dilimi hukuki çalışmaya ayrılmış.** CourtListener, Google Scholar Case Law, Cornell LII veya Justia'da bir mahkeme kararı açtığınızda yan panel **Summarize this case**, **Find precedent & similar cases** ve **Extract key citations** sunuyor. Bir dava dosyası **Summarize the docket & deadlines** alıyor. Bir kanun veya yönetmelik — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — **Summarize this statute & current text** alıyor. congress.gov'daki bir tasarı **Summarize this bill & status** alıyor. Her şey salt okunur: WebBrain hiçbir belge sunmaz, imzalamaz veya bir sayfayı değiştirmez ve her özet düz bir "hukuki tavsiye değildir" notu taşır.
---

## Aynı desen, daha yüksek risk

Hukuk sayfaları önerilen işlemler için doğal bir uyum sağlar çünkü iş tekrarlayıcıdır ve kaynak zaten sekmede açıktır: bir kararı oku, hükmü çıkar, onu kimin atıfladığını bul, süreleri not et. Algılama URL biçimlidir (mahkemeler, içtihat siteleri, kanun barındırıcıları, yasama organları) ve işlemler küçük bir modelin çalıştırabilmesi için tam okuma aracının adını verir.

## Kararlar ve içtihat

- **Summarize this case** kararı okur (PDF bir karar, kâğıt PDF'lerle aynı `read_pdf` yolundan geçer) ve tarafları ile usuli durumu, hukuki soruları, hükmü ve belirleyici gerekçeyi, varsa karşı oy veya katılma oyunu ve sonucu — sayfa ya da bölüm atıflarıyla — döndürür.
- **Find precedent & similar cases** dava adını, atıfı ve meseleleri çeker, ardından CourtListener ve Google Scholar'da içtihat arar ve bulduklarını meseleye etkisine göre gruplar (destekleyici, karşıt, temel).
- **Extract key citations** belgenin dayandığı dava, kanun ve yönetmelikleri ve her birinin neyi desteklediğini listeler; sayfanın iptal edilmiş, değiştirilmiş veya yürürlükten kaldırılmış olarak işaretlediği her şeyi vurgular.

## Dava dosyaları, kanunlar ve tasarılar

- Bir CourtListener dava dosyası **Summarize the docket & deadlines** alır: başvuru ve kararların kronolojik okuması, güncel usuli durum, taraflar ve vekilleri, yaklaşan tarihler ve dosya tam yüklenmediğinde boşlukların belirtilmesi.
- Kanunlar ve yönetmelikler **Summarize this statute & current text** alır: yetki alanı ve atıf, hükmün ne gerektirdiği, tanımlanan terimler, istisnalar ve yaptırımlar ile sayfada yer alan yürürlük veya değişiklik tarihi — ve kanunun güncel olduğunu iddia etmek yerine hangi sürümü okuduğunu söyler.
- Tasarılar **Summarize this bill & status** alır: başlık, teklif sahipleri, yasama aşaması ve son işlem, temel hükümler ve komisyona havaleler.

## Neden citator yok ve neden dürüst

Hukuki araştırmanın iki zor yanı — bu hâlâ geçerli bir kanun mu ve editoryal geçmişler neler — normalde ücretli bir citator (KeyCite, Shepard's) veya artık bir token gerektiren CourtListener API'si ister. WebBrain bunu taklit etmez. Emsal işlemi tarayıcının görüntülediği içtihat aramasını kullanır ve istemler, sonraki işlemin doğrulanmadığını ve kanunun güncelliğinin bağımsız olarak kontrol edilmediğini açıkça söyler. Her özet **hukuki tavsiye değildir** etiketi taşır.

## Salt okunur ve güvenli

Hiçbir şey belge sunmaz, bir şey imzalamaz, form göndermez veya sayfa düzenlemez. Hukuki çalıştırmalar Ask modunda kalır ve okunan her şey güvenilmez içerik olarak ele alınır, dolayısıyla emredici metin gizleyen bir dilekçe veya karar ajanı yönlendiremez.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50.9.0 ve sonrası. Bu, [#335 sayılı issue](https://github.com/webbrain-one/webbrain/issues/335)'nun hukuk dilimidir; bilimsel, programcı ve öğrenci dilimleri ondan önce yayınlandı ve finans, tıp ile patent aynı desende sırada planlanıyor.
