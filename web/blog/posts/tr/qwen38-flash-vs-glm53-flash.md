---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: bütçe multimodal katmanı sıfırlandı
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Qwen3.8 Flash ve GLM-5.3 Flash'ı 400 WebBrain tarayıcı-ajanı durumunda test ettik. İkisi de küçük aktif yollara, milyon token'lık bağlama ve neredeyse aynı liste fiyatlarına sahip dev multimodal MoE'ler. Görmede Qwen kazanıyor; geçici lansman indirimi altında maliyette GLM.
excerpt: >
  Qwen3.8 Flash 79 sıkı görme başarısına ve 2.55 saniyelik planlayıcı medyanına ulaşıyor. GLM-5.3 Flash 76 görme başarısında kalıyor, kanonik ilk rotayı daha sık izliyor ve yarım maliyet yalnızca %50 lansman promosyonu sürerken geçerli.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash tarayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 tarayıcı-ajanı testi
ogDescription: >
  İki yeni multimodal MoE, 400 WebBrain durumu, sıfır nihai hata. Qwen görme kalitesi ve metin hızında; GLM promosyon maliyeti ve görme gecikmesinde kazanıyor.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: bütçe katmanı sıfırlandı
twitterDescription: >
  Qwen: 79/100 görme ve 2.55s planlayıcı medyanı. GLM: 76/100 görme ve geçici %50 fiyat avantajı. Mimari, fiyatlandırma ve tam WebBrain sonuçları.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Saatler içinde gelen iki yayın, eski bütçe multimodal kısa listesini çağ dışı gösterdi.** Qwen3.8 Flash ve GLM-5.3 Flash küçük modeller değil. Her token için ağırlıklarının yalnızca küçük bir bölümünü çalıştıran, metin, görüntü ve video kabul eden ve yaklaşık bir milyon token'lık bağlam pencereleri sunan devasa seyrek sistemler. OpenRouter'da normal token fiyatları neredeyse aynı. İkisini de WebBrain'ın 100 durumlu metin-planlayıcı paketinden ve 100 durumlu üretim görme paketinden geçirdik: **400 nihai durum sonucu, sıfır hata**. Qwen görme kalitesini ve metin hızını kazandı. GLM kanonik ilk eylem ipucumuzun daha sık peşinden gitti, ekran görüntülerine daha hızlı yanıt verdi ve yalnızca lansman fiyatı geçici olarak yarıya indirildiği için daha ucuzdu.
---

## Kısa karar

Bunların ikisi de bir tarayıcı ajanı için güvenilir tek modellik arka uçlar. Hiçbiri ucuz köşeden alınmış bir checkpoint gibi davranmıyor.

| Model | Metin planlayıcı | Tarayıcı görüşü | Seçmek için en iyi neden |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 araç çağrısı + 3 nihai düzyazı yanıt; 2.55s medyan | **79 sıkı geçiş**, **%94.8** ortalama rubrik | Daha iyi genel görüş ve çok daha hızlı metin planlama |
| **GLM-5.3 Flash** | **100 araç çağrısı**; daha fazla kanonik ilk rota | 76 sıkı geçiş, %93.8 ortalama rubrik; **5.49s medyan** | Daha hızlı ekran görüntüleri ve olağanüstü promosyon fiyatlandırması |

Fiyatla ilgili önemli kelime **promosyon**. 27 Ağustos 2026'da [OpenRouter, GLM-5.3 Flash'ı](https://openrouter.ai/z-ai/glm-5.3-flash) **girdi başına milyon token $0.075 ve çıktı başına milyon token $0.25** ile listeledi. Bu, 9 Eylül 2026'ya kadar planlanan geçici bir %50 indirim. Öngörülen liste fiyatı $0.15/$0.50, [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash)ın $0.16/$0.47 fiyatıyla neredeyse aynı.

Yani GLM, Qwen'in yanında temelde yarı fiyatlı bir model değil. Şu anda yarı fiyatlı bir lansman etiketi takan, benzer fiyatlı bir model.

## Devasa bir modeli ucuza getirmenin iki farklı yolu

"Flash" eskiden küçük bir yoğun checkpoint ya da agresifçe damıtılmış bir kardeş model anlamına gelirdi. Bu iki yayın daha ilginç bir yol izliyor: büyük bir kapasite havuzu tut, sonra token başına aktif hesabı çok daha küçük hale getir.

| Model | Açıklanan dil mimarisi | Token başına aktif | Katman | Uzun bağlam tasarımı | OpenRouter bağlamı |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | 125B ana model, artı 51B n-gram gömme ve 4B çoklu token tahmin başlığı | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | 320B seyrek MoE | **18B** | 45 | doğrusal dikkat + seyrek dikkat + IndexPool | 1,310,720 reklamı yapılan; sağlayıcı rotası ~1M'de bitiyor |

Bu toplamlar bağlam gerektiriyor. “6B aktif” Qwen'in 6B'lık bir indirme olduğu anlamına gelmez ve “18B aktif” GLM'i tüketici boyutunda 18B'lık bir checkpoint yapmaz. Ağırlıklar hâlâ büyük. Küçülen şey **sıcak yol**: her token üretilirken dokunulan parametreler ve dikkat işlemi. Barındırılan çıkarımı ucuza yapan ve alışılmadık yerel dağıtımı—soğuk kapasiteyi boşaltıp aktif yolu hızlı tutarak—ilginç kılan budur.

### Qwen: 6B aktif, bellek sıcak yolun dışına taşınmış

Üretim `qwen/qwen3.8-flash` rotası, varsayılan 1M bağlam ve yerleşik araçlar gibi üretim özellikleriyle açık [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) sürümüne dayanıyor. Qwen, Flash-Next'i Qwen4'ün arkasındaki mimarinin erken önizlemesi olarak adlandırıyor.

48 katmanı bir 3:1 desenini tekrarlıyor: üç Gated DeltaNet katmanının ardından bir Qwen Sparse Attention katmanı, ikisinin ardından da MoE blokları. DeltaNet akan geçmişi sabit boyutlu bir duruma sıkıştırıyor; seyrek dikkat ise periyodik olarak daha geniş bağlamdan kesin bilgi geri getiriyor. 125B ana model parametresinin yalnızca 6B'si token başına etkinleşiyor.

Daha tuhaf fikir, ek **51B parametreli n-gram gömme tablosu**. Qwen, yararlı kısa ifade desenlerini indekslemesi ucuz ve normal dönüştürücü hesabından boşaltması daha kolay büyük bir arama yapısında saklıyor. Kapasite, her parametreyi her token'da hızlandırıcıdan geçmeye zorlamadan büyüyor. Bu küçük bir model değil. Büyüklüğünün çoğu hesaplamaca sessiz kalacak şekilde tasarlanmış büyük bir model.

### GLM: daha büyük bir aktif yol, ama atasının yarısı kadar katman

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash), GLM-5 ailesindeki ilk yerel multimodal model. Toplam 320B parametresi, token başına 18B aktif ve 45 katmanı var. Z.ai bunu GLM-4.5'in 355B toplam, 32B aktif ve 92 katmanıyla karşılaştırıyor: benzer saklanan kapasite, neredeyse yarı aktif parametre ve kabaca yarı derinlik.

GLM de doğrusal ve seyrek dikkati karıştırıyor. Doğrusal dikkat yerel durumu ucuza koruyor; seyrek dikkat küresel bağlam için geriye ulaşıyor. IndexPool, anahtarlarını havuzlayarak seyrek indeksleyicinin kendi belleğini ve gecikmesini azaltıyor, Manifold-Constrained Hyper-Connections ise alışıldık ölçekleme cezasını ödemeden artık yolunu genişletiyor. [Z.ai bildiriyor](https://z.ai/blog/glm-5.3-flash): tam GLM-5.3'e kıyasla 3× daha az dikkat hesabı ve 4.4× daha küçük ortalama KV önbelleği.

İki mimari de aynı ürün önermesine varıyor: modern kodlama, ajan ve görsel işler için yeterli toplam kapasiteyi tut, ama onu kullanmak için yoğun model fiyatları ödemeyi bırak.

## OpenRouter fiyatlandırması: indirimden sonra neredeyse eşit

OpenRouter 27 Ağustos'ta milyon token başına fiyatları şöyle:

| Model | Girdi şu an | Çıktı şu an | Önbellek okuma şu an | Normal/liste girdi | Normal/liste çıktı |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Liste fiyatında GLM girdisi yüzde altı daha ucuz, çıktısı yüzde altı daha pahalı. Çoğu gerçek iş yükü için bu aynı fiyat bandı. Şu anki iki-bir-üzeri fark bir lansman promosyonu, mimari bir yasa değil; indirimli sütundan yapılan bütçe kararlarına bir son kullanma tarihi dahil edilmeli.

Çalıştırmalarımız liste oranlarının tüm fatura olmadığını da gösteriyor. WebBrain sistem istemi ve araç şemaları tekrarlandığı için iki metin çalıştırması da 2.4M'den fazla önbelleğe alınmış istem token'ı bildirdi. Qwen daha az metin-planlayıcı tamamlama token'ı yayarken, iki görüş çalıştırması neredeyse tam olarak aynı sayıyı yaydı. Hangisi neredeyse aynı liste fiyatının daha ucuz olduğuna tam iş yükü karışımı karar verir.

## Ne çalıştırdık

Her iki model kimliği de 27 Ağustos 2026'da aynı OpenRouter hesabı üzerinden servis edildi.

**Normal LLM çalıştırması**, Full kademesinde WebBrain'ın 100 durumlu Chrome ilk-eylem derlemesini kullandı: güncel Act/Ask istemleri, yerel OpenAI-uyumlu araç şemaları, sıcaklık 0.15 ve reasoning-effort geçersiz kılma yok. Tek bir yanıt yakalar ve aracı çalıştırmaz. Kanonik `idealFirstToolCall` deterministik bir yönlendirme ipucudur, uçtan uca tam başarı notu değil; tıklamadan önce erişilebilirlik ağacını güvenle okuyan bir model ipucunu kaçırabilir ve yine de canlı görevi doğru bitirebilir.

**Görüş çalıştırması** WebBrain'ın 100 tarayıcı ekran görüntüsünü ve tam üretim görüş sözleşmesini kullandı: gönderilen altı bölümlük istem, sıcaklık 0, 800 token maksimum, ağırlıklı olgu kontrolleri ve kritik-olgu kapılama. Sıkı bir geçiş hem yeterli ağırlıklı kanıt hem de her kritik olgu gerektirir.

İki Qwen metin isteği ve iki Qwen görüş isteği geçici üst akış 429 hız sınırlarına takıldı. Dördü de yeniden denemede başarılı oldu. Her nihai durum dosyası eksiksiz ve sonuçlarda hiçbir API anahtarı saklanmadı.

Bu geçişte ayrı 100 durumlu çok turlu kurtarma paketini dahil etmedik.

## Görüş: Qwen üçle kazanıyor, GLM saati kazanıyor

| Model | Sıkı geçişler | Ortalama rubrik | Medyan | p95 | Çıktı token'ları | Gözlenen maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **%94.8** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | %93.8 | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 liste |

Qwen'in kalite avantajı gerçek ama dar: üç sıkı geçiş ve bir rubrik puanından az. GLM'in gecikme avantajı daha büyük. Bir ekran görüntüsüne medyanda kabaca üç saniye daha erken yanıt verdi ve p95'ini Qwen'in medyan-artı-bir-saniyenin altında tuttu.

Zorluk eğrisi, üç geçişlik farkın nereden geldiğini gösteriyor:

| Zorluk bandı | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Kolay | %70 | **%80** |
| Temel | **%85** | %70 |
| Orta | %85 | %85 |
| İleri | %80 | %80 |
| Zorlayıcı | **%75** | %65 |

Qwen zor uçta daha güçlü ve kimlik doğrulama ekranlarında dramatik biçimde daha iyi: GLM'in 2/5'ine karşı 5/5 sıkı geçiş. GLM fotoğraf anlama 5/5'e 4/5, çok dilli OCR 3/5'e 2/5 ve arama sonuçları 5/5'e 4/5 kazanıyor.

Örtüşmeleri düşündürücü. İkisi de 72 durumu geçiyor. Yalnızca Qwen yedi, yalnızca GLM dört geçiyor; ikisi de 17'de başarısız oluyor. Paylaşılan kör noktalar, birkaç model neslini atlatmış olanlarla aynı: **ikisi de modal bindirmelerde 0/5 ve form doğrulamada 1/5 skorluyor**. Daha fazla parametre ve daha yeni dikkat, yanlış alana ilişkilendirilen küçük bir satır içi hatayı ya da engelleyicisinin tam tarif edilmesi gereken bir diyaloğu otomatik olarak düzeltmez.

## Metin planlama: Qwen daha hızlı, GLM ipucuna daha sık uyuyor

| Model | Araç çağrıları | İdeal ad veya nihai yanıt | Tam ideal | Önce ağaç | Medyan | p95 | Gözlenen maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 liste |
| **Qwen3.8 Flash** | 97 + 3 nihai düzyazı | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Qwen'in üç düzyazı yanıtı, beklenen nihai eylemin `done` olduğu bilgi sorularıydı; bunları kabul edilebilir nihai yanıtlar saymak ona 36 ideal-ad-veya-nihai sonucu verir. GLM her durumda yapılandırılmış bir araç yayınlar ve 41 kanonik araç adına ulaşır.

Düşük tam toplamlar, yayımladığımız her ilk-eylem yazısında olduğu gibi aynı ihtiyatı gerektiriyor. Kaçırmaların çoğu sonda çizgisi, açık bir okuma sınırı veya eşdeğer URL kodlaması gibi zararsız argüman farkları. Daha önemlisi, her iki model de deterministik ipucunun anında tıklama beklediği yerlerde sıklıkla `get_accessibility_tree` seçiyor. GLM bunu 48, Qwen 54 kez yapıyor. Canlı bir tarayıcı döngüsünde eylemden önce okumak sıklıkla tedbirli davranıştır; bu düzenek sevk uygunluğunu ölçüyor, nihai görev tamamlanmasını değil.

Daha temiz operasyonel ayrım hız. Qwen'in 2.55 saniyelik medyanı, tam WebBrain istemini ve araç setini taşıyan 6B-aktif bir multimodal model için mükemmel. GLM metinde iki kattan fazla yavaş, oysa test ettiğimiz ekran görüntüsü rotasında kayda değer biçimde daha hızlı. Sağlayıcı zamanlaması, görüş ön işleme, önbellek davranışı ve model mimarisi hepsi katkıda bulunuyor; “Flash” evrensel tek bir gecikme sınıfı değil.

## Eski bütçe Qwen kısa listesi geçersiz kaldı

Beş gün önce, [altı modelli Qwen bütçe karşılaştırmamız](/blog/qwen-budget-vision-openrouter) 69 sıkı geçişle Qwen3-VL-32B Instruct ve 68 ile Qwen3-VL-30B-A3B Instruct'ta bitmişti. Bunlar iyi sonuçlardı. Zaten ciddi metin planlama, milyon token bağlam, görüntü girişi ve video girişini de ele alan iki genel amaçlı model tarafından geride bırakılmış durumdalar.

| Model | Görüş geçişleri | Ortalama rubrik | Ortalama gecikme | Maliyet / 100 görüş durumu |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **%94.8** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | %93.8 | 5.9s | **$0.021 promo** / ~$0.042 liste |
| Muse Glimmer 30B | 73 | %93.3 | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | %91.9 | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | %91.3 | **2.2s** | $0.024 |

GLM'in şu anki promosyon fiyatında, daha yeni 320B-A18B model **o eski bütçe tablosundaki her Qwen rotasından token başına daha ucuz**, üstelik onun en iyi sıkı-geçiş skorunu yedi farkla geçiyor. Qwen3.8 Flash, eski instruct uzmanlarına kıyasla 100 ekran görüntüsü başına yaklaşık iki sent daha fazla maliyetlendiriyor, ama 32B liderine göre on ek geçiş satın alıyor ve salt-görüş satın alma kararını modern bir multimodal genelciyle değiştiriyor.

Artık OpenRouter'da çağ dışı bütçe Qwen3-VL rotalarına ilk önce uzanmak için iyi bir neden yok. İstisnalar dar ve ölçülebilir: Qwen3-VL-30B-A3B 2.2 saniyede gecikme kazananı olarak kalıyor ve Qwen3-VL-32B mutlak iki-sent seçeneği olarak kalıyor. Son milisaniyeler veya kuruşlar bağlayıcı kısıtsa, onları elde tutun. Yeni bir genel tarayıcı-ajanı dağıtımı için mevcut Flash nesli, bütçe katmanından çıkmadan daha büyük bir yetkinlik yüzeyi ve belirgin biçimde daha iyi görüş sunuyor.

## Hangisini aramalısınız?

- **En iyi tek barındırılan varsayılan:** Qwen3.8 Flash. Sıkı görüş kalitesini kazanır, daha güçlü zorlayıcı-durum tabanına sahiptir ve metin-planlayıcı medyanı GLM'in yarısından azdır.
- **Lansman promosyonu sırasında en iyi değer:** GLM-5.3 Flash. Görüş kalitesinde biraz geride ama ekran görüntülerinde daha hızlı, her planlayıcı durumunda araç yayınlar ve şu anda öngörülen liste oranının yarısına mal olur.
- **Promosyon sonrası en iyi tercih:** token fiyatında neredeyse eşit sayın. Görüş isabet oranı ve metin gecikmesi için Qwen'i; ekran görüntüsü gecikmesi ve biraz daha iyi kanonik ilk-rota uygunluğu için GLM'i seçin.
- **Bugün en iyi bölünmüş WebBrain kurulumu:** Qwen daha hızlı metin planlayıcı; GLM daha hızlı görüş alt-çağrısı. WebBrain bu rolleri, her yerde tek model kimliği kullanmaktan gecikme daha önemliyse ayrı ayrı yapılandırabilir.

Büyük ders mimari. Faydalı küçük-model metriği artık model adındaki sayı değil. Qwen, altı milyarını etkinleştirirken yüzden fazla milyar ana model parametresi taşıyor. GLM, on sekizini etkinleştirirken 320 milyar saklıyor. İkisi de, üretilen her token'ın tüm modeli gezmesine gerek kalmadan, dünkü 8B ve 30B bütçe checkpoint'lerinden çok daha yetkin olabiliyor.

Bütçe katmanı sadece biraz iyileşmedi. Çok daha büyük, çok daha modern ve—GLM'in geçici durumunda—hatta daha ucuz hale geldi.

## Ham sonuçlar

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Kıyaslama düzeneği, ekran görüntüleri, rubrikler ve sonuç dosyaları [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) ve [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) içinde yer alıyor.

Etiketler: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
