---
title: >
  Vision modunun tanıtımı (diğer adıyla "Tesla" modu): WebBrain yalnızca görme duyusuyla
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Vision modu (diğer adıyla "Tesla" modu) WebBrain'in yalnızca görme duyusuyla hareket etmesini sağlar. Kameralarla süren bir Tesla gibi, WebBrain'in Act çalıştırmaları sayfayı yalnızca ekran görüntüsü olarak görür ve fare ile klavyeyle işlem yapar. Kapatınca WebBrain daha çok Waymo gibi çalışır; sayfanın erişilebilirlik ağacını da ekler.
excerpt: >
  Vision modu (diğer adıyla "Tesla" modu), Act çalıştırmalarının sayfayı ekran görüntüleri üzerinden görmesini sağlar; tıpkı yalnızca kameralarla süren bir araba gibi. Kapatınca WebBrain daha çok Waymo gibi çalışır ve sayfanın yapısını da okur.
titleTag: >
  Vision Modunun Tanıtımı - WebBrain Blogu
ogTitle: >
  Vision modunun tanıtımı (diğer adıyla "Tesla" modu)
ogDescription: >
  WebBrain'in vision modu (diğer adıyla "Tesla" modu): girdi ekran görüntüsü, çıktı fare ve klavye. Kapatınca daha çok Waymo gibi çalışır; erişilebilirlik ağacı ek bir sensör olur.
twitterTitle: >
  WebBrain'de Vision modunun tanıtımı
twitterDescription: >
  Yalnızca görme (diğer adıyla "Tesla" modu), kameralarla süren bir Tesla gibi. Kapatın ve Waymo yaklaşımı devreye girsin: ekran görüntüleri artı sayfanın erişilebilirlik ağacı.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Vision modu (diğer adıyla "Tesla" modu) webi yalnızca piksellerle görür.** Kameralarla süren bir Tesla gibi, WebBrain'in Act çalıştırmaları doğrudan ekran görüntülerinden çalışabilir.
---

## Sürüşün iki yolu

Otonom araba geliştirmenin iki bilinen yolu var. Tesla kameralara yatırım yaptı: araba yola bir insan gibi bakıyor ve gerisini fotoğraflardan çıkarıyor. Waymo ise sensörleri yığıyor: lidar, radar ve kameralar, üstüne ayrıntılı haritalar; böylece araba hiçbir zaman tek bir girdi türüne bağımlı kalmıyor.

Bir tarayıcı ajanı da aynı seçimi yapmak zorunda.

**Vision modu** (diğer adıyla "Tesla" modu) açıkken bir Act çalıştırması sekmeyi yalnızca ekran görüntüsü olarak görür. Modelin görüşünde erişilebilirlik ağacı yok, öğe referansı yok, CSS seçicisi yok. Fare ve klavyeyle yaptığınız gibi, ekran koordinatlarına tıklayarak, yazarak, kaydırarak ve sürükleyerek işlem yapar.

Vision modu **kapalıyken** WebBrain daha çok Waymo gibi çalışır. Ajan sayfanın erişilebilirlik ağacını okur, öğeleri referans ve seçiciyle hedefler ve gerektiğinde ekran görüntülerini bir girdi daha olarak kullanır.

## Neden yalnızca görme

- **Sayfa yapısının eksik veya yanıltıcı olduğu yerde işe yarar.** Canvas editörleri, haritalar, grafikler, oyunlar ve özel widget'lar erişilebilirlik ağacında çoğu zaman boş bir kutu olarak görünür. Ekranda ise son derece nettirler.
- **Sizin gördüğünüzü görür.** Bir çerez uyarısı bir düğmenin üstünü kapattıysa model uyarıyı görür, DOM'da tıklanabilir görünen bir düğmeyi değil.
- **Modeller artık bu işte iyi.** Güncel görme modelleri küçük düğmeleri ve bağlantıları isabet edecek kadar isabetli işaret ediyor. WebBrain onların yanıtlarını sizin için sayfaya geri eşler; retina ekranlar, tarayıcı yakınlaştırması ve 0–1000 koordinatıyla yanıt veren modeller üzerinden.
- **Ucuz kalır.** Bir çalıştırma tam bir ekran görüntüsüyle başlar. Her eylemden sonra WebBrain ekranın yalnızca değişen kısmını gönderir, büyük bölümü değiştiyse yeni bir tam kare gönderir, ya da tek satırlık "no visible change" der. Model gerektiğinde küçük yazılara yakınlaştırabilir.

## Waymo ne zaman kazanır

Yalnızca görme her zaman yeterli değildir ve WebBrain, işi yalnızca sayfa yapısının yapabildiği durumlarda erişilebilirlik ağacına kendi kendine geçiyor zaten:

- bir dosya yükleme etrafındaki birkaç adımda, çünkü yerel dosya seçici sayfanın dışında açılır; ekran görüntüleri oraya ulaşamaz;
- tamamlanması sayfanın kendi öğe listesine karşı kanıtlanması gereken bir site iş akışı çalışırken;
- tüm bir sohbeti okumasını istediğinizde işin geri kalanında, çünkü WebBrain son mesaja ulaştığını doğrulamak zorundadır;
- WhatsApp Web ve Telegram'da; WebBrain sohbetin kiminle olduğunu sayfa yapısı üzerinden kontrol eder.

Yükleme bitince ya da çalıştırma iş akışından veya sohbet sayfasından çıkınca, taze bir ekran görüntüsüyle görmeye geri döner.

Vision modunu kendiniz de kapatmak isteyebilirsiniz: yazıları piksellerden çok daha iyi okuyan küçük bir yerel model kullandığınızda ya da uzun formlu bir sitede en isabetli öğe hedeflemesini istediğinizde. Modeliniz hiç görüntü almıyorsa WebBrain otomatik olarak erişilebilirlik ağacına geri düşer.

## Nasıl kullanılır

Vision modu varsayılan olarak **Auto**'dadır; yani görüntüleri kabul eden modeli olan her Act çalıştırması onu zaten kullanır. Bunu değiştirmek için **Settings → Advanced → Vision mode** yolunu açın ve **Auto** ya da **Off** seçin. Hemen yanındaki **Vision screenshot size** ayrıntı ile token arasında takas yapar: Economy, Balanced veya Sharp.

Ayarlarınız taşınır: Vision modunu kapattıysanız kapalı kalır. Ask ve Dev çalıştırmaları değişmez, çünkü Vision modu yalnızca Act için geçerlidir.

Yola uygun arabayı seçin. Hangisiyle sürdüğünüzü duymak isteriz.

Tesla ve Waymo ilgili sahiplerinin ticari markalarıdır. WebBrain bu şirketlerden hiçbiriyle bağlantılı değildir; adlar yalnızca bir benzetmeden ibarettir.

Etiketler: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
