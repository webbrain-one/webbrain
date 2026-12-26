---
title: HY4, MiMo V2.6 ve Liquid LFM2.5: 600 tarayıcı ajanı testi
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Dört yeni OpenRouter planlayıcısı ve iki ekran görüntüsü koşusu: HY4 Preview, MiMo V2.6 Pro ve Flash, Liquid LFM2.5. Sabit girdiler, on yedi modellik mutabakat, ölçülen gecikme ve maliyet ve taahhüt edilmiş ham sonuçlar.
excerpt: MiMo Pro, mutabakat ve ideal araç seçimlerinde dört yeni planlayıcı arasında önde. Flash, 1,20 saniyelik planlayıcı medyanı ve bir sentlik planlayıcı faturasıyla 81 ekran görüntüsü geçişine ulaşıyor. HY4 ve Liquid, tam eylem uyumunda geride kalıyor.
titleTag: HY4, MiMo V2.6 ve Liquid LFM2.5 tarayıcı ajanı kıyaslaması - WebBrain Blogu
ogTitle: HY4, MiMo V2.6 ve Liquid LFM2.5: 600 tarayıcı ajanı testi
ogDescription: 400 planlayıcı vakası ve 200 ekran görüntüsü, sıfır API hatası. Aynı arşivlenmiş girdiler, tarihli geçmiş referanslar, gerçek kullanım faturaları ve eksiksiz ham kanıtlar.
twitterTitle: WebBrain'de HY4 vs MiMo V2.6 vs Liquid LFM2.5
twitterDescription: On yedi modellik planlayıcı mutabakatı artı Qwen3.8 ve GLM-5.3 Flash'a karşı MiMo ekran görüntüsü sonuçları. İlk eylem kalitesi, görüş, gecikme ve maliyet ayrı ayrı ölçüldü.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash, bu yeni partide en net bütçe sonucu:** 81 katı ekran görüntüsü geçişi, **1,20 sn planlayıcı medyanı** ve **100 planlayıcı isteği için 0,0110 $ fatura**. Bunu Tencent HY4 Preview, MiMo-V2.6-Pro ve Liquid LFM2.5-24B-A2B ile birlikte test ettik: **400 yeni ilk-eylem planlayıcı vakası ve 200 yeni ekran görüntüsü**, tümü API hatası veya yeniden deneme olmadan tamamlandı. Farklı güçlü yönleri; planlama, görüş, sunma gecikmesi ve maliyet ayrı sütunlarda tutulduğunda çok daha anlamlı hale geliyor.

**Pro, mutabakat ve ideal araç sayısında yeni planlayıcılar arasında önde; Flash ise ölçülen bütçe ve ekran görüntüsü dengesini kazanıyor.** HY4, yeni grupta şema açısından en geçerli ilk çağrıyı üreten model, Liquid ise çok daha küçük bir modelden hızlı biçimde yönlendirme yapıyor. İkisi de MiMo çiftinin gerisinde kaldığı tam eylem uyumunda, bu testte daha güçlü geçmiş planlayıcıların otomatik bir yerine geçeni haline gelmiyor.

## Birbirinden çok farklı dört model

Bu yazı, [Amerikalı ve Çinli sınır planlayıcı kıyaslamamızı](/blog/american-chinese-open-model-frontier-gap-benchmark) ve [Qwen3.8 Flash vs GLM-5.3 Flash karşılaştırmasını](/blog/qwen38-flash-vs-glm53-flash) genişletiyor. Dört yeni OpenRouter rotasının tümü yerel araçları destekliyor; yalnızca MiMo çifti ekran görüntüsü kabul ediyor.

| Model | İfşa edilen toplam / aktif parametre | İstenen rotadaki girdiler | Tanıtılan bağlam |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B omurga | Metin | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Metin, görüntü, video, ses | 1,050,000'e kadar |
| MiMo-V2.6-Flash | 309B / 15B | Metin, görüntü, video, ses | 1,050,000'e kadar |
| Liquid LFM2.5-24B-A2B | 24B / yaklaşık 2B | Metin | Bu rotada 128,000 |

[Tencent'in HY4 kartı](https://huggingface.co/tencent/Hy4-preview), kapılı seyrek dikkat ve katmanlar arası dizin yeniden kullanımı içeren 78 katmanlı bir MoE tarif ediyor. Omurga sayıları, ayrı bir 10B çoklu belirteç tahmini katmanını dışarıda bırakıyor. Tencent ayrıca aşırı akıl yürütme ve aşırı doğrulamayı önizleme sınırlamaları olarak işaretliyor. İlk-eylem testi açılış yönlendirmesini değerlendirebilir, ancak uzun bir oturumda ne kadar iş tamamladığını ortaya koyamaz.

[MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) ve [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) kartları, seyrek dil omurgaları, yerel görsel/işitsel bileşenler ve ajan alanları ile koşum takımları genelinde pekiştirmeli öğrenme tarif ediyor. Pro'nun çok daha fazla depolanan kapasitesi var. Bu, kısıtlı bir ekran görüntüsü açıklama testini kazanması veya belirli bir sağlayıcı üzerinden daha hızlı yanıt vermesi gerektiği anlamına gelmez.

[Liquid'ın 13 Ekim sürümü](https://www.liquid.ai/blog/lfm2-5-24b-a2b), yerel ajanlar için daha küçük bir açık ağırlıklı model. Kapılı kısa evrişimleri, gruplandırılmış sorgu dikkatini ve seyrek uzmanları birleştiriyor; selefinden farklı olarak yalnızca akıl yürütme odaklı. Liquid, kontrol noktası için 131,072 bağlam tanıtıyor, bu OpenRouter uç noktası ise 128,000 listeliyor. Barındırılan rotasını test ettik, dolayısıyla bu ölçümler yerel cihaz hızı veya bellek sonucu değildir. Aktif sayılar belirteç başına yapılan işi tarif eder, yüklenecek toplam ağırlıkları değil.

## Skorları karşılaştırmadan önce girdileri eşleştirme

Dört planlayıcının tamamı, Ağustos tam kademe kaynağı **`7182c21f`** dosyasını yeniden oynatır: **100 Chrome Act vakası, 48 yerel araç, sıcaklık 0,15 ve max_tokens 4,096**. Hiçbir akıl yürütme çabası geçersiz kılma, istem katlama veya uyumluluk sözdizimi uygulamıyoruz. Yalnızca istenen model kimliği değişiyor. Yeni dosyalar hem isteği hem ham API yanıtını kaydediyor.

Çevrimdışı denetim, önce orijinal on üç modelin mutabakat, şema geçerli çağrı, ideal araç ve tam ideal sayılarını **1,300 geçmiş yanıttan** yeniden üretir. Ardından bu dört eksiksiz yeni koşuyu ekler ve tüm **on yedi modellik havuzu**, on altı akran ve **model başına 1,600 karşılaştırma** ile yeniden puanlarız. Eski on üç model yüzdeleri yeni tabloya değiştirilmeden kopyalanmaz.

Tam mutabakat, nesne anahtarları özyinelemeli olarak sıralandıktan sonra önerilen ilk aracı ve onun argümanlarını karşılaştırır. Değerler, varsayılanlar ve fazladan argümanlar anlamlı kalmaya devam eder. Araç mutabakatı argümanları yok sayar. Şema geçerliliği ve arşivlenmiş kanonik ideal eylem ayrı kontrollerdir. Araçsız yanıtlar birbiriyle uyuşabilir; mutabakat uyumu ölçer, gerçek zemini değil. Hiçbir tarayıcı aracı çalıştırılmaz.

**Yalnızca dört yeni planlayıcı ve iki MiMo ekran görüntüsü koşusu 14 Ekim çıkarımıdır.** Planlayıcı akranları 2 Ağustos sonuçlarını, Qwen/GLM ekran görüntüsü referansları 27 Ağustos sonuçlarını korur ve Ling'in ekran görüntüsü satırı 7 Ekim koşusunu yeniden kullanır. Altyapıları, fiyatları, önbellekleri ve sunma tarihleri farklıdır. Eski planlayıcı gövdeleri çıkarılmıştır; kaynak yeniden kurma, eşleşen amaçlanan yükü kanıtlar, ancak tam tarihsel bayt eşitliğini kanıtlamaz. Ham UTC zaman damgaları 13 Ekim'de başlar; yerel test tarihi İstanbul'da 14 Ekim'dir.

## Planlayıcı kalitesi, hız ve gerçek fatura

Aşağıdaki sıralamalar on yedi modelin tamamından gelir; tablo dört yeni rotayı ve beş faydalı geçmiş referansı gösterir. Tam havuz kaydedilen raporda duruyor.

| Sıra | Model | Tam mutabakat | Araç mutabakatı | Geçerli / üretilen | İdeal araç | Tam ideal | Medyan | p95 | Maliyet / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4, **98 yerel ilk çağrı** üretir, bunların **98**'i arşivlenmiş şemayı karşılar ve **36 ideal araç adına** ulaşır. 5,81 sn medyanı ve 0,2961 $ faturası test edilen Tencent rotasına aittir. HY3'ün daha küçük modeli kendi tarihli sonucunu korur; paylaşılan on yedi modellik yeniden puanlama, uyum sütunlarını aynı sunma koşullarını ima etmeden karşılaştırılabilir kılar.

HY4'ün **%27,5 tam mutabakatı**, **%78,6 araç mutabakatı** HY3'ün %77,8'ini hafifçe aşsa da, HY3'ün %47,4'ünün oldukça altında düşüyor. Genellikle aynı geniş araç ailesini farklı argümanlarla seçiyor. Bu sonuç temiz yönlendirme kanıtı sağlıyor, ancak HY3'ten bir planlayıcı yükseltmesi olduğunu ortaya koymuyor veya uzun görev akıl yürütme kalitesi hakkında bir iddiayı desteklemiyor.

MiMo Pro, **tam on yedi modellik havuzda üçüncü** sırada yer alıyor ve dört yeni model arasında **%43,6 tam mutabakat, 44 ideal araç ve 95 geçerli ilk çağrı** ile önde. Konumu yalnızca Sonnet'in uyum skorunun azıcık üzerinde, dolayısıyla sıra geniş bir yetenek üstünlüğünün kanıtı değil. **46,68 sn p95** değeri, etkileşimli bir planlayıcı için ciddi bir sunma sınırlaması. 070 vakasında kullanıcı boş bir Yeni Sekme sayfasında düpedüz “giriş yap” diyor. Pro hangi siteyi kullanacağını soruyor, ideal araç ailesiyle eşleşiyor; ancak daha uzun sorusu, seçenekleri ve açıklaması rubriğin tam argüman dizisini kaçırıyor. Boş sayfayı önce okuyan bir akranla uyuşmasa bile bu faydalı bir netleştirme. Ne bu uyuşmazlık ne de gecikme tek başına altta yatan nedeni belirler.

Flash, yeni koşuların en düşük faturası ve medyanında **97 yerel ilk çağrı** üretir, bunların **96**'sı şema geçerli. Liquid **95 yerel ilk çağrı** üretir, **94**'ü geçerli, ve **1,83 sn medyanla** yanıt verir. Liquid'ın küçücük aktif yolu barındırılan sonucunu ilgi çekici kılıyor, ancak Flash bu koşularda hem daha hızlı hem daha ucuz; barındırılan fiyat yalnızca aktif parametre sayısını takip etmez.

Liquid ayrıca yönlendirme uygunluğunda geride kalıyor: **23 ideal araç, altı tam ideal ve %24,9 tam mutabakat**. 56 vakada önce erişilebilirlik ağacını okuyor. Bu faydalı bir gözlem adımı olabilir, ancak bu paket onu çalıştırmaz veya modelin görevi bitirmek için toparlanıp toparlanmadığını test etmez. Yüksek yerel kapsama, daha düşük uyum ve ideal-eylem sonuçlarını silmez.

Somut iki ilk çağrı kusuru duruyor: **Flash vaka 058**, gerekli `type` alanı olmadan `extract_data({headings: ""})` üretiyor; **Liquid vaka 092**, gönderilen tuş enum'ı dışında `press_keys({key: "m"})` üretiyor. İkisini de geçersiz işaretler ve orijinal yanıtları koruruz. HY4 ve Pro'nun ilk çağrılarında bu koşuda şema kusuru yok. Yerel fonksiyon çağırma, yine de yürütmeden önce argüman doğrulamadan fayda sağlar.

Meşru düzyazı yanıtlar da var: 082 vakası Fransa'nın başkentini soruyor; araçsız doğru bir “Paris” yanıtı yerel çağrı kapsamayı düşürür ve kanonik `done` eylemini kaçırır. Skorları iyileştirmek için bu tür yanıtları araç çağrısına dönüştürmeyiz. Yeni koşuların HY4/Pro/Flash/Liquid sırasıyla **2, 5, 3 ve 5 araçsız yanıtı** var. Hiçbiri bir API hatası değil.

Çok çağrılı yanıtlar aynı özeni gerektirir: **6, 3, 11 ve 1 yanıt** birden fazla yerel çağrı içerir. Kıyaslama yalnızca bunların **ilk** çağrısını karşılaştırır ve doğrular. Diğer çağrılar ham kanıtlarda kalır, yürütülmez veya puanlanmaz. İlk çağrı geçerliliği, bir yanıtındaki önerilen her eylemin geçerli olduğuna dair bir iddia değildir.

## Görüş: Flash bu küçük toplulukta önde

İki MiMo rotası da **100 gerçek 1280×720 ekran görüntüsü**, orijinal üretim altı bölümlük istemi, sabit kullanıcı metni, sıcaklık **0** ve **800 belirteç** maksimum alır. Orijinal düşünmeyi devre dışı bırakan kwargs'lar korunur, fazladan bir akıl yürütme geçersiz kılma veya sağlayıcı sabitleme yoktur. HY4 ve Liquid görüntü almaz ve görüş için puanlanmadan kalır.

Rapor, görüntü/istem/soru/rubrik/puanlayıcı eşdeğerliğini denetler ve kaydedilen tüm **300 Qwen/GLM/Ling notunu** yeniden üretir. Katı geçiş, vaka eşiği ile kritik kontrol kapısını yeterince ağırlıklı alt dize kanıtıyla birleştirir. Altı numaralı bölüm kapsama ayrı bir ölçüttür, bağımsız sert bir geçiş şartı değildir. Birebir eşleştirme tanınan bir eşanlamı reddedebilir ve puan genel görsel zekanın insan ölçütü değildir.

| Model | Katı geçiş / 100 | Ortalama rubrik | Medyan | p95 | Maliyet / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Flash'ın **81 geçişi**, Pro'nun **77**'sine karşı beş satır arasında önde. Ekran görüntüsü medyanı Pro için **5,73 sn** ile kıyaslandığında **1,91 sn** ve 0,0214 $ faturası Pro'nun 0,0645 $'ının yaklaşık üçte biri. Qwen ve GLM tarihli referanslar olarak kalıyor; GLM'in eski faturası Ağustos lansman kampanyasını yansıtır, o fiyatın bugün de mevcut olduğuna dair bir iddia değildir. Her birinden tek koşudan gelen küçük geçiş farkları kararlı istatistiksel bir sıralama ortaya koymaz.

**Ling 3.0 Flash VL uyumlu bir tarihsel görüş referansıdır.** [7 Ekim ekran görüntüsü testi](/blog/ling30-flash-vl-compared-with-budget-vision-models) aynı 100 görüntü karmasını, sistem/kullanıcı istemini, sıcaklık 0'ı, 800 belirteç maksimumu, düşünmeyi devre dışı bırakan kwargs'ları ve değiştirilmemiş puanlayıcıyı kullandı. 65 geçişi, 3,46 saniyelik medyanla 0,0054 $'a mal oldu, yani Flash'ın faturasının yaklaşık dörtte biri. Bu fatura Novita'nın tarihli kampanyasını ve önbellek durumunu yansıtır. Ling'in önceki metin planlayıcı testi Mayıs 41 araç protokolünü kullandığı için yukarıdaki on yedi modellik planlayıcı sıralamasına girmez. Bu ekleme için yeni bir Ling çıkarımı çalıştırılmadı.

Qwen hâlâ, Flash'ın %94,3'üne karşı **en yüksek ağırlıklı ortalama rubrik skoruna, %94,8**'e sahip. Qwen ve Flash'ın ikisi de 75 ekran görüntüsünü geçer; yalnızca Flash altısını, yalnızca Qwen dördünü geçer. Flash ve Pro ayrıca 75 geçişi paylaşır, altı yalnızca-Flash ve iki yalnızca-Pro geçişiyle. Katı eşik geçişleri ve ortalama kurtarılan kanıt, aynı yanıtların farklı yönlerini tarif eder.

Zorluğa göre katı geçiş oranları, bant başına yirmi görüntü:

| Bant | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kolay | 85% | 70% | 85% | 80% | 70% |
| Temel | 75% | 85% | 80% | 70% | 70% |
| Orta | 90% | 85% | 80% | 85% | 65% |
| İleri | 75% | 80% | 65% | 80% | 70% |
| Zor | 80% | 75% | 75% | 65% | 50% |

Flash, Pro için **2/5** ile kıyaslandığında **çok dilli OCR'da 4/5** puan alır. Ayrıca beş ödeme, e-posta, grafik, fotoğraf ve harita vakasının tamamını yönetir. Pro, takvim karşılaştırmasını 4/5'e 3/5 ve örtüşme/kontrastı 5/5'e 4/5 kazanır. Her kategoride yalnızca beş vaka var, dolayısıyla tek bir ekran görüntüsü yüzdesini yirmi puan değiştirir.

Paylaşılan başarısızlıklar önemini koruyor: **iki MiMo modeli de modal katmanlarda 0/5 ve form doğrulamada 1/5** puan alıyor, tıpkı Qwen3.8 ve GLM-5.3'ün kayıtlı koşularında yaptığı gibi. Flash'ın daha yüksek toplam geçiş sayısı bu spesifik sözleşme zayıflıklarını ortadan kaldırmıyor.

Tüm yeni ekran görüntüsü çıktıları boş değil ve altı ayrıştırılmış bölüm içeriyor. **İki MiMo koşusunun hiçbiri belirteç tavanına ulaşmıyor.** Pro, devre dışı bırakma kwargs'larına rağmen tamamlama kullanımının içinde **1,438 akıl yürütme belirteci** bildiriyor; Flash sıfır bildiriyor. Ling'in kayıtlı koşusu aynı bütçe altında **33,885 akıl yürütme belirteci ve 22 uzunluk sınırlı yanıt**, 98 ayrıştırılmış altı bölümlük çıktı bildiriyor. Rotası bildirilen akıl yürütmeyi ortadan kaldırmamıştı; dolayısıyla puan, farklı akıl yürütme kontrolleriyle modelin tavanını değil, sunulan yapılandırmayı ölçer. Qwen/GLM tarihsel bitiş nedenleri yakalanmadığı için kırpılma sayıları bilinmiyor olarak kalıyor. MiMo ve Ling ham akışları akıl yürütme kanıtını koruyor; tarihsel `reasoningChars: 0` alanları eski bir ayrıştırıcı teamülüdür.

## Önbellek, sağlayıcı ve bütçe bağlamı

Planlayıcı belirteç kullanımı, liste fiyatlarının neden faturanın çoğunu kaçırdığını açıklıyor:

| Planlayıcı | İstem belirteçleri | Tamamlama belirteçleri | Tamamlama içindeki akıl yürütme belirteçleri | Önbelleğe alınan istem payı |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Sistem istemi ve araçlar vakalar arasında tekrarlanır ve her modele kayda değer bildirilen önbellek yeniden kullanımı sağlar. Flash'ın Makora rotası özellikle düşük bir önbellek okuma fiyatı listeler; Liquid'ın önbellek okuma indirimi girdi oranına kıyasla çok daha küçüktür ve akıl yürütmesi de tamamlama belirteçlerine katkıda bulunur. Bu, daha küçük Liquid modelinin barındırılan yeniden oynatmada neden daha pahalıya mal olduğunu açıklamaya yardımcı olur. Gelecekteki bir önbelleksiz koşu, başka bir sağlayıcı veya daha uzun çıktılar başka bir fatura üretirdi.

HY4'ün 100 planlayıcı yanıtı Tencent'i işaretler. Flash iki paket için de Makora kullanır; Liquid kendi sağlayıcısını kullanır. Pro'nun planlayıcı yanıtları DeepInfra ve Novita kullanırken, tüm Pro ekran görüntüleri DeepInfra kullanır. Rotalar otomatik seçildi. HY4'ün yakalanan Tencent uç noktasının gün içi fiyatlama zamanları da var; her belirtece tek bir manşet oranı uygulamak yerine API'nin bildirdiği ücreti kullanıyoruz.

Altı bağımsız koşucu eşzamanlı çalışır, planlayıcı modeli başına üç ve görüş modeli başına iki istek. Medyan gecikme, başarılı iki orta istek ortalamasını kullanır; p95 en yakın-rank 95. yüzde dilimidir. İkisi de ağ, sağlayıcı ve üretim süresini içerir. Bunlar yalıtılmış model-hesaplama veya önbelleksiz-tüketim ölçümleri değildir.

Tüm referans gecikmeleri aynı prosedürle yeniden hesaplanır. Bir medyan, alttaki orta gözlemi seçen daha eski bir makaleden hafifçe farklı olabilir; örneğin Qwen'in ekran görüntüsü medyanı burada 8,49 saniye, orijinal yazıda 8,42 saniye.

14 Ekim kampanyası **606 Chat Completions isteği kaydeder: 600 puanlı vaka artı altı ayrı ön uçuş**, sıfır API hatası ve sıfır yeniden denemeyle. Puanlanan koşular toplam **0,6005 $** maliyet; ön uçuşlar dahil gözlemlenen fatura **0,6335 $**. Bu 600 yeni yanıtın hiçbiri uzunluk sınırıyla bitmez. Yeniden kullanılan tarihsel referans koşular bu kampanya faturasından hariç tutulur. API anahtarları ve yetkilendirme başlıkları kanıtlardan hariç tutulur.

Bu iş yükü için **Flash, araştırılacak en güçlü yeni bütçe varsayılanı**: ucuz, hızlı ilk yönlendirme, burada en yüksek ekran görüntüsü geçiş sayısı ve geniş çok modlu girdi. HY4 ve Pro, ideal araç seçimleri ve argüman geçerliliği üzerinden değerlendirmeyi hâlâ hak ediyor; tek bir mutabakat sırasına indirgenmemeliler. Liquid, faydalı bir barındırılan yönlendirme sonucuyla grubun yerel-ajan-odaklı üyesi; cihaz üstü avantajını değerlendirmek gerçek bir yerel koşu gerektirir. Bu sonuçlar ölçülen açılış eylemi ve ekran görüntüsü sözleşmesiyle ilgilidir, uzun ufuklu görev tamamlamayla değil.

## Ham sonuçlar ve yeniden üretim

[Analiz dizini](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25), on yedi modellik raporu, vaka karmalarını, arşivlenmiş ideal eylemleri, tarihsel gerilemeleri, ikili geçiş farklarını, sağlayıcı üst verilerini, kampanya zamanlamalarını ve altı koşucunun tüm günlüklerini içerir. Ham [planlayıcı sonuçları](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182` etiketini kullanır; ham [MiMo görüş sonuçları](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) `2026-10-14-openrouter-mimo26-vision` kullanır. Ayrı ön uçuş dizinleri bunlarla birlikte taahhüt edilmiştir.

Her yeni planlayıcı vakası eksiksiz isteği ve API yanıtını kaydeder. Her yeni görüş vakası ham SSE'yi, nihai metni, kullanımı, sağlayıcıyı, bitiş nedenini, gecikmeyi, istem üst verilerini ve görüntü karmalarını kaydeder; paylaşılan PNG'ler derlemede kalır. 600 yeni vaka sonucunun tamamı ve altı ön uçuş bu yazıya eşlik eder. [100 ham Ling görüş vakası](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) zaten taahhüt edilmiştir; bu güncelleme onları yeniden denetler ve yeniden kullanır.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Analiz README, canlı ayarları ve yeniden kurma komutlarını kaydeder. Orkestratör, kaydedilen kanıtların üzerine yazmayı reddeder; gelecek çıkarımlar için taze etiketler seçin. Tarihsel gerileme ve rapor üretimi API anahtarı gerektirmez.

Etiketler: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
