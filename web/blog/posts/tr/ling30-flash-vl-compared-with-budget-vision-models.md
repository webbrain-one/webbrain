---
title: Ling 3.0 Flash VL, bütçe dostu görü modelleriyle karşılaştırıldı
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: OpenRouter'da Ling 3.0 Flash VL, aynı görselleri, istemi ve arşivlenmiş puanlama ölçütünü kullanan altı bütçe Qwen görü modeline kıyasla 100 tarayıcı ekran görüntüsünden 65'inde puan alarak $0.0054'e ulaştı.
excerpt: Ling, kayıtlı çalıştırmalarımızdaki her bütçe Qwen referansından daha ucuza mal oluyor; 65 sıkı geçiş ve 3.57 saniyelik ortalama gecikmeyle. Devre dışı bırakan kwargs'lere rağmen çıkarım hâlâ görülüyor ve 22 yanıt çıktı sınırına takılıyor.
titleTag: Ling 3.0 Flash VL, bütçe dostu görü modelleriyle karşılaştırıldı - WebBrain Blogu
ogTitle: Ling 3.0 Flash VL, bütçe dostu görü modelleriyle karşılaştırıldı
ogDescription: Altı bütçe Qwen referansına karşı gerçek bir 100 ekran görüntüsü testi. Aynı üretim girdileri ve puanlayıcı, tarihli servis sonuçları ve ham OpenRouter kanıtları.
twitterTitle: Ling 3.0 Flash VL, bütçe Qwen görü modellerine karşı
twitterDescription: 65 sıkı geçiş, 3.57 saniyelik ortalama gecikme ve 100 ekran görüntüsü için $0.0054 tutarında fatura. Güçlü fiyatlandırma, çıkarım ve çıktı biçimi uyarılarıyla.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL, 100 ekran görüntülük tarayıcı-görü testimizi 65 sıkı geçiş, 88.1% ortalama puanlama skoru ve yalnızca $0.0054 olarak bildirilen bir faturayla tamamlıyor.** 3.57 saniyelik ortalama gecikmesi, iki en güçlü bütçe Qwen görü referansı arasında yer alıyor: 2.23 saniyeyle 30B-A3B Instruct ve 4.61 saniyeyle 32B Instruct. Ling bu karşılaştırmada ölçülen en ucuz çalıştırma, ancak çıktı bütçesi ve yanıt biçimi dikkat gerektiriyor.

## Bu kez, gerçek ekran görüntüleri

Önceki [Ling 3.0, Nex ve MiniMax karşılaştırmamız](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) yalnızca metin tabanlı planlayıcı çağrılarını test etmişti. Burada Ling `image_url` üzerinden **100 gerçek 1280×720 ekran görüntüsü** alıyor; erişilebilirlik ağaçları veya çıkarılan sayfa metni olmadan. Görev, WebBrain'ın planlama ajanı için mevcut görüntü alanını tanımlamak. Araç seçmesini veya tarayıcı eylemlerini yürütmesini istemiyoruz.

[inclusionAI'ın model kartı](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL), **toplam 124B parametre, token başına 5.5B aktif** ve 256K'ya kadar bağlam içeren yerli bir görüntü/video modeli tanımlıyor. [OpenRouter'ın rotası](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) görsel girdileri destekliyor. Küçük aktif sayı token başına hesaplamayla ilgilidir; bu onu yerelde yüklenecek 5.5B'lik bir model yapmaz.

Onu [bütçe Qwen görü kıyaslama](/blog/qwen-budget-vision-openrouter) testimizdeki altı modelle karşılaştırıyoruz. **Yalnızca Ling 7 Ekim'de yeniden test edildi; Qwen yanıtları 22 Ağustos çalıştırmaları olarak kalıyor.** Aynı görselleri, üretim istemini, soruları ve puanlayıcıyı yeniden kullandık. Rapor her görsel hash'ini kontrol eder, istem/puanlayıcı/soru/ölçüt baytlarını Ağustos Git revizyonuna karşı doğrular ve tüm **600 tarihsel vaka skorunu birebir yeniden üretir**.

Her istek ayrı sistem ve kullanıcı mesajları, **temperature 0**, **max_tokens 800**, akış kullanımı ve orijinal `enable_thinking: false`, `think: false` ve `thinking: false` sohbet şablonu kwargs'lerini kullanır. Kullanıcı metni sabittir; vakaya özgü odak soruları gönderilmez. Sağlayıcı otomatik yönlendirmesini korur ve iki eşzamanlılık kullanırız. 100 Ling yanıtının tamamı **Novita**'dan geldi, API hatası veya yeniden deneme olmadan. Ayrı tek görselli bir ön uçuş arşivlenmiştir ancak sıralama ve 100 vakalık faturadan hariç tutulur.

## Yedi model, tek ekran görüntüsü sözleşmesi

Üretim istemi altı bölüm ister: sayfa amacı, tam görünür dizgiler, giriş durumları, durum sinyalleri, engelleyiciler ve bilinmeyenler. Orijinal deterministik puanlayıcı, ağırlıklı olgu kontrollerini orantılı bölüm-yapısı skoruyla birleştirir. Sıkı bir geçiş vaka eşik değerine ulaşır ve her kritik kontrolü geçer. **Altı eksiksiz bölüm ayrı ayrı ölçülür, bağımsız sert bir geçiş kapısı olmak yerine.** Bunlar puanlama ölçütü geçişleridir, tamamlanmış tarayıcı görevleri veya genel görsel zekâya dair insan yargısı değil.

| Model | Çalıştırma tarihi | Sıkı geçiş / 100 | Ortalama ölçüt | Ortalama gecikme | Tamamlama tokenları | Bildirilen maliyet / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 Ağu | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 Ağu | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 Ağu | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 Eki | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 Ağu | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 Ağu | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 Ağu | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling, 32B Instruct'ın dört ve 30B-A3B Instruct'ın üç geçiş gerisinde bitiyor, buna karşılık sıkı geçiş sayısı ve ortalama gecikmede Qwen'in iki thinking varyantını da geçiyor. 32B'ye karşı, iki modelin 58 ekranı geçer; yalnızca Ling yedi, yalnızca Qwen on bir geçer. 30B-A3B Instruct'a karşı ilgili sayılar 58, yedi ve ondur. Bu küçük farklar model başına tek çalıştırmadan ve farklı servis tarihlerinden gelir; istikrarlı bir istatistiksel sıralama oluşturmaz.

Tablo **gerçek toplanmış `usage.cost`** değerini kullanır, model başına 100 sayısal maliyet kaydıyla. Tarihsel dosyaların yeniden kontrolü **Qwen3.5-35B-A3B için $0.07214** verir, eski yazının $0.099'u yerine, ve **altı Qwen çalıştırmasının tamamı için $0.50678**. Bu karşılaştırma o yeniden üretilebilir ham faturaları kullanır. Bu tablodaki her gecikme ortalamadır, mediyan değil.

## Çıkarım, devre dışı bırakan kwargs'lere rağmen yaşıyor

Ling'in faturası **120,800 istem tokenı** ve **51,778 tamamlama tokenı** kapsar, **33,885 bildirilen çıkarım tokenı** dahil. İsteğin thinking-devre dışı bırakan kwargs'lerine rağmen 100 yanıtın tamamı çıkarım kullanımı bildirir. Bu yüzden buna etkili bir thinking olmayan çalıştırma diyemeyiz. Model kartı doğrudan servis için `enable_thinking: false` belgeler, ancak bunu bu rota üzerinden göndermek bildirilen çıkarımı ortadan kaldırmadı.

Rota **`finish_reason: "length"` içeren 22 yanıt** döndürür. 800 token bütçesi altında bu önemli: ölçülen yapılandırma bazen planlayıcının beklediği öz nihai açıklamayı sunamıyor. Ling için tavanı yükseltmedik veya çıkarım kontrollerini değiştirmedik, çünkü bu kayıtlı Qwen çalıştırmalarına göre protokolü değiştirirdi. Doğrulanmış çıkarım kontrolü veya daha büyük bütçeyle ayrı bir çalıştırma başka bir yapılandırmayı ölçebilir; bu sonuçlar onun skorunu öngörmez.

**046** vakası ayrımı görünür kılar. Ekran görüntüsünde “Upload failed” ve “Network connection lost.” yazan bir yükleme-hatası bildirimi var. Ling bu dizgileri uzun bir analiz/taslak yanıtının içinde tanımlar, ardından istenen durum-sinyalleri bölümünü üretmeden önce sınıra takılır. **33.3%** alır ve kritik bildirim kontrollerini geçemez. İlgili kanıtı gördü, ancak puanlayıcının kontrol ettiği bölümde sunmadı.

Bir puanlayıcı sınırlaması da var. **021** vakasında, Ling sayfayı “Sign-in page” olarak tanımlar ve Atlas başlığını ve kontrollerini doğru listeler. Arşivlenmiş amaç kontrolü “sign in” veya “login,” kabul eder, ancak tireli yazımı değil, bu yüzden kritik bir başarısızlık işaretler. Her model için Ağustos ölçütünü değiştirilmemiş bırakır ve bu örneği, skorun birebir eşleşmesinin açık olması için gösteririz. Bu, modelin bir giriş ekranını ne sıklıkta anladığının doğrudan bir ölçüsü değildir.

Bölüm ayrıştırıcısı **98 yanıtta** altı numaralı bölümün tamamını bulur; hiçbir çıktı boş değildir. Numaralı bir analiz kendi başına o yapıya benzeyebilir, dolayısıyla yalnızca bölüm kapsamı doğru biçimlendirmeyi kanıtlamaz. Puanlama nihai `content` kullanır; yeni ham akışlar ayrı çıkarım kanıtını korur. Tarihsel `reasoningChars: 0` alanları eski çalıştırıcının akış-alanı konvansiyonunu yansıtır, çıkarım olmadığına dair kanıt değil.

## Görsel sonuçların farklılaştığı yer

Zorluğa göre sıkı geçiş oranları, her bantta 20 ekran görüntüsüyle:

| Bant | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kolay | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Temel | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Orta | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| İleri | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Zor | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling ileri ekranlarda dayanır, ardından zor bantta on geçişe düşer. Kategoriler daha özgün güç ve zayıflıkları ortaya koyar; her birinde yalnızca beş vaka var, dolayısıyla tek bir sonuç oranı yirmi puan değiştirir.

| Kategori | Ling geçiş / 5 | En iyi bireysel Qwen geçiş / 5 |
| --- | ---: | ---: |
| Çok dilli OCR | **3** | 2 |
| Takvim | 5 | 5 |
| Grafik okuma | 5 | 5 |
| Form doğrulama | 1 | 1 |
| Modal bindirmeler | 0 | 1 |
| Onay afişleri | 2 | 5 |
| Oklüzyon ve kontrast | 2 | 5 |

Çok dilli OCR, bu küçük derlemede Ling'in en net kategori avantajıdır. Takvim, grafik, tablo ve kanban'daki tam sonuçlara eşit, ancak bütçe kademesinin yaygın bindirme ve doğrulama başarısızlıklarını çözmez. **Her Qwen modeli için başarısız olan on sekiz ekran görüntüsü Ling için de başarısız olur.** Önde gelen Qwen referanslarından herhangi birine karşı yedi benzersiz geçişi başka yerlerde gerçekleşir; Ling'i eklemek o paylaşılan başarısızlık kümesini ortadan kaldırmaz.

## Çok ucuz, bir yapılandırma sorusuyla

Tüm Ling yanıtları Novita'nın 7 Ekim'de yakalanan promosyon oranlarını kullanır: **girdi başına $0.021/M, çıktı başına $0.0616/M ve önbellekli girdi başına $0.0042/M**, %72 indirim olarak tanıtılıyor. Kullanım **20,480 önbellekli istem tokenı** bildirir, yani istem toplamının **17.0%**. Bu yüzden gözlemlenen fatura hem promosyonu hem bu önbellek durumunu yansıtır. Gelecekteki bir fiyat garantisi veya önbelleksiz bir hız testi değildir.

Ölçülen faturayla, 1,000 eşdeğer ekran görüntüsü yaklaşık **$0.054** tutar, aynı token kullanımı, oranlar ve önbellek koşulları varsayıldığında. Bu, kayıtlı 32B Instruct çalıştırmasından yaklaşık dört kat ve 30B-A3B Instruct'tan 4.5 kat daha ucuz. Ling'in başarılı istekleri **3.46 saniyelik mediyan** ve **4.88 saniyelik p95** değerlerine sahip, oysa tam tablo karşılaştırılabilirlik için ortalamaları korur.

Bu tam üretim sözleşmesi için, Qwen3-VL-30B-A3B Instruct sıkı geçişler ve gecikmenin ölçülen daha iyi kombinasyonunu korur. Ling rekabetçi geçişlerle belirgin şekilde daha düşük bir fatura sunar, ancak çıkarım kontrolü, kırpma ve çıktı doğrulamasına açık dikkat gerektirir. Düşük fiyatı bu takibi değerli kılar; mevcut çalıştırma, servis yapılandırmasının optimal olduğunu iddia etmeden zaten yararlı bir bütçe görü sonucu oluşturur.

## Ham sonuçlar ve yeniden üretim

[100 ham Ling vakası ve özet](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) nihai metni, eksiksiz ham SSE akışlarını, kullanımı, sağlayıcıyı, bitiş nedenini, gecikmeyi, istem meta verilerini ve görsel hash'lerini içerir. [Ayrı ön uçuş](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) de taahhüt edilmiştir. Ekran görüntüleri paylaşılan derlemede kalır; kimlik bilgileri ve yetkilendirme başlıkları yoktur.

[Karşılaştırma ve denetim artefaktları](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) yedi satırın tamamını, vaka düzeyinde geçiş farklarını, arşivlenmiş ölçütleri, fixture/kaynak hash'lerini, uç nokta meta verilerini ve tarihsel regresyon kontrolünü içerir. Değiştirilmemiş puanlayıcı puanlanan 700 ekran görüntüsünün tamamına uygulanır.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Yeni bir canlı çalıştırma için, süreç ortamında `VISION_PROBE_KEY` ayarlayın ve taahhüt edilmiş yanıtlar bozulmadan kalsın diye yeni bir etiket seçin:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Etiketler: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
