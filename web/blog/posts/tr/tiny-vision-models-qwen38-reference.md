---
title: >
  Küçük Görü Modellerinin Karşılaştırması: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B, WebBrain'in 100 vakalık tarayıcı görüşü kıyaslamasında 74/100 gibi güçlü bir referans belirledi. Onu Qwen 3.5 0.8B ile ve Liquid AI'nin 450M ve 1.6B yerel VLM'leriyle karşılaştırıyor ve zayıf bir kıyaslama puanının hâlâ yararlı bir yedek modeli tanımlayabilmesinin nedenini açıklıyoruz.
excerpt: >
  Qwen 3.8 27B açıkça daha iyi. Şaşırtıcı olan şu ki, Qwen 3.5 0.8B ve küçük LFM2.5-VL modelleri hâlâ yararlı tarayıcı durumunu geri getirebiliyor; özellikle görüş, tüm ajan olmak yerine yerel bir yedek olduğunda.
titleTag: >
  Küçük Görü Modellerinin Karşılaştırması: LFM 2.5 VL vs Qwen 3.5 0.8B - WebBrain Blogu
ogTitle: >
  Küçük Görü Modellerinin Karşılaştırması: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  WebBrain'in katı 100 vakalık görüş kıyaslaması Qwen 3.8 27B'yi açık ara öne çıkarıyor; aynı zamanda 2B altı yerel modellerin bir tarayıcı ajanında nerede hâlâ yer edinebileceğini de gösteriyor.
twitterTitle: >
  Küçük Görü Modellerinin Karşılaştırması: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B 74/100 puan aldı. Qwen 3.5 0.8B 20 puan aldı. Küçük LFM2.5-VL modeller daha düşük puanladı—ancak yedek görüş farklı bir ürün sorunudur.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Küçük görüş modelleri, sınır bir API'nin veya Qwen 3.8 27B gibi güçlü bir yerel modelin yerini tutmaz.** Yeni 100 vakalık kıyaslamamız bunu açıkça gösteriyor. Ayrıca daha yararlı bir şeyi de ortaya koyuyor: görüş, tüm tarayıcı oturumundan sorumlu beyin değil de ara sıra kullanılan yerel bir yedek olduğunda, küçük bir model hâlâ yeterince iyi olabilir.
---

## Sonuca bir bakış

WebBrain'in `inspect_viewport`, ekran görüntüsü araçları ve otomatik ekran görüntüsü yönlendirmesi için kullandığı tam ekran görüntüsü açıklama çağrısı etrafında yeni 100 vakalık bir takım kurduk. [Tam kıyaslama—görseller, değerlendirme ölçütleri, doğrulama ve çalıştırıcı—GitHub'da mevcut](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Vakalar büyük, bariz kontrollerden yoğun tablolara, grafiklere, çok dilli OCR'a, katmanlara, çelişen sinyallere, kapanmaya ve kasıtlı olarak okunamaz metne doğru ilerliyor.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) ana referanstır. Küçük modellerin karşılaştırılacağı sonuç budur; her 27B dağıtımının veya her API'nin aynı sayıyı üreteceği iddiası değil.

| Model | Parametre | Başarılı | Ortalama değerlendirme puanı | Yorum |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Güçlü yerel referans |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Beklenmedik şekilde yetenekli küçük aday |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Daha iyi kısmi kapsama, daha düşük katı geçme oranı |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Çok küçük yedek, genel bir VLM değişimi değil |

Burada gecikmeyi bilinçli olarak karşılaştırmıyoruz. Qwen 3.8 27B, uzak bir GPU'da vLLM üzerinden NVFP4 olarak çalıştı; Qwen 3.5 0.8B, LM Studio üzerinden çalıştı; LFM satırları MLX kullandı. Bunlar farklı makineler, nicelemeler ve çıkarım yığınlarıdır. Kalite karşılaştırması yine de faydalıdır, çünkü her satır aynı 100 görseli, aynı üretim istemini ve aynı deterministik değerlendiriciyi aldı. Hız sayıları kontrollü bir model karşılaştırması olmazdı.

## “Başarılı” ne anlama geliyor

Bu genel bir görüntü açıklama sıralaması değil. Dar ama önemli bir tarayıcı ajanı sözleşmesini test ediyor.

Her 1280×720 görüntü alanı için model altı yapılandırılmış bölüm döndürmek zorunda: sayfa amacı, tam görünen metin, girişler, durum sinyalleri, engelleyiciler ve bilinmeyenler. Değerlendirici ağırlıklı gerçekleri denetler ve kritik hataları işaretler. Akıcı bir cevap, engelleyen modalı kaçırırsa, bir düğmenin tam etiketini değiştirirse, bir durumu yanlış tablo satırıyla ilişkilendirirse veya kasıtlı olarak okunamaz metni kendinden emin biçimde tahmin ederse geçmez.

Bu katılık, ikili geçme oranının yanında ortalama değerlendirme puanının neden önemli olduğunu açıklıyor. LFM2.5-VL-450M yalnızca bir vaka geçti, ancak %21.6'lık ortalama skoru hâlâ faydalı kanıt parçaları çıkardığını gösteriyor. LFM2.5-VL-1.6B'nin ortalama skoru Qwen 3.5 0.8B'den biraz yüksekti, yine de Qwen tam başarı eşiğini daha sık aştı. Qwen'in faydalı gerçekleri tam cevaplarda daha yoğundu; 1.6B LFM ise takım boyunca daha fazla kısmi kredi yaydı.

## Qwen 3.8 27B açık referans

Qwen 3.8 27B 74 vaka geçti ve %93.2 ortalama değerlendirme puanını korudu. Daha önemlisi, takım zorlaştıkça faydalı kaldı: kolay vakalarda %85, temel ve orta düzey vakaların her ikisinde %80, ileri düzey vakalarda %70 ve zorlayıcı son beşte birimde %55.

Tarayıcıyla ilgili birçok kategoriyi süpürdü: panolar, grafikler, veri tabloları, kanban panoları, toast bildirimleri, izin afişleri, sıradan fotoğraflar ve düşük kontrastlı veya kapanmış içerik. Bu genişlik, birincil bir yerel görü modelinin nasıl görünmesi gerektiğidir. Yalnızca büyük metni okumaz; farklı arayüz türlerinde ilişkileri ve durumu korur.

Qwen 3.8 27B'yi yerel olarak çalıştırabiliyorsanız, bu dördü arasında bariz tercih. Yerel donanım, kurulum süresi veya model depolama, ekran görüntülerini cihazda tutmaktan daha önemliyse güçlü bir sınır görü API'si de makul bir tercihtir.

## Qwen 3.5 0.8B sürpriz

Küçük modelin ilginç sonucu Qwen 3.5 0.8B. 100 içinde yirmi geçiş 27B referansının hiç yakınında değil, ama bir milyar parametrenin altındaki bir model için dikkat çekici.

Yeteneği eşit dağılmamıştı. Beş veri tablosu vakasının tümünü, beş fotoğraf anlama vakasından dördünü ve beş harita-ve-seyahat vakasından üçünü geçti. Kimlik doğrulama, ödeme, modallar, izin, e-posta, kanban, çok dilli OCR ve belirsizlik kalibrasyonunda çok daha az güvenilirdi.

Bu profil onu hedefli yönlendirme için bir aday yapıyor, evrensel bir görü arka ucu değil. WebBrain mevcut görevin satır çıkarma, basit bir fotoğraf veya harita olduğunu zaten biliyorsa, 0.8B model şaşırtıcı derecede iyi kanıt sağlayabilir. Görev geçici bir hataya, bir engelleyiciye veya tam küçük arayüz metnine bağlıysa, kıyaslama ona tek başına güvenmemeyi söylüyor.

Qwen 3.5 0.8B'yi henüz WebBrain'in WebGPU yoluna paketlemedik. LM Studio veya vLLM üzerinden sunmak basit, ama tam çok modlu yığınını tarayıcı çalışma zamanına entegre etmek farklı bir mühendislik sorunu. Sonuç, keşfetmeye değer olduğunu düşündürecek kadar güçlü.

## LFM sonuçları bir taban çizgisi, tavan değil

LFM2.5-VL'nin ham sayıları mütevazı. 1.6B model 12 vaka geçti; 450M model bir tane geçti. Daha büyük LFM en çok fotoğraflarda, tablolarda, kanban panolarında ve haritalarda faydalı oldu. 450M checkpoint'i sıklıkla bazı görünen metni veya geniş sayfa durumunu geri getirdi ancak tam sözleşmede başarısız oldu; özellikle tam etiketlerde, engelleyicilerde ve belirsizlikte.

Bu konuda açık olmalıyız. LFM2.5-VL-450M, Qwen 3.8 27B'ye yakın değil ve bu çalıştırma onu sınır bir VLM'in genel değişimi olarak değerlendirmeyi haklı çıkarmıyor.

Bu aynı zamanda LFM hikâyesinin sonu da değil. Liquid AI, hem 450M hem de 1.6B checkpoint'leri için kullanım alanına özel ince ayarı açıkça öneriyor ve gözetimli ince ayar yolları yayımlıyor. Biz hazır modelleri test ettik. Onları henüz WebBrain'in ekran görüntüsü biçimi, kontrol durumları, tam etiket disiplini, engelleyici tespiti veya “tahmin etme” davranışı üzerinde ince ayarlamadık.

Bu, bu sonuçları faydalı bir “önceki fotoğraf” yapıyor. WebBrain'e özel bir eğitim kümesi, bu kıyaslamanın gözler önüne serdiği hataları doğrudan hedefleyebilir. İnce ayar bir garanti değildir ve her iyileşme aynı dışarıda tutulan takımdan sağ çıkmak zorunda kalır; ancak LFM ailesi bu deneyim için alışılmadık şekilde pratiktir, çünkü checkpoint'ler küçüktür ve uyarlamaya açıkça amaçlanmıştır.

## WebBrain neden hâlâ 450M yedeğini sunuyor

WebBrain görü modelinden tüm ajanı çalıştırmasını istemez. Ana planlayıcı yine araçları seçer, geçmiş üzerinde muhakeme eder ve sıradaki adımı belirler. Tarayıcı durumunun çoğu sıklıkla URL'den, sayfa metninden, DOM'dan, erişilebilirlik ağacından ve araç sonuçlarından geri kazanılabilir. Görü, bu kaynaklar eksik kaldığında devreye girer: tuval yüzeyler, grafikler, seçili durumlar, görsel engelleyiciler, bozuk semantik veya önemli bir durum değişikliğinden sonraki ekran görüntüsü.

Bu, yerel görü modelinin nispeten seyrek kullanıldığı anlamına gelir. Görevi, sıradan tarayıcı okuma yolu yeterli olmadığında görsel kanıt eklemektir.

Bu rol için, LFM2.5-VL-450M'in katı kıyaslama skoru zayıf olsa bile üç ürün avantajı var:

- **Tarayıcı içi bir yedek için yeterince küçük.** WebBrain'in ONNX paketi yaklaşık 770 MB ve desteklenen Chromium sistemlerde WebGPU üzerinden çalışıyor.
- **Ekran görüntüleri cihazda kalabilir.** Görsel gözlem, uzak bir görsel yüklemesi gerektirmek yerine seçilen planlayıcı için metin bağlamına dönüşüyor.
- **WebBrain'in çevrimdışı metin yığınıyla aynı aileyi paylaşıyor.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) yerel metin üretimi için LFM2.5 2.6B kullanıyor ve kurulu Wikipedia ile belge dizinlerinden çevrimdışı getirme ile bunu güçlendirebiliyor. 450M görü yan ürünü, bu dayanıklı yerel yığına kompakt bir göz seti sağlıyor.

Çevrimdışı veya bozuk ağ senaryosunda karşılaştırma her zaman “450M ile en iyi API” değildir. “450M ile hiç görü modeli olmaması” olabilir. Kıyaslama, iddialarını dar ve çıktılarını doğrulanmış tutmamızı söylüyor; yedeğin değersiz olduğunu söylemiyor.

## Pratik bir bölünmüş stack

Tercih ettiğimiz mimari modüler kalmaya devam ediyor:

1. Donanımınız varsa ve güçlü, özel bir çok modlu referans istiyorsanız **Qwen 3.8 27B'yi yerel olarak** kullanın.
2. Yönetilen kaliteyi tercih ediyorsanız ve sağlayıcının görsel veri yolunu kabul ediyorsanız bir **sınır görü API'si** kullanın.
3. Veya ucuz bir yalnız-metin planlayıcıyı—örneğin [OpenRouter üzerinden Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark)—WebBrain'in yerel LFM2.5-VL-450M yedeğiyle eşleştirin.

Üçüncü seçeneği küçümsemek kolaydır. Bir tarayıcı ajanı, durumların yalnızca azınlığı piksel incelemesi gerektirirken her planlama turu için görsel yetenekli bir çağrı satın almak zorunda değildir. Ucuz bir metin modeli ana döngüyü çalıştırabilir; yerel yan ürün görsel boşluğu yalnızca gerektiğinde doldurabilir.

WebBrain ayrıca daha büyük modele özel görü yolları üzerinde çalışıyor. [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) ve [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) için deneysel checkpoint'ler Hugging Face sayfamızda mevcut. Bu projeler, güçlü metin-öncelikli modelleri kalıcı olarak ayrı bir küçük açıklama modeline güvenmek yerine ekran görüntülerinde yerli olarak kullanışlı hâle getirmeyi amaçlıyor.

Mevcut Bonsai 27B seçeneği bu karşılaştırmadan ayrıdır. WebBrain'in yerel yığını için bir beta, yalnız-metin yoludur; bu yüzden görü yedeğinin yerini almaz ve bu görü tablosuna ait değildir.

## Özet

Küçük modeller, sınır API'lerinin veya Qwen 3.8 27B gibi yeni bir yerel modelin yerini tutmaz. Öyle olmak zorunda da değildir.

Bu çalıştırmada Qwen 3.8 27B kalitenin bariz tercihi. Qwen 3.5 0.8B en şaşırtıcı küçük model ve daha fazla çalışmayı hak ediyor; özellikle tarayıcı/WebGPU entegrasyonunu pratik hâle getirebilirsek. LFM2.5-VL-1.6B faydalı bir uyarlama hedefi. LFM2.5-VL-450M'in bugünkü katı başarı oranı düşük, ama hâlâ küçük, özel, çevrimdışı kullanılabilir ve WebBrain'in normal sayfa okuma araçları yeterli olmadığında kısmi görsel kanıtı geri getirebilir durumda.

Burada “işe yarıyor” demek budur. 450M'lik bir modelin 27B'lik bir modele dönüşmesi değil, tek şanslı bir açıklamanın onu güvenilir kılması değil. Sistemin pahalı veya ağır görüyü buna ihtiyaç duyan vakalara ayırabilmesi, cihazda kompakt bir yedek tutabilmesi, gözlemlerini tarayıcı-yerli kanıtlarla doğrulayabilmesi ve küçük checkpoint'i zamanla göreve özel ince ayarla iyileştirebilmesi demektir.

Etiketler: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
