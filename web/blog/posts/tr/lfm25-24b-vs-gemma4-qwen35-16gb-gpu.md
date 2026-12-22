---
title: >
  Yalnızca 2.45B aktif: 16 GB GPU için LFM 2.5 24B, Gemma 4, Qwen 3.5 ve Ternary Bonsai 2 ile karşı karşıya
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B ve Ternary Bonsai 2 27B'yi 100 dondurulmuş tarayıcı planlayıcı senaryosunda test ediyor; araç seçimlerini, thinking ve görüşü karşılaştırıyoruz.
excerpt: >
  Liquid'ın küçük aktif yolu yerleşik planlayıcılara yaklaşıyor, ancak Ternary Bonsai 2 önerimizi değiştiriyor: yaklaşık 6 GB'lık bir dil modelinden %77 Sonnet uyumu ve 17 tam aksiyon.
cardTitle: >
  16 GB GPU: LFM 2.5, Gemma, Qwen ve Bonsai 2
titleTag: >
  LFM 2.5, Gemma, Qwen ve Bonsai 2'ye karşı: 16 GB GPU benchmarkı - WebBrain Blogu
ogTitle: >
  16 GB GPU için LFM 2.5 24B, Gemma, Qwen ve Ternary Bonsai 2'ye karşı
ogDescription: >
  Aynı dondurulmuş istekler, model başına 100 senaryo. Bonsai, Sonnet uyumu ve tam aksiyonlarda önde; Qwen 3.5 beklenen araç seçiminde bir senaryo farkla önde. Thinking, görüş ve bellek ayrı ayrı değerlendirildi.
twitterTitle: >
  16 GB GPU için LFM 2.5, Gemma, Qwen ve Ternary Bonsai 2 karşılaştırması
twitterDescription: >
  Model başına 100 dondurulmuş isteği yeniden oynatıyoruz. Ternary Bonsai 2, %77 Sonnet uyumu ve 17 tam aksiyona ulaşarak 16 GB GPU önerimizi değiştiriyor.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI, yerel modelleri yeniden ele almak için bize ilginç nedenler sunmaya devam ediyor. Küçük LFM 3 modelleri, boyutlarına göre etkileyici yetenekler gösterdi: [çıkış günü karşılaştırmamızda](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), LFM3-VL-2B genel görüş ve metin testlerinin dokuzundan altısını MiniCPM tabanlı Compass modelimize karşı kazandı.

Peki biraz önce yayınlanan Liquid'ın en büyük modeli ne durumda?

**LFM 2.5 24B-A2B 24 milyar parametre depolarken token başına yaklaşık 2.45 milyarını etkinleştiriyor.** Bu da onu tüketici donanımı için ilginç bir iddialı kılıyor. Onu, özgün dondurulmuş tarayıcı planlayıcı benchmarkımızı kullanarak iki yerleşik WebBrain adayı olan **Gemma 4 26B-A4B ve Qwen 3.5 9B**'ye karşı test ettik.

16 GB GPU'su olan biri için en yeni model, o eski favorilerin yerini almayı hak ediyor mu? Gelin nasıl bir performans gösterdiklerine bakalım.

Dördüncü bir aday da ekledik: **Prism ML'nin Ternary Bonsai 2 27B'si**, tarayıcı işleri için değerlendirdiğimiz en güçlü açık ağırlıklı modellerden biri olan **Qwen3.8-27B'nin** ağır şekilde kuantulanmış bir sürümü. Qwen3.8 zaten güçlü bir [yerel tarayıcı-görüş referansı](/blog/tiny-vision-models-qwen38-reference) oluşturmuştu; Bonsai ise bu modelin faydasının ne kadarının çok daha agresif ağırlık sıkıştırmasından sağ çıktığını sorguluyor.

Ternary sıkıştırma aynı zamanda [OpenBonsai çalışmamızın](/blog/openbonsai-open-source-ternary-quantization) da konusu; bu çalışma modelleri ve uzman fine-tune'ları sıkıştırmak için açık bir pipeline geliştiriyor. Burada test edilen checkpoint, Prism ML'nin yayınladığı Bonsai 2 modeli.

## Hangi 16 GB GPU?

Buna **RTX 4060 Ti 16 GB** ve **RTX 5060 Ti 16 GB** ile birlikte **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti ve RTX 5080** dahil.

Tam yapılandırmayı kontrol edin: normal RTX 4060 ve RTX 5060 8 GB'a sahip ve her iki Ti modelin de 8 GB sürümleri var. [NVIDIA spesifikasyonları](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Bizim karşılaştırmamız bu bellek bütçesi için model seçimiyle ilgili. Bu modelleri söz konusu kartların tamamında ölçmedik.

## Dört model, daha küçük bir dağıtıma iki yol

| Model | Mimari | Token başına aktif parametre | Ekran görüntüsü girişi |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Yaklaşık 9B | Evet |
| Gemma 4 26B-A4B | MoE | Yaklaşık 3.8B | Evet |
| LFM 2.5 24B-A2B | MoE | Yaklaşık 2.45B | **Hayır—yalnızca metin** |
| Ternary Bonsai 2 27B | **Dense, ternary ağırlıklar** | Yaklaşık 27B | Evet, görüş projeksiyonu ile |

Qwen 3.5 9B ve Bonsai 2 27B **dense modellerdir**. Gemma ve Liquid her token için depolanan parametrelerinin bir alt kümesini etkinleştirir. Daha küçük aktif sayıları hesaplamayı azaltır, ancak tam ağırlık ayak izi dağıtım için önemini korur. Resmî [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) ve [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) model kartlarına bakın.

İki daha küçük aktif yol ve Bonsai'nin agresif sıkıştırması farklı maliyetlere hitap eder. Bonsai hâlâ dense 27B sınıfı bir dil modeli üzerinden hesaplar; ternary ağırlıklar depolanan ayak izini küçültür. **PTQ1_0 dil modeli dosyası yaklaşık 5.95 GB**'tır, buna ek olarak isteğe bağlı **0.63 GB Q8 görüş projeksiyonu** vardır. Bunlar bileşen boyutlarıdır, toplam VRAM ölçümleri değil. [Bonsai model ve paketleme ayrıntıları](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 ve Gemma burada daha eski referans noktaları. Liquid ve Bonsai daha yeni iddialılar, ancak yayın tarihi tek başına tarayıcı aracı güvenilirliği hakkında fazla bir şey söylemez.

## Aynı dondurulmuş test

Qwen ve Gemma'nın arşivlenmiş 23 Mayıs sonuçlarını yeniden kullandık ve Liquid ile Bonsai'yi **birebir aynı 100 kayıtlı istek** üzerinden çalıştırdık:

- Aynı system prompt ve **41 araç tanımı**.
- Senaryo başına aynı kullanıcı mesajları ve sayfa bağlamı.
- Sıcaklık **0.15** ve **4,096 token** çıkış bütçesi.
- Yalnızca istenen model değişti.

Yeni adayları çalıştırmadan önce 200 eski Qwen/Gemma istek gövdesinin tümünü arşivlenmiş referansa karşı doğruladık. Bu kayıtlı istekleri yeniden oynatmak, bugünün mesaj oluşturucusunun getirdiği değişikliklerden de kaçınmamızı sağlıyor.

Liquid, thinking açıkken **UD-Q4_K_XL** kullanarak llama.cpp üzerinden yerel olarak çalıştı. 100 isteğin tamamı başarılı oldu. Her yanıt akıl yürütme kanıtı içeriyordu ve hiçbiri çıkış sınırına ulaşmadı.

Bonsai, normal thinking modu açıkken **slot başına 32,768 bağlam** ile ve **PTQ1_0** kullanarak yerel olarak çalıştı. Kalan 78 senaryo için **dört eşzamanlı isteğe** geçerken ilk 22 başarılı senaryoyu koruduk. İki başarısız aktarım denemesi —biri sunucu yeniden başlatmasıyla kesildi, biri HTTP bekleme sınırına ulaştı— arşivlendi ve aynı isteklerle tekrarlandı. Nihai puanlanan küme **100 başarılı yanıt** içeriyor; hepsi akıl yürütme kanıtı taşıyor ve hiçbiri çıkış bütçesiyle kırpılmadı. Yeniden denemeler hiçbir prompt, araç tanımı, sıcaklık veya token sınırı değiştirmedi.

Eski modeller kendi özgün servis koşullarını koruyor. Backend'ler, kuantulamalar, şablonlar ve donanım farklı ve thinking ayarları tam kaydedilmemiş. Bu yüzden yanıt sürelerini bu karşılaştırmada dışarıda bırakıyoruz.

## Sonuçlar

Aşağıdaki tüm sayılar 100 üzerinden.

| Model | Yayılan araç çağrıları | Sonnet ile uyum | Beklenen araç seçildi | Tam araç + argüman |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai en fazla ilk çağrıyı üretiyor: **96 native çağrı, 96'sının tamamı şema geçerli**. Liquid **95 native ilk çağrı** üretiyor, bunların **94'ü duyurulan şemaları karşılıyor**. Yeni modellerin hiçbiri içerik ayrıştırma yedeğine ihtiyaç duymadı.

Liquid'ın genel Sonnet uyumu yerleşik modellere yakın kalıyor: **Qwen'ın 70'ine ve Gemma'nın 71'ine karşılık 69**. Bonsai **77**'ye ulaşıyor; bu dört modellik koşudaki en yüksek puan. Bunlar tekil koşular olduğu için küçük farklar güvenilir genel bir sıralama gibi ele alınmamalı.

Bu puanların arkasında özellikle faydalı bir ayrıntı var. **Sonnet'in gerçekten bir araç çağırdığı 92 senaryoda** Bonsai, araç seçimini **73 kez** eşleştiriyor; Liquid ve Gemma'nın **65**'ine ve Qwen'in **64**'üne karşılık. Dolayısıyla Bonsai'nin üstünlüğü, paylaşılan araçsız yanıtlar dışlandığında da ortaya çıkıyor. Gemma'nın Liquid karşısındaki iki puanlık genel avantajı, ek paylaşılan araçsız yanıtlardan geliyor.

**Liquid geniş araç seçiminde daha eski referanslarla rekabetçi.** Ayrı yazılmış ideal aksiyonlara karşı, **Qwen beklenen araç seçiminde önde, 35'e Bonsai'nin 34'ü**, buna karşılık **Bonsai tam araç-ve-argüman eşleşmelerinde önde, 17'ye Qwen'in 15'i**. Hiçbir model her sütunu kazanmıyor.

Bunlar açılış aksiyonu ölçümleridir. Hiçbir tarayıcı aracı çalıştırılmadı, dolayısıyla tablo tamamlanan görevleri ölçmüyor.

## Altı tam eşleşme neden bağlam gerektirir

Liquid'ın **6/100 tam aksiyon puanı** en zayıf sonucu, ancak tam eşleştirme bilinçli olarak harfi harfine yapılır.

Örneğin YouTube gezinme senaryosunda Liquid şunu döndürdü:

```text
https://www.youtube.com
```

Referans şunu bekliyordu:

```text
https://www.youtube.com/
```

Her iki adres olağan şekilde aynı sayfaya ulaşacak olsa da bu katı bir uyuşmazlık sayılıyor.

Diğer farklılıklar esaslı. Firefox eklenti yönetimi senaryosunda Liquid **`about:addons`** yerine **`https://about:addons`** üretti. Tek şema ihlali, duyurulan key enum'unun dışındaki `press_keys({key: "m"})` oldu.

Bu yüzden tam puan, zararsız yazım farklılıklarını gerçek argüman kusurlarıyla birleştiriyor. Her uyuşmazlığı eşit derecede sonuç doğurucu saymak yerine ikisini de sonuçlarda koruyoruz.

Liquid ayrıca `get_accessibility_tree`'ı **51 kez** seçti ve Gemma'nın sayısı ile birebir eşleşti; Bonsai **47 kez**, Qwen **39 kez** seçti. Bu önce inceleme tercihi, daha fazla araç çağrısı üretmenin otomatik olarak daha fazla ideal aksiyon eşleşmesi üretmediğini açıklamaya yardımcı oluyor.

## Bonsai önerimizi değiştiriyor

Ternary checkpoint iki faydalı ölçümü birden önde götürüyor: **77/100 Sonnet uyumu ve 17/100 tam aksiyon**. **34 beklenen araç eşleşmesi** de Qwen 3.5 9B'nin yalnızca bir altında. Bu sonuçlar onu bu dört modellik koşudaki en güçlü genel planlayıcı adayı yapıyor, dar tam aksiyon farkı ise hâlâ özen gerektiriyor.

Kazançlarının bazıları somut. Firefox eklenti yönetimi senaryosunda Bonsai beklenen **`about:addons`** seçimini yapıyor. Kahve dükkânı araması senaryosunda, sorgu zaten dahil edilmiş şekilde beklenen Google arama URL'sini kuruyor; Qwen ve Gemma ise önce Google'ın ana sayfasına gidiyor.

Bu, ağır kuantulanmış dense 27B model için cesaret verici bir sonuç. Sıkıştırma kaybının kendisini ölçmek, aynı protokole dayalı ayrı bir sıkıştırılmamış Qwen3.8-27B referansı gerektirirdi. Burada metin planlamasını denedik; korunacak ekran görüntüsü kalitesi de kendi değerlendirmesini gerektirir.

Runtime uyumluluğu önemli. **PTQ1_0** koşumuz eşleşen ternary destekli llama.cpp derlemesini kullanıyor. Bir dosya ve sunucu seçerken Prism ML'nin [paketleme ve runtime talimatlarını](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) izleyin.

## Thinking zorunlu—ve WebBrain zaten tavsiye ediyor

LFM 2.5 24B-A2B **yalnızca akıl yürüten bir model**. Şablonu üretimi `<think>` ile başlatıyor; thinking normal çalışmasının parçası. [Liquid model kartı](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Küçük aktif parametre sayısı, akıl yürütme tokenları üretme işini ortadan kaldırmaz. MoE token başına hesaplamayı azaltır, thinking ise nihai aksiyondan önce token ekler.

WebBrain tarayıcı otomasyonu için thinking modunu zaten tavsiye ediyor, dolayısıyla Liquid'ın davranışı önerdiğimiz kullanıma uyuyor. Ayrım şu ki bu checkpoint için thinking zorunlu.

Bu koşuda 4,096 token bütçesi akıl yürütmesini ve yanıtlarını kırpmadan barındırdı.

Bonsai de varsayılan olarak düşünüyor ve puanlanan 100 yanıtının tamamı akıl yürütme kanıtı içeriyor. İki aktarım hatası tekrarlandıktan sonra yanıtları aynı çıkış tokenı bütçesine sığıyor.

## En büyük dezavantaj: Liquid göremiyor

**LFM 2.5 24B-A2B yalnızca metin.**

Sayfa metnini, erişilebilirlik ağaçlarını ve tarayıcı aracı sonuçlarını kullanabilir. Bu, tarayıcı otomasyonunun hatırı sayılır bir kısmını kapsar. Ancak faydalı kanıt etiketsiz bir simge, bir canvas, bir grafik veya erişilebilirlik ağacında eksik görsel bir durum olduğunda bir ekran görüntüsünü doğrudan inceleyemez.

Qwen ve Gemma bu yeteneği koruyor. Bonsai ayrıca isteğe bağlı görüş projeksiyonu üzerinden görüntü girişini destekliyor, ne var ki bu dondurulmuş planlayıcı koşusu ekran görüntüsü içermiyor.

Liquid'ı ayrı bir görüş modeliyle eşleştirebilirsiniz, ancak bu bir bileşen ve bir bellek gereksinimi daha ekler. Planlamayı ve ekran görüntülerini tek yerel modelin karşılamasını isteyen biri için bu ciddi bir dezavantaj.

## 16 GB kartta ne çalıştırırdık

**Uyumlu bir ternary runtime mevcut olduğunda Ternary Bonsai 2 27B artık ilk planlayıcı adayımız.** Bu karşılaştırmada Sonnet uyumu ve tam aksiyonlarda önde gidiyor; dil modeli dosyası yaklaşık 5.95 GB. İsteğe bağlı görüş bileşeni, tek model kurulumunu da mümkün kılıyor; tabii bu yolun seçilen backend'de değerlendirilmesine bağlı olarak.

**Qwen 3.5 9B kullanışlı geleneksel bir referans olarak kalıyor.** Beklenen araç seçiminde bir senaryo farkla önde, ekran görüntülerini destekliyor ve tam aksiyonlarda Bonsai'ye yaklaşıyor. Uzman ternary servis yolu istenmeyen kurulum işi ekliyorsa hâlâ makul bir başlangıç noktası.

**Gemma 4 26B-A4B yakın bir alternatif olarak kalıyor**, özellikle seçtiğiniz kuantulama ve bağlamla zaten iyi çalışıyorsa. Tam bellek gereksinimini kontrol edin: bazı 4-bit paketler artı görüş projeksiyonu, bağlam tahsislerinden önce mevcut bütçeyi aşıyor. [Gemma kuantulama dosyaları](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B metin tabanlı tarayıcı iş akışları için değerlendirilmeyi hak ediyor.** Sonnet'in araçlı senaryolarında Gemma'nın araç adı uyumunu yakalıyor ve tutarlı şekilde native çağrılar üretiyor. Aşırı küçük aktif yolu ilginç, ancak daha zayıf tam aksiyon sonuçları ve eksik görüş onu varsayılan değiştirmemiz olmaktan alıkoyuyor.

Liquid'ın en büyük LFM 2.5'i geniş araç seçiminde yerleşik oyunculara yaklaşıyor. Kısa listemizi en çok değiştiren ek Bonsai: güçlü bir açık ağırlıklı modelin ağır kuantulanmış sürümü, buradaki en iyi genel planlayıcı sonucu ve 16 GB GPU'da daha fazla test etmeye uygun ağırlık ayak izi ile.

[Dört modellik karşılaştırma verilerini](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json) indirin. [Benchmark kanıt dizini](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) raporu, istek hash'lerini, arşivlenmiş rubrik referanslarını ve yeniden üretim komutlarını içeriyor.
