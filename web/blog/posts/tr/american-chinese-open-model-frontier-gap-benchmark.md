---
title: >
  İki yapay zekâ farkı daralıyor: Amerikan açık ağırlıkları ve Çin'in en ileri düzey modelleri
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot ve Tencent'ten on üç OpenRouter modeline ilişkin, konsensüs sıralamalı ve maliyet duyarlı bir WebBrain planlayıcı testi.
excerpt: >
  DeepSeek V4 Flash ve Tencent HY3 referanssız ilk eylem konsensüsümüzde önde; Gemini 3.6 Flash geçerli çağrılarda 100'de 100 yapıyor ve Poolside Laguna XS dikkat çekici derecede ucuz bir Amerikan açık ağırlık adayı hâline geliyor. GLM-5.2'nin yayımlanan Vision NVFP4 eklemi modalite hikâyesini değiştiriyor ve Qwen 3.6 27B pratik RTX 5090 seçimimiz olarak kalıyor.
titleTag: >
  ABD-Çin açık ağırlıklı ve en ileri düzey model kıyaslaması - WebBrain Blogu
ogTitle: >
  İki yapay zekâ farkı daralıyor: on üç modellik planlayıcı kıyaslamamız
ogDescription: >
  On üç OpenRouter modeli, 1,300 karşılaştırılabilir çağrı, referans model hakemi yok: konsensüs kalitesi, gecikme, modalite, mimari, parametre sayısı ve gerçek test maliyeti.
twitterTitle: >
  On üç modellik planlayıcı testi: iki yapay zekâ farkı daralıyor
twitterDescription: >
  DeepSeek ve HY3 konsensüste önde; Gemini operasyonel olarak kusursuz; Laguna XS ABD açık ağırlıklarını güçlendiriyor; Qwen 27B RTX 5090 tercihi olarak kalıyor.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **İki fark aynı anda daralıyor.** Thinking Machines ve Poolside'ın Amerikan açık ağırlıklı sürümleri, ucuz ve kendi sunucusunda çalıştırılabilir model sohbetini nihayet tek taraflı olmaktan çıkarıyor. En ileri düzeyde Çinli laboratuvarlar, Kimi K3 ve GLM-5.2 gibi modelleri Claude, Gemini, Grok ve GPT'nin işgal ettiği operasyonel alana çok daha yaklaştırıyor. On üç OpenRouter rotasını aynı 100 vakalık WebBrain tarayıcı planlayıcı yükünde test ettik, ardından Sonnet 5'i — veya başka tek bir modeli — hakem saymadan sıraladık. Sonuç cesaret verici, karmaşık ve tek sayılı bir liderlik tablosundan çok daha kullanışlı: ucuz Çinli metin planlayıcılar ilk eylem konsensüsünde önde, Gemini 3.6 Flash istisnai derecede temiz, çok küçük aktif parametreli Poolside Laguna XS gerçek bir Amerikan değer sonucu, Kimi K3 Sonnet 5'in dağıtım güvenilirliğine yaklaşıyor ve Qwen 3.6 27B hâlâ tek bir RTX 5090 iş istasyonuna koyacağımız model.
---

## Kısa versiyon

Aynı WebBrain Chrome planlayıcı yükü üzerinden **1,300 karşılaştırılabilir istek** — model başına 100 — gönderdik. On üç sonuç kümesinin tamamı nihai bir API hatası olmadan tamamlandı. "Claude Sonnet 5 ile uyum"u ölçmek yerine, her modelin normalize edilmiş ilk eylemini her vakada diğer on iki modelle karşılaştırdık.

Temel bulgular:

- **DeepSeek V4 Flash 0731, birebir eylem akran konsensüsünde birinci sırada**, ardından Tencent HY3 geliyor. İkisi de test ettiğimiz rotalarda son derece ucuz, yalnızca metin odaklı planlayıcılar; bu yüzden bu eksiksiz bir tarayıcı ajanı sıralaması değil.
- **Claude Sonnet 5, daha basit test çatısı ölçütleriyle en temiz dağıtıcı olarak kalıyor**: 98 şema açısından geçerli eylem ve 47 ideal araç adı seçimi, ikisi de grubun en iyisi. Ayrıca bu yeniden çalıştırmada hiçbir istem önbelleği okuması raporlanmadığı için $7.22 maliyetlendi.
- **Gemini 3.6 Flash operasyonel sürpriz.** 100 şema geçerli çağrı yayınladı, birebir akran konsensüsünde dördüncü oldu ve metin, görüntü, video, ses ve dosyaları kabul ederken 1.96 saniyelik medyanı korudu.
- **Poolside Laguna XS 2.1 Amerikan açık ağırlık sürprizi.** 33B/3B aktif metin modeli yedinci sırada yer alıyor, 1.15 saniyelik medyanla yanıt veriyor ve yeniden çalıştırma $0.073'e mal oldu. Argüman hassasiyeti hâlâ çalışmaya ihtiyaç duyuyor ama bu artık bir merak köşesi satırı değil.
- **Kimi K3, Çin'in en ileri düzey farkının daraldığına dair en güçlü kanıt olarak kalıyor.** 97 geçerli çağrı ve 44 ideal araç seçimi üretti — Sonnet'in 98 ve 47'sine yakın — ve 86 vakada Sonnet'in araç ailesiyle aynı kararı verdi. Burada yavaştı ve test edilen OpenRouter liste fiyatı ucuz değildi.
- **MiniMax M3, en dengeli Claude benzeri değer genelcimiz olarak kalıyor**, bu dar ilk eylem ölçümünde Sonnet'e en yakın model olmasa da. 1M bağlam, görüntü ve video girişi, 23B aktif MoE, 2.85 saniyelik medyan gecikme ve $0.504 yeniden çalıştırma maliyetini bir araya getiriyor.
- **GPT-5.6 için iki turluk bir test gerekiyor, bir reddetme değil.** Luna ve özellikle Terra sıklıkla `get_accessibility_tree` seçti; bu, yalnızca ilk eylemi ölçen test çatısının cezalandırdığı temkinli bir gözlem adımı. Bu test çatısının dışında GPT-5.6 ile ampirik deneyimiz oldukça güçlüydü; ağaç satırlarını düpedüz silmek de yine bir seçim yanlılığı yaratır.
- **Qwen 3.6 27B tek RTX 5090 seçimimiz olarak kalıyor.** Grubun tek yoğun (dense) 27B modeli, gerçekçi biçimde 32GB'lık tüketici GPU'suna kuantalanabiliyor, görüntü ve videoyu destekliyor ve jeton başına API maliyetinden kaçınıyor. Mevcut OpenRouter satırında şema pürüzleri vardı, bu yüzden yerel konuşlandırma hâlâ argüman doğrulamasından fayda görür.

Bu sonuçlar konuşlandırmaya özgü. Yalnızca metin odaklı bir planlayıcı, çoklu modalli bir bulut ajanı ve özel tek GPU'lu bir ajan farklı ürünlerdir. Tek bir küresel sıra, gösterdiğinden fazlasını gizler.

## On üç model gerçekte ne

"Açık kaynak" model tartışmalarında gevşek kullanılır. İndirilebilir checkpoint'ler için **açık ağırlıklı** diyoruz ve barındırılan kapalı modelleri ayrı tutuyoruz. Aşağıdaki parametre sayıları açıklandığında laboratuvarların model kartlarından gelir; em dash, geliştiricinin tam o model için güvenilir bir sayı yayımlamadığı anlamına gelir.

| Model | Laboratuvar / erişim | Mimari | Toplam / aktif parametre | Test edilen rotadaki girişler |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, ABD, kapalı | Açıklanmadı | — / — | Metin, görüntü, dosya |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, Çin, açık ağırlıklı | Seyrek dikkatli MoE | 428B / ~23B | Metin, görüntü, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, ABD, kapalı | Açıklanmadı | — / — | Metin, görüntü, dosya |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, ABD, kapalı | Açıklanmadı | — / — | Metin, görüntü, video, ses, dosya |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, ABD, kapalı | Açıklanmadı | — / — | Metin, görüntü, dosya |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, ABD, açık ağırlıklı | Karma dikkatli MoE | 33B / 3B | **Yalnızca metin** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, Çin, açık ağırlıklı | MoE + MLA + DSA | 744B / 40B | **Test edilen rotada yalnızca metin** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, Çin, açık ağırlıklı | MoE | 284B / 13B | **Yalnızca metin** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, ABD, barındırılan ön izleme; ağırlıklar bekliyor | MoE | 276B / 12B | Metin, görüntü, ses |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, Çin, açık ağırlıklı | **Yoğun** | 27B / 27B | Metin, görüntü, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, Çin, açık ağırlıklı | MoE | 2.8T / 104B | Bu rotada metin ve görüntü; resmî checkpoint çoklu modallı |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, ABD, kapalı | Açıklanmadı | — / — | Metin, görüntü, dosya |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, Çin, açık ağırlıklı | MoE | 295B + 3.8B MTP / 21B | **Yalnızca metin** |

Parametre tablosu, "küçük" ifadesinin neden yanıltıcı olabileceğini açıklıyor. Laguna XS, 33B'lik bir checkpoint'ten yalnızca 3B parametreyi etkinleştiriyor. Inkling Small, yalnızca 12B parametre etkinleştirmesine rağmen toplamı 276B olan bir MoE. DeepSeek 284B içinden 13B, HY3 295B içinden 21B etkinleştiriyor ve MiniMax M3 yaklaşık 428B içinden 23B etkinleştiriyor. Kimi K3, toplam 2.8 trilyon ve 104B aktif parametreyle farklı bir altyapı sınıfında. Qwen ters yöndeki aykırı değer: 27B yoğun parametrenin tamamı katılıyor, ama tüm model kuantalamadan sonra tek kutulu yerel çıkarımı pratik kılacak kadar derli toplu.

Ayrıca DeepSeek ve HY3'ün neden düpedüz en iyi iki tarayıcı modeli ilan edilemeyeceğini de gösteriyor. Test edilen rotaları metinsel sayfa durumu ve araç şemaları aldı, ancak bir ekran görüntüsünü inceleyemiyor. Laguna XS de yalnızca metin odaklı. GLM-5.2'nin test edilen OpenRouter rotası yalnızca metin odaklı, gerçi yayımlanan Vision NVFP4 checkpoint'i daha geniş konuşlandırma hikâyesini değiştiriyor. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi ve GPT-5.6 rotaları daha geniş bir giriş yüzeyine sahip. **Bu kıyaslama hiçbir modele görüntü, video, ses veya dosya göndermedi**, dolayısıyla çoklu modalite puanlanan bir avantaj değil, ürün bağlamıdır.

## Ne çalıştırdık

Bu, `7182c21f` commit'indeki hâliyle **tam kademe**, dondurulmamış planlayıcı takımıydı: model başına 100 Chrome ilk eylem vakası, kullanılabilir 48 Act aracı, yerel yapılandırılmış araç çağrıları ve kaydedilmiş istek gövdesi yok. [6 Ekim Ling 3.1 yeniden çalıştırma denetimi](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) önceki 41 araç sayısını düzeltti; sabitlenmiş kaynak bu Act modu vakaları için 48 araç dışa aktarıyor.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Checkout önemli. Orijinal on modeli `7182c21f` commit'inde çalıştırdık, ardından depoyu `origin/main`'den ileri sardık. Laguna XS, Grok ve Gemini eklerken Chrome istem/araç kaynağının değiştiğini fark ettik. Bu yüzden o üçünü ayrılmış (detached) bir `7182c21f` worktree'inde yeniden çalıştırdık ve on üç model karşılaştırmasında yalnızca o `-7182` sonuç dizinlerini kullanıyoruz. Ham dosyalar çalıştırma üst verilerini koruyor; çekme sonrası örnekleri sıralamaya karıştırmıyoruz.

"Dondurulmamış" da önemli. Önceki WebBrain yazıları Mayıs 2026 dondurulmuş bir taban çizgisi kullanıyor ve çoğu zaman kayıtlı bir Sonnet referansıyla uyumu raporluyordu. Bu çalıştırma o tarihî dondurulmuş anlık görüntü yerine tek bir sabitlenmiş kod checkout'ı kullanıyor. Bu on üç aynı yüklü çalıştırmayı birbiryle karşılaştırmak için uygun, yüzdelerini eski dondurulmuş tablolara eklemek için değil.

Son olarak, bu bir ilk eylem testi. Bir modelin doğru açılış aracını ve argümanlarını dağıtıp dağıtmadığını soruyor. Modelin yirmi tur gezmesine, temkinli bir gözlemden toparlanmasına, bir ekran görüntüsünü yorumlamasına, kod çalıştırmasına ya da bir araç sonucunu gördükten sonra planı revize etmesine izin vermiyor. Bunlar dipnot değil; GPT-5.6'yı, çoklu modalli modelleri ve uzun ufuklu uzman ajanları önemli ölçüde etkiliyor.

## Konsensüs sıralaması, Sonnet sıralaması değil

Her vakada bir modeli diğer on iki modelin her biriyle karşılaştırdık. Birincil puan, o **1,200 ikili karşılaştırmanın** her iki modelin aynı normalize edilmiş tam eylemi (araç adı artı normalize argümanlar) seçtiği payıdır. İkincil puan yalnızca araç adını karşılaştırır.

Bu, leave-one-out konsensüsüdür. Sonnet, başka bir model puanlanırken diğer her model gibi tek bir akran oyunu katıyor ve kendini puanlayamıyor. Hiçbir model referans olarak kayrılmıyor.

| Sıra | Model | Birebir eylem konsensüsü | Araç adı konsensüsü | Şema geçerli / yayınlanan | İdeal araç | Birebir ideal | Medyan | p95 | Yeniden çalıştırma maliyeti |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Konsensüs doğrunun kendisi değildir. On iki model aynı zayıf alışkanlığı paylaşabilir ve gerçekten daha iyi bir model haklı bir sebeple ayrışabilir. Bu yüzden tablo, test çatısının deterministik ideal-araç ve birebir-ideal sütunlarını koruyor. Yine de konsensüs, "modeller topluca ne düşünüyor?" sorusuna Sonnet 5'i sessizce anayasa yapmaktan çok daha iyi bir cevaptır.

Uyuşma sinyali gürültü değil. On üç modelin tamamı **100 vakanın 30'unda** aynı araç ailesini seçti. On üçün en az on biri 73 vakada uyuştu. Yalnızca bir vakada birinci araç ailesini beş veya daha az model destekliyordu ve hiçbir vakada çoğunluk beraberliği çıkmadı. Ortalama çoğunluk on üç modelden 10.89'ydu.

Bazı ikili araç-ailesi uyuşmaları özellikle güçlüydü:

| Çift | Aynı araç ailesi |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Bu, en ileri düzeye dair çekirdek sonuç. Kimi K3 ve Sonnet 5, 100 istemin 86'sında bağımsız olarak aynı ilk aracı seçti. Grok ve DeepSeek da 86 kez aynı araç ailesini seçti, gerçi birebir normalize eylemleri yalnızca 47 kez örtüştü. Araç ailesi konsensüsü ile argüman hassasiyeti farklı yeteneklerdir.

## DeepSeek ve HY3 önde; Gemini ortayı değiştiriyor

DeepSeek V4 Flash en temiz maliyet-performans sürprizi. Birebir eylem konsensüsüne liderlik ediyor, 90 geçerli çağrı yayınlıyor, 39 ideal araç adını tutturuyor ve 1.56 saniyelik medyanla bitiriyor. Tam 100 çağrılık yeniden çalıştırma beş sente mal oldu. 39.63 saniyelik azami değeri tek bir kuyruk aykırı değeriydi; p95 5.24 saniyede kaldı.

HY3 daha istikrarlı bir ikinci sıra sonucu. DeepSeek'in 3.5 konsensüs puanı gerisinde, 41 ideal araç seçiyor ve şema geçersiz çıktısı yok. Yeniden çalıştırmanın $0.246'sıyla, yinelenen denemelerin veya bir doğrulayıcının arkasına koyacak kadar ucuz kalmaya devam ediyor.

Üç yeni akran model konsensüs havuzuna katıldığında Sonnet üçüncülüğe yükseliyor. En güçlü basit dağıtım satırının sahibi yine o: 98 geçerli çağrı ve 47 ideal araç seçimi. Gemini 3.6 Flash hemen ardından dördüncü; grubun tek 100/100 çağrı oranı, 1.96 saniyelik medyan ve 3.71 saniyelik p95 ile.

GLM-5.2 birebir konsensüste beşinciliğe yükseliyor ama grubun en iyi birebir-ideal sayısı olan 20'yi koruyor. 1.73 saniyelik medyanla hızlı ve sıkı bir 4.44 saniyelik p95'i var. Üç çağrı, erişilebilirlik filtresinde başıboş bir tırnak (`visible"`) bulunduğu için şema doğrulamasını geçemedi; çağıran taraf argümanları doğrulamıyorsa bu, üretimde büyük sonucu olan küçük bir üretim kusurudur.

DeepSeek ve HY3 önemli bir eksiği paylaşıyor: **test edilen rotaları yalnızca metin odaklı**. URL'ler, erişilebilirlik ağaçları, çıkarılan sayfa metni ve önceki araç durumu üzerinden plan yapabiliyorlar; ama bir canvas uygulaması, grafik, bozuk bir erişilebilirlik ağacı veya ekran görüntüsü belirleyici bilgiyi içerdiğinde WebBrain'in tek modeli olamıyorlar. Gemini bunu yapabiliyor. GLM'in test edilen rotası yapamıyor, ama ayrı Vision NVFP4 checkpoint'i bu kısıtı ilk göründüğünden daha az yapısal kılıyor.

## Gemini 3.6 Flash ve Grok 4.5

[Google'ın model sayfası](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) Gemini 3.6 Flash'ı 1,048,576 jetonluk giriş penceresi, metin/görüntü/video/ses/PDF girişi, fonksiyon çağırma, yapılandırılmış çıktılar, düşünme ve ön izleme bilgisayar kullanımı olan bir üretim modeli olarak tanımlıyor. OpenRouter örneğimiz dağıtım tarafını olağanüstü temiz doğruluyor: 100 yayınlanan çağrı, 100 şema geçerli çağrı, 36 ideal araç seçimi, 14 birebir ideal ve hiç API hatası yok.

Gemini yine de 59 vakada önce `get_accessibility_tree` seçti. 41 doğrudan eylem vakasında ideal aracı 36 kez seçti — 87.8%. 59 gözlem çağrısının kırk altısı akran çoğunluğuyla örtüştü. Bu profil zayıf bir yönlendiriciden çok, varsayılan politikası eylemden önce durumu tazelemeyi tercih eden hızlı bir modele benziyor. İki turluk bir değerlendirme, GPT-5.6 için beklediğimiz gibi, görünen kalitesini önemli ölçüde iyileştirebilir.

[Grok 4.5](https://x.ai/news/grok-4-5) farklı. Birebir konsensüste onuncu ama araç adı konsensüsünde 79.7% ile ikinci. Genellikle **ne tür bir eylem** yapılacağı konusunda hemfikir, sonra argümanlarda ayrışıyor. Rota 94 geçerli çağrı, 36 ideal araç adı, 17 birebir ideal, 2.61 saniyelik medyan ve $2.274 yeniden çalıştırma maliyeti üretti. 49 erişilebilirlik ağacı çağrısının kırk beşi akran çoğunluğuyla örtüştü. Tutarlı, hızlı, en ileri düzey bir planlayıcı; ama bu ilk eylem argüman puanı onu üst sıralara koymayı desteklemiyor.

## Kimi K3 ileri düzey farkının sonucudur

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) devasa: 2.8T toplam parametre, 104B aktif, 93 katman ve 1M bağlam mimarisi. Rota, 100 vakanın 97'sini geçerli araç çağrılarıyla tamamladı, ideal aracı 44 kez seçti ve 86 vakada Sonnet'in araç ailesiyle uyuştu.

Sonnet temel dağıtım ölçütlerinde — 98 geçerli çağrı ve 47 ideal araç — hâlâ önde ve bu örneklemde medyanda üç saniyeden fazla daha hızlıydı. Kimi'nin 7.54 saniyelik medyanı ve 26.15 saniyelik p95'i grubun en yavaşlarıydı. Ama kalite farkı artık kategorik değil. Bu görevde Kimi, ayrı bir model kademesi değil, daha kötü bir servis profili olan en ileri düzey çoklu modalli bir akran gibi görünüyor.

Maliyet dikkatli bir ifade istiyor. Kimi'nin **gözlemlenen yeniden çalıştırma maliyeti** $1.563'e karşılık Sonnet'in $7.222'siydi, ama bu Kimi'nin daha düşük liste fiyatına sahip olduğu anlamına gelmiyor. Test sırasında OpenRouter, Kimi'yi milyon giriş/çıkış jetonu başına $3/$15 olarak listeliyordu; Sonnet 5 ise tanıtan $2/$10 fiyatlamasına sahipti. Kimi'nin çalıştırması istem jetonlarının 91%'ini önbellek okumaları olarak raporladı; Sonnet hiç raporlamadı. İş yükü faturası, rota yinelenen araç-şeması girişlerini önbelleğe aldığı için Kimi lehineydi, manşetteki jeton fiyatı daha düşük olduğu için değil.

Fiyatı ve gözlemlenen maliyeti tam da bu yüzden birlikte veriyoruz.

## MiniMax M3: hâlâ en dengeli Claude benzeri değer genelcisi

Öznel ürün değerlendirmemiz, MiniMax M3'ü bu setin en çekici **Claude benzeri değer genelcisi** olarak görmeye devam ediyor. Bu, bu tabloyu kazandığını iddia etmek aynı şey değil.

Ölçülen ilk eylem verileri M3'ü Sonnet 5'e en yakın model yapmıyor. 69 vakada aynı araç ailesini, 49 vakada aynı normalize eylemi seçtiler. Kimi, GLM, HY3 ve DeepSeek'ın hepsi bu çalıştırmada Sonnet ile araç ailesi uyumunda daha yüksekti.

M3'ün gerekçesi daha geniş:

- 428B toplam parametre ama jeton başına yalnızca yaklaşık 23B aktif;
- test edilen rotada metin, görüntü ve video girişi;
- kabaca bir milyon jetonluk bağlam;
- 2.85 saniyelik medyan gecikme;
- 89 yayınlanan çağrı, 86 şema geçerli;
- $0.504 gözlemlenen yeniden çalıştırma maliyeti.

Üç şema hatası koşulsuz bir öneriyi engelliyor: geçersiz bir `extract_data` enum'ı, dize gerektiren yerlerde nesne değerli `clarify` seçenekleri ve geçersiz bir `press_keys` tuşu. Bunlar doğrulama ve yeniden denemeyle düzeltilebilir. Daha önemlisi, M3, Kimi'nin gözlemlenen yeniden çalıştırma maliyetinin yaklaşık üçte biriyle ve medyan yanıtını 2.6 kat daha hızlı döndürerek yalnızca-metin liderlerden çok daha geniş bir yetenek yüzeyi sunuyor.

Kanıt temelli ifade şu: **M3 konsensüsün kazananı değil ve ilk eylemlerde Sonnet'e en yakın olan da değildi, ama Claude benzeri ajan davranışı, çoklu modalite, gecikme, bağlam ve barındırılan maliyetin en iyi genel dengesi olarak kalıyor.** Daha uzun yörüngeler, düzyazı kalitesi, görsel iş ve toparlanma davranışı farklı bir kıyaslama gerektirir.

## GPT-5.6 basitçe başarısız olmuyor, temkinli davranıyor

Ham sıra GPT-5.6 Luna ve Terra'yı dibe koyuyor. Daha geniş kullanımda hissedilen bu değil. Kendi gündelik, ampirik çalışmamızda GPT-5.6, durumu incelediğinde, araç sonuçlarını aldığında ve bir yörüngeyi sürdürdüğünde çok iyi — çoğu zaman fevkalade iyi — performans gösteriyor. Bu gözlem bir kıyaslama puanından çok anekdot, ama tam olarak modelin daha fazla durum isteğinde duran bir test çatısını yorumlamak için önemli bağlam.

| GPT-5.6 rotası | Önce `get_accessibility_tree` | Doğrudan eylem vakaları | Doğrudan eylemler içinde ideal araç | Doğrudan eylemler içinde birebir ideal |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Takımın ideal ilk eylemi asla `get_accessibility_tree` değil; modelin istemde hazır bulunan durumdan hareket etmesini bekliyor. GPT-5.6 yine de sıklıkla taze bir erişilebilirlik anlık görüntüsü istiyor. Diğer modeller de sık sık aynı şeyi yapıyor: Luna'nın gözlem adımı 54 ağaç çağrısının 43'ünde akran çoğunluğuyla örtüştü. Terra'nınki 80'in 46'sında örtüştü. Gemini 59'un 46'sında, Grok 49'un 45'inde örtüştü. Önce-ağaç temkinliliği OpenAI'a özgü değil; bu test tasarımı hemen eyleme geçen modelleri sistematik olarak ödüllendiriyor.

O satırları çıkarırsak sayılar iyileşir miydi? Mekanik olarak evet: Luna'nın ideal-araç oranı doğrudan eylem seçtiği 46 vakada 69.6%'ya, Terra'nınki 20 vakada 60%'a çıkıyor. Ama bu, **vakaları modelin cevabını gördükten sonra seçmek**. Düşük kapsamı ödüllendiriyor ve ağacı aldıktan sonra iki modelin ne yapacağını ortaya çıkarmıyor.

Doğru devam adımı, gözleme toleranslı iki turluk bir değerlendirme:

1. `get_accessibility_tree`'i geçici bir okuma adımı olarak kabul et;
2. deterministik veya gerçek bir ağaç sonucu döndür;
3. sonraki eylemi, toplam gecikmeyi, toplam jetonu ve ek gözlemin kararı değiştirip değiştirmediğini puanla.

Ayrıca açıklanmaya değer bir API uyumsuzluğu var. [OpenAI'ın akıl yürütme rehberi](https://developers.openai.com/api/docs/guides/reasoning), akıl yürütme modellerinin Chat Completions'a göre Responses API üzerinden daha iyi zekâ ve performans elde ettiğini söylüyor ve akıl yürütme öğelerini fonksiyon çağrıları arasında taşımayı öneriyor. OpenRouter'ın Chat Completions uyumlu `openai/gpt-5.6-luna-pro` ve `openai/gpt-5.6-terra-pro` rotalarını test ettik, açık bir akıl yürütme çabası geçersiz kılması kullanmadık ve ilk eylemde durduk. Düşük sıra **bu yuva** için gerçek; GPT-5.6'nın eksiksiz bir ajanda ya da doğrudan OpenAI yığınında kötü performans gösterdiğine kanıt değil. Ampirik deneyimiz ters yöne işaret ediyor.

Buna rağmen Luna ilgi çekici. OpenAI Luna kademesini verimli, yüksek hacimli iş için konumlandırıyor ve OpenRouter rotası 100 çağrının tamamı için yalnızca $0.228 tuttu. İki turluk test o temkinli gözlemleri iyi eylemlere dönüştürürse Luna, setin en ekonomik barındırılan planlayıcılarından biri olabilir.

## Güvenilirlik: kusursuz API teslimi kusursuz araç teslimi değildir

On üç karşılaştırılabilir sonuç kümesinin tamamı her HTTP isteğini nihai bir API hatası olmadan tamamladı. Bu alışılmadık şekilde temiz. Araç düzeyinde dağıtım daha az tutarlıydı.

| Model | Araç yayınlanmadı | Şema geçersiz çağrılar | Ana kusur |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Çoğunlukla tırnaklı veya bozuk erişilebilirlik `filter`; bir geçersiz tuş |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Geçersiz enum/seçenek/tuş değerleri |
| GLM-5.2 | 11 | 3 | Erişilebilirlik filtresinde başıboş tırnak |
| Poolside Laguna XS 2.1 | 11 | 1 | Geçersiz `press_keys` tuşu |
| Inkling Small | 16 | 0 | — |

"Araç yok" bir API hatası değil. Modelin düzyazıyla cevap verdiğini veya yapılandırılmış bir eylem dağıtmadan durduğunu gösterir. İsteme bağlı olarak bu makul bir sınır davranışı olabilir. Şema geçersiz bir eylem farklıdır: niyet bir insan için bariz olabilir ama katı bir ajan onu güvenle yürütemez.

Qwen'in dokuz doğrulama hatası takımın en büyük operasyonel uyarısı. Çoğu, tırnaklı bir `visible` erişilebilirlik filtresinin varyantları; tek derli toplu bir adaptör tarafı onarımın satırın büyük kısmını kurtarabileceğine işaret ediyor. O onarım var olana kadar ajan doğrulamalı, yalnızca belirsiz olmayan değerleri normalize etmeli ve bozuk argümanları tarayıcıya geçirmek yerine yeniden denemeli.

## Maliyet: liste fiyatı ile iş yükü fiyatı farklı şeyler anlatıyor

Bunlar test sırasında görünen OpenRouter liste fiyatları, ardından kayıtlı yanıtlardaki gerçek `usage.cost` toplamı. Fiyatlar değişebilir ve model slug'ı değişmese bile sağlayıcı yönlendirmesi veya önbellek politikası değişebilir.

| Model | 1M jeton başına giriş / çıkış | Önbelleğe alınmış olarak raporlanan istem jetonları | Gerçek 100 çağrı maliyeti |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 tanıtan fiyat | **0%** | **$7.222** |

On üç karşılaştırılabilir yeniden çalıştırma toplamda **$17.065** tuttu. Sonnet tek başına faturanın 42.3%'ünü oluşturdu. DeepSeek, Sonnet'in gözlemlenen maliyetinin 0.7%'ine en yüksek birebir konsensüs puanını verdi, ama bu oran DeepSeek'in 96.8%'lik önbellek okuma payına ve Sonnet'in sıfırına ağır şekilde bağımlı.

Pratik maliyet dersleri daha dar:

- DeepSeek bu rotada yinelenen şemalı metin planlaması için şaşırtıcı derecede ucuz.
- Laguna XS neredeyse aynı derecede çarpıcı: ikinci en ucuz yeniden çalıştırma, 1.15 saniyelik medyan ve gerçekten rekabetçi bir konsensüs satırı.
- HY3'ün düşük liste fiyatı, devasa bir önbellek faydası raporlanmasa da işe yarıyor.
- Luna güvenilir bir bütçe rotası, eğer iki turluk bir gözlem akışı davranışını doğrularsa.
- Gemini, tek 100/100 geçerli-çağrı sonucunu tam giriş çoklu modalitesiyle ve tablonun ortasında bir iş yükü maliyetiyle birleştiriyor.
- M3 kullanışlı bir orta işgal ediyor: ucuz, çoklu modalli ve Kimi'den hızlı.
- Grok araç ailesi düzeyinde hızlı ve tutarlı, ama $2.274'lük yeniden çalıştırması burada üst kademe birebir eylem konsensüsü satın almadı.
- Kimi'nin gözlemlenen faturası Sonnet'inkinden çok daha düşüktü, ama Sonnet'in geçici tanıtan fiyatlandırması altında liste fiyatı daha yüksekti.
- Yerel Qwen donanım ve elektrik maliyetine sahip, ama ölçümlü bir API jeton faturası ve sağlayıcı tarafı bir veri yolu yok.

## GLM-5.2 Vision gerçek bir ekosistem zaferi

Bu testteki OpenRouter `z-ai/glm-5.2` rotası yalnızca metin odaklı. Ama [Baseten'ın GLM-5.2-Vision-NVFP4 checkpoint'i](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4), spekülatif bir "görüş gelebilir" dipnotundan daha önemli. Kimi-K2.6'nın MoonViT-3d kulesini, yeni eğitilmiş 49.5M parametreli bir PatchMerger projeksiyonu üzerinden dondurulmuş GLM-5.2 metin gövdesine monte eden, yayımlanmış ve sorgulanabilir bir görüntü-dil artefaktı. Kart, ne toplamı 744B / aktif 40B olan GLM gövdesinin ne de görüntü kulesinin değiştirildiğini söylüyor.

Bu, GLM ekosistemi için önemli bir zafer. Checkpoint standart bir OpenAI çoklu modalli mesaj örneğine, 1M azami bağlama, MIT lisansına ve hazır SGLang/Baseten konuşlandırma dosyalarına sahip. Güçlü bir yalnızca-metin akıl yürütme gövdesinin tüm modeli yeniden eğitmeden görüş kazanabildiğini gösteriyor.

Konuşlandırma yine de altyapı ölçeğinde: kabaca **466GB**, yalnızca Blackwell, 1M bağlam için 8×B200 veya 256K için 4×B200. Bu, puanladığımız OpenRouter rotası değil, tek RTX 5090'lık bir model değil ve görüntü kıyaslamasını çalıştırmadık. Bu yüzden tabloda sayısal kredi almıyor.

DeepSeek V4 Flash ve HY3 bu bakımdan GLM'e karşı ürün genişliği kaybediyor: test edilen rotaları yalnızca metin odaklı ve işaret edebileceğimiz eşdeğer bir yayımlanmış görüntü checkpoint'i yok. GLM yöntemi, onlar için benzer bir dondurulmuş-gövde görüntü eklemi yapılmasının teknik olarak mümkün olabileceğine işaret ediyor. Bu bir çıkarım, sunulmuş bir yetenek değil. Bir checkpoint ve değerlendirme var olana kadar bu ekosistem avantajı GLM'de.

## Amerikan açık ağırlıkları sohbete geri döndü

Laguna XS 2.1 Amerikan açık ağırlık iddiasını çok daha somut kılıyor. [Poolside'ın model kartı](https://huggingface.co/poolside/Laguna-XS-2.1) 40 katmanlı, 256 uzman artı bir paylaşılan uzmanlı, 262K bağlamlı, indirilebilir kuantalamaları olan ve 36GB RAM'li bir Mac'te yerel çalışabilen, toplamı 33B, aktif 3B bir MoE tanımlıyor. Aynı yüklü çalıştırmamızda birebir konsensüste yedinci, 88 şema geçerli çağrı üretiyor, 1.15 saniyelik medyanla yanıt veriyor ve $0.073'e mal oluyor.

Bu dikkat çekici derecede verimli bir satır. Yalnızca bir metinden-metine kodlama uzmanı, ideal aracı 31 kez seçiyor ve yalnızca beş birebir ideal eyleme ulaşıyor. Bir `press_keys` argümanı şema geçersiz. Yani Laguna XS evrensel bir tarayıcı modeli ya da argüman hassasiyeti şampiyonu değil. Bununla birlikte bu kohortta aynı anda rekabetçi, hızlı, yerel olarak makul ve neredeyse bedava barındırılabilir ilk derli toplu Amerikan açık ağırlıklı model.

Inkling Small birebir konsensüste on birinci, 84 araç çağrısı yayınlıyor ve puan şampiyonu değil. Önemi farklı bir yetenek yüzeyinde: metin, görüntü ve ses girişi olan, test edilen barındırılan rotada 1.05 saniyelik medyan gecikme ve $0.243 yeniden çalıştırma maliyetine sahip 276B toplam / 12B aktif açık ağırlıklı bir ön izleme. Thinking Machines, testler tamamlandıktan sonra tam ağırlıkları yayımlayacağını söylüyor.

Yalnız da değil. Önceki [tam boyutlu Inkling testimiz](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) görüntü ve ses girişini doğruladı ve son derece ayrıştırılabilir, geniş bir model buldu. Poolside'ın [Laguna S 2.1 testi](/blog/poolside-laguna-s-openrouter-planner-benchmark/) fevkalade ucuz 118B-A8B Amerikan kodlama modelini gösterdi; [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) ise 225B-A23B ile S'nin araç-yok sorununun büyük kısmını çözdü.

Eski Laguna S ve M.1 satırları dondurulmuş takımdan geldi ve bu konsensüs tablosuna sayısal olarak sokulmamalı. Laguna XS farklı: onu tam olarak burada kullanılan `7182c21f` yükünde yeniden çalıştırdık, dolayısıyla yedincilik konumu doğrudan karşılaştırılabilir. Altı ay önce ucuz açık ağırlıklı ajan sohbetine Qwen, MiniMax, Tencent, DeepSeek, StepFun ve Z.ai hakimdi. Thinking Machines ve Poolside artık ABD'li geliştiricilere çeşitli ölçeklerde ve farklı modalite ödünleşimleriyle güvenilir indirilebilir seçenekler sunuyor.

Fark daralıyor. **Kapanmış değil.** Çinli açık ağırlıklı modeller ilk iki konumu ve ilk dokuzun altısını tutuyor; Kimi ise en güçlü açık ağırlıklı çoklu modalli ileri düzey satırı sağlıyor. Ama Poolside'ın artık birebir akran konsensüsünde MiniMax M3 ile Kimi K3 arasına yerleşen $0.073'lük bir Amerikan modeli var. Bu, yalnızca birkaç model nesli önceki ucuz ajan pazarında hayal etmesi zor bir şey olurdu.

## Çin'in en ileri düzey modelleri farklı bir farkı kapatıyor

İkinci fark, Çinli laboratuvarlarla önde gelen kapalı ABD ileri düzey API'leri arasında. Bu test üç farklı kanıt türü sunuyor:

1. **Kimi K3, Sonnet'in dağıtım güvenilirliğine yaklaşıyor** ve açık ağırlıklı ile çoklu modalli kalarak vakaların 86%'sında onun ilk aracıyla uyuşuyor.
2. **GLM-5.2 birebir-ideal sayısında her modeli geride bırakıyor**, akran konsensüsünde beşinci ve artık görüntüye inanılır, yayımlanmış bir yolu var — gerçi burada test edilen OpenRouter rotası yalnızca metin odaklı ve üç şema hatası içeriyor.
3. **DeepSeek V4 Flash ve HY3, güçlü planlayıcı uyuşmasını emtia fiyatlı çıkarıma dönüştürüyor**, yine yalnızca-metin kısıtıyla.

Bu yakınsama, eşdeğerlik değil. Sonnet hâlâ en iyi ideal araç adı sayısına sahip. Gemini 100 geçerli çağrılı tek model ve dördüncü sırada; Grok hızlı ve 79.7% araç ailesi konsensüsüne sahip. GPT-5.6 bu tek turluk tasarımla eksik ölçülüyor ve ampirik çok adımlı kullanımımızda çok daha iyi performans gösteriyor. Görüş, ses, bilgisayar kullanımı yörüngeleri, kodlama toparlanması, güvenlik sınırları, çok dilli düzyazı ve sağlayıcı güvenilirliği bir konuşlandırma tercihini tersine çevirebilir.

Yine de "Çinli modeller daha ucuz ama belirgin şekilde bir kademe geride" artık kullanışlı bir varsayılan değil. İlk eylem planlamasında önde gelen Çinli açık ağırlıklı rotalar, farklı modalite ve servis ödünleşimleri olan akranlardır. Kimi K3 ve GLM-5.2 ileri düzey farkı gözle görülür şekilde daraltıyor; DeepSeek ve HY3 her barındırılan rakip için ekonomiyi zorlaştırıyor.

## Her iş için kimi konuşlandırırdık

| Konuşlandırma ihtiyacı | Bu gruptaki seçimimiz | Neden |
| --- | --- | --- |
| En ucuz barındırılan metin-durumu planlayıcısı | **DeepSeek V4 Flash** | En yüksek birebir konsensüs, 1.56s medyan, $0.050 yeniden çalıştırma |
| Temkinli yalnızca-metin alternatif | **Tencent HY3** | İkinci konsensüs sırası, 41 ideal araç, temiz şema, düşük liste fiyatı |
| Kapalı çoklu modalli dağıtım güvenilirliği | **Claude Sonnet 5** | 98 geçerli çağrı ve 47 ideal araç seçimi |
| Hızlı kapalı çoklu modalli döngü | **Gemini 3.6 Flash** | 100 geçerli çağrı, dördüncü konsensüs sırası, 1.96s medyan, geniş giriş modaliteleri |
| Açık ağırlıklı çoklu modalli ileri düzey | **Kimi K3** | 97 geçerli çağrı, 44 ideal araç, Sonnet ile 86% araç uyuşması |
| En dengeli Claude benzeri değer genelcisi | **MiniMax M3** | Görüntü/video, 1M bağlam, 23B aktif, iyi gecikme ve gözlemlenen maliyet |
| Derli toplu ABD açık ağırlıklı metin/kodlama planlayıcısı | **Poolside Laguna XS 2.1** | 33B/3B aktif, 1.15s medyan, $0.073 yeniden çalıştırma, yerel kuantalamalar |
| Altyapı ölçeğinde açık ağırlıklı görüntü | **GLM-5.2 Vision NVFP4** | Gerçek, yayımlanmış bir görüntü eklemi, ama 4–8 B200 GPU gerektiriyor ve burada puanlanmadı |
| Ses yetenekli ön izleme rotası | **Inkling Small** | 276B toplam / 12B aktif MoE ayak iziyle metin, görüntü ve ses; ağırlıklar bekliyor |
| İki turda yeniden test edilecek yüksek hacimli rota | **GPT-5.6 Luna** | Çok düşük liste fiyatı; temkinli gözlem dışlandığında doğrudan eylemler sıklıkla mantıklıydı |
| Tek RTX 5090, özel ve çevrimdışı | **Qwen 3.6 27B kuantalanmış** | Yoğun 27B, çoklu modalli, pratik 32GB sınıfı yerel konuşlandırma |

Son satır vurgulanmayı hak ediyor. **Qwen 3.6 27B, tüketici RTX 5090 kutusunda çalıştırmak için bu setin hâlâ en iyi modeli.** Bu yeni Qwen sonucu OpenRouter kullandı, yerel GPU'muzu değil, dolayısıyla gecikmesi bir donanım karşılaştırması değil. Donanım önerisi ayrıca önceki [yerel Qwen 3.6 27B NVFP4 planlayıcı çalıştırmamıza](/blog/qwen36-27b-nvfp4-planner-benchmark/) dayanıyor; orada model yerel yapılandırılmış araçlarla 1.76 saniyelik medyana ulaşmıştı.

Model mükemmel değil. Barındırılan tam takım satırında dokuz şema geçersiz çağrı var ve 27B yoğun bir model, 32GB'lık GPU'da KV önbelleği ve eşzamanlılık için kullanışlı yer bırakmak adına BF16 yerine 4-bit sınıfı bir kuantalama gerektiriyor. Ama bu tablodaki 284B–2.8T MoE'lerin hiçbiri gerçekçi bir tek kart alternatifi değil. Qwen, barındırılan ileri düzey kaliteden kısmen vazgeçip karşılığında gizlilik, çevrimdışı kullanılabilirlik, öngörülebilir marjinal maliyet, çoklu modalite ve bir bireyin gerçekten sahip olabileceği bir konuşlandırma veriyor.

## Sonuç

Bu kıyaslama tek bir evrensel kazanan üretmiyor. Çok daha ilginç bir harita üretiyor.

DeepSeek V4 Flash ve Tencent HY3 referanssız ilk eylem konsensüsünde önde, ama test edilen rotaları yalnızca metin odaklı. Claude Sonnet 5, en yüksek gözlemlenen yeniden çalıştırma maliyetiyle ideal-araç lideri olarak kalıyor. Gemini 3.6 Flash, kusursuz 100 çağrılık geçerlilik satırı ve geniş çoklu modaliteyle dördüncü. GLM-5.2 beşinci, birebir ideal eylemlerde lider ve Baseten'ın yayımlanan Vision NVFP4 ekleminden büyük bir ekosistem avantajı kazanıyor. Kimi K3, dağıtım davranışında Sonnet'e, Çin'in ileri düzey yakınsamasını somutlaştıracak kadar yakın, gerçi daha yavaş ve liste fiyatında ucuz değil. MiniMax M3, en dengeli Claude benzeri çoklu modalli değer genelcimiz olarak kalıyor.

GPT-5.6'nın temkinli önce-ağaç davranışı, geniş bir yetenek sonucu çıkarmadan önce adil bir iki turluk test gerektiriyor. Bu diplomatik bir dolgu değil: GPT-5.6 ampirik çok adımlı kullanımımızda çok iyi performans gösteriyor ve OpenAI, akıl yürütme modellerinin zekâ ve performansını iyileştirmek için Chat Completions yerine Responses API'yi açıkça öneriyor. İlk eylem sonucu, test edilmeye değer bir test çatısı-politika uyumsuzluğunu işaret ediyor, model ailesi hakkında bir hüküm değil.

Jeopolitik sonuç da aynı derecede hassas olmalı. **Amerikan ve Çinli açık ağırlık ekosistemleri birbirine yaklaşıyor**, çünkü Laguna XS artık 33B/3B aktif, $0.073'lük bir metin planlayıcısı olarak yedinci sırada ve Inkling çoklu modalli genişlik sağlıyor. Çin ekosistemi bu belirli planlayıcı tablosunda hâlâ önde ve daha güçlü açık ağırlıklı çoklu modalli ileri düzeye sahip. Aynı anda, **Çinli laboratuvarlar ileri düzey model farkını kapatıyor**: Kimi K3 Sonnet'in eylem güvenilirliğine yaklaşıyor; GLM, DeepSeek ve Tencent güçlü planlamayı dramatik şekilde ucuzlatıyor. Gemini'nin mükemmel dördüncülük satırı ve Grok'un yüksek araç ailesi konsensüsü, kapalı ABD alanının yerinde saymadığını gösteriyor.

Barındırılan bir sistem için modalite, gecikme, önbellek davranışı ve araç güvenilirliğine göre seçin — milliyete veya tek bir kıyaslama sayısına değil. Bir tüketici iş istasyonu için cevap daha basit: **Qwen 3.6 27B, tek bir RTX 5090 için burada hâlâ en ikna edici model.** En büyük ya da en yüksek puanlı rota değil. Yetenek, modalite, sahiplik ve donanım gereksinimlerinin, insanların gerçekten bir masanın altına koyabileceği bir makinede buluştuğu model o.

## Ham sonuçlar

Commit'lenmiş sonuç dizinleri şunlar:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Türetilen referanssız sıralama, jeton toplamları, gecikme yüzdelikleri ve maliyet toplamları şurada kayıtlı:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Bu dosyalarda istek gövdeleri veya API anahtarları saklanmıyor.

Tags: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain
