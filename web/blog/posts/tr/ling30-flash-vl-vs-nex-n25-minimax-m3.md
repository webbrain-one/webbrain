---
title: Ling 3.0 Flash VL ile Nex-N2.5 ve MiniMax M3: daha ucuz bir donmuş planlayıcı
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL, WebBrain'in donmuş 100 vakalık planlayıcı testini %72 Sonnet uyumu, 22 birebir eylem, 1.73s medyan ve $0.00977 gözlemlenen maliyetle tamamladı. Nex-N2.5 Pro, mini ve MiniMax M3 ile karşılaştırın; önbellek ve fiyatlandırma bağlamıyla birlikte.
excerpt: Ling, Nex Pro'nun birebir eylem sayısını iki katına çıkardı ve çok daha hızlı çalıştı. MiniMax M3 daha güçlü Sonnet uyumunu koruyor. Ling'in bir cent'in altındaki tekrar oynatma maliyeti, promosyonlu rota ve %94.7 önbelleğe alınmış istem jetonundan yararlanıyor.
titleTag: Ling 3.0 Flash VL ile Nex-N2.5 ve MiniMax M3 - WebBrain Blogu
ogTitle: Ling 3.0 Flash VL: bir cent'in altındaki önbellekli tekrar oynatmada %72 planlayıcı uyumu
ogDescription: 100 tamamlanmış vaka, 22 birebir eylem ve 1.73s medyan. Nex-N2.5 Pro, mini ve MiniMax M3 ile karşılaştırın; Ling'in önbelleksiz fiyat tahmini dahil.
twitterTitle: WebBrain'in donmuş planlayıcı kıyaslamasında Ling 3.0 Flash VL
twitterDescription: Kaydedilmiş Nex Pro ve MiniMax M3 koşullarından daha hızlı ve daha ucuz. %72 Sonnet uyumu, 22 birebir eylem; %94.7 istem önbelleği $0.00977'lik gözlemlenen maliyete katkı sağlıyor.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL bu testte güçlü bir düşük bütçeli planlayıcı adayı.** WebBrain'in donmuş 100 vakalık setini **%72 Sonnet araç adı uyumu**, **22 birebir ideal eylem** ve **1.73 saniyelik medyan** ile tamamladı. Gözlemlenen tekrar oynatma maliyeti, promosyonlu sağlayıcı rotası ve **%94.7 önbelleğe alınmış istem jetonu** sayesinde **$0.00977** oldu. İlk eylem puanlarında, hızda ve bildirilen maliyette kayıtlı Nex-N2.5-Pro koşulumuzu geride bırakıyor. MiniMax M3 daha yüksek Sonnet uyumunu korurken, Nex-N2.5-mini'nin barındırılan araç rotası hâlâ engelli.

## Karşılaştırmaya Ling ne katıyor

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL), inclusionAI'nin yerel görüntü ve video modeli; **124B toplam / 5.5B aktif MoE** üzerine kurulmuş. Model kartı, 5:1 oranında KDA ve Gated MLA katmanlarına sahip 42 katmanlı hibrit bir gövde, bir görsel kodlayıcı ve bir MLP projeksiyon katmanı tanımlıyor. Sürüm 256K jetona kadar bağlam penceresini destekliyor ve MIT lisansı taşıyor.

Bu özellikler onu tarayıcı ajanları için ilginç kılıyor: büyük bir depolanan model, nispeten küçük aktif hesaplama ve yerel görsel girdi. Bununla birlikte 5.5B aktif bir model de tüm ağırlıklarını depolamak zorunda. Bu yazı barındırılan bir API'yi test ediyor; yerel bir donanım ya da verim sonucu ortaya koymuyor.

[OpenRouter rotası](https://openrouter.ai/inclusionai/ling-3.0-flash-vl), Novita ve DeepInfra uç noktalarıyla yerel araçlar ve akıl yürütme sunuyor. Yakaladığımız üst veriler Novita'da 262,144 jeton, DeepInfra'da 131,072 jeton bağlam listeliyor. Otomatik yönlendirme kullandık ve **ölçülen 100 yanıtın tamamı Novita'dan geldi**.

VL adına rağmen bu, **yalnızca metne dayalı bir planlayıcı testi**. Tarayıcı bağlamını, talimatları ve araç şemalarını gönderiyoruz; ekran görüntüsü veya video yok. Ling'in görüş kalitesi bu karşılaştırmanın dışında.

## Aynı donmuş arayüz ve puanlama

23 Mayıs 2026 anlık görüntüsünü `test/llm/freeze/baseline-2026-05-23.json` dosyasında yeniden kullandık: kayıtlı Sonnet 4.6 sistem istemi, **41 yapılandırılmış araç** ve `5c4fac1387025050` ile başlayan sistem hash'i. Ling, eşzamanlılık 2, 180 saniyelik zaman aşımı ve 4,096 jetonluk çıktı bütçesiyle çalıştı. Sağlayıcı ya da akıl yürütme çabası sabitlenmedi. Çalıştırıcı eylem modlarında 0.15, Ask modunda 0.3 sıcaklık kullanıyor.

İdeal eylemler, [Nex-N2.5 karşılaştırmamız](/blog/nex-n25-pro-vs-mini-frozen-planner) için zaten arşivlenmiş olan orijinal 23 Mayıs altın yanıtlarından geliyor. Eylül ayının güncellenmiş sekme aracı ve ekran görüntüsü rubriklerini bu eski arayüze karıştırmadık.

5 Ekim'de Ling'i yeniden çalıştırdık ve mini rotası için kimliği doğrulanmış bir kontrol yaptık. Karşılaştırma, Nex Pro'nun 3 Ekim koşusunu, mini'nin 3 Ekim ret kayıtlarını ve [MiniMax M3'ün 21 Haziran koşusunu](/blog/minimax-m3-webbrain-cloud-tool-calling) olduğu gibi taşıyor. Bunlar tarihsel referanslar; aynı altyapıda eşzamanlı sunulan dört model değil.

Her puanın belirli bir anlamı var:

- **Native calls**, argümanlarında bir kusur olsa bile OpenAI araç çağrısı içeren ilk yanıtları sayar.
- **Exact ideal**, beklenen araç adını ve derinlemesine eşit argümanları gerektirir.
- **Ideal name**, argümanları yok sayarak yalnızca beklenen araç adını gerektirir.
- **Sonnet alignment**, seçilen araç adını araç seçmeme üzerindeki mutabakat dahil kayıtlı Sonnet 4.6 ile karşılaştırır.

Sonnet uyumu bir doğruluk hakemi değildir. Birebir eşleştirme, zararsız ek argümanları ya da alternatif ilk adımları da cezalandırabilir. Terminal düz yazısına ideal araç puanı verilmez. Çalıştırıcı tek bir yanıt yakalar ve hiçbir araç çalıştırmaz; dolayısıyla bunlar tamamlanmış tarayıcı görevleri değil, ilk eylem puanlarıdır.

Sistem istemi ve araçlar sabitlenmiş durumda. Tur başına bağlam ve site yönlendirmeleri çalıştırıcı tarafından derlenir; tarihsel MiniMax istekleri kaydedilmediği için o koşuyla tam yük eşdeğerliği bayt bazında doğrulanamıyor.

## Ana karşılaştırma: Ling, Nex Pro, Nex mini ve M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, new** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, route blocked | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro ve M3'ün her biri taşıma hatası olmadan 100 API yanıtı döndürdü. Mini'nin sıfır çağrısı çıkarım öncesi retlerden geliyor; bunlar sıfır doğruluk sonucu değil. Tarihsel koşular ve yeni Ling koşusu eşzamanlılık 2 kullandı.

**Nex Pro'ya karşı Ling, ölçülen dengeyi kazanıyor.** Birebir eylem sayısını iki katına çıkarıyor, ideal aracı sekiz kez daha fazla seçiyor ve Sonnet uyumunda beş puan kazanıyor. Medyanı yaklaşık 4.2 kat daha düşük, p95'i çok daha sıkı. Pro beş yerel çağrı daha üretiyor, ancak bu ek kapsam daha güçlü ilk eylem puanları üretmiyor.

**MiniMax M3'e karşı kalite sonucu paylı.** Ling beş birebir eylem ve üç ideal araç adı daha üretiyor. M3 ise Sonnet ile üç kez daha fazla mutabık kalıyor. Hiçbir model her kalite ölçütünde kazanmıyor ve tek bir 100 vakalık koşuda üç vakalık uyum farkı kesinleşmiş bir yetenek sıralaması sayılmamalı.

Gecikme ve maliyet avantajları, ölçülen bu uç nokta yollarına ve tarihlere ait. Model mimarisini sağlayıcı altyapısından, önbellekten veya fiyatllandırmadan izole etmiyorlar.

## Bir cent'in altındaki maliyet neden bağlam gerektiriyor

Novita'nın yakalanan promosyon fiyatlandırması **$0.021/M giriş**, **$0.0616/M çıkış** ve **$0.0042/M önbellek okuma** şeklindeydi; ayrıca **%72 indirim** reklamı yapılıyordu. DeepInfra'nın listelenen giriş/çıkış ücretleri $0.06/$0.18 idi. Otomatik yönlendirme, gelecekteki bir çağrının en düşük reklamı yapılan rotayı kullanacağını vaat etmez.

Ling koşulumuz **1,810,646 istem jetonu** kaydetti; bunların **1,715,520'si önbelleğe alınmıştı**, ayrıca **9,197 tamamlama jetonu** vardı. Kayıtlı 100 `usage.cost` alanının toplamı **$0.0097693652** veriyor. Bu, gözlemlenen ve sağlayıcı tarafından bildirilen bir toplam; model sayfasından çıkarılan bir fiyat değil.

| Ling'in 100 çağrısı için maliyet görünümü | Amount | Anlamı |
| --- | ---: | --- |
| Observed reported cost | **$0.00977** | Kaydedilen önbellek isabetlerini ve promosyonlu rotayı içerir |
| Uncached pricing estimate | **$0.03859** | Aynı kayıtlı jeton sayıları, tüm istem jetonları Novita'nın yakalanan giriş ücretinden faturalansaydı |

Önbelleksiz rakam bir hesaplama, **başka bir kıyaslama koşusu değil**. Gözlemlenen jeton sayılarını sabit tutar ve önbellek okuma indirimlerini kaldırır. Hâlâ promosyonlu ücretleri kullanır; gelecekteki liste fiyatı faturalamasının bir tahmini değildir.

Büyük paylaşılan sistem istemi ve araç şeması, bu sette önek önbelleğini özellikle yararlı kılıyor. Gerçek bir tarayıcı oturumunda geçmiş ve sayfa durumu değişir; bu nedenle %94.7 önbellek payını yeniden üretemeyebilir. Önbelleksiz tahmin bile burada ucuz, ancak bir cent'in altındaki manşet, önbek ve promosyon bağlamıyla birlikte anılmalı.

Gözlemlenen Ling toplamı, kayıtlı Pro toplamının yaklaşık 15 kat altında ve kayıtlı M3 toplamının 108 kat altında. Bu oranlar tarih, jeton sayısı, önbellek ve sağlayıcı fiyatlandırmasındaki farklılıkları içeriyor; bunlar kontrollü görev başına maliyet karşılaştırmaları değil.

## İlk eylem kazançları nereden geliyor

Ling **24 kez** `navigate` seçti (Pro'nun 14'üne karşılık) ve **38 kez** `get_accessibility_tree` seçti (Pro'nun 59'una karşılık). Arşivlenmiş rubriğin gezinme ya da sayfa okuma beklediği yerlerde daha sık doğrudan yolu tercih etti.

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia lookup for WW2 | Direct navigation to the World War II article | Accessibility-tree inspection |
| 026 | Summarize this page | `read_page` with no arguments: exact ideal | `read_page` with an extra option: ideal name only |
| 042 | Create release tagged v2.0.0 | Navigate to GitHub's new-release page: exact ideal | Accessibility-tree inspection |
| 069 | Open it | Clarifying prose, without a tool | Structured `clarify` |
| 075 | Finish what we were doing | Malformed `scratchpad_write` arguments | Accessibility-tree inspection |

Ling **10 arama vakasından 7'sinde** ideal araçla eşleşti ve **8 sayfa okuma vakasından 6'sında** birebir eylemle eşleşti. Bunlar küçük kategori örnekleri, ancak kayıtlı yanıtlardaki doğrudan eylem kalıbıyla örtüşüyor.

Zayıflıklar da somut. Sekiz belirsizlik vakasında Ling **sıfır ideal araç adı eşleşmesi** üretti. Altı yanıt netleştirici düz yazıydı; bir insan için faydalı olabilir, ancak kıyaslamanın yapılandırılmış `clarify` sözleşmesini kaçırır. Bir diğer belirsizlik yanıtı, 075 numaralı vaka, araç argümanlarının içinde `"replace": ,` içeriyordu: geçersiz JSON. Çalıştırıcı ayrıştırma hatasını yakaladı ve boş ayrıştırılmış argümanlar kaydetti; ham yanıt ise kusuru olduğu gibi koruyor.

90 yerel çağrının tamamı donmuş araç listesinden adlar kullandı, ancak yalnızca **90 çağrının 89'unda ayrıştırılabilir argüman JSON'u** vardı. Ayrıştırılabilir JSON, tam şema geçerliliği ya da bir eylemin başarıyla çalıştırılacağının kanıtı değildir. Örneğin 092 numaralı vaka, “mute this tab” isteğine Enter tuşuna basarak yanıt verdi; bu, istenen ilk eylem sözleşmesini karşılamıyor.

Ling'in yararlı ortalaması her eylemi güvenilir kılmaz. Bu sonuç, düşük bütçeli bir planlayıcı olarak daha fazla testi destekliyor; uçtan uca güvenilirlik ya da kurtarma davranışı ortaya koymuyor.

## Mini'nin hâlâ karşılaştırılabilir bir kalite puanı yok

5 Ekim'de çalışan bir API anahtarıyla, mini'nin yerel 001 vakası yeniden **HTTP 404** döndürdü: OpenRouter, araç kullanımını destekleyen bir uç nokta bulamadı. Mevcut üst verileri `supported_parameters` içinde hâlâ `tools` ve `tool_choice` alanlarını listelemiyordu.

Bu kimliği doğrulanmış yeniden kontrolü, orijinal 3 Ekim'deki 100 vakalık ret kaydıyla birlikte muhafaza ediyoruz. Puanlanacak yeni bir mini çıkarım yanıtı yok ve bir yönlendirme hatasından uydurma bir kalite sonucu çıkarmak için sebep yok. Barındırılan rotanın kullanılabilirliği, yayımlanan model ağırlıklarının yeteneklerinden ayrı bir mesele.

## Bu test hangi modeli kayırıyor?

Bu donmuş arayüz için **Ling, tamamlanan koşular arasında en güçlü bütçe dengesini sunuyor.** Ölçülen ilk eylem puanlarında ve uç nokta verimliliğinde Nex Pro'yu geride bırakıyor. Ayrıca M3'ten daha fazla birebir eylem ve ideal araç seçimi üretiyor; M3 ise daha yüksek Sonnet uyumunu koruyor.

Sonnet ile mutabakat birincil seçim kuralıysa, kayıtlı tabloda M3 önde kalmaya devam ediyor. Düşük maliyet, gecikme ve doğrudan ideal eylemler birlikte önemliyse, Ling bir sonraki denemeyi hak ediyor. Pro'nun daha yüksek yerel çağrı kapsamı, burada daha zayıf puanlarını ve daha yavaş ölçülen yolunu telafi etmiyor. Mini, barındırılan araç rotası çalışana kadar askıda bir karşılaştırma olarak kalıyor.

Bir sonraki yararlı doğrulama, gerçek araç çalıştırması içeren çok turlu bir tarayıcı koşusu ve Ling'in VL yetenekleri için ayrı bir ekran görüntüsü kıyaslamasıdır. Bu ilk yanıt seti hiçbir sonuç iddia etmiyor.

## Kanıtlar ve yeniden üretim

[Karşılaştırma artefaktları](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) sağlayıcı anlık görüntülerini, yayımlanan Ling yapılandırmasını, makine okuyabilir bir karşılaştırmayı, önbellek muhasebesini, masaüstü/mobil doğrulamayı ve **401 kayıtlı kaydın** hash denetimini içeriyor. Tam yeni istekler ve ham API yanıtları `test/llm/results/` altında. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) tam ayarları ve tarihsel kaynakları belgeliyor.

Ortamınızda `OPENROUTER_API_KEY` değişkenini ayarlayın ve yeni bir etiket seçin:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

API çağrıları yapmadan orijinal raporu yeniden üretin, ardından blog'u derleyin:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Rapor, taze istekleri donmuş yük üreticisine karşı denetler, ham çağrıları ve kullanım muhasebesini doğrular ve tarihsel Pro/M3 puanlarını yeniden üretir. Süresi dolmuş anahtar denemeleri hariç tutulur ve kimlik bilgileri kaydedilen artefaktlarda bulunmaz.
