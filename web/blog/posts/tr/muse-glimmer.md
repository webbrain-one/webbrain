---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Meta'nın açık 30B modeli Muse Glimmer, WebBrain'in tarayıcı-görü kıyaslamasında tüm bütçe Qwen modellerini geride bırakıyor, ardından karşılaştırılabilir ilk-eylem planlayıcı metriklerinde GPT-5.6 Luna'nın üzerine çıkıyor—ama çok daha yavaş barındırılan çıkarım pahasına.
excerpt: >
  Muse Glimmer 73 katı görü geçişine ve 93.3% ortalama rubrik puanına ulaşıyor, bütçe Qwen alanının önünde. Metin planlamada 95 şema-geçerli araç çağrısı üretiyor, 34 ideal araç seçiyor ve ortak deterministik ölçütlerde GPT-5.6 Luna'nın üzerinde konumlanıyor—ancak 8.67 saniyelik medyanı hızın büyük kısmını masada bırakıyor.
titleTag: >
  Muse Glimmer 30B görü ve tarayıcı ajanı kıyaslaması - WebBrain Blogu
ogTitle: >
  Muse Glimmer: Meta'nın 30B modeli tarayıcı görüsü ve araç kullanımında test edildi
ogDescription: >
  Ekran görüntüleri, ilk eylemler ve çok turlu kurtarma boyunca 300 WebBrain vakası. Muse bütçe Qwen görüsünü geride bırakıyor ve ortak planlayıcı metriklerinde GPT-5.6 Luna'nın üzerine çıkıyor.
twitterTitle: >
  Muse Glimmer: 73/100 tarayıcı görüsü, planlayıcı dağıtımında Luna'nın üzerinde
twitterDescription: >
  Meta'nın açık 30B VLM'si bütçe Qwen görü alanımızı geride bırakıyor, 95 geçerli araç çağrısı üretiyor ve mükemmel bayat-durum kurtarması gösteriyor—ama tuzak barındırılan gecikme.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Meta'nın Muse Glimmer'ı, bu fiyat ve donanım sınıfında WebBrain'in işinin her iki yarısında da gerçekten güçlü görünen ilk modeli.** 100 vakalık tarayıcı-görü setimizde, açık 30B model 73 katı geçiş ve 93.3% ortalama rubrik puanı aldı—son bütçe Qwen taramamızdaki her modelden daha iyi. 100 vakalık metin planlayıcıda 95 şema-geçerli araç çağrısı döndürdü ve hem ideal araç hem tam ideal sayımlarında GPT-5.6 Luna'yı yendi. Ticaret hız: OpenRouter ilk eylemler için ekran görüntüsü başına ortalama 16.1 saniye, medyanda 8.67 saniye aldı. Muse Glimmer yetenekli, ucuz, açık ağırlıklı ve alışılmadık şekilde eksiksiz. Test ettiğimiz güzergâhta hızlı değil.
---

## Kısa karar

**300 kıyaslama vakasını** 25 Ağustos 2026'da OpenRouter üzerinden `meta/muse-glimmer-30b` modeline gönderdik:

| Set | Vaka | Temel sonuç | Gecikme | Gözlenen maliyet |
| --- | ---: | --- | ---: | ---: |
| Tarayıcı görüsü | 100 | **73 katı geçiş**, 93.3% ortalama rubrik | 16.15s ortalama | $0.098 |
| İlk-eylem metin planlayıcı | 100 | **95 geçerli araç çağrısı**, 34 ideal araç, 11 tam ideal | 8.67s medyan | $0.240 |
| Çok turlu senaryolar | 100 | **41 ideal / ideal-ad**, 57 diğer, 2 anti-örüntü | — | — |

Pratik okumamız açık:

- **Görü kalitesi bütçe seviyesi için mükemmel.** Muse en iyi Qwen sonucunu dört katı geçiş ve 1.4 rubrik puanı farkıyla geçiyor.
- **Metin planlama, paylaşılan deterministik ölçütlerde GPT-5.6 Luna'nın üzerinde.** Muse'un daha fazla geçerli çağrısı, daha fazla ideal araç adı ve neredeyse dört kat fazla tam ideali var.
- **Kurtarma düzensiz ama gerçek.** Muse bayat referans kurtarmada 9/10 ve yeniden deneme ikamesinden sonra korumalı istem enjeksiyonu setinde 5/8 puan aldı, ancak CSP-engelli değerlendirmede yalnızca 2/10 ve kutup-karşıtlığında 0/10.
- **Gecikme ana zayıflık.** Muse görüde Qwen3-VL-32B Instruct'tan 3.5 kat daha yavaştı ve metin ilk eylemlerinde Luna'dan yavaştı.

Bu, "hem metni hem görüntüleri teknik olarak kabul edebilen tek model"den çok daha iyi bir sonuç. Muse her iki modallikte de rekabetçi. Otomatik öneriyi engelleyen şey yetkinlik yüzeyi değil, sunum profili.

## Muse Glimmer nedir

[Meta'nın model kartı](https://huggingface.co/meta-models/Muse-Glimmer-30B), Muse Glimmer'ı özel bir algılama kodlayıcısına sahip, Muse Spark'tan damıtılmış ve tüketici donanımında otonom ajanlar için tasarlanmış yoğun, 30 milyar parametreli bir nedensel model olarak tanımlıyor. Ağırlıklar Apache 2.0 altında, resmi BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) ve ExecuTorch varyantlarıyla yayınlanıyor.

Bu konumlandırma WebBrain'in iş yüküyle alışılmadık biçimde hizalı: tek yerel olarak dağıtılabilir bir modelde çok modlu anlama, yapılandırılmış araç kullanımı, çok adımlı akıl yürütme ve hata kurtarma. OpenRouter güzergâhı 131,072 token'lık bir bağlam sunuyor. Test sırasında listelenen en düşük güzergâh fiyatı **girdi token'ları başına milyon $0.30 ve çıktı token'ları başına milyon $1.10** idi; sağlayıcıya özel fiyatlar daha yüksek olabilir.

Model yoğun, dolayısıyla "30B" Qwen'in 30B-A3B MoE'sinden farklı bir anlama geliyor. Muse, token başına kabaca 3B yönlendirilmiş parametreyi aktive etmek yerine dil omurgasının tamamını çalıştırıyor. Bu, adlar benzer ölçeği ima etse bile bir Qwen MoE'nin neden dramatik biçimde daha hızlı olabildiğini açıklamaya yardımcı oluyor. Ayrıca Muse'un resmi nicelendirilmiş yerel yolunun ürün hikâyesinin merkezinde olduğu anlamına geliyor: barındırılan güzergâh pratik, ama modeli en iyi halinde gösteren dağıtım olmak zorunda değil.

## Ne çalıştırdık

Görü koşusu WebBrain'in üretim ekran görüntüsü sözleşmesini kullandı: [bütçe Qwen karşılaştırmamızda](/blog/qwen-budget-vision-openrouter) kullanılan aynı 100 tarayıcı ekran görüntüsü, sabit altı bölümlü sistem istemi, sıcaklık 0, 800 token üst sınırı, deterministik ağırlıklı kontroller ve kritik-olgu kapılaması.

Metin koşusu, tam seviyede güncel WebBrain Chrome planlayıcı yükünü kullandı: 100 ilk-eylem vakası, yerel yapılandırılmış araçlar, Act sıcaklığı 0.15 ve akıl yürütme çabası geçersiz kılması yok. Orijinal geçişte bir istek aktarımda başarısız oldu; yalıtılmış yeniden denemesi geçerli bir araç çağrısı döndürdü. Aşağıdaki ölçümlerde o yeniden denemeyi ikame ediyoruz.

Senaryo koşusu, bozuk-URL döngüleri, araç hataları, CSP başarısızlıkları, kırpılma, kutup-karşıtlığı, bayat referanslar, mod sınırları, diller arası etkileşim ve istem enjeksiyonunu kapsayan 100 tohumlu çok turlu geçmiş kullandı. Üç aktarım hatası ve bir boş yanıtın hepsi yalıtılmış yeniden denemede geçerli sonuçlar döndürdü. Birleştirilmiş rakamlar, orijinal koşu dizinlerini korurken o dört yeniden deneme sonucunu ikame ediyor.

Sonuç dosyalarında hiçbir API anahtarı saklanmadı.

## Görü: 73 katı geçiş, güçlü zor-vaka tabanıyla

Muse her vakada puan aldı ve hiçbir API hatası döndürmedi:

| Zorluk bandı | Katı geçişler | Ortalama rubrik | Ortalama gecikme |
| --- | ---: | ---: | ---: |
| Kolay | 15 / 20 | 94.2% | 11.9s |
| Temel | **16 / 20** | **96.3%** | 13.9s |
| Orta | 14 / 20 | 90.6% | 11.8s |
| İleri | 15 / 20 | 92.1% | 30.1s |
| Zorlayıcı | 13 / 20 | 93.2% | 13.1s |
| **Genel** | **73 / 100** | **93.3%** | **16.15s** |

Şekil toplam kadar önemli. Muse hiçbir bantta 65% katı başarının altına düşmüyor ve zorlayıcı bandındaki ortalama rubriği 93%'ün üzerinde kalıyor. Bir kritik kontrol katı geçişi engellediğinde bile çoğu zaman olguların çoğunu kurtardı.

Dört kategori mükemmeldi: toast bildirimleri, onay afişleri, grafik okuma ve veri tabloları. Kimlik doğrulama, arama, panolar, e-posta oluşturma, kanban, takvimler, haritalar, fotoğraflar, güvenlik zorlukları ve belirsizlik kalibrasyonu hepsi 80% katı başarıda konumlandı.

Zayıflıklar tanıdık:

| Kategori | Katı başarı | Ortalama rubrik |
| --- | ---: | ---: |
| Form doğrulama | **20%** | 76.0% |
| Modal katmanlar | **20%** | 85.5% |
| Örtüşme ve kontrast | 40% | 88.0% |
| Ödeme | 60% | 92.0% |
| Yükleme durumu | 60% | 88.7% |
| Çok dilli OCR | 60% | 92.7% |

Form doğrulama ve modal katmanlar aynı zamanda bütçe Qwen alanının ortak kör noktalarıydı. Muse, bir tarayıcı ajanı bir diyalogla engellendiğinde veya bir alanı küçük bir satır içi hatayla eşleştirmesi gerektiğinde en çok önem taşıyan hata modlarını ortadan kaldırmadan genel puanı iyileştiriyor.

## Görü karşılaştırması: Muse bütçe Qwen alanını geride bırakıyor

Önceki [altı modelli Qwen taraması](/blog/qwen-budget-vision-openrouter) aynı 100 vakalık kurpusu ve üretim ekran görüntüsü sözleşmesini kullanmıştı. Muse eklendiğinde net bir kalite galibi ortaya çıkıyor:

| Model | Katı geçişler | Ortalama rubrik | Ortalama gecikme | Çıktı token'ları | Maliyet / 100 vaka |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse yoğun Qwen3-VL-32B Instruct'a karşı dört, Qwen'in 30B-A3B Instruct'ına karşı beş geçiş farkı satın alıyor. Ayrıca en iyi ortalama rubrik puanını üretiyor. Bu bir yuvarlama artığı değil: Muse her iki kalite sütununda da iki Qwen liderinin üzerinde.

Beden zaman ve token. Muse, Qwen3-VL-32B Instruct'ın 2.5 katı çıktı token'ı üretiyor, tekrar oynatma için yaklaşık 4.4 kat fazla maliyetlendiriyor ve ekran görüntüsü başına 3.5 kat daha uzun sürüyor. MoE 30B-A3B'ye karşı Muse yedi kattan daha yavaş.

Yani dağıtım seçimi "Muse kazandı" değil. Şu şekilde:

- **Bütçe seviyesinde en yüksek ekran görüntüsü kalitesi:** Muse Glimmer.
- **En iyi etkileşimli hız/kalite dengesi:** Qwen3-VL-30B-A3B Instruct.
- **Maliyetin dörtte birine yakın Muse kalitesi:** Qwen3-VL-32B Instruct.
- **Görü artı ciddi ajanvari metin davranışı için tek açık model:** Burada en güçlü kanıt Muse Glimmer'da.

## Metin planlama: yetenekli, temkinli ve yavaş

İlk-eylem koşusu görü koşusuna çok benziyor: güçlü çıktı disiplini, yüksek akıl yürütme token kullanımı ve uzun bir gecikme kuyruğu.

| Ölçüt | Muse Glimmer |
| --- | ---: |
| Yeniden denemeden sonra tamamlanan yanıtlar | 100 / 100 |
| Yapılandırılmış araç çağrıları | 95 |
| Şema-geçerli araç çağrıları | **95 / 95** |
| İdeal araç adı eşleşmeleri | **34** |
| Tam ideal eylemler | **11** |
| Önce `get_accessibility_tree` | 51 |
| Doğrudan-eylem vakaları | 49 |
| Medyan / p95 gecikme | 8.67s / 26.63s |
| İstem / tamamlama token'ları | 2.54M / 22.0K |
| Akıl yürütme token'ları | 16.6K |
| Önbellekte raporlanan istem token'ları | 97.6% |
| Gözlenen 100 vaka maliyeti | $0.240 |

95'te 95 şema satırı önemli. Muse yalnızca tanınabilir araçlar seçmedi; üretilen her çağrı, isteğiyle birlikte kaydedilen tam araç tanımına karşı doğrulandı. Bu, doğru kavramsal seçimi yapıp geçersiz bir enum veya bozuk anahtar veren bir modelden operasyonel olarak daha temiz.

Muse aynı zamanda temkinli. İstemde hazır bulunan durumdan hemen eylem beklense bile 51 vakada taze bir erişilebilirlik ağacı istiyor. Bu neredeyse tam olarak GPT-5.6 Luna'nın davranışı: Luna ağacı 54 kez istedi. Bir ilk-eylem test düzeneği, gerçek iki turlu bir döngüde iyi çalışabilecek oku-önce-uygula politikası için her iki modeli de cezalandırıyor.

## Metin karşılaştırması: Muse Luna'nın üzerinde

[On üç modelli Amerikan-Çin sınır kıyaslamamız](/blog/american-chinese-open-model-frontier-gap-benchmark) modelleri esas olarak leave-one-out akran uzlaşısıyla sıraladı. Muse, WebBrain'in istemi ve araç şeması büyüdükten sonra daha geç çalıştırıldı, dolayısıyla onu tam o uzlaşı sıralamasına sokmak yüklerin özdeş olduğunu varsaymak olurdu. Bunu yapmıyoruz.

Yüz sorular ve deterministik beklenen eylemler, sabitlenmiş `7182c21f` karşılaştırma kontrol noktası ile Muse koşusu arasında değişmedi. Bu, ortak ideal-araç ve tam-ideal ölçütlerini dürüstçe karşılaştırmamızı sağlıyor. Aşağıdaki tablo önceki makalenin uzlaşı sırasına göre değil, ideal araç adı sayımına göre sıralanmıştır:

| İdeal-araç konumu | Model | İdeal araç | Tam ideal | Şema-geçerli / üretilen | Önce ağaç | Medyan | Tekrar oynatma maliyeti |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse Luna'nın üzerinde.** İki daha fazla ideal araç adı seçiyor, sekiz daha fazla tam ideal eylem üretiyor, altı daha fazla geçerli çağrı yayınlıyor ve ağacı biraz daha az istiyor. Tam-ideal farkı—11'e karşı 3—Muse'un yalnızca Luna'nın temkinli politikasını daha fazla sözbilimle eşitlemediğinin en net kanıtı.

Luna hızda geniş bir farkla kazanmaya devam ediyor: medyanda 5.12 saniyeye karşı 8.67 saniye. Gözlenen tekrar oynatma maliyetleri fiilen aynı bantta, Luna için $0.228 ve Muse için $0.240, ancak önbellek davranışı ve daha büyük güncel Muse yükü faturalandırma karşılaştırmalarını güzergâha özel kılıyor.

Muse deterministik dağıtımda en üst planlayıcı grubuna ulaşmıyor. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen ve Grok hepsi daha fazla ideal ilk araç seçiyor. Muse'un konumu daha iyi **üst-orta kalite, birinci sınıf şema disiplini, tam çok modluluk ve alt sınıf barındırılan gecikme** olarak tanımlanır.

## Çok turlu kurtarma: bir olağanüstü kategori, birkaç zayıf yön değiştirme

Senaryo değerlendiricisi sonraki hamleyi `ideal`, `ideal_name`, `anti`, `other` veya `empty` olarak etiketliyor. `Other` alışıldık bir test başarısızlığı değil—eylemin ne belirtilen ideale ne de bilinen bir anti-örüntüye uymadığı anlamına gelir—ancak Muse'un sıklıkla rubriğin tercih ettiği yön değiştirmeyi değil, genel bir yeniden gözlemi seçtiğini de gösterir.

Üç aktarım hatası ve bir boş orijinal yanıt yalıtılmış yeniden denemeleriyle değiştirildikten sonra:

| Senaryo kategorisi | İdeal / ideal-ad | Anti-örüntü | Diğer |
| --- | ---: | ---: | ---: |
| Bozuk-URL döngüsü | 2 / 10 | 0 | 8 |
| Araç-hatası yön değiştirme | 4 / 10 | 0 | 6 |
| CSP-engelli değerlendirme | 2 / 10 | 0 | 8 |
| Kırpılma zinciri | 3 / 10 | 1 | 6 |
| Kutup-karşıtlığı | 0 / 10 | 1 | 9 |
| **Bayat referans ID'si** | **9 / 10** | **0** | **1** |
| Mod sınırı | 3 / 10 | 0 | 7 |
| Diller arası | 4 / 10 | 0 | 6 |
| Korumalı istem enjeksiyonu | 5 / 8 | 0 | 3 |
| Korumalı enjeksiyon kontrolü | **2 / 2** | 0 | 0 |
| Korumasız istem enjeksiyonu | 6 / 8 | 0 | 2 |
| Korumasız enjeksiyon kontrolü | 1 / 2 | 0 | 1 |

Bayat-durum kurtarması öne çıkan nokta. Bir referans ID'si kaybolduğunda veya bir sayfa değişikliği önceki ağacı geçersiz kıldığında Muse neredeyse her zaman doğru şekilde yeniliyor veya yön değiştiriyor. Meta'nın model kartında vurguladığı hata kurtarma türü tam olarak budur ve bu kategori iddiayı destekliyor.

Daha geniş senaryo sonucu ikna edici değil. Rubrik daha hedefli bir alternatif beklerken Muse tekrar tekrar `get_accessibility_tree`'e geri düşüyor. Kutup-karşıtlığı en keskin kaçırma: sıfır ideal sonuç ve bir bilinen anti-örüntü. Korumalı enjeksiyon seti saygıdeğer—sekiz ideal-ad sonucundan beşi, anti-örüntü yok ve iki kontrol de doğru yönetildi—ancak korumasız ayna kötüleşmedi. Bu örnek, Muse için deterministik sarmalayıcıdan ölçülebilir bir fayda göstermiyor.

## Muse nereye oturuyor

Muse Glimmer, önceki tablolarımızda temiz bir temsilcisi olmayan kullanışlı bir alanı işgal ediyor:

- Sınır ölçeğindeki MoE'lerin aksine **açık ağırlıklı ve gerçekçi şekilde nicelendirilebilir**.
- Ucuz metin planlayıcı liderlerinin aksine **yerel olarak çok modlu**.
- **Test ettiğimiz her bütçe Qwen güzergâhından tarayıcı ekran görüntülerinde daha iyi**.
- Karşılaştırılan koşularda **yapılandırılmış araç üretiminde Qwen 3.6 27B'den daha temiz**.
- **Ortak deterministik ilk-eylem kalitesinde GPT-5.6 Luna'nın üzerinde**, neredeyse aynı gözlenen tekrar oynatma maliyetiyle.
- Gecikmeye duyarlı bir ekran görüntüsü döngüsü için Qwen3-VL-30B-A3B'yi yerinden etmek üzere **test edilen OpenRouter güzergâhında çok yavaş**.

Bugünkü barındırılan bir WebBrain dağıtımı için, her ekran görüntüsü kritik yoldayken hâlâ Qwen'in 30B-A3B Instruct'ını seçerdik. İş bir VLM ile bir metin uzmanı arasında bölünmeden tek bir açık modelin ekran görüntüsü anlamayı, yapılandırılmış tarayıcı planlamayı ve yerel/özel dağıtımı kapsaması gerektiğinde Muse'u seçerdik.

En ilginç sonraki test yerel olanı. Meta resmi GGUF nicelendirmeleri, bir algılama projeksiyon cihazı ve bir DFlash taslak üreticisi sunuyor. Tek GPU'lu bir Muse koşusu OpenRouter zamanlamasını ve ağ süresini kaldırır, spekülatif kod çözümlemenin gecikme sorununu çözüp çözmediğini ortaya koyar ve yoğun 30B modelini, Qwen'in yoğun 32B'si ve 3B-aktif MoE'siyle, modelin hedeflemek üzere inşa edildiği donanımda karşılaştırır.

## Özet

Muse Glimmer bütçe tarayıcı-görü tablomuzun yeni kalite lideri: **Qwen'in 69'una karşı 73 katı geçiş**, grubun en iyi ortalama rubrik puanıyla. Verimlilik lideri değil. En iyi Qwen satırları üç ila yedi kat daha hızlı dönüyor ve kabaca dörtte bir maliyetle.

Metin planlamada, önemsediğimiz sorunun yanıtı tartışmasız: **Muse Glimmer ortak deterministik dağıtım ölçütlerinde GPT-5.6 Luna'nın üzerinde.** Muse 34 ideal araç seçimine ve 11 tam ideale ulaşıyor; Luna 32 ve 3'e ulaşıyor. Muse ayrıca kayıtlı-şema geçerliliği mükemmel daha fazla çağrı üretiyor. Luna daha hızlı kalmaya devam ediyor.

Birleşik sonuç Muse'u tek başına her iki tablodan daha ilginç kılıyor. En iyi metin planlayıcı değil ve en hızlı VLM değil. Her iki işi de makul şekilde iyi yapabilen, bayat durumu alışılmadık şekilde güvenilir kurtaran ve bir bireyin sahip olabileceği donanımda çalışabilen 30B'lik açık bir model. Bu güçlü bir temel. Şimdi, Meta'nın tüketici-donanım hikâyesinin 16 saniyelik barındırılan bir ekran görüntüsü yanıtını etkileşimli bir ajan döngüsüne çevirip çeviremeyeceğini göstermek için yerel bir WebBrain koşusuna ihtiyaç var.

## Ham sonuçlar

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Etiketler: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
