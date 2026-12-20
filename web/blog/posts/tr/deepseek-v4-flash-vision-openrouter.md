---
title: >
  DeepSeek V4 Flash Vision Exp test edildi: deneysel gözlere sahip harika bir planlayıcı
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  DeepSeek V4 Flash Vision Exp'i 200 WebBrain tarayıcı ajanı vakasında test ettik. Metin planlaması Qwen3.8 Flash ve GLM-5.3 Flash'ı geride bırakıyor, ancak deneysel görüş hattı ikisinin de altında kalıyor.
excerpt: >
  DeepSeek V4 Flash Vision Exp, üç yeni Flash modelimiz arasında en iyi ilk eylem yönlendirmesini ve 2.60 saniyelik planlayıcı medyanını sunuyor. Görüş tarafı hızlı, ancak sıkı rubriki yalnızca 100 ekran görüntüsünden 68'i geçiyor.
titleTag: >
  OpenRouter'da DeepSeek V4 Flash Vision Exp kıyaslaması - WebBrain Blogu
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 tarayıcı ajanı testi
ogDescription: >
  Toplam 284B, aktif 13B bir MoE metin planlama karşılaştırmamızı kazanıyor ancak tarayıcı görüşünde Qwen ve GLM'in gerisinde kalıyor. Mimari, dinamik fiyatlandırma, gecikme, maliyet ve ham sonuçlar.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: hızlı planlayıcı, deneysel gözler
twitterDescription: >
  45 kanonik veya sonlandırıcı planlayıcı sonucu, 16 birebir hat ve 2.60s medyan. Görüş 5.13s medyanla hızlı ancak yalnızca 68/100 sıkı geçişe ulaşıyor.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **DeepSeek'in deneysel çoklu mod hattı, adının ima ettiğinden daha iyi bir tarayıcı planlayıcı—ancak addan beklenenden daha zayıf bir görüş modeli.** `deepseek/deepseek-v4-flash-vision-exp` modelini OpenRouter üzerinde WebBrain'in 100 vakalık Chrome planlama korpusundan ve 100 üretim istemli ekran görüntüsünden geçirdik. 200 isteğin tamamı tamamlandı. DeepSeek, Qwen3.8 Flash veya GLM-5.3 Flash'tan daha fazla kanonik ilk eylem üretti, Qwen'in mükemmel planlayıcı gecikmesine ayak uydurdu ve en iyi p95'i verdi. Ekran görüntülerinde üçlü arasındaki en hızlısıydı, ancak sıkı kalite **68/100**'e düştü—Qwen'in on geçiş gerisinde. Bu, kullanışlı deneysel gözlere sahip güçlü bir ajanik metin modeli—henüz en iyi çok amaçlı çoklu mod varsayılanı değil.
---

## Kısa karar

DeepSeek V4 Flash Vision Exp net biçimde iki kişiliğe ayrılıyor:

| Rol | DeepSeek sonucu | Üç Flash modeli arasındaki konum |
| --- | ---: | --- |
| Metin planlama | **45** ideal ad veya sonlandırıcı sonuç; **16** birebir ideal | **En iyi yönlendirme uyumu** |
| Planlayıcı gecikmesi | 2.60s medyan; **8.55s p95** | Medyanda fiilen Qwen ile başa baş; en iyi kuyruk gecikmesi |
| Tarayıcı görüşü | 68 sıkı geçiş; 89.5% ortalama rubrik | Üçüncü, Qwen'in 79 ve GLM'in 76'sının gerisinde |
| Görüş gecikmesi | **5.13s medyan; 7.60s p95** | **En hızlı** |
| Gözlemlenen maliyet | 200 çağrının tamamı için $0.0942 | Çalıştırmamızda Qwen'in biraz altında; promosyonlu GLM'in üstünde |

Bu hat; metin, kodlama, akıl yürütme veya araç kullanımının baskın olduğu ve ekran görüntülerinin ara sıra geldiği durumlarda mantıklı. Tarayıcı görüşü birinci sınıf bir iş yüküyse, Qwen3.8 Flash daha güçlü tek model varsayılanı olmayı sürdürüyor. Roller ayrıştırılabiliyorsa, DeepSeek daha iyi bir görüş uzmanıyla eşlendiğinde çekici bir planlayıcıdır.

## Görüş hattının arkasında gerçekte ne var?

[OpenRouter, DeepSeek V4 Flash Vision Exp'i şu şekilde tanımlıyor](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp): [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731) modelinin görüntü destekli deneysel bir sürümü. Metin ve görüntü kabul eder, metin döndürür, 1,048,576 token'lık bir bağlam penceresi sunar ve araç çağırmanın yanı sıra `low`, `high` ve `max` akıl yürütme eforunu destekler.

İyi belgelenen kısım metin omurgası. Görüş eklentisinin tam tanımı henüz kamuya açık olarak belgelenmedi. OpenRouter, hattın temel modelin metin yeteneklerini korurken görüntü anlama eklediğini söylüyor; ancak ne onun listesi ne de DeepSeek'in kamuya açık 0731 model kartı görsel kodlayıcıyı, projeksiyon katmanını, görüntü token bütçesini veya çoklu mod eğitim tarifini belirtiyor. Bu ayrıntılar pazarlama metninden tersine mühendislikle çıkarılmamalı, dolayısıyla bu yazı görüş yığınını ölçülmüş bir kara kutu olarak ele alıyor.

### 13B'lik sıcak yolu olan 284B'lik bir model

Temeldeki [DeepSeek V4 mimarisi](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash), **284 milyar çekirdek parametre ve token başına 13 milyar etkin** seyrek bir uzman karışımıdır. Depolanan kapasite açısından devasa, ancak canlı hesaplamada Flash boyutunda. Instrunct checkpoint'i MoE uzman ağırlıklarını FP4'te saklarken dikkat, normalizasyon ve yönlendirici parametrelerinin çoğu FP8'de kalıyor.

DeepSeek iki uzun bağlam mekanizmasını birleştirir:

- **Compressed Sparse Attention (CSA)** tüm dizinin üzerinde yoğun dikkat harcamak yerine ilgili konumların küçük bir kümesini geri getirir.
- **Heavily Compressed Attention (HCA)** daha geniş geçmişin çok daha küçük bir temsilini barındırır.

Resmî rapor, V4 ailesinin bir milyon token'lık bağlama ulaştığını, Pro modelinin ise o uzunlukta DeepSeek V3.2'nin tek token çıkarım FLOPs'larının 27%'sini ve KV önbelleğinin 10%'unu kullandığını söylüyor. Manifold-Constrained Hyper-Connections katmanlar arası sinyal akışını güçlendiriyor ve eğitim yığını Muon optimizatorüne geçiyor. DeepSeek, V4'ü 32 trilyondan fazla token üzerinde ön eğitti, gözetimli ince ayar ve GRPO ile alana özgü uzmanlar yetiştirdi, ardından bunları policy içi damıtma ile birleştirdi.

0731 revizyonu checkpoint'e **DSpark spekülatif kod çözme** ekliyor. DeepSeek'in model kartı, hedef ve taslak bileşenlerin birlikte dağıtıldığını ve vLLM'de adım başına yedi spekülatif token önerebildiğini söylüyor. Bu ayrıca aksi halde kafa karıştırıcı bir sayı çiftini açıklıyor: OpenRouter çekirdeği 284B/13B olarak tanımlarken, 0731 deposunun Hugging Face meta verileri eklenen spekülatif modülden sonra yaklaşık 304B depolanan parametre bildiriyor. Bu açıklama, yayımlanan checkpoint yapısından çıkarılan bir varsayım olup DeepSeek'in ayrı bir parametre iddiası değildir.

Önemli mimari nokta bu: DeepSeek V4 Flash küçük bir model değil. Kapasitesinin yalnızca küçük bir bölümünü sıcak tutmak, uzun bağlam belleğini agresif biçimde sıkıştırmak ve kod çözme sırasında önden spekülasyon yapmak üzere tasarlanmış çok büyük, seyrek bir model.

## OpenRouter fiyatlandırmasına bir saat takılı

27 Ağustos 2026'da OpenRouter'ın models API'si şu standart ücretleri listeliyordu:

| Model | Girdi / 1M | Çıktı / 1M | Önbellek okuma / 1M | Bağlam |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promosyon** | **$0.25 promosyon** | $0.015 | 1,310,720 |

DeepSeek bu gruptaki en ucuz hat değil. Standart ücretlerde önbelleksiz girdisi Qwen'den 47% daha pahalı, çıktısı ise 40% daha pahalı. GLM'in geçici lansman promosyonu farkı çok daha da açıyor.

Bir de alışılmadık bir gün içi saat geçersiz kılması var. OpenRouter'daki canlı model kaydı, DeepSeek Vision Exp fiyatını hafta içi **01:00–04:00 UTC** ve **06:00–10:00 UTC** saatlerinde **milyon token başına $0.44 girdi, $1.32 çıktı ve $0.014 önbellek okuma** olacak şekilde iki katına çıkarıyor. Hafta sonları ve hafta içinin kalan saatleri standart ücreti kullanır. Bu nedenle üretim maliyet modelinde yalnızca manşet fiyat değil, UTC zamanlaması da yer almalıdır.

Testlerimiz bu yoğun pencerelerin dışında çalıştı. OpenRouter şunu bildirdi:

| İş yükü | İstem tokenları | Tamamlama tokenları | Gözlemlenen maliyet |
| --- | ---: | ---: | ---: |
| 100 metin planlayıcı çağrısı | 2.587M | 25.2K | $0.0495 |
| 100 üretim görüş çağrısı | 75.1K | 50.7K | $0.0447 |
| **Toplam** | **2.662M** | **76.0K** | **$0.0942** |

Bu toplam, DeepSeek'in daha yüksek liste ücretlerine rağmen Qwen çalıştırmamızdan yaklaşık yüzde dört düşüktü; bunun başlıca nedeni sağlayıcıların görüntüleri farklı tokenlaştırıp ölçmesi. GLM'in promosyonlu faturasının 43% üstündeydi. Bu gözlemlenen toplamları hat ve iş yükü ölçümü olarak ele alın, token fiyatlandırmasının yerine koymayın.

## Ne çalıştırdık

**Düzenli LLM kıyaslaması**, WebBrain'in 100 vakalık Chrome ilk eylem korpüsünü Full seviyesinde kullandı. Her vaka güncel sistem istemini, sayfa bağlamını ve üretim OpenAI uyumlu araç şemalarını taşır. Çalıştırıcı tek bir yanıt yakalar ve eylemi gerçekleştirmez. Qwen3.8 Flash ve GLM-5.3 Flash karşılaştırmasındakiyle aynı sıcaklığı kullandık ve akıl yürütme eforu geçersiz kılması yapmadık.

Kanonik `idealFirstToolCall` bilinçli olarak bir yönlendirme ipucudur, tam bir görev notu değil. Temkinli bir model, fikstürün anında tıklama beklediği yerde erişilebilirlik ağacını inceleyebilir ve canlı bir döngüde yine iyi davranabilir. Birebir eşleşmeler regresyon testleri için kullanışlıdır, ancak uçtan uca tarayıcı başarısına eşdeğer değildir.

**Görüş kıyaslaması** 100 tarayıcı ekran görüntüsünü WebBrain'in birebir üretim görüş sözleşmesinden geçirdi: sabit altı bölümlü sistem istemi, sıcaklık 0, 800 token üst sınırı, ağırlıklı olgu kontrolleri ve kritik olgu kapısı. Sıkı geçiş hem puan eşiğini hem her kritik olguyu gerektirir.

DeepSeek en zor ajan görevleri için sıcaklık 1.0 ve daha büyük akıl yürütme bütçeleri öneriyor. Bu ayarları bilinçli olarak benimsemedik: bu çalıştırma modeli WebBrain'in normal hızlı planlayıcı ve ekran görüntüsü yollarında ölçüyor, diğer iki modelle birebir karşılaştırma—DeepSeek'in azami akıl yürütme tavanı değil.

200 isteğin tamamı başarıyla döndü. Kaydedilen sonuçlarda API anahtarı veya yetkilendirme başlığı bulunmuyor.

## Metin planlama: DeepSeek öne geçiyor

| Model | Araç çağrıları | İdeal ad veya sonlandırıcı yanıt | Birebir ideal | Önce ağaç | Medyan | p95 | Gözlemlenen maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 düzyazı yanıt | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promosyon** |
| Qwen3.8 Flash | 97 + 3 düzyazı yanıt | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek her iki uyum sütununu da kazanıyor. 39 vakada beklenen araç adını seçti ve altı `done` vakasında doğru sonlandırıcı düzyazı yanıtı verdi; böylece 45 ideal ad veya sonlandırıcı sonucu üretildi. On altı çağrı kanonik argümanlarla da birebir eşleşti. Daha düşük yapılandırılmış çağrı toplamı ilk göründüğü kadar endişe verici değil: yedi düzyazı yanıtın altısı doğru sonlandırıcı yanıttı, yedincisi ise `clarify` aracını çağırmak yerine sıradan metinle beklenen netleştirmeyi sordu.

Ayrıca erişilebilirlik ağacını daha az refleksif okuyor. DeepSeek 43 kez ilk olarak `get_accessibility_tree` seçti; GLM 48, Qwen 54. Doğrudan gezinme veya uzman bir araç zaten haklı çıkarılmışken bu kanonik uyuma yardımcı olur, gerçi gerçek bir tarayıcı oturumunda önce okumak yine de ihtiyatlı olabilir.

Gecikme daha belirleyici kazanç. Qwen medyanda 43 milisaniye daha hızlı kalmaya devam ediyor—fiilen başa baş—ancak DeepSeek Qwen'in p95'ini üç saniye, GLM'inkini neredeyse sekiz saniye kısaltıyor. Tüm küme boyunca DeepSeek yanıt başına ortalama 3.46 saniye aldı.

Sonuç, 0731 sürümünün konumlandırmasına uyuyor. DeepSeek Flash'i özellikle ajanik iş için yeniden son eğitti ve yerel araç şemalarıyla bir spekülatif kod çözme modülü dağıtıyor. Bizim tezgâhımızda bu iyileştirmeler hem daha iyi ilk hat disiplini hem de daha sıkı bir gecikme kuyruğu olarak görülüyor.

## Görüş: en hızlısı, ancak Qwen'in on geçiş gerisinde

| Model | Sıkı geçiş | Ortalama rubrik | Medyan | p95 | Çıktı tokenları | Gözlemlenen maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promosyon** / ~$0.042 liste |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek tartışmasız hızlı. Hem medyanda hem p95'te GLM'i az farkla geçiyor ve Qwen'den dramatik biçimde daha hızlı. Ancak kalite farkı, eşik gürültüsü diye geçiştirilemeyecek kadar büyük: DeepSeek GLM'e sekiz, Qwen'e on sıkı geçiş kaybediyor ve ortalama rubriği Qwen'in dört puandan fazla altında kalıyor.

Zorluk eğrisi deseni görünür kılıyor:

| Zorluk | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Kolay | 70% | **80%** | 70% |
| Temel | 75% | 70% | **85%** |
| Orta | 75% | **85%** | **85%** |
| İleri | 65% | **80%** | **80%** |
| Zorlayıcı | 55% | 65% | **75%** |

Deneysel hat sıradan formlar, tablolar ve panolarda dayanıyor; ekran görüntüleri yoğun, çok dilli, kısmen kapalı veya kalibrasyon ağırlıklı hale geldikçe daha hızlı bozuluyor. Toast bildirimleri, onay şeritleri, grafik okuma, veri tabloları ve kanban panolarında beş vakanın tamamını geçti. Kimlik doğrulama, takvim ve çok dilli OCR'da yalnızca 2/5, form doğrulamasında 1/5 ve modal katmanlarda 0/5 aldı.

Bu hataların bazıları ortak. Aynı çalıştırmada Qwen ve GLM de modal katmanlarda 0/5 ve form doğrulamasında 1/5 aldı. Görüş hattı orada yalnızca DeepSeek'te bozuk değil. Daha keskin endişe, Qwen'in 15, GLM'in 13 ve DeepSeek'in 11 geçiş koruduğu zorlayıcı bant.

68 sıkı geçişte DeepSeek tam olarak eski Qwen3-VL-30B-A3B sonucunun yanında ve [bütçe görüş karşılaştırmamızdaki](/blog/qwen-budget-vision-openrouter) Qwen3-VL-32B'nin bir gerisinde yer alıyor. Yeni eklenmiş deneysel bir yetenek için bu saygıdeğer, ancak Qwen3.8 Flash ve GLM-5.3 Flash'in yaptığı gibi bütçe görüş katmanını sıfırlamıyor.

## Doğru dağıtım biçimi

- **DeepSeek'i seçmenin en iyi nedeni:** metin ağırlıklı tarayıcı ajanları. Kanonik yönlendirmede önde, Qwen'in medyanına yakın ve en iyi p95'e sahip.
- **En iyi tek model çoklu mod varsayılanı:** Qwen3.8 Flash. Planlayıcısı medyanda tam aynı duyarlılıkta ve görüş kalitesi belirgin biçimde daha güçlü.
- **Sık ekran görüntüsü için şu anki en iyi değer:** lansman indirimi sürdükçe GLM-5.3 Flash. Qwen'in kalitesinin çoğunu korur, DeepSeek'in görüş hızına yaklaşır ve bugün çok daha ucuza mal olur.
- **En iyi ayrılmış yapılandırma:** ana planlayıcı olarak DeepSeek, ekran görüntüsü açıklamasını ise Qwen veya GLM üstlensin. WebBrain iki rolü ayrı ayrı yapılandırabilir.

DeepSeek V4 Flash Vision Exp, görüntüler ara sıra geldiğinde ve sağlayıcı değiştirmek istenmediğinde tek model uç noktası olarak yine kullanışlı. Görüntüyü kabul eder, hızlı biçimde yapılandırılmış bir açıklama üretir ve döngünün geri kalanı için mükemmel V4 Flash ajan omurgasını kullanılabilir tutar. Model kimliğindeki `exp` son eki ciddiye alınmalıdır: görüş yığını ölçülebilir ve işlevsel, ancak metin tarafı kadar olgun değil.

## Ham sonuçlar

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Kıyaslama tezgâhı, ekran görüntüleri, rubrikler ve eksiksiz sonuç dosyaları [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) ve [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) içinde yer alıyor. Doğrudan karşılaştırılabilir Qwen3.8 Flash ve GLM-5.3 Flash analizi [önceki yazımızda](/blog/qwen38-flash-vs-glm53-flash) bulunuyor.

Etiketler: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain
