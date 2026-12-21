---
title: >
  WebBrain beyannamelerinizi okur: SEC EDGAR ve piyasa sayfaları için önerilen eylemler
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  SEC EDGAR'da bir 10-K veya bir hisse senedi fiyat sayfası açın ve WebBrain'in yan paneli artık tek tıkla finansal eylemler sunuyor: beyannameyi özetle, temel finansal verileri ve risk faktörlerini çıkar, EDGAR'ın veri API'si üzerinden önceki beyannameyle karşılaştır, ve bir şirketin finansallarını ile hisseyi hareket ettiren şeyi özetle.
excerpt: >
  WebBrain'in önerilen eylem pilleri artık bir finans dikeyini kapsıyor. EDGAR beyannamelerinde Summarize this filing, Key financials & risk factors, ve Compare with prior filing alırsınız; fiyat sayfalarında bir şirket finansalı özeti ve "what is moving it" kırılımı — hepsi salt okunur, yatırım tavsiyesi değildir uyarısıyla.
titleTag: >
  SEC beyannameleri ve piyasa fiyatları için önerilen eylemler — WebBrain Blogu
ogTitle: >
  WebBrain beyannamelerinizi okur: EDGAR ve piyasa önerilen eylemleri
ogDescription: >
  Tek tıkla beyanname özetleri, temel finansal veriler ve risk faktörleri, data.sec.gov üzerinden önceki dönem karşılaştırması, ve şirket/fiyat özetleri — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık SEC beyannamelerinizi okuyor
twitterDescription: >
  Bir 10-K veya fiyat sayfası açın ve tek tıkla beyanname özetleri, finansal veriler ve risk faktörleri, önceki yıl karşılaştırması ve "what's moving it" alın. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[Sorun #335](https://github.com/webbrain-one/webbrain/issues/335)'in beşinci dilimi finans içindir.** SEC EDGAR'da bir 10-K, 10-Q veya 8-K açın ve yan panel **Summarize this filing**, **Key financials & risk factors**, ve — beyanname URL'si bir CIK taşıyorsa — **Compare with prior filing** sunar; bu, şirketin beyanname geçmişini EDGAR'ın ücretsiz `data.sec.gov` API'sinden çeker ve eşleşen önceki dönem belgesini okur. Yahoo Finance, Nasdaq, MarketWatch, Google Finance veya bir WSJ/Bloomberg/Reuters/FT fiyat sayfasında bir hisse fiyatı açın ve **Summarize this company's financials** ile **Recent filings & what is moving it** alırsınız. Her şey salt okunurdur: WebBrain asla işlem yapmaz ve her özet açıkça yatırım tavsiyesi olmadığını belirtir.
---

## Parayla ilgili belgelerde aynı desen

Beyannameler ve fiyat sayfaları yoğun, yapılandırılmış ve zaten sekmede açıktır — önerilen eylemlerin tam olarak bu şekil içindir. Algılama URL biçimlidir: EDGAR belge ve gezinme sayfaları, ve piyasa/fiyat sunucuları. Eylemler tam okuma aracını adlandırır ve, ücretsiz bir JSON API güvenilir olduğunda, tam endpoint'i de.

## EDGAR beyannameleri

- **Summarize this filing** belgeyi okur (bir HTML beyannamesi `read_page` üzerinden, bir beyanname PDF'i `read_pdf` yönlendirmesi üzerinden) ve beyan eden, form türü ve dönemi, önemli iş ve finansal gelişmeleri, temel rakamları, ve risk faktörleri ile hukuki süreçleri — bölüm referanslarıyla — döndürür.
- **Key financials & risk factors** gelir, net kâr, nakit ve borç, segment sonuçları ve rehberliği belirtildiği gibi listeler, ardından temel riskleri sade ifadelerle özetler, her rakamda dönem ve birimlerle.
- **Compare with prior filing** (yalnızca beyanname URL'si bir CIK ortaya koyduğunda) `data.sec.gov/submissions/CIK##########.json`'ı çağırarak önceki dönem için aynı form türünü bulur ve yıl bazlı değişiklikleri ile yeni veya düşürülen riskleri bildirir.

## Fiyat ve piyasa sayfaları

- **Summarize this company's financials** fiyat sayfasını okur ve EDGAR'ın `company_tickers.json`'ı üzerinden ticker'ı bir CIK'e eşler, ardından en son beyannameleri çeker, ve iş, gelir ve kâr trendini, sayfadaki değerleme rakamlarını, ve en son önemli beyannameleri bildirir.
- **Recent filings & what is moving it** sayfadaki fiyat hareketini ve haberleri okur ve son haberleri ile SEC beyannamelerini arar, ardından tarihli katalizörleri serer ve doğrulayamadığı şeyi söyler.

Finans-haber sunucusundaki genel bir haber *makalesi* bilinçli olarak fiyat sayfası olarak ele alınmaz — yalnızca piyasa verisi ve fiyat rotaları bu eylemleri alır.

## Salt okunur ve dürüst

Hiçbir şey işlem yapmaz, emir vermez, veya sayfayı değiştirmez. EDGAR'ın veri API'si bir iletişim içeren User-Agent ister, ki bunu istemler ayarlar. Ve her özet **not investment advice** olarak etiketlenmiştir, rakamlar geldikleri bölüme bağlıdır, böylece eyleme geçmeden önce doğrulayabilirsiniz.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50.9.0 ve sonrasında. Bu, [Sorun #335](https://github.com/webbrain-one/webbrain/issues/335)'in finans dilimidir; bilimsel, programcı, öğrenci ve hukuki dilimler ondan önce yayınlandı, ve tıbbi ile patentler aynı desende sırada planlanıyor.
