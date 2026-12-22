---
title: >
  WebBrain 50 burada: yeni çevrimdışı modeller için görüş-öncelikli tarayıcı ajanı
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50, erişilebilirlik ağacına dayalı ve token verimliliğine odaklı backend'imizi küçük çevrimdışı modellerde yaşanan sıçramaya uyarlıyor. Görüş-öncelikli mod artık varsayılan olarak açık — ekran görüntüleri konuşuyor ve karar modelleri sayfaya daha yakın çalışıyor — metin tabanlı modeller için erişilebilirlik ağacını, küçük ve kaynakları kısıtlı makineler için ise daha hafif istemleri korumaya devam ediyoruz.
excerpt: >
  Çevrimdışı LLM dünyası son birkaç ayda hızla değişti. WebBrain 50 bu değişime ayak uyduruyor: görüş-öncelikli artık varsayılan, karar modelleri daha aktif ve daha hızlı, erişilebilirlik ağacı backend'i ise metin tabanlı modeller ve mütevazı donanım için yerinde duruyor. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 ve Nanbeige kişisel ve özel bir yapay zekâyı çok daha yetenekli kılıyor.
titleTag: >
  WebBrain 50 burada — görüş-öncelikli, bugünün çevrimdışı modelleri için tasarlandı - WebBrain Blogu
ogTitle: >
  WebBrain 50 burada: yeni çevrimdışı modeller için görüş-öncelikli
ogDescription: >
  WebBrain 50, görüş-öncelikli modu varsayılan yapıyor ve küçük çevrimdışı modellerdeki sıçramaya göre token verimli backend'imizi yeniden ayarlıyor — metin tabanlı modeller ve hafif makineler için erişilebilirlik ağacını korurken.
twitterTitle: >
  WebBrain 50 burada
twitterDescription: >
  Varsayılan olarak görüş-öncelikli, küçük çevrimdışı modellerin yeni sınıfı için ayarlanmış. Metin tabanlı ve mütevazı donanım için erişilebilirlik ağacı yerinde. Ücretsiz, açık kaynak, tarayıcınızda.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 çıktı.** Çevrimdışı LLM pazarı son birkaç ayda çok değişti — **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** ve **Nanbeige 3.3 3B** gibi modeller "insanların yapay zekâsını" bir yıl öncesine kıyasla çok daha yetenekli hale getirdi. Biz de WebBrain'in erişilebilirlik ağacına dayalı, token verimli backend'ini bu gerçeğe göre yeniden ayarladık: **görüş-öncelikli mod artık varsayılan olarak açık.** Ekran görüntüleri konuşuyor, karar modelleri sayfanın daha yakınında oturuyor ve tüm sistem daha hızlı çalışıyor. Metin tabanlı modeller için erişilebilirlik ağacını, küçük modeller ve kaynakları kısıtlı makineler için daha hafif istemleri korumaya devam ediyoruz — ve her gün kendi LingLoop 2'miz, LFM 3 ve Nanbeige tavanı daha da yukarı taşıyor.
---

## Çevrimdışı model manzarası değişti

On iki ay önce gerçekten işe yarar bir tarayıcı ajanının bir bulut API'sine dayanması gerekiyordu. Bu varsayım artık yok. Küçük, kuantanmış, cihaz üstü çalışan modellerden oluşan bir dalga — Ternary Bonsai 2 Vision, Liquid AI'nin LFM 2.5'i ve LFM 3 görüş hattı, Michionlion'ın Nanbeige'i, Qwen 3.8 ailesi ve Inkling 2 Mini gibi yeni gelenler — artık sıradan donanımda tarayıcıda çalışıyor. Ekran görüntülerini görüyor, bir sayfa hakkında akıl yürütüyor ve bir ajanın görev başına binlerce kez ihtiyaç duyduğu küçük karar-ver-eyle-devam-et çağrılarını yapıyorlar.

WebBrain farklı bir bahse göre inşa edilmişti: **token verimliliği** için tasarlanmış bir **erişilebilirlik-ağacı** backend'i; çünkü modeller küçüktü ve her token size pahalıya mal oluyordu. Bu bahis hâlâ doğru — ama modeller çok güçlendi ve modern, görsel bir web sayfasını anlamanın en hızlı yolu çoğu zaman ona bakmak. Bu yüzden 50'de backend'i eski kısıta değil, yeni gerçeğe uyarladık.

## Görüş-öncelikli artık varsayılan

En büyük değişiklik: **görüş-öncelikli mod varsayılan olarak açık.** WebBrain eskiden erişilebilirlik ağacını okur ve yalnızca mecbur kaldığında bir ekran görüntüsüne başvururken, artık oluşturulan sayfayı — ekran görüntüsünü — birinci sınıf bir girdi olarak ele alıyor. Ekran görüntüleri konuşuyor. Yerleşim, renk, simgeler, canvas öğeleri ve bir DOM ağacının düzleştirdiği her şey ajan için görünür hale geliyor.

Karar modelleri artık yerel olarak çalıştırmaya yetenekli ve ucuz olduğundan, **daha aktifler**: daha fazla bağlamla bakıyor, yargılıyor ve hareket ediyorlar; bu yargılama cihaz üstünde gerçekleştiği için ayrıca **daha hızlılar**. "Ekranda ne var" ile "sırada ne yapmalıyım" arasında sunucuya gidiş-dönüş yok.

## Erişilebilirlik ağacını çöpe atmadık

Görüş-öncelikli varsayılan olan mod, tek mod değil. Erişilebilirlik ağacı yolu hâlâ yerinde ve iki durumda hâlâ doğru araç:

- **Metin tabanlı modeller.** Seçtiğiniz model göremiyorsa, WebBrain yapılandırılmış ağacı tıpkı önceki gibi okur.
- **Küçük ve kaynakları kısıtlı makineler.** Düşük segmentli donanımda orta seviye istemlere düşer ve ağaca yaslanırız; böylece ajan görüşü her yere dayatmak yerine hızlı ve hafif kalır.

Bunu Ayarlar'da sabitleyebilirsiniz: görüş modu varsayılan olarak `auto`'dur (yetenekli bir görüş modeli hazır olduğunda açılır) ve elle açılıp kapatılabilir.

## Sırada ne var, her gün

Modeller yerinde saymıyor, backend'imiz de saymıyor. **LingLoop 2**, **LFM 3** ve **Nanbeige 3.3 3B** geliştikçe günlük derlemeler cihaz üstü tavanı daha yukarı itiyor — daha iyi görüş, daha iyi araç çağırma, daha küçük ayak izleri. WebBrain 50, kişisel, özel, çevrimdışı tarayıcı ajanının artık bir ödünleşme olmadığına dair bahsimiz: varsayılanın ta kendisi.

WebBrain ücretsiz ve açık kaynaklıdır (GPL-3.0-or-later), Chrome, Edge ve Firefox'ta çalışır, hesap gerektirmez ve istediğiniz herhangi bir modelde — yerel olanlar dahil — çalışır. 50'ye güncelleyin ve bakışını izleyin.
