---
title: Ling 3.1 Flash ile DeepSeek, HY3, GLM-5.2 ve Laguna XS karşılaştırması: ücretsiz çıkarım, maliyetli yeniden denemeler
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash, kapsamlı Novita hız sınırı kurtarmasının ardından %80.7 araç ailesi mutabakatı, %32.8 birebir mutabakat, 92 geçerli çağrı ve sıfır bildirilen maliyetle 100 sabitlenmiş planlayıcı vakasını tamamlıyor.
excerpt: Ling, araç ailesi uyumunda önde gidiyor ve ideal araç sayısında dört yalnızca-metin referansı geride bırakıyor, ancak birebir eylem mutabakatında geride kalıyor. Ücretsiz Novita rotası, kıyaslama ve tanı kampanyası boyunca 298 hız sınırı yanıtı gerektirdi.
titleTag: DeepSeek, HY3, GLM ve Laguna XS'e karşı Ling 3.1 Flash planlayıcı kıyaslaması - WebBrain Blogu
ogTitle: WebBrain'in yalnızca-metin planlayıcı kıyaslamasında Ling 3.1 Flash
ogDescription: DeepSeek V4 Flash, Tencent HY3, GLM-5.2 ve Laguna XS 2.1'e karşı ölçülen kapsama, gecikme ve maliyetle sabitlenmiş tam kademe araç çağırma testi.
twitterTitle: Ling 3.1 Flash dört yalnızca-metin tarayıcı planlayıcısına karşı
twitterDescription: Aynı sabitlenmiş planlayıcı girdileri, tarihsel eşitler ve ham OpenRouter kanıtları. İlk eylem uyumu ve argüman geçerliliği ayrı ayrı ölçülür.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash, sıfır bildirilen çıkarım maliyetiyle 100 planlayıcı vakasının tümünü tamamladı, ancak bu yanıtları almak zordu.** Genişletilmiş on dört model havuzunda **%80.7 ile araç ailesi mutabakatında** önde gidiyor, **92 şema-geçerli çağrı** üretiyor ve **42 ideal araç** seçiyor. **%32.8'lik birebir eylem mutabakatı** dört yalnızca-metin referansın gerisinde kalıyor ve başarılı isteklerinin **medyan değeri 3.19 saniye**. İlk geçiş yalnızca 15 yanıt döndürdü; bitirmek için kapsamlı yeniden denemeler gerekti. Bu, test edilen ücretsiz rotada ciddi bir servis kısıtıyla birlikte kullanışlı bir metin planlayıcı sonucudur.

## Yeni bir yalnızca-metin rotası

[OpenRouter, Ling 3.1 Flash'ı listeliyor](https://openrouter.ai/inclusionai/ling-3.1-flash) inclusionAI'nin **560B toplam / 25B aktif hibrit akıl yürütme MoE** modeli olarak, 2 Ekim'de yayınlandı. Rota metin kabul eder ve metin döndürür, **262,144 jetonluk bağlam** ve yerel işlev çağırma ile. 6 Ekim'de yakalanan Novita uç noktası **sıfır girdi ve çıktı jeton fiyatları** listeliyor. `tools` ve `tool_choice` destekler, ancak `response_format` desteklemez.

Bu onu, erişilebilirlik ağaçları ve çıkarılan metin üzerinde çalışan bir tarayıcı planlayıcısı için ilginç bir aday yapıyor. Bu rota ekran görüntüsü kabul edemez. 25B aktif sayısı jeton başına işlemi tanımlar; 560B'lik tam model yine de kayda değer depolama ve bellek gerektirir.

Karşılaştırmamız [Amerikan ve Çinli açık model kıyaslamasındaki](/blog/american-chinese-open-model-frontier-gap-benchmark) dört yalnızca-metin rotasına odaklanıyor: **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 ve Poolside Laguna XS 2.1**. MiniMax M3, daha geniş bir ajan için kullanışlı ek bir referans olarak kalmaya devam ediyor, her ne kadar test edilen rotası görsel girdiyi de kabul etse. Bu planlayıcı paketindeki her istek metin içerir; hiçbir model ekran görüntüsü veya video almaz.

## Eşleşen testin yeniden inşası

Ana sıralama **Ağustos tam kademe checkout'u `7182c21f`** kullanıyor. Aşağıda ayrı bir tarihsel tabloda [Ling 3.0 Flash VL karşılaştırmamızdaki](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) modelleri de dahil ediyoruz. O test Mayıs dondurulmuş arayüzünü kullanır, dolayısıyla yüzdeleri Ağustos sıralamasına veya on dört model mutabakat havuzuna girmez.

Ağustos çalıştırmaları istek gövdelerini atladı. Tüm 100 mesajı ve araç şemalarını tam sabitlenmiş yük oluşturucudan, site adaptörlerinden, araç tanımlarından ve sorulardan yeniden inşa ettik, ardından bir yeniden oynatma anlık görüntüsü kaydettik. O checkout'tan ideal eylem rubriklerini de arşivledik. Ling'in yeni ham vaka dosyaları hem isteğini hem de API yanıtını korur. Tarihsel isteklerin tam bayt eşitliği kanıtlanamaz çünkü o gövdeler hiç saklanmadı.

**Yalnızca Ling yeni bir 6 Ekim çalıştırmasıdır.** Karşılaştırma modelleri 2 Ağustos sonuçlarını korur. Bunlar, altyapı, önbellek durumu ve fiyatları potansiyel olarak farklı olan farklı servis tarihlerinde eşleşen yeniden inşa edilmiş girdilerdir.

Kaynak denetimi **48 Act aracı** buldu, eski makalenin 41 sayısını düzelterek. 100 sorunun tümü Act modu vakasıdır, dolayısıyla her yeni istek **temperature 0.15** ve **4,096 jetonluk çıktı bütçesi** kullanır. OpenRouter Chat Completions üzerinden yerel yapılandırılmış araçlar göndeririz, bir akıl yürütme çabası geçersiz kılma veya uyumluluk istemi olmadan. İstek başına zaman aşımı 180 saniyedir.

Test tek bir yanıtı yakalar ve hiçbir araç çalıştırmaz. Bir model, eylemden önce makul bir gözlem seçebilir ve yine de rubriğin ölçüt ilk adımını kaçırabilir. Bu bir ilk-eylem planlayıcı karşılaştırmasıdır, tamamlanmış tarayıcı görevlerinin, görsel akıl yürütmenin veya uzun bir oturumda kurtarmanın ölçüsü değil.

## Her puan ne anlama geliyor

**Birebir eylem mutabakatı**, ilk araç adını ve argümanlarını aynı vakadaki diğer modellerle karşılaştırır. Normalleştirme, nesne anahtarlarını özyinelemeli sıralar; argüman değerlerini, dizi sırasını, ek argümanları ve açık varsayılanları korur. İki araçsız yanıt birbiryle uyuşur. Bir istek hatası model eylemi sağlamaz.

**Araç adı mutabakatı** argümanları düşürür ve yalnızca açılış araç ailesini karşılaştırır. **İdeal araç** ve **birebir ideal**, eşitler havuzundan bağımsız olarak arşivlenmiş deterministik rubriği kullanır. Düz yazı yanıtlar ideal-araç kredisi almaz. **Şema-geçerli / yayınlanan**, aracın var olup olmadığını ve argümanlarının arşivlenmiş JSON Schema'yı karşılayıp karşılamadığını denetler; tek başına bir çağrı göndermek geçerliliği kanıtlamaz.

Ling'i dahil etmeden önce, orijinal on üç modelin birebir eylem ve araç adı mutabakatı yüzdelerini ve yayınlanan, geçerli, ideal ad ve birebir ideal sayılarını 1,300 kayıtlı vaka dosyasından yeniden ürettik. Mutabakat, doğruluktan çok uyumu ölçer: yaygın paylaşılan bir alışkanlık yine de zayıf bir ilk adım olabilir.

## Karşılaştırma: güçlü araç seçimi, daha zayıf birebir uyum

Ling'i orijinal on üç model eşitler havuzuna ekledik ve her satırı yeniden hesapladık. Artık her modelin **on üç diğer eşi ve 1,300 karşılaştırması** var, orijinal on iki eş ve 1,200 yerine. On dört modelin tümü eş olarak kalır, yalnızca-metin tablosunun dışındakiler dahil. Bu güncellenmiş mutabakat yüzdeleri dolayısıyla eski gönderiden farklıdır. Medyanlar da tutarlı biçimde iki orta gözlemin ortalaması olarak yeniden hesaplanır; p95 en yakın sıra yöntemini kullanır.

| Model | Birebir mutabakat | Araç mutabakatı | Geçerli / yayınlanan | İdeal araç | Birebir ideal | Medyan | p95 | Bildirilen maliyet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, yeni** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, çok modlu referans | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Her satırda 100 çıkarım yanıtı var. Ling'in 93 yayınlanan çağrısının tümü yereldir; yedi yanıt çözümlenmiş araç çağrısı içermez. Hiçbiri çıktı-jeton sınırına ulaşmaz. Maliyet, kayıtlı yanıt-düzeyi `usage.cost` alanlarını toplar; Ling'in her yanıtı için bir maliyet kaydı var. MiniMax, dört yalnızca-metin rotasından biri olarak değil, ek bir referans olarak gösteriliyor.

**Ling, birebir mutabakatta on dört içinde on ikinci sırada yer alırken, araç ailesi mutabakatına önderlik ediyor.** Bu sonuçlar bir arada var olabilir. Genellikle eşlerinin seçtiği eylem ailesini seçer, ardından farklı argümanlar sağlar. Ayrıca bu beş yalnızca-metin rotası arasında en yüksek ideal-araç sayısına sahiptir, her ne kadar HY3 üzerindeki tek vaka fark, geniş bir yetenek iddiasını desteklemek için çok küçük olsa. GLM, 20'ye karşı Ling'in 15'i ile daha güçlü birebir-ideal sonucu korur.

Çiftli sonuçlar ayrımı görmeyi kolaylaştırır:

| Ling'in karşılaştırıldığı | Aynı araç ailesi, /100 | Aynı birebir eylem, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Uyumsuzluğun önemli bir kaynağı erişilebilirlik-ağacı derinliğidir. Ling, 43 vakada `get_accessibility_tree` ile açar. Bu çağrıların sekizinde yalnızca `filter: "visible"` kullanır, on dokuzu ayrıca `maxDepth: 10` belirtir ve diğerleri farklı derinlikler veya filtreler seçer. Ek geçerli argümanlar, bir çağrıyı güvensiz yapmadan birebir uyumu azaltabilir. Puan, bu tercihler dahil önerilen tüm eylemi ölçer.

Bir gerçek şema kusuru var: **vaka 092 `press_keys({key: "m"})` yayınlar**, ancak `m` gönderilen araç tanımında anahtar enum'unun dışındadır. Ham yanıtı korur ve o çağrıyı geçersiz olarak işaretleriz. Diğer 92 yayınlanan çağrı arşivlenmiş şemayı karşılar. Bu, yerel gönderim kapsamı yüksek olsa bile bir ajanda argüman doğrulamasını destekler.

## Kullanılabilirlik: 100 yanıt 398 kayıtlı istek aldı

Yeni anahtar başarıyla kimlik doğruladı. OpenRouter'ın hataları, Novita'nın **üst akış paylaşılan havuzunu** geçici olarak hız sınırlı olarak tanımladı. Minimal bir metin yoklaması ve taze bağlantı denetimi de HTTP 429 döndürdü, dolayısıyla sorun belirli bir tarayıcı sorununun ötesine uzanıyordu.

İlk paket geçişi üç eşzamanlılık ve çalıştırıcının adlandırılmış vaka-sonrası 10 saniyelik gecikme seçeneğini kullandı. 100 sonucun tümünü arşivledik, ardından başarısız vakaları **30 saniyelik geri çekilmeler ve vaka başına on yeniden denemeye kadar** ile sürdürdük. İlk kurtarma turu kapsamı 91 vakaya taşıdı. Son bir geçiş kalan dokuzunu kurtardı. Her vaka ilk başarılı çıkarımını tutar; yeniden denemeler reddedilen istekleri hedefler.

| Kampanya aşaması | HTTP istekleri | Çıkarım yanıtları | HTTP 429 yanıtları |
| --- | ---: | ---: | ---: |
| İlk paket geçişi | 100 | **15** | **85** |
| Tüm kıyaslama artı kullanılabilirlik tanıları | **398** | **100** | **298** |

398 kayıtlı istekten **390'ı kıyaslama geçişlerine, sekizi kullanılabilirlik tanılarına aittir**. Zamanlanmış üç kıyaslama geçişi toplam **41.2 dakika**, çalıştırıcı gecikmeleri ve yeniden deneme geri çekilmeleri dahil, ancak kurulum, tanı ve süreçler arası boşluklar hariç. Tablonun 3.19 saniyelik medyanı yalnızca başarılı son HTTP denemelerini ölçer, ağ ve üretme süresi dahil. Bir çağıranın tekrarlayan hatalar boyunca ne kadar beklediğini tanımlamaz.

Bu, sonuçtaki en büyük pratik kısıttır. Ücretsiz jeton fiyatı bir toplu deneyi destekler, ancak bir tarayıcı ajanı yine de zamanında yanıtlara ihtiyaç duyar. Tarihsel karşılaştırma çalıştırmaları, test tarihlerinde API hatası veya yeniden deneme olmadan tamamlandı. Bu, farklı tarihler ve altyapılar boyunca bir gözlemdir, modellerin kalıcı bir güvenilirlik sıralaması değil.

## Sıfır maliyet yine de servis ve önbellek bağlamı gerektirir

Ling'in 100 yanıtı **2,444,290 istem jetonu**, **19,095 tamamlama jetonu** ve tamamlama kullanımında **14,888 akıl yürütme jetonu** bildirir. API **2,308,288 önbelleğe alınmış istem jetonu** bildirir, yani istem toplamının **94.4**'ü. Tüm yanıtlar sağlayıcı olarak Novita'yı tanımlar ve toplam `usage.cost` değeri **$0**.

Yakalanan rota 6 Ekim'de sıfır istem ve tamamlama oranları listeler. Dolayısıyla ücretsiz-fiyat sonucu sunulan uç nokta oranlarından gelir, büyük bildirilen önbellek payı ise gecikmeyle ilgili kalmaya devam eder. Bu, önbelleksiz bir hız ölçümü veya gelecekteki bir fiyat garantisi kanıtlamaz. Karşılaştırmadaki tarihsel faturalar da kendi önbellek koşullarını ve Ağustos fiyatlarını yansıtır.

Referanslar arasında DeepSeek, kayıtlı 100-yanıtlık yeniden oynatması için beş sente ucuz kalmaya devam eder ve daha düşük medyanla daha güçlü birebir mutabakat sunar. Laguna XS, 1.15 saniye ile en hızlısıdır ve kayıtlı çalıştırmasında yedi sente mal olur. Ling, ikisinden de daha fazla ideal araç seçer ve daha fazla şema-geçerli çağrı yayınlar, ancak birebir eylem uyumu daha düşüktür ve test edilen rotası kayda değer yeniden deneme kurtarması gerektirir. HY3 medyanda daha yavaştır, GLM ise daha fazla birebir ideal eylem üretir.

Sonuç, Ling için daha fazla test edilmeye açık bir neden verir: **sıfır gözlenen jeton faturasında iyi araç-ailesi seçimi ve geniş yerel gönderim**. Ayrıca açık bir dağıtım sorusu verir: daha istikrarlı kapasiteye sahip bir rota bu davranışı korur mu. Bu ücretsiz paylaşılan-havuz çalıştırması cesaret verici planlayıcı kanıtı sağlar, ancak ilk geçiş kullanılabilirliği, tek eşzamanlı tarayıcı-ajanı uç noktası olarak önermek için çok zayıftır.

## Ling 3.0 Flash VL, Nex ve önceki MiniMax çalıştırması

**7 Ekim'de güncellendi:** bunlar, önceki Ling/Nex karşılaştırmasının kayıtlı sonuçlarıdır, her iki nesli değerlendiren okuyucular için buraya eklenmiştir. **100 yalnızca-metin planlayıcı vakası, 23 Mayıs dondurulmuş istemi, 41 araç ve arşivlenmiş Mayıs ideal-eylem rubrikleri** kullanırlar. Ling 3.0 Flash VL dahil olmak üzere hiçbir ekran görüntüsü gönderilmedi. Referans-uyum sütunları, araç adlarını **bir model, Claude Sonnet 4.6** ile karşılaştırır, yukarıdaki on dört model çiftli mutabakatı yerine.

| Model | Çalıştırma tarihi | Yerel çağrılar / 100 | Birebir ideal / 100 | İdeal araç / 100 | Sonnet araç-adı hizalanması | Medyan | Bildirilen maliyet / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 Eki | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 Eki | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 Eki | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, Mayıs dondurulmuş çalıştırma | 21 Haz | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Bu Mayıs protokolünde Ling 3.0 VL, Nex Pro veya MiniMax'tan daha fazla birebir ideal eylem ve ideal araç adı verir, en düşük gözlenen medyan ve faturayla. Nex Pro daha fazla yerel çağrı yayınlar, MiniMax ise Sonnet'in araç seçimiyle daha sık hizalanır. Ling'in faturası kayda değer istem önbelleğini ve Novita'nın promosyon oranlarını içerir; bu bir önbelleksiz fiyat karşılaştırması değildir.

Nex mini'nin rotası, **tüm 100 isteği çıkarımdan önce HTTP 404 ile reddetti** çünkü yapılandırılmış araçları kabul edemedi. 5 Ekim'de kimliği doğrulanmış bir denetim reddi yeniden üretti. Kalitesi, çıkarım gecikmesi ve faturası **puansız** kalır, bu yönlendirme hatalarını yanlış model yanıtları olarak saymak yerine.

Bu eski tablodaki yerel-çağrı sayıları gönderim kapsamıdır, Ağustos tablosundaki şema-geçerli sayılar değil: Ling 3.0'ın 90 yerel çağrısında bir kayıtlı bozuk argüman JSON'u var. İki MiniMax satırı farklı tarihli çalıştırmaları ve farklı arayüzleri temsil eder. Dolayısıyla Ling 3.1'in 15 birebir ideal eylemini doğrudan Ling 3.0'ın 22'siyle karşılaştırmak, model nesilleri arasında bir gerileme kanıtlamaz.

[Mayıs karşılaştırma raporu ve ham çalıştırma kaynağı](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) bu tabloyu yeniden üretir. Tam protokol tartışması [Ling 3.0, Nex ve MiniMax makalesinde](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) kalmaya devam eder.

## Kanıt ve yeniden üretim

[Ham Ling vakaları](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) ve [analiz artefaktları](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) bu gönderiye eşlik eder. Tam girdiler `test/llm/freeze/full-replay-7182c21f.json` içinde kayıtlıdır. Hazırlık betiği onları sabitlenmiş Git revizyonundan yeniden inşa eder ve kaynak dosyalar, sorular ve rubrikler için SHA-256 karmalarını kaydeder.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Süreç ortamında `OPENROUTER_API_KEY` ayarlandıktan sonra çalıştırıcı o girdileri yeniden oynatabilir. Analiz README'si canlı çalıştırmanın hız ayarını ve yeniden deneme yapılandırmasını kaydeder. API kimlik bilgileri kayıtlı isteklerde ve raporlarda yoktur.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Etiketler: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain
