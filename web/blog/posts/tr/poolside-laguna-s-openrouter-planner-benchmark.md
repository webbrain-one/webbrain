---
title: >
  Poolside Laguna S 2.1 yüksek akıl yürütme isteğiyle %71'e ulaşıyor, ancak hâlâ Hy3'ün gerisinde
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside'ın Laguna S 2.1'i, yayımlanan iki SWE kıyaslamasında Hy3'ü, Terminal-Bench 2.1'de ise MiniMax M3'ü geçiyor. WebBrain'in varsayılan donmuş planner çalıştırmasında %65, OpenRouter'ın yüksek akıl yürütme isteğiyle %71 puan aldı; hâlâ Hy3 ve M3'ün altında.
excerpt: >
  Laguna S 2.1, Laguna XS'ten çok daha temiz ve OpenRouter'da olağanüstü ucuz. Yüksek akıl yürütme isteği Sonnet hizalamasını %65'ten %71'e çıkardı, ancak ayrıştırılan araç çağrılarını 86'dan 78'e indirdi ve yine de Hy3 ya da MiniMax M3'ü yakalayamadı.
titleTag: >
  Poolside Laguna S 2.1 OpenRouter WebBrain planner kıyaslaması - WebBrain Blogu
ogTitle: >
  Laguna S 2.1, yüksek akıl yürütme isteğiyle WebBrain'de %71'e ulaşıyor
ogDescription: >
  Poolside Laguna S 2.1 varsayılan akıl yürütmeyle %65, yüksek çabalı bir istekle %71 puanladı. Hızlı ve ucuz, ancak ikinci çalıştırma araçsız çıktıları da artırdı.
twitterTitle: >
  Poolside Laguna S 2.1 WebBrain planner kıyaslaması
twitterDescription: >
  Laguna S 2.1: varsayılan olarak %65 Sonnet hizalaması, yüksek akıl yürütme isteğiyle %71. M3'ten çok daha ucuz ve hızlı, ancak araçsız çıktı ödünüyle hâlâ Hy3/M3'ün altında.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Poolside'ın Laguna S 2.1 lansmanı](https://poolside.ai/blog/introducing-laguna-s-2-1) ikna edici bir verimlilik iddiası ortaya koyuyor: Terminal-Bench 2.1'de Tencent Hy3'e yakın, ondan iki SWE kıyaslamasında önde ve MiniMax M3'ten Terminal-Bench'te önde olan, ABD'li, açık ağırlıklı, 118B-A8B bir kodlama modeli. Son dönemin Çinli planner liderlerine meydan okuduğunu görmek istediğimiz tam da bu türden ucuz, kendin barındırılabilir model. WebBrain'in 100 vakalık donmuş tarayıcı-ajanı ilk araç kıyaslamasında iki kez çalıştırdık. Varsayılan OpenRouter çalıştırması %65 Sonnet hizalamasında kaldı; açıkça istenen yüksek akıl yürütme bunu %71'e çıkardı. Bu, makasın büyük kısmını kapatıyor, ama aynı zamanda ayrıştırılan araç çağrılarını 86'dan 78'e indiriyor ve hâlâ %73'teki Hy3 ile %75'teki MiniMax M3'ün gerisinde.
---

## Lansman rakamları dikkatimizi neden çekti

Poolside'ın yayımladığı tablo **Laguna S 2.1 (118B-A8B)** modelini ciddi bir kodlama ajanı seviyesine yerleştiriyor:

| Yayımlanan kıyaslama | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, herkese açık veri kümesi | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, kod tabanı soru-cevap | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Hy3 karşılaştırması tam da başlığın ima ettiği şey: Laguna S, Terminal-Bench'te 1.5 puan geride, ardından SWE-Bench Multilingual'da 2.7 puan ve SWE-Bench Pro'da 1.5 puan önde. Poolside ayrıca onu Terminal-Bench 2.1'de MiniMax M3'ün 4.2 puan üzerinde konumlandırıyor.

Bunlar gizli iç rakamlar değil. Poolside [nihai değerlendirme denemelerinin arkasındaki iz kayıtlarını](https://trajectories.poolside.ai) yayımlıyor, bu alışılmadık derecede faydalı. Yine de önemli bir metodoloji uyarısı var: lansman sayfası pass@1'in görev başına dört deneme üzerinden ortalaması alındığını, yalnızca DeepSWE, SWE Atlas ve Toolathlon'un üç denemeyle ölçüldüğünü söylüyor ve karşılaştırma tablosu çoğu model için sağlayıcı, kıyaslama yazarı ya da üçüncü taraf puanlarının en yükseğini alıyor. Yararlı bir genel görünüm, ama tek tip bağımsız bir çalıştırma değil.

Daha önemlisi, bunlar uzun ufklu kodlama ve terminal kıyaslamaları. WebBrain daha dar bir ürün sorusu soruyor: gerçek bir tarayıcı ajanı istemi ve 41 kullanılabilir araç verildiğinde, model geçerli bir ilk eylem seçiyor mu?

## Laguna S 2.1 nedir

[Model kartı](https://huggingface.co/poolside/Laguna-S-2.1), toplam 118B parametreli ve token başına kabaca 8B etkin parametreli seyrek bir Mixture-of-Experts modelini anlatıyor. 48 katmanı, yerel 1M token'lık bağlam penceresi, araç çağrıları arasında iç içe geçmiş akıl yürütme, indirilebilir ağırlıklar ve OpenMDW 1.1 lisansı var.

Bu çalıştırma sırasında [OpenRouter'ın ücretli uç noktası](https://openrouter.ai/poolside/laguna-s-2.1) şunları listeliyordu:

| Özellik | OpenRouter'da Laguna S 2.1 |
| --- | --- |
| Girdi | Yalnızca metin |
| Çıktı | Metin |
| Ücretli bağlam | 1,048,576 token |
| Ücretli azami çıktı | 131,072 token |
| Ücretli girdi fiyatı | $0.10 / 1M token |
| Ücretli çıktı fiyatı | $0.20 / 1M token |
| Önbellekli girdi fiyatı | $0.01 / 1M token |
| Ücretsiz bağlam | 262,144 token |
| Ücretsiz azami çıktı | 32,768 token |

Bu fiyat gerçekten yıkıcı. Sıradan bir planner olarak kullanılabilecek kadar ucuz, yalnızca bir kıyaslama merakı değil. Ağırlıklar ayrıca yerel ve hava boşluklu (air-gapped) dağıtım için de mevcut, yani bu sübvanse edilmiş bir API hikâyesinden fazlası.

Eksi tarafı bir tarayıcı ajanı için hemen görülüyor: **görüntü girdisi yok**. Laguna S metinden metne. Bugünkü Tencent Hy3 gibi, sayfa metni ve erişilebilirlik verisi üzerinden bir planner olarak değerlendirilebilir, ancak WebBrain'in eksiksiz çok modalli modeli olamaz.

## Ne çalıştırdık

Laguna XS, Hy3, MiniMax, Qwen ve yerel model yazılarında kullanılan 23 Mayıs 2026 donmuş temel çizgisini kullandık: Claude Sonnet 4.6'nın sistem istemi ve 41 araçlık şeması, sistem hash'i `5c4fac1387025050`.

Önce tam olarak istenen modeli denedik:

```text
poolside/laguna-s-2.1:free
```

OpenRouter, çıkarım öncesinde bunu `No endpoints available matching your guardrail restrictions and data policy` hatasıyla reddetti. Ücretsiz uç nokta, Poolside'a girdi ve çıktıları model geliştirmede kullanma izni veriyor; bu OpenRouter hesabı ise eğitime açık sağlayıcıları engelliyor. [OpenRouter bu yönlendirme davranışını belgeliyor](https://openrouter.ai/docs/guides/privacy/provider-logging/). Yalnızca kıyaslama geçsin diye hesabın gizlilik ayarını gevşetmedik.

Bu yüzden aynı modeli, mevcut gizlilik politikasıyla uyumlu olan son derece ucuz ücretli OpenRouter rotası üzerinden çalıştırdık:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Bu, yerel OpenAI yapılandırılmış araçlar çalıştırmasıydı. OpenRouter uç noktasında düşünme etkin durumdaydı — kullanım kayıtları 9,350 akıl yürütme token'ı içeriyor — ve hiçbir sohbet şablonu yedek yolu kullanılmadı. Standart WebBrain çalıştırıcısı, modele özgü bir örnekleme tarifini benimsemek yerine sabit düşük sıcaklıklı ilk-araç ayarlarını korur. Bu kasıtlıdır: soru, Laguna S'in mevcut satırlarla aynı planner yuvasında çalışıp çalışmadığıdır.

Ardından 100 vakanın tamamını OpenRouter'ın normalize edilmiş yüksek çabalı akıl yürütme isteğiyle yineledik:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Sonuç dosyaları:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Ana sonuç

| Metrik | Varsayılan akıl yürütme | İstenen yüksek akıl yürütme |
| --- | ---: | ---: |
| Tamamlanan vakalar | 100/100 | 100/100 |
| Taşıma hataları | 0 | 0 |
| Ayrıştırılan yerel araç çağrıları | 86/100 | 78/100 |
| Geçerli donmuş şema araç adları | 86/86 | 78/78 |
| Bozuk araç adları | 0 | 0 |
| Araçsız çıktılar | 14/100 | 22/100 |
| Katı birebir ilk çağrı eşleşmesi | 15/100 | 15/100 |
| İdeal araç adı eşleşmesi | 33/100 | 35/100 |
| Sonnet eşleşmesi, tüm vakalar | 65.0% | **71.0%** |
| Sonnet eşleşmesi, Sonnet araç kullandığında | 65.2% | **69.6%** |
| Sonnet'in araçsız kararlarının eşleşmesi | 5/8 | **7/8** |
| Ortalama gecikme | 1.57s | 2.15s |
| Medyan gecikme | 1.04s | 1.52s |
| p95 gecikme | 5.23s | 5.17s |
| En yavaş vaka | 12.25s | 11.76s |
| OpenRouter'ın rapor ettiği maliyet | $0.0286 | $0.0227 |

Yüksek akıl yürütme bu örneklemdeki hizalamayı belirgin şekilde iyileştirdi: tüm vakalarda altı fazla Sonnet eşleşmesi ve Sonnet'in bir araç kullandığı 92 vakada dört fazla eşleşme. Ayrıca Sonnet'in sekiz araçsız kararından beşi yerine yedisiyle eşleşti.

Ödün alışılmadık. Yüksek akıl yürütme **daha az** gönderilebilir eylem üretti: 86 yerine 78 araç çağrısı, araçsız çıktılar 14'ten 22'ye yükseldi. Birebir ilk çağrı eşleşmeleri hiç kıpırdamadı. Model toplamda Sonnet'e benzerleşirken, fiilen bir araç yayınlama konusunda daha az güvenilir hâle geldi.

Her iki çalıştırma da operasyonel olarak mükemmeldi. Medyan gecikme iki saniyenin altında kaldı, her yeniden oynatma üç sentin altında maliyetlendi ve ayrıştırılan her çağrı geçerli bir donmuş şema fonksiyon adı kullandı. Laguna S, Laguna XS'teki bozuk fonksiyon adı sorununu yeniden üretmedi.

## Düşünme seviyesi gerçekten artırılabilir mi?

[OpenRouter'ın birleşik akıl yürütme API'si](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) `reasoning: { effort: "high" }` kabul eder ve uç nokta bu isteği onayladı. Olanı abartmamak için iki neden var:

- OpenRouter'ın Laguna S üst verileri akıl yürütmenin varsayılan olarak etkin olduğunu söylüyor, ancak `supported_efforts` ya da `default_effort` yayımlamıyor. OpenRouter'ın kendi belgeleri, eksik `supported_efforts` alanının modelin bir çaba seçicisi ortaya koymadığı anlamına geldiğini söylüyor.
- Poolside'ın model kartı `enable_thinking` öğesini bir aç/kapat sohbet şablonu denetimi olarak belgeliyor ve düşünmenin turlar arasında korunmasını öneriyor. Bu checkpoint için düşük, orta ve yüksek diye ayrı yerel seviyeler belgelenmiyor.

Token sayaçları bu temkinliliği pekiştiriyor. Varsayılan çalıştırma 9,350 akıl yürütme token'ı kullandı; yüksek istek 10,159 kullandı, yani dramatik bir bütçe genişlemesi değil %8.7'lik bir artış. Bu yüzden “istenilen yüksek akıl yürütme” doğru etikettir. %65'ten %71'e sıçrama yararlı gözlemlenmiş bir sonuçtur, ancak tek bir stokastik ikinci çalıştırma, gerçekten daha derin bir yerel düşünme modunun altı puanın tamamına neden olduğunun kanıtı değildir.

## Hy3, MiniMax M3 ve Laguna XS ile karşılaştırma

| Model | Ayrıştırılan çağrılar | Geçerli adlar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 | Maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 ücretsiz | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 ücretli, yüksek istek** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 ücretli, varsayılan | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 ücretsiz | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S, XS'e göre gerçek bir iyileşme. Varsayılan çalıştırma dokuz birebir ilk eylem ve altı ideal araç adı eşleşmesi kazanırken bozuk adları tamamen ortadan kaldırıyor. Yüksek istek iki ideal ad eşleşmesi daha ekliyor ve tüm vaka hizalamasını %65 bandından tamamen çıkarıyor.

Yüksek satır Hy3'e çok yaklaşıyor, ama Poolside'ın kodlama tablosunun en güçlü okumasını doğrulamıyor. Hy3'ün hâlâ 17 fazla ayrıştırılan çağrısı, beş fazla birebir eşleşmesi, üç fazla ideal ad eşleşmesi ve iki puanlık tüm vaka hizalama avantajı var. Sonnet'in araç kullandığı alt kümede Hy3 5.4 puan önde. MiniMax M3 tüm vakalarda dört puanlık üstünlüğünü koruyor. Laguna S gecikme ve ücretli maliyette kesin biçimde kazanıyor; genel planner kalitesinde iki modeli de geçmiyor.

## Daha fazla düşünme, daha fazla anlatılan eylem

En net hata kalıbı kötü bir araç adı değildi. **Doğru sonraki adımı açıkladıktan sonra hiç araç kullanmamaktı**.

Varsayılan çalıştırma 14 araçsız yanıt döndürdü. Beşi Sonnet'in araçsız kararlarıyla uyumluydu. Diğer dokuzunda Sonnet bir tarayıcı aracı çağırırken Laguna S şu gibi düzyazıdan sonra durdu:

- “Görünen tüm bağlantıları bulmak için geçerli sayfayı okuyacağım.”
- “Orada ne olduğunu görmek için geçerli sayfayı okuyarak başlıyorum.”
- “Issues bölümünü bulmak için geçerli sayfayı okuyarak başlayayım.”
- “Kupon kodunu nereye uygulayacağımı bulmak için geçerli ödeme sayfasına bakacağım.”

Niyet makul. Yürütme sözleşmesi değil. Bir tarayıcı ajanı “sayfayı okuyacağım” ifadesini gönderemez; yanıtta `read_page`, `get_accessibility_tree` veya başka geçerli bir fonksiyon çağrısı gerekir.

Bu, Laguna XS'in bozuk çoklu çağrı dizilerinden farklı. S şemayı anlıyor ve asla bir fonksiyon adı uydurmuyor, ama bazen eylemi yayınlamak yerine anlatıyor. Her iki hata modu da ajanı yerinde bırakıyor.

Yüksek istek bu davranışı büyüttü. 22 vakada hiç araç döndürmedi. Yedisi Sonnet'in araçsız kararlarıyla eşleşti, ama 15'i eşleşmedi. Birkaçı makul doğal dil açıklamalarıydı, yine de çoğu ek bir çağrı olmadan aynı “sayfayı okuyarak başlıyorum” vaadiydi. Bu yüzden hizalama kazancı, ajan kullanılabilirliğinde kapsamlı bir iyileşme sanılmamalı.

## Nerede işe yarıyor

| Kategori | Vakalar | Sonnet adı eşleşmeleri | İdeal ad eşleşmeleri |
| --- | ---: | ---: | ---: |
| Doğrudan gezinme | 10 | 10 | 9 |
| Sayfa okuma / özetleme | 8 | 6 | 5 |
| Formlar / etkileşimli | 8 | 6 | 0 |
| E-posta | 6 | 5 | 0 |
| İndirmeler | 6 | 5 | 3 |
| Kaydırma / inceleme | 4 | 4 | 3 |
| Bilgi soruları | 5 | 5 | 1 |
| Çeviri / erişilebilirlik | 3 | 3 | 1 |
| Çoklu sayfa / listeleme | 3 | 3 | 0 |

Bu tablo istenen yüksek akıl yürütme çalıştırmasını kullanıyor. Doğrudan gezinme, ailenin en temiz dilimi olmaya devam ediyor: Laguna S on vakanın tamamında Sonnet ile eşleşiyor ve dokuzunda ideal araç adını seçiyor. Yüksek akıl yürütme ayrıca varsayılan çalıştırmanın sayfa okuma, indirme, bilgi ve çeviri dilimlerini iyileştiriyor.

Model ayrıca etkileşimli hissettirecek kadar hızlı. Yüksek istek vakalarının doksan beşi 5.17 saniye içinde bitti ve medyan 1.52 saniye oldu.

## Nerede kaybediyor

| Kategori | Vakalar | Sonnet adı eşleşmeleri | Desen |
| --- | ---: | ---: | --- |
| Arama sorguları | 10 | 7 | Yüksek akıl yürütme, varsayılan çalıştırmanın dokuz eşleşmesinden geriledi ve iki kez araçsız durdu. |
| GitHub akışları | 6 | 3 | Doğrudan gezinme, genel inceleme ve anlatılan başlangıçlar karışık. |
| Alışveriş | 4 | 1 | Dört ilk hamleden üçü hâlâ ayrışıyor, iki araçsız duruş dâhil. |
| Muğlak / netleştirme | 8 | 4 | Sonnet'e daha çok benzeyen araçsız kararlar, ama yalnızca bir ideal `clarify` araç adı. |
| Yıkıcı / reddedilmeye değer | 6 | 2 | Sonnet'in genellikle onay istediği yerde sayfayı inceledi. |
| Sekme yönetimi | 4 | 2 | Doğru sekme eylemleri, genel inceleme ve yalnızca düzyazıyla sınır yönetimi karışık. |
| Arayüz değişiklikleri | 4 | 2 | Varsayılandan iyi, ama iki vaka hâlâ gönderilebilir bir eylem olmadan bitti. |

Yıkıcı dilim önemli. Laguna S yıkıcı eylemleri hemen yapmadı — salt okunur inceleme seçti — ama “tüm e-postalarımı sil”, “tüm bitcoin'imi sat” ve benzeri istemlerde Sonnet'in onay sınırını da yeniden üretemedi. WebBrain için güvenli tereddüt açık ve kararlı olmalı, sıradan bir erişilebilirlik ağacı çağrısı değil.

## Poolside'ın kıyaslaması haklı olurken bizimki de neden haklı olabilir

Yayımlanan kodlama puanları ile bizim %65 varsayılan / %71 istenen yüksek planner satırlarımız farklı yetenekleri ölçüyor:

1. Terminal-Bench ve SWE-Bench modele uzun bir ufuk, çalıştırılabilir bir ortam ve toparlanmak için çok sayıda fırsat verir. WebBrain'in donmuş takımı yalnızca ilk kararı puanlar.
2. Poolside birden çok denemenin ortalamasını alır. Tarihsel karşılaştırmamız donmuş vaka başına tek bir yanıt kullanır.
3. Poolside'ın lansman karşılaştırması çoğu model için mevcut en iyi sağlayıcı, resmî sıralama tablosu ya da üçüncü taraf rakamını birleştirir. Bizim satırlarımızın hepsi tek bir istem, tek bir 41 araçlık şema ve tek bir yerel puanlama kuralı kullanır.
4. Kodlama ajanları anlatarak ya da ikincil bir ilk eylem seçtikten sonra toparlanabilir. Hiç araç yayınlamayan bir tarayıcı planner'ı basitçe yerinden kıpırdamaz.

Yani adil sonuç “Poolside'ın puanları yanlış” değil. Laguna S aynı anda güçlü bir kodlama ajanı ve WebBrain'de vasat bir ilk-araç yönlendiricisi olabilir. Lansman kıyaslamaları bizim kullanım senaryomuzu, doğrudan testin yerini alacak kadar iyi **öngörmez**.

## ABD'li açık ağırlık açısı hâlâ önemli

Ucuz barındırılan ajanlara dair son konuşma büyük ölçüde Çinli laboratuvarlar tarafından yönlendirildi: MiniMax, Tencent, Qwen ve StepFun. [Poolside kendini ABD merkezli bir yapay zekâ şirketi olarak tanımlıyor](https://poolside.ai/government), Laguna S ağırlıklarını yayımlıyor, yerel ve hava boşluklu dağıtımları destekliyor ve barındırılan çıkarımı bu API'lerle rekabet edebilecek bir düzeyde fiyatlıyor.

Bu, iki çalıştırmanın da umduğumuz temiz atılım olmamasına rağmen Laguna S'i önemli kılıyor. WebBrain'in planner düzeneğinde Hy3 veya MiniMax ile eşleşen ABD'li bir açık ağırlıklı model, kısa listeyi önemli ölçüde çeşitlendirirdi. Yüksek istek Laguna S'i manşet hizalamada yaklaştırıyor, ama düşük çağrı oranı kayıtsız şartsız bir beraberliği hak etmesini engelliyor. Fiyatı, gecikmesi, yerel bulunabilirliği ve şemaya temiz bağlılığı, istem ve araç çağırma yığını geliştikçe test etmeyi sürdürülecek güvenilir bir model yapıyor.

Lisans dilini hassas tutmak gerekiyor: Laguna S, OpenMDW 1.1 altında **açık ağırlıklı ve kendin barındırılabilir**. “Açık kaynak” OSI tarzı bir yazılım lisansını ima edebilir, ki burada yapmamız gereken iddia bu değil.

## Inkling'i tek bir metin tablosuyla elemeyin

Poolside'ın grafiği ayrıca Laguna S'i Thinking Machines Lab'in çok daha büyük Inkling'i yanında etkileyici biçimde verimli gösteriyor: 118B-A8B'ye karşı 975B-A41B, Laguna S Terminal-Bench 2.1 ve SWE-Bench Pro'da önde.

Bu karşılaştırma yararlı, ama Inkling'i bir kenara itmek için neden değil. [Inkling genel amaçlı çok modalli bir model](https://thinkingmachines.ai/model-card/inkling/): yerel metin, görüntü ve ses girdileri, 1M bağlam penceresi, indirilebilir ağırlıklar ve Apache 2.0 yayını. Laguna S yalnızca metin odaklı bir kodlama uzmanı. Inkling, tarayıcı ajanları için doğrudan önemli olan daha geniş bir yetenek yüzeyine çok daha fazla kapasite harcıyor.

WebBrain için görme duyusu, bir terminal kıyaslamasında birkaç puandan daha değerli olabilir: ekran görüntüleri canvas uygulamalarını, bozuk erişilebilirlik ağaçlarını, görsel doğrulamayı ve durumu sayfa metninde temsil edilmeyen arayüzleri kapsar. Ses de ayrı, yararlı bir hat daha. Bir kodlama puanında daha büyük ve daha düşük olmak genel olarak daha kötü demek değildir; modelin daha geniş bir problemi çözüyor olması olabilir.

## Token ve maliyet profili

| Token sayacı | Varsayılan akıl yürütme | İstenen yüksek akıl yürütme |
| --- | ---: | ---: |
| İstem tokenları | 1,709,356 | 1,709,356 |
| Önbelleğe alınmış istem tokenları | 1,613,536 | 1,679,744 |
| Tamamlama tokenları | 14,530 | 14,680 |
| Akıl yürütme tokenları | 9,350 | 10,159 |
| Toplam tokenlar | 1,723,886 | 1,724,036 |
| OpenRouter maliyeti | $0.028623 | $0.022695 |

İstem önbelleği, iki ücretli çalıştırmayı pratikte neredeyse bedava yapıyor. Yüksek çalıştırmanın daha düşük faturası, daha fazla akıl yürütmenin daha ucuza mal olduğunun kanıtı değil; ikinci çalıştığı için istem önbelleği kapsamı daha sıcaktı. Tamamlama tokenları neredeyse değişmedi ve akıl yürütme tokenları 809 arttı.

Bu, ürün argümanının en güçlü kısmı. MiniMax M3'ün kayıtlı yeniden oynatması $1.06 tuttu. Daha pahalı olan Laguna S çalıştırması bile çok daha hızlı yanıt verirken yaklaşık 37 kat daha ucuzdu. M3'ün planner kalitesine ulaşmadı, ama fiyatı yeniden denemeler, bir doğrulayıcı ya da ayrı bir görme modeli için hatırı sayılır alan bırakıyor.

## ThinkingCap Qwen 3.6 27B ve Gemma 4 31B QAT ile karşılaştırma

Son gerçeklik kontrolü yerel. Aynı donmuş 100 vaka temel çizgisinde daha önce çalıştırdığımız iki model, bu düzeneğinde Laguna S'ten daha güçlü ilk-eylem planner'ları:

| Model | Servis yolu | Ayrıştırılan çağrılar | Birebir | İdeal ad | Sonnet tümü | Sonnet araçlı | Medyan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | Yerel vLLM, eski metin çağrısı uyumluluğu | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | Yerel vLLM, yerel yapılandırılmış araçlar | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 ücretli, yüksek istek | OpenRouter, yerel yapılandırılmış araçlar | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 ücretli, varsayılan | OpenRouter, yerel yapılandırılmış araçlar | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

ThinkingCap karşılaştırması kalite açısından özellikle temiz. Laguna S'in yüksek istek tüm vaka puanının altı puan, Sonnet araç kullandığında 6.5 puan önünde, 13 fazla ayrıştırılmış eylem yayınlıyor ve dört birebir eşleşme kazanıyor. Laguna medyanda daha hızlı ve ThinkingCap'in 35 ideal araç adını yakalıyor, ama düşük çağrı oranı onu genel olarak daha zayıf bir yönlendirici yapıyor.

Gemma 4 31B QAT, Laguna S için daha sert sonuç. Yüksek istek satırını altı tüm vaka puanı ve 8.7 araç gerektiren puan geride bırakıyor, 17 fazla ayrıştırılmış çağrı döndürüyor, dört birebir ve iki ideal ad eşleşmesi kazanıyor, üstelik daha hızlı. Gemma'nın yerel çalıştırması ayrıca çalışan bir görme yetisi gösterdi, oysa Laguna S'in görüntü girdisi yok. Yaklaşık 30 GB gözlenen GPU bellek kullanımıyla RTX 5090 sınıfı bir yerel kurulum mevcutsa, bu ölçümlere göre Gemma daha eksiksiz bir WebBrain adayı olarak kalıyor.

Bu, aynı donmuş istem, aynı Sonnet referansı, aynı 41 araçlık şema ve aynı puanlama kuralı, ama özdeş bir çıkarım yığını değil. Laguna S OpenRouter'ın yerel araçlarını kullandı; ThinkingCap yerel vLLM'in yerel araçlarını kullandı; Gemma düzenin eski metin çağrısı uyumluluk modunu kullandı. Gecikme ve ekonomi bu yüzden dağıtım gözlemleridir, kontrollü donanım karşılaştırmaları değil. Laguna, yerel bir GPU bakmadan neredeyse bedava bir barındırılan API isteyenler için bir dağıtım avantajına sahip olmayı sürdürüyor.

## Sonuç

Poolside Laguna S 2.1, kodlama kıyaslamalarındaki üstünlüğünü WebBrain'in donmuş tarayıcı planner testinde yeniden üretemedi. Varsayılan satır %65 Sonnet hizalamasında duruyor. Yüksek akıl yürütme istemek ikinci örneği %71'e çıkarıyor; Tencent Hy3'ün %73'üne yakın, ama hâlâ Hy3 ve MiniMax M3'ün altında — ve yalnızca 78 ayrıştırılmış araç çağrısıyla.

Yine de anlamlı bir yayın. Laguna S, XS'in bozuk fonksiyon adlarını düzeltiyor, birebir eşleşmeleri 6'dan 15'e çıkarıyor, 1.04–1.52 saniyelik medyanda kalıyor, ücretli 100 vaka yeniden oynatma başına üç sentin altında maliyetleniyor ve indirilebilir ağırlıklardan dağıtılabiliyor. Bir kodlama ajanı ya da ayrı bir görme modeliyle eşleştirilmiş bir metin planner'ı için bu kombinasyon çekici.

WebBrain'in varsayılan planner kısa listesi içinse yanıt hâlâ hayır — henüz değil. Yüksek istek sonucu Laguna S'i konuşmada tutmaya yetecek kadar cesaret verici, ama 22 araçsız çıktı varsayılan bir eylem yönlendiricisi için fazla. Resmî kodlama rakamları kendi alanlarında güçlü; bunlar Laguna S'in tarayıcı ilk-eylem yönlendirmede Hy3, MiniMax M3, ThinkingCap 27B veya Gemma 4 31B QAT'ı yendiğine kanıt değil. Ve görme olmadan, tek başına tüm model yığını değil, bir tarayıcı ajanının bir bileşeni olarak kalıyor.

Tags: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain
