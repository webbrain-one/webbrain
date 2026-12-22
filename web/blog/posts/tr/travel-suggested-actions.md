---
title: >
  WebBrain seyahati planlıyor: uçuşlar, oteller ve programlar için önerilen işlemler
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Booking.com, Expedia, Kayak, Skyscanner, Airbnb veya Google Travel'da bir uçuş, otel veya kiralama açın ve WebBrain'ın yan paneli artık tek tıkla seyahat işlemleri sunuyor: seçeneği ve ücretlerini özetleme, tarife ve iptal kurallarını açıklama, alternatiflerle karşılaştırma veya bir onayı ve son tarihlerini özetleme.
excerpt: >
  WebBrain'ın önerilen işlem baloncukları artık bir seyahat dikeyini kapsıyor. Bir uçuş veya otelde Bu seçeneği özetle, Tarife ve iptal kurallarını açıkla ve Alternatiflerle karşılaştır işlemlerini alırsınız; bir onayda ise tam bir seyahat programı özeti ve önemli son tarihler — hepsi salt okunur ve asla rezervasyon yapmaz veya ödeme yapmaz.
titleTag: >
  Uçuşlar, oteller ve programlar için önerilen işlemler - WebBrain Blogu
ogTitle: >
  WebBrain seyahatinizi okur: seçenekler, tarife kuralları, emsaller ve programlar
ogDescription: >
  Booking, Expedia, Kayak, Airbnb ve daha fazlasında tek tıkla seyahat seçeneği özetleri, tarife ve iptal açıklamaları, emsal aramaları ve program/son tarihi özetleri — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık seyahati planlıyor
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb ve Google Travel artık tek tıkla özetleme, tarife kuralı, karşılaştırma ve program işlemleri sunuyor. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayfasının on birinci dilimi seyahat için.** Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda veya Google Travel'da bir uçuş, otel veya kiralama açın ve yan panel **Bu seçeneği özetle** (fiyat ve kapsamı, tarihler, güzergâh veya konum, oda veya koltuk tipi ve ödeme sırasında eklenen ücretler), **Tarife ve iptal kurallarını açıkla** (değişiklik ve iptal son tarihleri ile ücretleri, iade edilebilirlik, bagaj, depozito) ve **Alternatiflerle karşılaştır** (aynı tarihler için oluşturulmuş emsal arama) sunar. Bir onay veya program sayfasında **Bu programı özetle** ve **Önemli detaylar ve son tarihler** alırsınız. Her şey salt okunurdur: WebBrain asla rezervasyon yapmaz, ödeme yapmaz veya ödeme bilgilerinize dokunmaz ve gösterilen fiyatların değişebileceğini belirtir.
---

## Aynı desen, ödeme labirentinde

Seyahat siteleri, etiket fiyatı ile gerçek fiyatın ayrıştığı ve iptal ince yazısının seyahati belirlediği yerlerdir. Ayrıca düz bir fetch'e karşı yoğun biçimde bot engeliyle korunurlar, bu yüzden her işlem açık sekmeyi `read_page` ile okur ve emsaller için `research_url` kullanır — JSON API yok. Algılama, tek bir seçeneği, bir arama listesini ve bir onay sayfasını birbirinden ayırır.

## Bir seçenek

- **Bu seçeneği özetle** fiyatı ve para birimini ve kapsamını, tarihleri veya saatleri, güzergâhı veya konumu, aktarmaları veya giriş detaylarını, oda veya koltuk tipini, varsa puanını ve dâhil olan ile ücretli ekleri — bagaj, vergiler, tatil köyü ücretleri — sayfadan alıntılayarak bildirir ve fiyatın değişebileceğini not eder.
- **Tarife ve iptal kurallarını açıkla** değişiklik ve iptal son tarihlerini ve ücretlerini, iade edilebilirliği, no-show kurallarını, bagaj ve depozito koşullarını ve giriş saatlerini çeker, politikanın tam ifadesini alıntılar ve bariz olmayan her şeyi işaretler.
- **Alternatiflerle karşılaştır** aynı sitede sizin tarihleriniz için emsal seçenekleri arar ve toplam fiyat, zamanlama, konum ve esnekliği tartar, ödünleşimlerle en iyi değeri önerir.

## Bir onay

Bir rezervasyon onayında veya programda **Bu programı özetle** her uçuş bacağı veya konaklama için tarihleri, saatleri, onay numaralarını ve toplamları listeler ve **Önemli detaylar ve son tarihler** giriş ve biniş saatlerini, iptal ve değişiklik son tarihlerini, ödeme son tarihlerini ve gereken belge veya işlemleri öne çıkarır.

## Salt okunur ve rezervasyon yapmaz

Bunların hiçbiri rezervasyon yapmaz, ödeme yapmaz veya kart girmez — bir ajanın "rezervasyon yap"a tıkladığı an, sizin niyet etmediğiniz andır. Fiyatlar gösterildikleri gibi etiketlenir ve değişebilir; portal köklerine ve benzer görünen alan adlarına seyahat işlemleri verilmez.

## Kullanılabilirlik

Chrome ve Firefox'ta, WebBrain 50.10.1 ve sonrası. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) sayfasının seyahat dilimidir; bilimsel, programcı, öğrenci, hukuk, sağlık, finans, patent, iş, gayrimenkul ve haber dilimleri ondan önce yayınlandı ve sonraki destek aynı desen üzerinde planlanıyor.
