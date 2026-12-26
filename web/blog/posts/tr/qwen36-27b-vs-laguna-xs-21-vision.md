---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: hangi yerel LLM daha iyi?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B ve Laguna XS 2.1, yerel çok modlu yapay zekâya köklü biçimde farklı yollardan ulaşıyor. Mimarilerini, WebBrain planlayıcı sonuçlarını, donanım ödünleşimlerini ve Laguna'nın yeni deneysel vision checkpoint'ini karşılaştırıyoruz.
excerpt: >
  Qwen hâlâ çalıştırmaya hazır, daha güvenli yerel çok modlu model; ancak Laguna XS 2.1'in yeni MoonViT vision köprüsü, Poolside'ın 3B-aktif MoE'sini ciddi bir aday haline getiriyor—ve Amerikalı ile Çinli açık ağırlıklı modelleri baş başa bir rekabete çok yaklaştırıyor.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - WebBrain Blogu
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: hangi yerel model kazanıyor?
ogDescription: >
  Yoğun native çok modluluk ile yeni bir MoonViT vision köprüsüne sahip 3B-aktif MoE: mimari, WebBrain benchmark verileri ve yerel dağıtım kararı.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen bugün hâlâ daha güvenli yerel VLM. Laguna'nın yeni vision köprüsü, Amerikalı 3B-aktif MoE'yi ciddi bir rakip yapıyor.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Şimdiye kadar Qwen 3.6 27B kolay cevaptı.** Yoğun, native çok modlu, bir RTX 5090 için gerçekçi biçimde kuantalanabilir ve yerel planlayıcı testimizde zaten başarıyla sunuluyor. Daha yeni barındırılan karşılaştırmamızda Laguna XS 2.1 daha hızlı ve daha ucuzdu, ancak upstream model yalnızca metin tabanlıydı. Yeni [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) bu kararın şeklini değiştiriyor: Laguna artık gerçek bir yerel çok modlu aday, her ne kadar vision paketi hâlâ deneysel ve henüz drop-in bir sunum sürümü değil.
---

## Kısa cevap

**Bugün** metin, ekran görüntüsü ve video için tek bir kanıtlanmış yerel model istiyorsanız, [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B)'yi seçin. Native çok modlu entegrasyon, olgun sunum talimatları ve 32GB RTX 5090 için pratik bir NVFP4 yolu var.

Hız, ajan verimliliği ve artık görme yetisi kazandırılabilecek Amerikalı bir açık ağırlıklı kodlama modelinin yukarı yönlü potansiyeli sizin için en önemliyse, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) birden güçlü bir aday haline geliyor. MoE mimarisi büyük bir avantaj: model 33B parametre depoluyor ama token başına yalnızca 3B aktif ediyor, böylece yoğun Qwen'e kıyasla çok daha az token başına hesaplama kullanabilir. Aynı payload metin benchmark'ımız Laguna'yı birebir eylem akran konsensüsü, medyan gecikme ve barındırılan replay maliyetinde zaten öne çıkarmıştı.

Ancak bu yeni bir vision benchmark'ı değil. Ölçtüğümüz Laguna satırı **vision dışıydı**: test edilen OpenRouter yolu yalnızca metin kabul etti ve suite hiçbir modele görüntü göndermedi. Yeni checkpoint, Laguna'nın yetkinlik yüzeyini değiştiriyor, geçmiş skorları değil. Vision paketi için uçtan uca görüntü çıkarımı ve NVFP4 eşdeğerliği de hâlâ bekliyor.

Bu nedenle kararımız şu:

- **Kullanıma hazır en iyi yerel çok modlu model:** Qwen 3.6 27B.
- **Ham hız potansiyeli için en iyi mimari:** Laguna XS 2.1 Vision.
- **Sunum ve görsel-ajan doğrulamasından sonraki olası kazanan:** gerçekten açık.

## İki çok farklı mimari

Bu modeller benzer bir yerel dağıtım sohbetinde yer alıyor, ancak hesaplamayı aynı şekilde harcamıyorlar.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Dil omurgası | Yoğun transformer hibrit | Uzman karışımı (Mixture-of-Experts) transformer |
| Toplam / aktif parametre | 27B / 27B | 33B / token başına 3B |
| Dil derinliği | 64 katman | 40 katman |
| Gizli boyut | 5,120 | 2,048 |
| Dizi karıştırma | Her tam attention katmanı için üç Gated DeltaNet lineer-attention katmanı | Her global attention katmanı için üç 512-token kayan-pencere-attention katmanı |
| Uzman düzeni | Yok; her dil parametresi yoğun modelin parçası | 256 yönlendirilmiş uzman artı bir paylaşılan uzman; token başına sekiz yönlendirilmiş uzman seçilir |
| Native bağlam | 262,144 token | 262,144 token |
| Vision yolu | Entegre 27 katmanlı, 1,152 boyutlu Qwen vision encoder | Kimi K2.6'dan dondurulmuş 27 katmanlı, 1,152 boyutlu MoonViT kulesi artı eğitilmiş bir PatchMerger projeksiyon katmanı |
| Vision-dil köprüsü | Yayınlanan Qwen koşullu-üretim mimarisine entegre | Birleştirilmiş 4,608 boyutlu görsel özellikleri Laguna'nın 2,048 boyutlu token uzayına eşleyen 30,679,808 yeni eğitilmiş BF16 parametre |
| Yayınlanan girdi yüzeyi | Metin, görüntü ve video | Deneysel görüntü-metin paketi; sunum entegrasyonu ve nihai görüntü doğrulaması bekliyor |
| Lisans biçimi | Apache 2.0 | OpenMDW-1.1 omurga artı vision kulesi için Kimi K2.6 Modified MIT koşulları |

[Qwen model kartı](https://huggingface.co/Qwen/Qwen3.6-27B), 64 katmanlı yoğun bir 27B dil modelini tanımlar. Tekrarlayan deseni, üç Gated DeltaNet katmanını bir kapılı tam-attention katmanının izlemesidir. Bu hibrit, tokenları farklı feed-forward uzmanlarından yönlendirmeden uzun dizi işlemenin maliyetini düşürür. Her token yine de yoğun 27B omurgayı kullanır.

Qwen'in çok modluluğu, yayınlanan model mimarisinin bir parçasıdır. 27 katmanlı vision encoder'ı 1,152 boyutlu gizli durumlar, 16-piksel yamalar, uzamsal 2x2 birleştirme ve dil omurgasıyla eşleşen 5,120 boyutlu bir çıktı kullanır. Görüntü ve video token ID'leri, işlemci davranışı ve sunum örnekleri checkpoint'e zaten bağlanmış durumda.

[Poolside'ın Laguna XS 2.1'i](https://huggingface.co/poolside/Laguna-XS-2.1) verimliliğe diğer yönden saldırıyor. Toplam 33B parametre depoluyor ama token başına yalnızca 3B aktif ediyor. 40 katmanının otuzu 512-token kayan pencere kullanıyor; onu global attention kullanıyor. 256 yönlendirilmiş uzmanı, modele aktif hesabının ima ettiğinden çok daha fazla depolanmış uzmanlık sağlıyor.

**Bu MoE tasarımı bir artı, özellikle hız için.** Qwen her token için yoğun 27B omurgasını çalıştırmak zorunda; Laguna her tokenı uzmanların küçük bir alt kümesinden yönlendiriyor ve yalnızca 3B parametre aktif ediyor. Verimli MoE yönlendirmesi ve kernel'larına sahip bir sunum motoruyla, Laguna üretilen token başına önemli ölçüde daha az dil modeli hesabına ihtiyaç duymalı ve daha düşük gecikme ya da daha yüksek verim sunabilir. Barındırılan ölçümümüz bu mimari avantajla tutarlı: Laguna 1.15 saniyelik medyana ulaştı, Qwen'in 2.23 saniyesine karşı, çok daha sıkı bir p95 ile.

Bu gecikme rakamları bulut yollarından geldi, aynı fiziksel GPU'dan değil. Görüşümüze göre, Laguna optimize edilmiş bir yerel runtime'a kavuştuğunda tek bir RTX 5090 üzerinde fark daha da büyüyebilir: Qwen üretilen her token için yoğun bir 27B dil modeli çalıştırmak zorundayken, Laguna'nın yönlendiricisi kabaca 3B aktif ediyor. Yerel bir baş başa test ayrıca bulut sağlayıcı zamanlamasını, batch'lemeyi, ağı ve yol farklarını da ortadan kaldırır. Bu, mimari bir beklentidir; henüz ölçtüğümüz bir sonuç değil; Laguna Vision paketi hâlâ uçtan uca 5090 sunum yoluna ihtiyaç duyuyor.

Yeni WebBrain vision checkpoint, o Laguna omurgasını dondurulmuş bırakıyor. Ayrıca [Moonshot AI'ın Kimi K2.6](https://huggingface.co/moonshotai/Kimi-K2.6)'sından 27 katmanlı bir MoonViT kulesini de donduruyor. Yalnızca yeni eğitilmiş bileşen, 30.68M parametreli bir projeksiyon katmanı: layer normalization, bir 2x2 patch merge, ardından MoonViT özelliklerini Laguna tokenlarına dönüştüren GELU'lu iki lineer dönüşüm. Projeksiyon katmanı 100,000 örnekle, 2,048-token eğitim dizileri içinde 512'ye kadar birleştirilmiş görüntü tokenı ile eğitildi.

Bu ayrım önemli. Qwen entegre bir çok modlu yayındır. Laguna Vision modüler bir aşılamadır: verimli bir Amerikalı metin omurgası, Çinli bir vision kulesi ve aralarında kompakt, WebBrain tarafından eğitilmiş bir köprü.

## WebBrain benchmark'ı gerçekte ne söylüyor

[Amerikan-Çin açık model sınır benchmark'ımız](/blog/american-chinese-open-model-frontier-gap-benchmark) aynı 100 WebBrain ilk-eylem vakasını on üç OpenRouter yoluna gönderdi. Birincil skor, her modelin normalize edilmiş eylemini on iki akranıyla karşılaştırdı; tek bir referans model hakemlik yapmadı.

İşte doğrudan karşılaştırılabilir Qwen ve Laguna satırları:

| Metrik | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Birebir eylem akran konsensüsü | **41.3%** | 38.1% |
| Araç adı akran konsensüsü | 73.5% | **74.3%** |
| Şema geçerli / üretilen çağrılar | **88 / 89** | 83 / 92 |
| İdeal araç adı seçimleri | 31 | **36** |
| Birebir ideal eylemler | 5 | **17** |
| Medyan gecikme | **1.15s** | 2.23s |
| p95 gecikme | **2.15s** | 19.36s |
| Gözlemlenen 100-çağrı replay maliyeti | **$0.073** | $0.670 |
| Test edilen yolda girdiler | **Yalnızca metin** | Metin, görüntü, video |

Bu bölünmüş bir karar.

Laguna daha hızlı, daha ucuz, şema açısından daha güvenilirdi ve birebir eylem konsensüsünde üç sıra daha yüksekte: yedinci, dokuzuncuya karşı. Qwen, benchmark'ın ideal aracını daha sık seçti ve daha fazla birebir ideal eylem üretti. Qwen'in dokuz şema geçersiz çağrısı vardı, çoğu bozuk erişilebilirlik filtreleri; Laguna'nın ise bir geçersiz `press_keys` argümanı vardı.

Tablo, Laguna'nın yerel hız avantajını aslında hafife alıyor olabilir. İki bağımsız barındırılan bulut yolunu karşılaştırıyor, dolayısıyla mimariyi sağlayıcı altyapısından ayıramıyor. Eşit olgunlukta NVFP4 kernel'larıyla aynı RTX 5090 donanımında, Laguna'nın 3B-aktif MoE'sinin token-üretim hızında Qwen'in yoğun 27B'sinden daha da ayrışmasını beklerdik. Gerekli çekince de aynı ölçüde önemli: Qwen'in yerel yolu zaten çalışıyor, oysa bu Laguna ölçümü henüz yapılmadı.

Önceki dondurulmuş Sonnet-referanslı Laguna testimiz daha olumsuzdu: tüm vakalarda 65% Sonnet hizalanması, altı birebir ilk eylem ve üç bozuk araç adı. O karar o yol ve harness için adildi, ama asla bir vision sonucu değildi. Upstream Laguna modeli metinden-metineydi, uç nokta görüntü girdisi sunmuyordu ve ilk-eylem testi ekran görüntüsü anlamayı ölçmüyordu. Daha yeni on üç modellik yeniden çalıştırma da Laguna için yalnızca metin tabanlı kaldı, ancak akran konsensüsü sonucu, modelin orijinal tek-referans çerçevesinin ima ettiğinden daha rekabetçi olduğunu gösterdi.

Dolayısıyla adil okuma "Laguna, Qwen'i yendi" değil. Şu: **Laguna'nın metin omurgası zaten sohbette yer alacak kadar planlayıcı kalitesi ve verimliliğine sahipti, Qwen ise daha olgun ve daha hassas çok modlu paketi elinde tuttu.** Bir vision yolu eklemek, Laguna'nın en büyük yapısal eksiğini ortadan kaldırıyor.

## Vision checkpoint neden her şeyi değiştiriyor

Bir tarayıcı ajanı yalnızca metinle yaşayamaz. Erişilebilirlik ağaçları ve çıkarılan sayfa metni; canvas'ları, grafikleri, görsel hata durumlarını, seçili kontrolleri, yerleşim ilişkilerini ve kötü anlambilime sahip arayüzleri kaçırır. Yalnızca-metin bir Laguna yolu verimli bir planlayıcı olabilirdi, ama WebBrain'ın tek yerel modeli olamazdı.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) bu ürün denklemini değiştiriyor. Depo artık şunları içeriyor:

- tam sabitlenmiş Poolside Laguna XS 2.1 NVFP4 omurgası;
- dondurulmuş 416.9M parametreli MoonViT vision kulesi;
- 100,000 örnekle eğitilmiş nihai 30.68M parametreli PatchMerger projeksiyon katmanı;
- paketlenmiş artefaktlar için parmak izleri ve makine-okunur kaynak geçmişi.

Mimari terimlerle, eksik köprü artık mevcut. Laguna, upstream checkpoint'in görememesi yüzünden artık çok modlu yerel-model kısa listesinden diskalifiye değil.

Bu, işin bittiği **anlamına gelmiyor**. Model kartı bilinçli olarak henüz bir sunum komutu yayınlamıyor. Çok modlu yapılandırma, işlemci ve sunum entegrasyonu, NVFP4 eşdeğerliği, tek-GPU yükleme ve nihai görüntü-çıkarımı doğrulaması hâlâ açık. Hedef sunum tarifi şu anda bir Blackwell RTX PRO 6000 96GB yapılandırması, zaten kanıtlanmış 32GB Qwen iş istasyonu yolu değil. İnce taneli OCR, küçük kontroller, GUI konumlandırma ve halüsinasyon kalibrasyonu da daha geniş değerlendirme gerektiriyor.

"Her şeyi değiştiriyor" bu yüzden **Laguna'nın yapısal olarak eksikten, tam bir tarayıcı modeli olarak teknik açıdan olasıya geçtiği** anlamına geliyor. Doğrulanmamış bir geliştirme checkpoint'inin zaten Qwen'i yendiği anlamına gelmiyor.

## Hangisini çalıştırmalısınız?

| Sizin önceliğiniz | Şimdi daha iyi seçim | Neden |
| --- | --- | --- |
| Bir RTX 5090 üzerinde tek özel çok modlu model | **Qwen 3.6 27B NVFP4** | Kanıtlanmış yerel sunum yolu, native görüntü/video desteği ve önceki yerel planlayıcı çalışmamızda 1.76s medyan |
| Aynı RTX 5090 üzerinde en yüksek beklenen token hızı | **Laguna XS 2.1 Vision, optimize edildikten sonra** | Token başına yalnızca 3B dil parametresi aktif; bulut hız avantajını genişletmesi muhtemel, ama henüz yerel ölçülmedi |
| Metin ve kodlama için en düşük aktif hesaplama | **Laguna XS 2.1** | Token başına 33B parametrenin yalnızca 3B'si aktif; upstream kuantalamalar ve belgelenmiş bir 36GB Mac yolu |
| Daha büyük Blackwell donanımında deneysel yerel tarayıcı vision | **Laguna XS 2.1 Vision NVFP4** | Verimli ajan omurga artı MoonViT görme, eğer sunum entegrasyonunu bitirmeye ve doğrulamaya yardım edebiliyorsanız |
| Olgun görsel ve video anlama | **Qwen 3.6 27B** | Çok modluluk native, belgeli ve Qwen tarafından görüntü, uzamsal, belge, görsel-ajan ve video görevlerinde benchmark'lanmış |
| Ölçülen en iyi WebBrain barındırılan metin verimliliği | **Laguna XS 2.1** | Aynı-payload çalıştırmada daha yüksek birebir eylem konsensüsü, daha düşük medyan ve p95 gecikme ve daha düşük gözlemlenen replay maliyeti |
| İkisi arasında en iyi WebBrain ideal-eylem hassasiyeti | **Qwen 3.6 27B** | 36 ideal araç adı ve 17 birebir ideal, Laguna'nın 31 ve 5'ine karşı |

Donanım ayrımı önemli. Bir 3B-aktif MoE, yalnızca 3B parametrenin depolanması gerektiği anlamına gelmez. Laguna hâlâ 33B bir omurga taşıyor ve vision kulesi, projeksiyon katmanı, KV önbelleği, sunum motoru ve bağlam uzunluğu hepsi bellek tüketiyor. Ama paket yerleşik hale geldiğinde, düşük aktif-parametre sayısı gerçek bir hesaplama ve hız avantajıdır. Kuantalama ve MoE-farkında runtime tasarımı, o teorik avantajın belirli bir makinede ne kadarının ortaya çıkacağını belirler.

## Amerikalı ve Çinli açık ağırlıklar neredeyse baş başa

Jeopolitik tablo hızla değişti. On üç modellik benchmark'ımızda Çinli açık ağırlıklı modeller hâlâ ilk iki sırayı ve ilk dokuzun altısını elinde tutuyordu. Qwen, mülkiyeti, çok modluluğu ve pratik dağıtımı setteki her şeyden daha iyi birleştirdiği için bizim en iyi tek-RTX-5090 tavsiyemiz olarak kaldı.

Laguna XS 2.1, vision'dan önce bile aralığın Amerikalı tarafını daralttı: bir 33B/3B-aktif model yedinci sıraya yerleşti, medyanda 1.15 saniyede yanıt verdi ve replay için yedi sente mal oldu. O omurgaya görsel anlama için güvenilir bir yol vermek, Poolside'ın modelini zeki bir yalnızca-metin uzmandan gerçek bir rakibe dönüştürüyor.

Amerikalı ve Çinli açık ağırlıklı modeller artık yerel-ajan sohbetinde neredeyse baş başa: Qwen entegre çok modlu olgunluk ve tüketici-GPU hazırlığında önde; Laguna aktif-hesaplama verimliliği, gecikme, barındırılan maliyet ve ajan uzmanlığında meydan okuyor. Eğer Laguna vision paketi kalan sunum ve görsel-kalite kapılarını geçerse, tercih kategorik bir yetkinlik aralığı yerine iş yüküne ve donanıma bağlı olacak.

Faydalı bir karmaşıklık da var: Laguna Vision'in kendisi ulusal sınırı aşıyor. Poolside Amerikalı dil omurgasını, Moonshot Çinli MoonViT kulesini, WebBrain ise projeksiyon katmanını ve paketlemeyi sağlıyor. Açık ağırlık ilerlemesi aynı anda hem rekabetçi hem işbirlikçi hale geliyor.

## Sonuç

**Qwen 3.6 27B bugün hâlâ çoğu insan için daha iyi.** 32GB sınıfı bir GPU üzerinde test edilmiş, entegre bir yerel VLM istediğinizde ve bir sunum yığını bitirmeye zaman harcayamayacağınızda seçilecek model odur.

**Laguna XS 2.1 artık gerçekten güçlü bir aday.** MoE mimarisi salt bir boyut hilesi değil: 27B yerine 3B dil parametresi aktif etmek, ona gecikme ve verimde Qwen'i yenme yolunda gerçek bir yol veriyor. Aynı-payload planlayıcı satırı zaten Qwen'inkinden daha hızlı ve daha ucuzdu ve yeni MoonViT projeksiyon katmanı, onu eksiksiz bir tarayıcı modeli olarak tavsiye edemememizin en büyük nedenini ortadan kaldırıyor.

Bir sonraki belirleyici test artık başka bir yalnızca-metin ilk-eylem replay'i değil. Bitmiş NVFP4 paketi üzerinde kontrollü, uçtan uca bir görsel-ajan benchmark'ı: gerçek yerel donanımda ekran görüntüleri, OCR, grafikler, zengin editörler, uzamsal konumlandırma, araç-çağrısı geçerliliği, gecikme ve bellek. O zamana kadar Qwen dağıtım kararını kazanıyor—ama Laguna yarışı gerçek kıldı.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
