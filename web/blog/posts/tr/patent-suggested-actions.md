---
title: >
  WebBrain patentleri okuyor: Google Patents, Espacenet ve USPTO için önerilen işlemler
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Google Patents, Espacenet, FreePatentsOnline veya USPTO'da bir patent açın ve WebBrain'ın yan paneli artık tek tıkla patent işlemleri sunuyor: patent özetleme, önceki teknik ve benzer patentleri bulma, istemleri ve hukuki durumu çıkarma.
excerpt: >
  WebBrain'ın önerilen işlem pilleri artık bir patent dikeyini kapsıyor. Tek tıkla bir patent, tanımlayıcıları, tarafları, tarihleri ve bağımsız istemleriyle özetlenir, önceki teknik için Espacenet ve Google Patents'te arama yapılır ya da istemler ve sayfanın gösterdiği hukuki durum listelenir — hepsi salt okunur, hukuki görüş olmadığına dair bir uyarıyla.
titleTag: >
  WebBrain patentleri okuyor: Google Patents, Espacenet ve USPTO için önerilen işlemler - WebBrain Blogu
ogTitle: >
  WebBrain patentleri okuyor: özet, önceki teknik, istemler ve durum
ogDescription: >
  Tek tıkla patent özetleri, Espacenet ve Google Patents'te önceki teknik aramaları ve istem/hukuki-durum çıkarma — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık patentleri okuyor
twitterDescription: >
  Google Patents, Espacenet ve USPTO sayfaları artık tek tıkla özetleme, önceki teknik ve istem/durum işlemleri kazanıyor. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) diliminin yedincisi patentler için.** Google Patents, Espacenet, FreePatentsOnline veya USPTO'da bir patent açın ve yan panel **Bu patentin özetini çıkar** (tanımlayıcılar, devralan ve mucitler, tarihler, teknik alan, çözdüğü sorun ve bağımsız istemlerin sade dille okunması), **Önceki teknik ve benzer patentleri bul** (Espacenet ve Google Patents'te işlenmiş bir arama) ve **İstemleri ve hukuki durumu çıkar** (bağımsız istemler aynen, artı sayfanın bildirdiği durum) sunar. Her şey salt okunurdur: WebBrain asla başvuru yapmaz veya bir şeyi düzenlemez, ve her özet kapsam veya geçerlilik konusunda hukuki görüş olmadığını açıkça söyler.
---

## En yoğun belgelerde aynı desen

Patentler, "bu metin duvarını benim için oku" sayfasının doruk noktasıdır: tanımlayıcılar ve tarihlerden oluşan bir kapak sayfası, ardından hukuk diliyle yazılmış bir istem bölümü, sonra bir tarifname. Algılama URL biçimlidir — patent veritabanları ve USPTO — ve işlemler açık sayfayı okur, önceki teknik için ise kırılgan bir JSON API yerine tarayıcının işlediği patent aramasını kullanır.

## Ne elde edersiniz

- **Bu patentin özetini çıkar** başlığı, yayın ve başvuru numaralarını, devralanı ve mucitleri, başvuru ve rüçhan tarihlerini, teknik alanı, sorunu ve bağımsız istemlerin sade dille özetini bildirir, dayandığı istem numaralarını alıntılar. Bir patent PDF'si, makale ve etiket PDF'leriyle aynı `read_pdf` yolundan geçer.
- **Önceki teknik ve benzer patentleri bul** başlığı, sınıflandırmayı ve istemleri çeker, ardından Espacenet ve Google Patents'te arama yapar ve önceki veya ilgili belgeleri yayın numaraları ve bağlantılarla gruplar — resmi bir önceki teknik görüşü değil, başlangıç araması olarak etiketlenir.
- **İstemleri ve hukuki durumu çıkar** bağımsız istemleri eksiksiz yeniden üretir, bağımlı olanları özetler ve sayfanın gösterdiği durumu (aktif, süresi dolmuş, terk edilmiş, beklemede) aile ve bakım olaylarıyla birlikte bildirir, bağımsız olarak doğrulanmadığını belirterek.

## Salt okunur ve sınırlar konusunda dürüst

Patent kapsamı ve geçerliliği hukuki sorular olduğundan, her işlem hukuki görüş olmadığını belirtir ve sicilin güncel olduğunu iddia etmek yerine sayfanın hangi durumu yansıttığını söyler. Hiçbir şey başvurmaz, ücret ödemez veya bir kaydı düzenlemez. Arama kökleri (`patents.google.com/`) ve benzer görünen ana bilgisayarlar patent işlemi almaz.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50.10.1 ve sonrasında. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) için patent dilimidir; bilimsel, programcı, öğrenci, hukuki, tıbbi ve finans dilimleri ondan önce yayınlandı ve iş, gayrimenkul, haber, seyahat ve destek dilimleri aynı desende sırada planlanıyor.
