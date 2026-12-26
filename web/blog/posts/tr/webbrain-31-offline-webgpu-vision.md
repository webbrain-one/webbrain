---
title: >
  WebBrain 31, yalnızca metin modellerine çevrimdışı WebGPU görüşü getiriyor
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0, WebGPU ve Liquid AI'nın 1 GB altındaki LFM2.5-VL-450M modeliyle çalışan isteğe bağlı çevrimdışı görüş ekliyor; güçlü yalnızca-metin modellere yerel bir görsel katman sağlıyor.
excerpt: >
  WebBrain 31.0.0, WebGPU üzerinden hafif bir görüş modelini yerel olarak çalıştırabiliyor ve ardından görsel gözlemlerini orijinal yalnızca-metin planlayıcıya aktarabiliyor. Bu, DeepSeek V4 Flash ve Laguna S 2.1 gibi ucuz modelleri, onları daha büyük multimodal checkpoint'lere dönüştürmeden daha yetenekli hale getiriyor.
titleTag: >
  Yalnızca metin modelleri için WebBrain 31 çevrimdışı WebGPU görüşü - WebBrain Blogu
ogTitle: >
  WebBrain 31, yalnızca metin modellerine çevrimdışı WebGPU görüşü getiriyor
ogDescription: >
  Liquid AI'nın 1 GB altındaki LFM2.5-VL-450M modeli, kullanıcının orijinal metin modeli planlayıcı olarak kalırken WebBrain'e isteğe bağlı bir yerel görsel katman kazandırıyor.
twitterTitle: >
  WebBrain 31: yalnızca metin modelleri için çevrimdışı WebGPU görüşü
twitterDescription: >
  Hafif bir yerel görüş katmanı, ucuz yalnızca-metin planlayıcıların daha büyük bir multimodal checkpoint'e geçmeden tarayıcının görsel durumunu anlamasını sağlıyor.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0, WebGPU ile çalışan isteğe bağlı çevrimdışı görüş ekliyor.** Ağırlıkları bir gigabaytın altında olan, 450M parametreli bir görüş-dil modeli olan Liquid AI'nın [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) modelini kullanıyor. Tarayıcıda yerel bir görsel katman olarak çalışacak kadar küçük, ancak bir tarayıcı ajanının ihtiyaç duyduğu ekran görüntüsü anlama ve görsel konumlandırma için yeterli yeteneğe sahip.
---

## Görüş WebBrain'den, planlama sizin modelinizden

Bu tasarımın önemli yanı, yerel görüş modelinin ana modelinizin yerini almamasıdır.

WebBrain, tarayıcının görsel durumunu denetlemek için LFM2.5-VL-450M kullanır: ekran görüntüleri, görünen kontroller, yerleşim ilişkileri, seçili öğeler, diyaloglar, grafikler, canvas'lar ve sayfa metninde veya erişilebilirlik ağacında görünmeyen diğer ayrıntılar. Ardından bu gözlemleri, ana modelin üzerinde akıl yürütebileceği metne dönüştürür.

Bu, temiz bir iş bölümü yaratır:

1. **LFM2.5-VL-450M sayfayı yerel olarak görür.** Görüş adımı, kullanıcının cihazında WebGPU üzerinden çalışır.
2. **WebBrain faydalı görsel durumu bağlama dönüştürür.** Planlayıcı, yerel görüntü girişi gerektirmeden ihtiyaç duyduğu bilgiyi alır.
3. **Kullanıcının orijinal modeli ne yapacağına karar verir.** Onun checkpoint'i, sunum kurulumu ve yalnızca-metin arayüzü değişmeden kalabilir.

Başka bir deyişle, WebBrain gözleri sağlarken sizin seçtiğiniz model beyin olarak kalmaya devam eder.

## WebBrain 31'de nasıl görünüyor

Güncel sürümlerde ayar **Settings → Models → Vision** altında bulunuyor. WebBrain 31.0.0'da bu sekme Multimodal olarak adlandırılıyordu. ONNX modelini GPU'nuzda çalıştırmak için **LFM2.5-VL local fallback** öğesini etkinleştirin. Etkin sağlayıcı, planlama ve araç çağrılarını ele almaya devam eder; tarayıcı içi yedek mekanizma ekran görüntülerini yerel olarak okur.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="LFM2.5-VL yerel yedek mekanizması etkinleştirilmiş WebBrain 31.0.0 Multimodal Vision ayarları" width="1586" height="1384" loading="lazy">
  <figcaption>LFM2.5-VL yerel yedek mekanizması etkin WebBrain 31.0.0. Ekran görüntüleri cihazda kalır, orijinal etkin sağlayıcı ise planlama ve araç çağrılarından sorumlu kalmaya devam eder.</figcaption>
</figure>

## Bu kadar küçük bir görüş modeli neden yeterli

LFM2.5-VL-450M, 86M parametreli bir SigLIP2 görüş kodlayıcısına sahip 350M'lik bir dil omurgası kullanır. Liquid AI'nın model kartı, önceki LFM2-VL-450M nesline kıyasla gerçek dünyada daha güçlü görüş performansı bildirmekte; ayrıca talimat takibi, çok dilli görsel anlama, nesne tespiti ve sınır kutusu tahmininde iyileşmeler yer almaktadır.

Bir sınır planlayıcının yerini almak üzere tasarlanmadı ve tam da bu yüzden bu mimariye uyuyor. WebBrain'in yerel modelden faydalı görsel kanıtlar çıkarması gerekiyor: hangi metin görünüyor, hangi kontrol seçili görünüyor, bir diyalog sayfayı nerede blokluyor, bir hata durumu ortaya çıktı mı, ya da bir grafik ve canvas ne gösteriyor. Daha büyük metin modeli daha uzun vadeli planlamayı, araç seçimini ve akıl yürütmeyi üstlenebilir.

WebBrain'in kullandığı ONNX paketi, ilk kullanımda Hugging Face'ten yaklaşık 770 MB indirir ve ardından yerel olarak önbelleğe alır. İndirme arka planda çalışır, dolayısıyla o sürerken sekmeleri değiştirebilir veya Settings'i kapatabilirsiniz — yalnızca Chrome'u açık tutun. Önbelleğe alındıktan sonra, ekran görüntülerini uzak bir görüş API'sine göndermeden görüş sağlar. Ana planlayıcı da yerelse, tüm WebBrain iş akışı cihazda kalabilir.

## Bu, güçlü yalnızca-metin modelleri çok daha faydalı kılıyor

Son kıyaslamalarımız sürekli aynı fırsatı işaret ediyor: en iyi fiyat-performans sonuçlarının bir kısmı, temel kısıtı planlama kalitesi değil, görüntü girişi eksikliği olan modellerden geliyor.

[son on üç modelli planlayıcı kıyaslamamızda](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash, birebir eylem akran uzlaşısına göre birinci sırada yer aldı.** Tam 100 vakalık tekrar yaklaşık beş sente mal oldu. Hızlı, ucuz ve son derece rekabetçiydi — ama yalnızca metindi.

**[Poolside Laguna S 2.1 kendi sınıfında benzer bir ödünleşim gösterdi.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Talep edilen yüksek akıl yürütme planlayıcı çalıştırmamızda %71 Sonnet hizalamasına ulaştı, 1,52 saniyelik medyan sürede yanıt döndürdü ve 100 vakalık tekrar üç sentin altında mal oldu. MiniMax M3 bu dondurulmuş testte dört puan daha yüksek skor aldı, ancak kayıtlı tekrarı $1.06'ya mal oldu. Laguna'nın OpenRouter rotası da yalnızca metindi.

Bunlar farklı kıyaslama perspektifleridir, dolayısıyla yüzdeler tek bir sıralamada birleştirilmemelidir. Önemli olan tutarlı ürün sinyalidir: DeepSeek V4 Flash ve Laguna S 2.1, güçlü akranlarına kıyasla gözle görülür şekilde daha düşük maliyetle, kendi sınıf ve fiyatları için iyi performans gösterdi. Her ikisinde de görüş, bariz şekilde eksik olan yetenekti.

Görüş eksikliği önemliydi. Bir tarayıcı ajanı çoğu zaman URL'lerden, sayfa metninden, DOM'dan ve erişilebilirlik verilerinden yola çıkarak hareket edebilir, ancak bazı belirleyici bilgiler yalnızca görsel olarak var olur: canvas ile çizilmiş bir arayüz, bozuk bir erişilebilirlik ağacı, seçili bir sekme, devre dışı bir düğme, bir sürükleme hedefi, bir grafik ya da bir eylemden sonraki nihai durum.

WebBrain 31, model seçim denklemini değiştiriyor. Güçlü ve ucuz bir metin modelinden daha büyük veya daha pahalı bir multimodal varyanta geçmek yerine, kullanıcılar orijinal DeepSeek V4 Flash, Laguna S 2.1 veya başka bir yalnızca-metin modeli elde tutabilir ve eksik görsel bağlamı WebBrain'in yerel olarak sağlamasına izin verebilir.

## Daha ucuz, daha gizli ve daha esnek

Görüşü planlamadan ayırmanın üç pratik avantajı var:

- **Daha düşük maliyet.** Görsel anlama, her ekran görüntüsünde ücretli bir görüntü çağrısı gerektirmez ve kullanıcılar ana ajan döngüsü için ucuz bir yalnızca-metin rotayı elde tutabilir.
- **Daha fazla gizlilik.** Çevrimdışı görüş etkinleştirildiğinde, ekran görüntüleri bir görüş sağlayıcısına yüklenmek yerine cihazda işlenir. Planlayıcı uzaksa, onun normal metin bağlamı yine de o sağlayıcının veri yolunu izler; görüntünün kendisinin bunu yapması gerekmez.
- **Daha fazla seçim.** Kullanıcılar özel bir görüş ince ayarını beklemek veya görevlerinde zaten iyi performans gösteren bir modelden geçmek zorunda değildir. Orijinal, değiştirilmemiş metin checkpoint'i yerinde kalabilir.

Bu aynı zamanda WebBrain'i geliştirmenin daha sürdürülebilir bir yolu. Hafif bir görsel katman birçok farklı planlayıcıya hizmet edebilir, dolayısıyla her güçlü yalnızca-metin sürüm, her model için yeni bir multimodal aşı gerektirmeden daha eksiksiz bir tarayıcı ajanı seçeneğine dönüşür.

## Şimdi WebBrain 31.0.0'da kullanılabilir

Çevrimdışı WebGPU görüşü, WebBrain 31.0.0'da isteğe bağlıdır. Uyumlu tarayıcı ve cihaz desteğine sahip kullanıcılar, yerel modeli **Settings → Models → Vision** altında etkinleştirebilir; mevcut yerel ve barındırılan görüş yapılandırmaları ise bunları tercih edenler veya farklı bir yetenek profili ihtiyaç duyanlar için erişilebilir kalmaya devam eder.

Daha fazla kişi yerel yedek mekanizmayı kullandıkça uyumluluk notlarını ve gerçek WebBrain görüş sonuçlarını paylaşmaya devam edeceğiz.

Her şeyden önce, LFM2.5-VL-450M'i açık kaynak ve açıkça erişilebilir kıldığı için **Liquid AI**'a teşekkürler. Bir gigabaytın altındaki yetenekli bir görüş modeli, bu ayrık mimariyi pratik kılan şeydir ve onu LFM Open License altında yayımlamak, WebBrain gibi projelere üzerine inşa edebilecekleri bir temel kazandırıyor.

Etiketler: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent
