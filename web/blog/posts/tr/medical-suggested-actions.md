---
title: >
  WebBrain eczane dolabını okuyor: ilaç etiketleri, bileşikler ve sağlık sayfaları için önerilen eylemler
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  DailyMed'de bir FDA ilaç etiketi, PubChem'de bir bileşik, bir MedlinePlus rahatsızlık sayfası veya CDC/WHO rehberi açtığınızda WebBrain'in yan paneli artık tek tıkla tıbbi eylemler sunuyor: etiketi özetle, yan etkileri ve etkileşimleri çıkar, bileşiği özetle, bir rahatsızlığı sade dille açıkla veya halk sağlığı rehberini özetle.
excerpt: >
  WebBrain'in önerilen eylem baloncukları artık bir tıbbi dikey alanı kapsıyor. DailyMed etiketlerinde Bu ilaç etiketini özetle ve Yan etkiler ve etkileşimler alırsınız; PubChem bileşikleri formül ve tehlikeler içeren bir özet alır; MedlinePlus sayfaları sade dille bir açıklama alır; CDC/WHO rehberleri ise tarihli bir özet alır — hepsi yalnızca okuma modunda, tıbbi tavsiye olmadığına dair uyarıyla.
titleTag: >
  WebBrain eczane dolabını okuyor: ilaç etiketleri, bileşikler ve sağlık sayfaları için önerilen eylemler - WebBrain Blogu
ogTitle: >
  Sağlık için WebBrain: ilaç etiketleri, bileşikler, rahatsızlıklar, rehberler
ogDescription: >
  Tek tıkla ilaç etiketi özetleri, yan etkiler ve etkileşimler, PubChem üzerinden bileşik özetleri, sade dille rahatsızlık açıklamaları ve CDC/WHO rehber özetleri — yalnızca okuma, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık eczane dolabını okuyor
twitterDescription: >
  DailyMed etiketleri, PubChem bileşikleri, MedlinePlus sayfaları ve CDC/WHO rehberleri artık tek tıkla yalnızca-okuma özetler ve açıklamalar alıyor. Chrome ve Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayısının altıncı dilimi tıbbi referansa ayrılmış.** DailyMed'de bir FDA ilaç etiketi açın, yan panel **Bu ilaç etiketini özetle** ve **Yan etkiler ve etkileşimler** sunuyor. Bir PubChem bileşiği, ücretsiz PubChem API'sinden formülü ve hesaplanan özellikleri çeken **Bu bileşiği özetle** alıyor. Bir MedlinePlus ansiklopedi veya ilaç bilgisi sayfası, sade dille **Bu rahatsızlığı açıkla** alıyor. CDC ve WHO sayfaları, yayımlayan kurum ve tarihle **Bu rehberi özetle** alıyor. Her şey yalnızca okuma — WebBrain asla doz vermez, reçete yazmaz veya tanı koymaz — ve her özet bunun tıbbi tavsiye olmadığını açıkça söylüyor.
---

## Aynı desen, referans belgelerde

İlaç etiketleri, bileşik kayıtları ve sağlık ansiklopedisi sayfaları uzun, yapılandırılmış ve zaten açık — önerilen eylemlerin tam da bunun için olduğu şey. Algılama URL biçimlidir ve ücretsiz, güvenilir bir API'nin bulunduğu yerde (PubChem'in PUG REST'i) istem API'yi adıyla anıyor; gerisi sayfayı doğrudan okuyor.

## İlaç etiketleri (DailyMed)

- **Bu ilaç etiketini özetle** etiketi okur (PDF etiket, kağıt PDF'lerle aynı `read_pdf` yolundan geçer) ve ilacı ve gücü/formu, onaylanan endikasyonları, dozajı, kontrendikasyonları, önemli uyarıları, dikkat çeken etkileşimleri ve özel popülasyonları her birini kendi bölümüne bağlı olarak bildirir.
- **Yan etkiler ve etkileşimler** yaygın ve ciddi advers reaksiyonları, varsa kutulu uyarıyı, kontrendikasyonları ve nelere dikkat edileceğiyle klinik olarak önemli etkileşimleri çıkarır.

## Bileşikler (PubChem)

**Bu bileşiği özetle** PubChem sayfasını okur ve moleküler formül, ağırlık ve yapı için ücretsiz PUG REST uç noktasını çağırır, ardından kimliği, kullanımları ve sayfadaki temel tehlikeleri bildirir — hızlı bir yön tarifi olarak, tam bir güvenlik bilgi formunun yerine geçen bir şey olarak değil.

## Rahatsızlıklar ve rehberler

- Bir MedlinePlus ansiklopedi veya ilaç bilgisi sayfası **Bu rahatsızlığı açıkla** alır: nedir, nedenleri ve risk faktörleri, belirtiler, nasıl teşhis edilir ve tedavi edilir, ne zaman sağlık kuruluşuna başvurulmalı — sade dille.
- CDC ve WHO sayfaları **Bu rehberi özetle** alır: yayımlayan kurum ve tarih, kimin için geçerli olduğu, temel öneriler ve varsa çekinceler veya kanıt gücü.

## Yalnızca okuma ve ne olmadığı konusunda dürüst

Burada hiçbir şey doz vermez, reçete yazmaz veya tanı koymaz. Her eylem Ask modundadır ve yalnızca okumadır, ve her biri size bir klinisyene onaylatmanızı söyleyen bir **tıbbi tavsiye değildir** uyarısı taşır. ClinicalTrials.gov zaten bilimsel makale dilimi tarafından ele alınıyor, bu yüzden tekrarlanmıyor.

## Kullanılabilirlik

Chrome ve Firefox'ta, WebBrain 50.10.0 ve sonrasında. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayısının tıbbi dilimidir; bilimsel, programcı, öğrenci, hukuk ve finans dilimleri ondan önce yayınlandı ve patenler dilimi aynı desende sırada planlanıyor.
