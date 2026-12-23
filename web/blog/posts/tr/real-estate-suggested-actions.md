---
title: >
  WebBrain bir ilanı adım adım gezdiriyor: gayrimenkul portalları için önerilen işlemler
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak veya Sahibinden'de bir gayrimenkul ilanı açın ve WebBrain'ın yan paneli artık tek tıkla gayrimenkul işlemleri sunuyor: ilanı özetle, değeri tahmin et ve kırmızı bayrakları işaretle, yakındaki ilanlarla karşılaştır veya birçok ilandan oluşan bir aramayı sırala.
excerpt: >
  WebBrain'ın önerilen işlem pilleri artık bir gayrimenkul dikeyini kapsıyor. Bir ilanda Bu ilanı özetle, Değeri tahmin et ve kırmızı bayrakları işaretle ve Yakındaki ilanlarla karşılaştır seçeneklerini alırsınız; bir portalın arama sayfasında Bu ilanları benim için sırala seçeneğini alırsınız — hepsi salt okunur ve sizin adınıza asla bir emlakçıyla iletişime geçmez.
titleTag: >
  WebBrain bir ilanı adım adım gezdiriyor: gayrimenkul portalları için önerilen işlemler - WebBrain Blogu
ogTitle: >
  WebBrain gayrimenkul ilanlarını okuyor: özet, değer, kırmızı bayraklar, emsaller
ogDescription: >
  Zillow, Redfin, Rightmove, Idealista, Hepsiemlak ve daha fazlasında tek tıkla ilan özetleri, değer ve kırmızı bayrak okumaları, yakındaki emsaller ve ilan sıralamaları — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık gayrimenkul ilanlarını okuyor
twitterDescription: >
  Zillow, Redfin, Rightmove, Idealista, Hepsiemlak ve Sahibinden ilanları artık tek tıkla özetleme, değer/kırmızı bayrak, emsal ve sıralama işlemleri alıyor. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayısının dokuzuncu dilimi ev aramaya ayrıldı.** Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden veya Emlakjet'te bir ilan açın ve yan panel şunları sunuyor: **Bu ilanı özetle** (fiyat, yatak odası ve banyo sayısı, alan, özellikler, fiyat geçmişi ve masraflar, sayfadan alıntılanarak), **Değeri tahmin et ve kırmızı bayrakları işaretle** (fiyat geçmişi, birim alan fiyatı, durum ve maliyet uyarıları, ayrıca doğrulanması gerekenler) ve **Yakındaki ilanlarla karşılaştır** (aynı portalda oluşturulmuş bir emsal araması). Bir portalın arama veya kategori sayfasında **Bu ilanları benim için sırala** seçeneğini alırsınız. Her şey salt okunur: WebBrain asla bir emlakçıyla iletişime geçmez, gezinti randevusu almaz ve hiçbir şeyi değiştirmez; değer okuması da değerleme değil olarak etiketlenir.
---

## Aynı desen, en büyük alışverişte

Portallar yoğundur, bölgeye özgüdür ve düz bir fetch'e karşı büyük ölçüde bot engellidir — bu yüzden işlemler açık sekmeyi `read_page` ile okur ve emsaller için JSON API yerine `research_url` kullanır. Tespit, ABD, Birleşik Krallık, AB ve Türk portallarında URL şeklindedir ve tek bir ilanı arama sayfasından ayırır, böylece doğru seçeneği görürsünüz.

## Tek bir ilan

- **Bu ilanı özetle** istenen fiyatı ve para birimini, gayrimenkul türünü, yatak odası ve banyo sayısını, brüt ve arsa alanını, konumu, yapım yılını, öne çıkan özellikleri, ilanın yaşını ve fiyat değişikliklerini ile gösterilen aidat, vergi veya diğer maliyetleri raporlar — rakamları alıntılayarak.
- **Değeri tahmin et ve kırmızı bayrakları işaretle** istenen fiyatı fiyat geçmişiyle ve varsa birim alan fiyatıyla karşılaştırır, uzun süredir listede kalmayı, tekrarlanan indirimleri, işgal veya durum uyarılarını ve özel masraf kesintilerini işaretler; ayrıca bizzat veya kayıtlarla doğrulanması gerekenleri listeler. Bu kaba bir okumadır, değerleme değil.
- **Yakındaki ilanlarla karşılaştır** adresi, fiyatı, büyüklüğü ve türü alıp portalda yakın emsalleri arar ve ardından istenen fiyatın yüksek, yerinde mi yoksa düşük mü göründüğünü söyler — resmi bir eksper raporu değil.

## Birçok ilanın araması

Bir portalın arama veya kategori sayfasında **Bu ilanları benim için sırala** görünen ilanları kaydedilmiş kriterlerinize (fiyat, büyüklük, yatak/banyo, bölge, işe gidiş süresi) uygunluklarına göre triyajlar, bayat veya yinelenen kayıtları işaretler ve önce hangilerine bakmanızı önerir.

## Salt okunur ve sınırlar konusunda net

Hiçbir şey bir emlakçıyla iletişime geçmez, sorgu göndermez veya gezinti randevusu almaz. Fiyat ve değer okumaları kaba okuma olarak etiketlenir, finansal tavsiye değildir; bir portalın kök sayfası ya da benzer bir adres gayrimenkul işlemi almaz.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50.10.1 ve sonrasında. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayısının gayrimenkul dilimidir; bilimsel, programcı, öğrenci, hukuk, sağlık, finans, patent ve iş dilimleri ondan önce yayınlandı; haber, seyahat ve destek ise aynı desende sırada planlanıyor.
