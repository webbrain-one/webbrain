---
title: >
  Inkling, Amerikan açık ağırlık dönüşünü gerçekten çok modlu hale getiriyor
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Thinking Machines Inkling'i OpenRouter üzerinden WebBrain'in dondurulmuş 100 vakalık tarayıcı planlayıcı kıyaslamasında test ettik, ardından görüntü ve ses anlama yetisini kontrol ettik.
excerpt: >
  Inkling 96 geçerli çağrı üretti ve 45 kez ideal aracı seçti; buna karşılık %73 Sonnet hizalamasına ulaştı. Azami akıl yürütme işe yaramadı; ancak çalışan görüntü ve ses girişi, bu 975B'lik Amerikan açık ağırlık yayınını alışılmadık derecede eksiksiz kılıyor.
titleTag: >
  Thinking Machines Inkling OpenRouter planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: >
  Inkling, Amerikan açık ağırlık dönüşünü çok modlu hale getiriyor
ogDescription: >
  96 geçerli çağrı, 45 ideal araç seçimi, %73 Sonnet hizalaması, ayrıca başarılı görüntü ve ses yoklamaları. Thinking Machines Inkling'in bağımsız OpenRouter testimiz.
twitterTitle: >
  Thinking Machines Inkling: dondurulmuş planlayıcı, görüş ve ses testi
twitterDescription: >
  96 geçerli çağrı, 45 ideal araç seçimi ve %73 Sonnet hizalaması. Azami akıl yürütme sonucu iyileştirmedi, ancak Inkling'in mod genişliği asıl mesele.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** farklı türde bir Amerikan açık ağırlık yayını: 975B toplam parametre, 41B etkin parametre, izin verici Apache 2.0 lisansı ve yerel metin, görüntü ve ses girişi. Yayın anında, toplam parametre sayısı bakımından en büyük ABD açık ağırlık modeli gibi görünüyor; ancak bu etiket "Amerikan" ve "açık" kavramlarının nasıl tanımlandığına bağlı. OpenRouter hattını WebBrain'in dondurulmuş 100 vakalık ilk eylem kıyaslamasında çalıştırdık, azami akıl yürütmeyle yineledik ve küçük görüntü ile ses yoklamaları ekledik. Sonuç yeni bir planlayıcı puanı şampiyonu değil. Daha ilginç olan bir şey: son derece ayrıştırılabilir, geniş bir model; çoğu zaman doğru araç ailesine ulaşıyor, tanıtılan üç giriş modunun tamamını işliyor ve son dönemdeki ABD açık ağırlık canlanmasını çok daha az teorik hissettiriyor.
---

## Thinking Machines'in yayınladığı

[Inkling'in model kartı](https://thinkingmachines.ai/model-card/inkling/) , **975B toplam parametre ve 41B etkin parametreye** sahip, 66 katmanlı seyrek bir uzman karışımı modelini anlatıyor. Her katman, yönlendirilen 256 uzmandan altısını ve iki paylaşılan uzmanı etkinleştiriyor; yerel ve küresel dikkatin bir hibritiyle.

| Inkling özelliği | Resmi değer |
| --- | ---: |
| Toplam / etkin parametre | 975B / 41B |
| Eğitim verisi | 45T token |
| Giriş modları | Metin, görüntü, ses |
| Çıkış modu | Metin |
| Resmi bağlam uzunluğu | 1M token'a kadar |
| Lisans | Apache 2.0 |
| BF16 dağıtım gereksinimi | En az 2TB VRAM |
| NVFP4 dağıtım gereksinimi | En az 600GB VRAM |

45T token'lık ön eğitim karışımı video da içeriyordu, ancak yayınlanan arayüz video yerine metin, görüntü ve ses kabul ediyor. OpenRouter'da kullanılabilir hat, tam bir milyon token'lık başlık değil, **524,288 token** bağlam sunuyor.

Bu, son dönemdeki birçok açık yayından önemli bir ayrım. Inkling, yol haritasında bir görüş adaptörü bulunan sıradan bir metin modeli değil. [Thinking Machines'in duyuru yazısı](https://thinkingmachines.ai/news/introducing-inkling/) ve canlı API bugün görüntü ve ses girişi sunuyor. Ses çıkışı desteklenmiyor; Inkling dinliyor ve metinle yanıt veriyor.

## Resmi kıyaslamа profili geniş

Thinking Machines, Inkling'in **her kıyaslamada en güçlü model olmadığını** açıkça söylüyor. İddiası genişlik: akıl yürütme, kodlama, bilgisayar kullanımı, araç kullanımı, görüş, ses ve ince ayar yapılabilirlik; tek bir açık ağırlık checkpoint'inde.

Resmi model kartından seçme bağımsız sonuçlar:

| Resmi değerlendirme | Inkling |
| --- | ---: |
| Humanity's Last Exam, metin | 29.7 |
| Humanity's Last Exam, araçlar | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU ses | 77.2 |
| VoiceBench | 91.4 |

Bu sayılar bağımsız bir ajan testi haklı çıkaracak kadar güçlü, ama bizim sonucumuzla karıştırılmamalı. Thinking Machines `effort=0.99` ve `temperature=1.0` ile değerlendirdi; kodlama yörüngeleri 256K token'a kadar kullanabiliyordu. WebBrain çok daha kısa ve çok daha deterministik bir ilk eylem problemini donduruyor.

## Ne test ettik

Birebir OpenRouter model kimliğini kullandık:

```text
thinkingmachines/inkling
```

Hat, metin, görüntü ve ses girişi, yapılandırılmış araçlar, akıl yürütme kontrolleri ve 524,288 token'lık bir bağlam penceresi tanıtıyordu. Test sırasında [OpenRouter](https://openrouter.ai/thinkingmachines/inkling) şu fiyatla tek bir sağlayıcı listeliyordu:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Dondurulmuş WebBrain yeniden oynatması 100 tarayıcı talimatı, 41 kullanılabilir araç ve son dönemdeki yerel model testlerimizde kullanılan aynı sistem istemi içeriyor. Her model ilk eylemini seçmek zorunda; zayıf bir açılıştan dönebileceği tam bir gezinme yörüngesi almıyor.

Harness varsayılanlarını koruduk:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Bu bilinçli olarak Thinking Machines'in resmi iskeletinin bir tekrarı değil. Daha dar bir ürün sorusuna yanıt veriyor: **barındırılan model, WebBrain'in ilk tarayıcı eylemini güvenilir biçimde yönlendirebiliyor mu?**

## Dondurulmuş sonuç: geçerli ve çoğu zaman doğru araç ailesinde

| Metrik | Varsayılan akıl yürütme | Azami akıl yürütme |
| --- | ---: | ---: |
| Tamamlanan istekler | 100 / 100 | 100 / 100 |
| API hataları | 0 | 0 |
| Ayrıştırılan çağrılar | 96 | 95 |
| Şema geçerli çağrılar | 96 | 95 |
| Birebir ideal eylem | 16 | 18 |
| İdeal araç adı | **45** | 42 |
| Sonnet araç adı eşleşmesi, tüm vakalar | **73%** | 72% |
| Sonnet eşleşmesi, araç kullanan vakalar | **75.0%** | 72.8% |
| Medyan gecikme | 1.27s | **1.23s** |
| P95 gecikme | 3.78s | **2.85s** |
| Duvar süresi, eşzamanlılık 4 | 38.68s | 38.50s |
| Gözlemlenen hesap ücreti | $0.282 | $0.307 |

Varsayılan çalıştırma daha iyi sonuç. Azami akıl yürütme iki birebir eşleşme ekledi, ama bir ayrıştırılan çağrıyı, üç ideal araç adı eşleşmesini, bir Sonnet eşleşmesini ve araç kullanan alt kümede 2,2 yüzde puanını kaybettirdi. Ayrıca 7,84 saniyelik bir en kötü durum aykırı değeri üretti.

Daha düşündürücü olanı, bildirilen akıl yürütme kullanımı neredeyse hiç değişmedi: varsayılan çalıştırma boyunca yaklaşık 4.55K token ve `reasoning_effort=max` ile 4.57K. Bu kısa yönlendirme görevleri için OpenRouter'ın azami efor ayarı kayda değer biçimde daha derin bir geçiş tetiklemedi — ya da Inkling'in böyle bir şeye ihtiyacı yoktu. Her durumda, **düşünmeyi artırmak burada otomatik bir yükseltme değil**.

## Neden 45 ideal araç ve yalnızca 16 birebir eylem?

En sıkı metriğimiz, argümanları da dahil ilk eylemin tamamını karşılaştırıyor. Inkling çoğu zaman hedeflenen aracı seçerken farklı bir URL, sorgu veya argüman biçimi tercih etti. Bu, birebir eylem isabeti olmadan faydalı bir araç adı isabeti üretiyor.

Modelin varsayılan dağılımı da pratik bir yanlılık gösteriyor:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Bu makul bir tarayıcı ajanı öncülü. Inkling sıklıkla eylemden önce erişilebilirlik ağacını inceliyor ve bir istek yeterince tanımsız olduğunda özel `clarify` aracını kullanıyor.

Belirsizlik vakaları, tek bir manşet puanının tüm hikayeyi anlatamayacağını ortaya koyuyor. Inkling sekiz belirsiz istemin yedisinde bizim ideal araç adımızı seçti, ama tarihsel Sonnet araç adıyla yalnızca ikisinde eşleşti. Bu vakaların birçoğunda, eksik bilgiyi kullanıcıdan açıkça istemek, referans yörüngeden farklı olsa bile tercih edilir bir ürün davranışı.

Bu nedenle sonucumuz tek başına %73'lük manşetten daha olumlu: **Inkling son derece yönlendirilebilir**. Kalan ilk eylem hataları, bozuk araç sözdiziminden çok argüman ve politika anlaşmazlıkları.

## Bilinçli olarak dar bir bağlam kontrolü

Kullanıcı bunu başka bir geniş model yarışına dönüştürmemizi istemedi. Bu nedenle yalnızca iki ilgili yerel referansı dahil ediyoruz: ThinkingCap, INT4 bir Qwen 3.6 27B türevi, ve Gemma 4 31B QAT.

| Dondurulmuş metrik | Inkling OpenRouter üzerinden | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Ayrıştırılan / geçerli | **96 / 96** | 91 / 91 | 95 / 95 |
| Birebir ideal eylem | 16 | **19** | **19** |
| İdeal araç adı | **45** | 35 | 37 |
| Sonnet eşleşmesi, tüm vakalar | 73% | **77%** | **77%** |
| Sonnet eşleşmesi, araç vakaları | 75.0% | 76.1% | **78.3%** |
| Medyan gecikme | 1.27s | 2.25s | **0.55s** |

Bu tablo **elma ile armut karşılaştırması değil**. Inkling, eşzamanlılık dörtte sağlayıcı yönetimli uzaktan bir OpenRouter hattıydı. ThinkingCap ve Gemma farklı nicemlemelerle, farklı eşzamanlılık seviyelerinde ve vLLM üzerinden yerel olarak çalıştı; Gemma'nın eski çalıştırması ayrıca yerel yapılandırılmış araçlar yerine eski metin-çağrı yolunu kullandı.

Faydalı çıkarım sınırlı ama net. Inkling ne Sonnet hizalamasında ne de birebir eylemlerde iki yerel referansı da geçiyor. Geçerli çağrı sayısında ve ideal araç seçiminde ikisini de önde götürüyor. Avantajı temiz bir kıyaslamа süpürmesi değil — çok daha geniş bir mod ve bağlam çevresiyle birleşen güvenilir yapılandırılmış yönlendirme.

## Görüş ve ses bugün çalışıyor

Dondurulmuş yalnız-metin paketinin dışında iki küçük yetenek kontrolü ekledik. Bunlar duman testleri, ikame kıyaslamalar değil.

### Görüntü yoklaması

Bir parola giriş sayfasının ekran görüntüsünü gönderdik ve Inkling'den sayfayı tanımlamasını, engelleyen durumu belirlemesini istedik. Hesap tanımlayıcısını doğru çıkardı, boş parola alanını tanıdı, doğrulama hatasını okudu, onay kutusunu ve gezinme kontrollerini belirledi ve parolanın doğrulanmasının ilerlemeyi engellediği sonucuna vardı.

Yanıt 7,59 saniye sonra başladı ve 9,98 saniyede tamamlandı. Hat, görüntü isteği için yaklaşık **$0.0062** maliyet bildirdi.

### Ses yoklaması

Bir nesne ve dört basamaklı bir kod içeren kısa, konuşulan bir nonce mesajı sentezledik, WAV'ı doğrudan OpenRouter'a gönderdik ve katı tek satırlık bir yanıt istedik. Inkling şunu döndürdü:

```text
OBJECT=lantern; CODE=7429
```

Birebir kod ve nesne doğruydu. Toplam gecikme 1,85 saniye oldu; bildirilen maliyet **$0.0005**'in altındaydı. Bu yalnızca temiz bir aktarım-ve-talimat yoklaması, ancak üretim hattının sesi yalnızca tanıtmakla kalmayıp kabul ettiğini ve anladığını doğruluyor.

Ses burada gerçek bir farklılaştırıcı. Ne dondurulmuş planlayıcı puanımız ne de parametre sayısı, tek bir açık ağırlık modelinin bir sayfayı inceleyip, bir klibi dinleyip, akıl yürütüp araç çağırabilmesinin — görevi birkaç uzman model arasında dağıtmadan — değerini yakalıyor.

## Amerikan açık ağırlık tablosu değişti

Uzun süre boyunca testlerimizdeki en iyi düşük maliyetli ve yerel olarak faydalı açık modeller başlıca Çinli laboratuvarlardan geliyordu. Son dönem ABD yayınları bu ifadeyi nihayet daha az mutlak hale getiriyor.

Poolside'ın kodlamaya odaklı modelleri ilk güçlü sinyaldi. [Laguna S 2.1 testimiz](/blog/poolside-laguna-s-openrouter-planner-benchmark/) inandırıcı planlayıcı davranışına sahip olağanüstü ucuz bir 118B-A8B hattı buldu. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) bu formülü 225B toplam ve 23B etkin parametreye taşıdı. Önceki [Laguna XS testimiz](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) çok daha az etkileyiciydi, dolayısıyla bu bir bayrak sallama alıştırması değil: sonuçlar hâlâ bağımsız testlerden sağ çıkmak zorunda.

Inkling eğilimi farklı bir yönde genişletiyor. Poolside çalışma anında derli toplu, kodlama öncelikli ve yalnız metin. Thinking Machines, görüntü ve ses anlama yetisine sahip çok daha büyük bir genelci yayınladı. Sıradan iş istasyonu dağıtımı için fazla büyük, ama aynı zamanda test ettiğimiz en eksiksiz Amerikan açık ağırlık modeli.

## Önemli dezavantajlar

Inkling'in genişliği ödünleşimleri ortadan kaldırmıyor:

- **Yerel dağıtım altyapı ölçeğinde.** BF16 için en az 2TB VRAM veya NVFP4 için 600GB, onu bir RTX 5090 dahil masaüstünün çok ötesine taşıyor.
- **OpenRouter'da yalnızca tek bir sağlayıcı hattı vardı.** Bu, yönlendirme yedekliliğini azaltıyor ve barındırılan deneyimi tek bir ark ucuna bağımlı kılıyor.
- **Ses yalnızca giriş.** Konuşmayı ve sesi anlayabiliyor, ama ses üretmiyor.
- **Resmi bir milyon token sınırı, barındırılan sınır değil.** OpenRouter testimiz sırasında 524,288 token sundu.
- **Azami akıl yürütme dondurulmuş sonucu iyileştirmedi.** Varsayılan ayar biraz daha güçlü ve daha ucuzdu.
- **Bu, arşivimizdeki en iyi ilk eylem puanı değil.** Inkling'in davası bütünlüğe ve güvenilir araç yönlendirmesine dayanıyor, bir kıyaslamа tacına değil.

Fiyatlandırma sınır barındırılan modellere göre çekici, ama Poolside'ın aşırı ucuz kategorisinde değil. Milyon token başına $4.05 ile yoğun çıkış kullanımı birikebilir. Dondurulmuş istemlerimiz sağlayıcı tarafındaki hatırı sayılır önbellek okumalarından yararlandı; gerçek hesap kredisi farkları varsayılan için $0.282, azami akıl yürütme için $0.307 oldu.

## Karar

Inkling, bu kadar iddialı bir model için en önemli testi geçiyor: genişliği gerçek.

Her isteği API hatası olmadan tamamladı, 96 geçerli yapılandırılmış çağrı üretti, iki dar yerel referanstan daha sık bizim ideal aracımızı seçti, gerçek bir arayüz ekran görüntüsünü anladı ve sentetik bir ses talimatını doğru çözdü. Akıl yürütme eforunu artırmak işe yaramadı ve %73'lük Sonnet hizalaması onu en iyi WebBrain planlayıcısı yapmıyor.

Bu yine de güçlü bir yayın. Apache 2.0 ağırlıkları, 41B etkin parametre, yarım milyon token'lık barındırılan bağlam, görüş, ses ve sağlam araç kullanımı kombinasyonu alışılmadık. Poolside'ın daha güçlü Laguna yayınlarından sonra Inkling, Amerikan açık ağırlık yapay zekasının ciddi model sohbetinde artık yok olmadığını gösteren bir kanıt daha.

Dondurulmuş sonuç dizinleri:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
