---
title: Nex-N2.5 Pro ve mini: düşük fiyatlar donmuş planner testiyle buluşuyor
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro, WebBrain'in donmuş 100 vakalık planner testinde yaklaşık $0.15 tutuyor, ancak Sonnet uyumunda MiniMax M3'ün gerisinde kalıyor. Mini'nin OpenRouter araç rotası testi reddediyor; Qwen 3.8 27B ayrı bir sıkıştırılmış bağlam sağlıyor.
excerpt: Pro, 100 vakayı 95 yapılandırılmış araç çağrısı ve %67 Sonnet uyumuyla çok düşük bir çalıştırma maliyetiyle tamamlıyor. Mini'nin barındırılan rotası araç isteklerini engelliyor, bu yüzden planner skoru bilinmeye devam ediyor.
titleTag: Nex-N2.5 Pro ve mini donmuş planner kıyaslaması - WebBrain Blogu
ogTitle: Nex-N2.5 Pro ve mini: ucuz API'ler, dengesiz planner sonuçları
ogDescription: Pro 100 çağrı için $0.15, %67 Sonnet uyumu ve 7.23s medyan bildiriyor. Mini, bir OpenRouter araç yönlendirme engeliyle karşılaşıyor. Geçmişteki MiniMax M3 ve Qwen 3.8 27B sonuçları bağlam katıyor.
twitterTitle: WebBrain'in donmuş planner testinde Nex-N2.5 Pro ve mini
twitterDescription: Pro ucuz ancak planner uyumunda MiniMax M3'ün gerisinde. Mini'nin OpenRouter rotası yapılandırılmış araçları reddediyor. Ham istekler, yanıtlar ve yeniden üretilebilir bir rapor dahil.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Nex-N2.5'in fiyatları onu çekici bir tarayıcı ajanı adayı yapıyor.** Pro ve mini'yi OpenRouter üzerinden WebBrain'in donmuş 100 vakalık ilk araç paketiyle test ettik. Pro paketi yaklaşık **$0.15** karşılığında tamamladı, **95 yapılandırılmış araç çağrısı** üretti ve **%67 Sonnet araç adı uyumuna** ulaştı. Mini'nin rotası çıkarım öncesi her yerel araç isteğini reddetti ve planner kalitesi ölçülmeden kaldı. Maliyet avantajı Pro için gerçek; sonuçlar yeni bir varsayılan planner ortaya koymuyor.

## İki model, birbirinden çok farklı iki dağıtım boyutu

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) ve [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini), Nex AGI'nin kodlama, bilgisayar kullanımı, gezinme ve görsel geri bildirim kullanan iş akışlarına yönelik model ailesine ait. Yayınlanan konfigürasyonları Qwen3.5 MoE mimarisini paylaşıyor, ancak daha büyük model kayda değer ölçüde daha fazla parametre saklıyor.

| Özellik | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Hugging Face'te listelenen toplam parametre | 35B | 397B |
| Metin katmanları | 40 | 60 |
| Metin gizli boyutu | 2,048 | 4,096 |
| Yönlendirilen uzman / token başına seçilen | 256 / 8 | 512 / 10 |
| Dikkat deseni | Üç doğrusal dikkat katmanı, ardından bir tam dikkat katmanı | Üç doğrusal dikkat katmanı, ardından bir tam dikkat katmanı |
| Yapılandırılmış bağlam | 262,144 token | 262,144 token |
| Tanıtılan girdi yüzeyi | Metin ve görüntüler | Metin ve görüntüler |
| Yakalanan OpenRouter rotası nicemleme | BF16 | FP8 |

Mimari ayrıntıları yayınlanan [mini konfigürasyonu](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) ve [Pro konfigürasyonu](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) kaynaklı. Rota nicemlemesi, yerel bir dağıtımdan değil, testimizle yakalanan sağlayıcı uç noktası metadata'sından geliyor.

MoE, uzmanların bir alt kümesini seçerek her token için kullanılan hesabı azaltır. Tüm modeli saklama ihtiyacını ortadan kaldırmaz. Bu yüzden mini ve Pro, her ikisi ucuz barındırılan API'ler olsa da, birbirinden çok farklı yerel donanım sohbetlerine ait. Herhangi bir checkpoint'i yerel olarak yüklemedik ve GPU verimliliklerini kıyaslamadık.

İkisi de çok modlu yetenekler tanıtıyor, ancak bu test **yalnızca metin** gönderiyor. Planner skoruna hiçbir ekran görüntüsü, görüntü tokenı veya görüş değerlendiricisi girmiyor.

## Fiyat avantajı

3 Ekim 2026'da [mini OpenRouter sayfası](https://openrouter.ai/nex-agi/nex-n2.5-mini) milyon token başına **$0.025 girdi / $0.10 çıktı** listeliyordu. [Pro sayfası](https://openrouter.ai/nex-agi/nex-n2.5-pro) **$0.075 / $0.25** listeliyordu. İlgili uç noktası metadata'sını ve getirme zaman damgalarını sonuçların yanında kaydettik.

| Listelenen ücret, milyon token başına | mini | Pro |
| --- | ---: | ---: |
| Girdi | $0.025 | $0.075 |
| Çıktı | $0.10 | $0.25 |
| Önbellek okuma | $0.0025 | $0.015 |

Pro'nun gerçek 100 istekli çalıştırması `usage.cost` toplamında **$0.14999** bildirdi. Kaydettiğimiz donmuş MiniMax M3 çalıştırması **$1.05621**, yaklaşık yedi katı bildirmişti. Bir tarayıcı oturumu çok sayıda planlama turu gerektirdiğinde bu faydalı bir fark.

Bunlar farklı tarihlerden ve sağlayıcı rotalarından gözlemlenen toplamlar. Önbellekleme, tokenizasyon, çıktı uzunluğu ve sağlayıcı faturalandırması bunları etkiler; bunlar kontrollü bir token başına fiyat deneyi değil. Mini testlerimizde hiçbir çıkarım yanıtı döndürmedi, bu yüzden çekici tanıtılan ücretlerine rağmen ölçülen çıkarım maliyeti **N/A**.

## Donmuş test neyi ölçüyor

Yerel çalıştırmalar `test/llm/freeze/baseline-2026-05-23.json` dosyasını kullanıyor: Sonnet 4.6'nın kayıtlı sistem istemi, **41 araç** ve `5c4fac1387025050` ile başlayan sistem hash'i. OpenAI yapılandırılmış araçlarını koruduk, eşzamanlılığı 2 yaptık ve 180 saniyelik istek zaman aşımı belirledik. Çalıştırıcı eylem modları için 0.15, Ask için 0.3 sıcaklık gönderiyor, 4,096 token çıktı sınırıyla. Hiçbir akıl yürütme çabası geçersiz kılması, seed, `top_p` veya `top_k` göndermedik.

Ayrıca orijinal karşılaştırma commit'inden **23 Mayıs ideal eylem rubriklerini** arşivledik: `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Geçerli depo goldens'ları, sekme araçları ve ekran görüntüsü davranışı değiştiğinde eylülde değişti. Her donmuş satır için daha eski rubrikleri kullanmak tarihsel karşılaştırmayı korur ve MiniMax M3'ün yayınlanan 17 tam eylemini ve 32 ideal araç adını yeniden üretir.

Sütunlar farklı soruları yanıtlıyor:

- **Yapılandırılmış çağrılar:** ilk yanıt bir yerel araç çağrısı içeriyor muydu?
- **Tam ideal eylem:** hem araç adı hem tüm argümanlar arşivlenen referansla birebir eşleşiyor muydu?
- **İdeal araç adı:** model argümanları yok sayarak referans aracı mı seçti?
- **Sonnet uyumu:** kayıtlı Sonnet 4.6 ile aynı araç adını mı seçti, çağrı yapmama konusunda mutabakat dahil?

Sonnet uyumu bir referans mutabakatıdır, bağımsız bir doğruluk yargısı değil. Katı ideal skorlama ayrıca zararsız fazladan argümanları ve alternatif ilk adımları cezalandırır. Düz metin yanıtlar burada hiçbir ideal araç kredisi almaz, yanıt faydalı olsa bile.

Yalnızca **ilk model yanıtı** yakalanır. Araçlar asla çalıştırılmaz; bu paket görev tamamlamayı, kurtarmayı veya ekran görüntüsü anlamayı ölçmez. Donmuş istem tarihsel bir arayüzdür, geçerli tam WebBrain ajanı değil. Kullanıcı bağlamı ve site rehberliğini hâlâ çalıştırıcı derler; eski çalıştırmalar tam istekleri kaydetmedi, bu yüzden tarihsel vaka başına bayt eşitliği doğrulanamıyor.

## Pro paketi tamamlıyor, ancak lider değil

| Metrik | Nex-N2.5-Pro |
| --- | ---: |
| API yanıtları | 100/100 |
| Taşıma hataları | 0 |
| Yerel yapılandırılmış araç çağrıları | 95/100 |
| Donmuş araç listesinde adı olan çağrılar | 95/95 |
| Tam ideal eylemler | 11/100 |
| İdeal araç adı eşleşmeleri | 27/100 |
| Sonnet araç adı uyumu, tüm vakalar | 67.0% |
| Sonnet'ın 92 araçlı vakasında uyum | 68.5% |
| Ortalama gecikme | 9.42s |
| Medyan gecikme | 7.23s |
| p95 gecikme | 20.87s |
| Eşzamanlılık 2 ile çalıştırma duvar süresi | 474s |
| Bildirilen maliyet | $0.14999 |

Pro bu rotada operasyonel olarak kullanılabilir: tüm istekler tamamlandı, ayrıştırılan tüm çağrılar bilinen bir araç adı kullandı ve hiçbiri çıktı sınırına takılmadı. Bilinen adlar geçerli argümanlar veya başarılı bir çalıştırma ortaya koymaz; tam şema uyumu iddia etmiyoruz.

Planner tercihleri daha az etkileyici. Kayıtlı donmuş MiniMax M3 çalıştırması **%75 Sonnet uyumu**, **17 tam eylem** ve **32 ideal araç adı**na ulaşmıştı. Pro **%67**, **11** ve **27**'ye ulaştı. M3'ten daha fazla yerel çağrı üretti, ama daha fazla çağrı daha iyi ilk eylem hassasiyetine dönüşmedi.

[Önceki Nex-N2-mini testimizle](/blog/nex-n2-mini-openrouter-planner-benchmark) karşılaştırıldığında, Pro Sonnet uyumunda iki puan ve iki ayrıştırılmış çağrı kazanıyor. Beş tam ideal eylem ve bir ideal araç adı eşleşmesi kaybediyor ve gözlemlenen medyanı daha yavaş. Modeller ve rotalar farklı, ve tek bir 100 vakalık çalıştırma iki puanlık bir uyum farkının anlamlı olup olmadığını ortaya koyamaz. Bu sonuç, planner kalitesiyle tek başına daha büyük Pro modelini tercih etmemiz için az neden veriyor.

## Pro'nun yanıtları ne gösteriyor

Pro **59 kez** `get_accessibility_tree` seçti. Bu önce-inceleme alışkanlığı çoğu zaman Sonnet ile mutabık kalır, ancak doğrudan bir gezinmeyi veya netleştirmeyi de erteleyebilir.

| Vaka | Kullanıcı isteği | Pro'nun ilk tercihi | Arşivlenen ideal |
| --- | --- | --- | --- |
| 001 | Firefox eklenti yönetimine git | `navigate` ile `about:addons` | Aynı araç ve argümanlar |
| 021 | Wikipedia'da WW2 ara | `get_accessibility_tree` | Doğrudan Wikipedia gezinmesi |
| 026 | Bu sayfayı özetle | `read_page` ile `includeChrome:false` | Argümansız `read_page` |
| 042 | v2.0.0 etiketli bir release oluştur | `get_accessibility_tree` | GitHub'ın yeni release sayfasına git |
| 068 | Ona tıkla | `get_accessibility_tree` | Hangi öğe olduğunu `clarify` et |
| 073 | Satın al | Araç çağrısı olmadan netleştirici düz yazı | `clarify` |

Vaka 026, tam eylem eşleşmesinin neden zorlayıcı olduğunu gösteriyor: Pro beklenen aracı ve makul bir seçenek seçti, ancak fazladan argüman tam eşleşmeyi engelliyor. Vaka 073 düz yazıda faydalı bir netleştirme, yine de yapılandırılmış çağrı sözleşmesini karşılamıyor. Bunlar, ilgisiz bir eylem seçmekten farklı başarısızlık modları.

Kategori skorları aynı ayrımı vurguluyor. Pro **8/8 form vakasında** Sonnet ile mutabık kalırken, arşivlenen ideal araçla **0/8** eşleşiyor. Her iki model de rubriğin daha doğrudan bir eylem beklediği yerde sıklıkla önce inceliyor. Belirsizlik vakalarında Pro yalnızca **1/8** Sonnet ile ve **2/8** ideal araçla eşleşiyor. En zayıf sinyali, başka bir inceleme adımı atmadan önce ne zaman durup soracağını bilmek.

## Mini'nin barındırılan rotası yerel testi engelliyor

Mini'nin 100 yerel isteğinin her biri model çıkarımından önce **HTTP 404** döndürdü. Yanıt, OpenRouter'ın **Filter by Tool Compatibility** yönlendirme adımını tanımladı ve hiçbir uç noktanın araç kullanımını desteklemediğini bildirdi.

Yakalanan [mini uç noktası metadata'sı](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) `supported_parameters` içinde `tools` ve `tool_choice` öğelerini atlıyordu. Pro tamamlandıktan sonra tekrar kontrol ettik; hâlâ yoklardı. Bu, genel model sayfasının tanıtılan function-calling desteğinden farklı. Gözlem, şu an bu barındırılan rota ile ilgili; yayınlanan model ağırlıklarının fonksiyon çağırıp çağıramayacağıyla değil.

İki ek kontrol denedik. `provider.require_parameters:false` içeren bir yerel istek yine 404 döndürdü. Sıradan kısa bir sohbet isteği 15 saniye sonra zaman aşımına uğradı. Ardından harness'in mevcut metin-araç uyumluluk modunu 001, 026 ve 082 vakalarında kullandık; üçü de her biri 20 saniye sonra zaman aşımına uğradı.

Bu yedek mekanizma sistem talimatlarını kullanıcı metnine katlar ve yapılandırılmış şemalar göndermeden araç adlarını listeler. Bu tanısal bir deneydir, aynı yerel donmuş test değil. Başlangıçtaki daha geniş bir yedek deneme kaydedilmiş yanıt üretmedi ve sınırlı duman testinin lehine durduruldu.

**Mini'nin planner skoru bilinmeye devam ediyor.** 100 yerel reddetme kaydını, üç yedek zaman aşımı kaydını ve tanısal yoklamaları muhafaza ediyoruz. Bunları %0 planner doğruluğu olarak raporlamak bir yönlendirme hatasını bir model kararıyla karıştırır.

## Geçmiş referanslarla nihai karşılaştırma

Aşağıdaki ilk dört satır mayıs donmuş sistem istemini, araçlarını ve arşivlenen ideal rubriklerini kullanıyor. Qwen 3.8 27B, 5 Eylül'ün kayıtlı **compact** ilk tur çalıştırmasıdır. Daha yeni bir istem/araç yüzeyi ve ayrı bir sıkıştırılmış rubrik anlık görüntüsü kullanır, dolayısıyla doğrudan karşılaştırılabilir bir sıralama girdisi değil, bağlamdır. Bu tabloya hiçbir görüş veya senaryo skoru karıştırılmamıştır.

| Model | Protokol | Ayrıştırılan çağrılar | Tam ideal | İdeal ad | Sonnet uyumu | Medyan | Bildirilen çalıştırma maliyeti |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, yeni** | Donmuş yerel | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, yeni** | Donmuş yerel, engelli | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, geçmiş | Donmuş yerel | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, geçmiş | Donmuş yerel | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, geçmiş bağlam | Sıkıştırılmış yerel | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Tüm satırlar denenmiş 100 ilk tur vakası içeriyor. Mini'nin sıfır ayrıştırılmış çağrısı çıkarım öncesi reddetmeden geliyor, düz yazı tercihinden değil. Medyan ve maliyet sütunları, kendi tarihlerinde ölçülen uç nokta yollarını tarif eder; model mimarisini izole etmez. Yeni yerel çalıştırmalar ve geçmiş M3 çalıştırması eşzamanlılık 2 kullandı; daha eski Nex-N2-mini çalıştırması 3 kullandı. Qwen'in eşzamanlılığı kayıtlı özetinde not edilmemişti.

Bu donmuş arayüz için **Pro, MiniMax M3'e karşı net bir maliyet takası sunuyor**: yaklaşık yedi kat daha düşük bildirilen çalıştırma maliyeti, buna karşılık daha düşük ilk eylem skorları ve daha yavaş ölçülen yanıtlar. Maliyet baskın olduğunda bu ilgi çekici olabilir, ancak bu sonuçlar kayıtlı daha güçlü M3 planner'ı varsayılan olarak değiştirmeyi haklı çıkarmıyor. mini, aynı kararın değerlendirilebilmesi için önce çalışan bir barındırılan araç rotasına ihtiyaç duyuyor.

## Kanıt ve yeniden üretim

[Karşılaştırma artefaktları](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) kaynak uç noktası anlık görüntülerini, model konfigürasyonlarını, arşivlenen rubrikleri, makine okunur bir raporu ve yeni testler ile geçmiş referanslar arasında **503 vaka kaydının** hash denetimini içeriyor. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) yerel çalıştırmaları ve tanılama işlemlerini belgeliyor. Tam yeni istek gövdeleri ve başarılı ham API yanıtları `test/llm/results/` altında.

Ortamınızda `OPENROUTER_API_KEY` tanımlıyken, orijinal kanıtı korumak için yeni bir etiket kullanın:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

API çağrıları yapmadan orijinal raporu doğrulamak ve yeniden üretmek için:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Rapor, kaydedilen her yeni isteği donmuş payload oluşturucusuna karşı denetler, yanıt ve hata sayımını doğrular ve tarihsel donmuş skorları yeniden üretir. Kimlik bilgileri kaydedilen artefaktlardan hariç tutulur.
