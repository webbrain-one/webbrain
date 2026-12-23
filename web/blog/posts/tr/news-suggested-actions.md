---
title: >
  Manşetin ötesini okuyun: haber makaleleri için önerilen işlemler
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  NYT, Guardian, BBC, Reuters, AP ve diğer büyük yayınlarda bir haber makalesi açın; WebBrain'in yan paneli artık tek tıkla işlemler sunuyor: haberi birincil kaynağına kadar izleyin, kimin finanse ettiğini veya kime ait olduğunu kontrol edin ve kaynaklı iddiaları dayanaksız olanlardan ayırarak özetleyin.
excerpt: >
  WebBrain'in önerilen işlem baloncukları artık bir haber ve araştırma dikeyini kapsıyor. Bir makalede şu işlemleri alırsınız: Haberi kaynağına izleyin, Bunu kim finanse etti veya kime ait ve Özetle ve doğrulanmamış iddiaları işaretle — salt okunur, resmî bir fact-check değil ve sayfaya asla dokunmaz.
titleTag: >
  Haber makaleleri için önerilen işlemler: kaynaklar, finansman ve iddialar - WebBrain Blogu
ogTitle: >
  WebBrain haberleri eleştirel okuyor: kaynaklar, finansman, doğrulanmamış iddialar
ogDescription: >
  Büyük haber sitelerinde tek tıkla haberden kaynağa izleme, finansman ve sahiplik kontrolleri ve iddia iddia özetler — salt okunur, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık manşetin ötesini okuyor
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP ve diğerleri artık tek tıkla kaynağa izleme, finansman ve sahiplik ile iddia işaretleme işlemleri sunuyor. Salt okunur. Chrome ve Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) dilimlerinin onuncusu haberleri eleştirel okumak için.** New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist veya ProPublica'da bir makale açın ve yan panel **Haberi kaynağına izleyin** işlemini sunuyor — haberin dayandığı çalışmayı, başvuruyu, veri setini veya basın bültenini bulur ve makaleyi ona karşı kontrol eder —, **Bunu kim finanse etti veya kime ait** (sponsorluk, beyanlar ve yayının sahipliği) ve **Özetle ve doğrulanmamış iddiaları işaretle**, her temel iddiayı kaynaklı veya dayanaksız olarak işaretler. Ana sayfa ve bölüm sayfaları yok sayılır ve hiçbir şey resmî bir fact-check değildir: WebBrain bir iddianın kaynaklanmadığı yeri karara bağlamak yerine önünüze serer.
---

## Haber döngüsünde aynı desen

Haber, "bu aslında neye dayanıyor?" sorusunun en çok önemli olduğu ve kaynağın genellikle tek tık uzağında olduğu yerdir — bir hyperlinkin, bir çalışma adının veya bir basın bülteninin içinde gömülüdür. Tespit, büyük yayınların küratörlü bir listesi artı bir makale yolu kontrolüdür ve her işlem açık makaleyi okur, birincil kaynağa ulaşmak için `research_url` kullanır. "Bu kaynaklanmış mı?" için güvenilir bir JSON API olmadığı için bilinçli olarak sayfa güdümlüdür.

## Neler elde edersiniz

- **Haberi kaynağına izleyin** makaleyi okur, neye dayandığını çıkarır ve altta yatan çalışmayı, başvuruyu, veri setini veya resmî belgeyi araştırır — ardından orijinal kaynağı bir bağlantıyla bildirir ve makalenin çerçevesinin onunla örtüşüp örtüşmediğini not eder, kaynaksız güçlü iddiaları işaretler.
- **Bunu kim finanse etti veya kime ait** finansman, sponsorluk, beyan ve çıkar çatışması ifadelerini önünüze serer ve yayının sahipliğini araştırır; böylece bunun haber mi, görüş mü yoksa sponsorlu içerik mi olduğunu ve arkasında kimin olduğunu görebilirsiniz.
- **Özetle ve doğrulanmamış iddiaları işaretle** tarafsız bir özet verir, ardından temel iddiaları listeler ve her birini kaynaklı (neye atıf yaptığıyla birlikte) veya dayanaksız olarak işaretler; editoryal yorum yapmadan yönlendirici dili veya eksik bağlamı not eder.

## Fact-check değil ve bunu söylüyor

Bu işlemler size bir hüküm vermez. Neyin kaynaklandığını, neyin kaynaklanmadığını ve birincil kaynağın nerede olduğunu gösterir, böylece kendiniz karar verebilirsiniz. Bölüm, köşe, konu ve yazar açılış sayfaları haber işlemi almaz — yalnızca makale sayfaları alır — ve yayın olmayan bir barındırma sitesi kendi hâline bırakılır.

## Salt okunur

Her şey Ask mode içinde çalışır ve asla tıklamaz, yorum yapmaz veya sayfayı değiştirmez.

## Kullanılabilirlik

Chrome ve Firefox'ta, WebBrain 50.10.1 ve sonraki sürümlerde. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) diliminin haber bölümüdür; bilimsel, programcı, öğrenci, hukuk, tıp, finans, patent, iş ve gayrimenkul dilimleri ondan önce yayınlandı ve seyahat ile destek aynı desenle sırada planlanıyor.
