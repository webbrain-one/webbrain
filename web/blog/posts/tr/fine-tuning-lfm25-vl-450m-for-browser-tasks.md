---
title: >
  16K'dan 50K Tarayıcı Ekran Görüntüsüne: LFM2.5-VL-450M İnce Ayarı
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  WebBrain'in Liquid AI'nın 450M görü-dil modelini tarayıcı uzmanına dönüştürme hikâyesi: gözden geçirilmiş 16,646 örneklilik ilk veri seti, hedefli 50,000 örneklilik ikinci veri seti, LoRA ve 100 vakalık tutulmuş bir test.
excerpt: >
  Ham 450M modeli WebBrain'in katı tarayıcı sözleşmesinde sıfıra yakın başlıyordu. İki veri turu onu dağıtılan WebGPU paketinde 44/100'e taşıdı — bir 3B LFM çalışmasının üzerinde ve çok daha büyük Qwen ile Gemma modellerinin aynı bandında.
titleTag: >
  Tarayıcı Görevleri için LFM2.5-VL-450M İnce Ayarı - WebBrain Blogu
ogTitle: >
  16K'dan 50K ekran görüntüsüne: WebBrain VL 2 450M'yi inşa etmek
ogDescription: >
  WebBrain'in 450M WebGPU görü modelinin ardındaki veri, LoRA eğitimi, doğrulama, ONNX dışa aktarımı ve tarayıcı kıyaslamasının yeniden üretilebilir anlatısı.
twitterTitle: >
  WebBrain VL 2 450M'nin ardındaki ince ayar hikâyesi
twitterDescription: >
  Temel model: sıfıra yakın katı geçiş. İlk veri seti: 30/100. 50K veri seti: PyTorch'ta 36/100 ve dağıtılan WebGPU paketinde 44/100.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **İlk kıyaslama sonucu faydalı olacak kadar kötüydü.** Hazır LFM2.5-VL-450M tarayıcı durumunun parçalarını kurtarabiliyordu, ama WebBrain'in tam altı bölümlük ekran görüntüsü sözleşmesini neredeyse hiç karşılamıyordu. Modeli küçük tuttuk, bunun yerine veriyi değiştirdik. 20K hedefi etrafında kurulan ilk eğitim turu 16,646 kabul edilen örnek üretti. İkinci tur külliyatı tam 50,000 ekran görüntüsüne genişletti ve kalan hataları hedefledi. Dağıtılan sonuç artık aynı 100 tutulmuş vakanın 44'ünü geçiyor — ve WebGPU ile tarayıcının içinde çalışıyor.
---

## Neden LFM2.5-VL-450M ile başladık?

Görü kalitesini artırmanın bariz yolu daha büyük bir model kullanmaktır. WebBrain'in yerel yedek çözümü için bu cevap eksiktir. Model bir eklentinin içine inmeli, ana tarayıcı iş yükünün yanında yer almalı, ekran görüntülerini cihazda tutmalı ve tüketici WebGPU uygulamalarında çalışmalıdır.

[Liquid AI'nın LFM2.5-VL-450M'i](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) bize kullanışlı bir başlangıç şekli verdi: gerçekten küçük bir multimodal checkpoint, tarayıcı çıkarımı için dışa aktarılabilen bir mimari ve uyarlanmak üzere tasarlanmış bir model ailesi. Ham checkpoint bizim belirli yanıt sözleşmemizde zaten iyi değildi. Deney buydu.

Hedef kasıtlı olarak dardı. 1280×720'lik bir tarayıcı görüntüleme alanı verildiğinde, bir tarayıcı otomasyon ajanı için altı bölüm üret:

1. sayfa amacı ve mevcut görev;
2. tam görünür metin;
3. eyleme geçirilebilir kontroller ve girişler;
4. durum, seçim, yüklenme veya doğrulama sinyalleri;
5. modaller, onay katmanları ve güvenlik zorlukları gibi engelleyiciler;
6. bilinmeyenler, okunamayan metin ve belirsizlik.

Amaç 450M'lik bir modele bilgisayar görüsünün tamamını öğretmek değildi. Onu bu tek üretim çağrısında çok daha iyi hale getirmekti.

## Değişmeyen değerlendirme kapısı

Nihai checkpoint'i seçmeden önce 100 vakalık bir takımı dondurduk. Bu takım kimlik doğrulama ekranları, arama sonuçları, ödeme, doğrulama, modaller, toast mesajları, yüklenme durumları, onay afişleri, panolar, grafikler, tablolar, e-posta, kanban, takvimler, haritalar, fotoğraflar, çok dilli OCR, oklüzyon, güvenlik zorlukları ve belirsizlik kalibrasyonunu kapsıyor.

[Takım GitHub'da herkese açık](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Eğitim ve doğrulama görselleri bu 100 vakayla birebir ve algısal örtüşme açısından kontrol edildi. Kıyaslama yalnızca checkpoint seçiminden sonra çalıştırıldı; eğitim kaybı veya erken durma kahini olarak kullanılmadı.

Bu ayrım önemli. Olmasaydı, “44/100” basitçe modelin yayın testimizi ezberlediği anlamına gelebilirdi.

## Birinci tur: 20K hedefi, 16,646 kabul edilen örnek

İlk külliyat yaklaşık 20K'lık bir tarayıcı-GUI veri seti olarak planlanmıştı. Lisans kontrolleri, tekilleştirme, yapısal doğrulama ve etiket incelemesi sonrasında **16,646 kabul edilen satır** kaldı:

| Kaynak | Kabul edilen satır | Rol |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Geniş web sayfası düzenleri ve metin |
| Farama Foundation MiniWoB++ | 4,592 | Kompakt tarayıcı görevleri ve kontroller |
| docling-project/ScreenParse | 2,493 | Ekran ayrıştırma ve GUI yapısı |
| **Toplam** | **16,646** | İlk dondurulmuş eğitim külliyatı |

Her ekran görüntüsü, WebBrain'in üretim sistem istemi ve altı bölümlük bir öğretmen yanıtıyla eşleştirildi. Yanıt en az görsel kadar önemliydi: bir model bir giriş ekranını tanıyabilir ama etiket uydurursa, engelleyicileri atlayorsa veya zorunlu bölümleri yok sayarsa WebBrain'de yine başarısız olabilir.

Bu ilk LoRA ince ayarı, yayın soyundaki sonucu aynı PyTorch/Transformers değerlendirme yolu altında **0/100 katı geçiş ve 4.17% ortalama rubrikten** **30/100 ve 70.06%**'ya taşıdı. Bu üretim için hazır değildi, ancak küçük tabanın hatırı sayılır göreve özgü kapasiteye sahip olduğunu kanıtladı.

## İkinci tur: faydalı satırları koru, hataları hedefle

50K külliyat birinci turu çöpe atmadı. İncelenen 16,646 örneği elinde tuttu ve **33,354 hedefli tarayıcı-GUI ekran görüntüsü** ekleyerek tam 50,000 benzersiz satır üretti:

| Bileşen | Satır |
| --- | ---: |
| İncelenen birinci tur külliyatı | 16,646 |
| Hedefli tarayıcı-GUI sentetik külliyat | 33,354 |
| **Toplam** | **50,000** |

“Sentetik” burada bir görüntü üretecinin yaklaşık web siteleri boyadığı anlamına gelmiyor. Kontrollü HTML/CSS tarayıcı arayüzleri ürettik ve bunları gerçek bir tarayıcıda ekran görüntüsü olarak render ettik. Bu bize her sahnede bulunan etiketler, durumlar, engelleyiciler, devre dışı kontroller, katmanlar, kontrast ve çok dilli diziler hakkında tam bilgi verdi.

Hedefli karışım, birinci turun ifşa ettiği hata modlarına yoğunlaştı: 8,000 çok dilli OCR örneği, 4,500 form, 3,500 modal ve onay durumu, 3,500 tablo, 2,500 kimlik doğrulama sahnesi, 2,500 yüklenme durumu, 2,500 pano, 2,500 takvim, 1,500 oklüzyon ve kontrast örneği, artı genel tarayıcı gözlemleri.

Öğretmen etiketleri öncelikle `qwen/qwen3.6-35b-a3b` tarafından üretildi; yerel bir Q4 varyantından 366 kabul edilen etiket var. Yapısal ve zeminleme filtreleri hatalı çıktıları reddetti, ancak öğretmen etiketleri hâlâ OCR hataları veya halüsinasyonlar içerebilir; veri seti kartı bunu açıkça söylüyor.

Nihai bölünme **46,879 eğitim satırı ve 3,121 doğrulama satırı** içeriyor; göreve/site göre gruplanmış ve görsel kimliğine göre tekilleştirilmiş.

[50K veri seti Hugging Face'te yayınlandı](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset); satır düzeyi kaynak, bölünme meta verileri, öğretmen tanımlayıcıları ve sızıntı kontrolleri veri seti kartında belgelenmiş.

## Modelin yüzde birinden azını eğitmek

İkinci tur, 24 GB VRAM'e sahip tek bir RTX 4090 üzerinde gözetimli LoRA ince ayarı kullandı:

| Ayar | Değer |
| --- | --- |
| Temel checkpoint | LiquidAI/LFM2.5-VL-450M |
| Toplam parametre | 452,847,616 |
| Eğitilebilir LoRA parametreleri | 4,128,768, yaklaşık 0.91% |
| LoRA yapılandırması | rank 16, alpha 32, dropout 0.05 |
| Etkili batch boyutu | 16 |
| Hassasiyet | BF16 |
| Eğitim süresi | bir epoch, 2,929 adım |
| Tepe VRAM | 23,272 MiB |

Doğrulama kaybı sonuna kadar iyileşmeye devam etti. Deterministik eğitim sonrası değerlendirici 2,500. adımda 0.326301 ve 2,929. adımda 0.324976 ölçtü, bu yüzden erken durmak yerine nihai checkpoint'i seçtik.

Sadece adaptör küçük. Birleştirildiğinde yayınlanan model, tabanıyla aynı 453M parametre sınıfında kalır; eğitim örneği eklemek ağırlıkları değiştirir, parametre sayısını değil.

## İki tur boyunca ne değişti

En temiz soy karşılaştırması aynı PyTorch/Transformers değerlendiricisini kullanır:

| Checkpoint | Eğitim örnekleri | Katı geçişler | Ortalama rubrik | Hatalar |
| --- | ---: | ---: | ---: | ---: |
| Hazır LFM2.5-VL-450M | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

İlk veri turu çarpıcı kazancı üretti. İkinci tur, aynı tutulmuş takımda daha küçük ama gerçek bir iyileşme üretti: altı ek tam geçiş ve 4.93 ortalama rubrik puanı. Bu tanıdık bir ince ayar eğrisidir. Küçük bir model geniş görevi ve çıktı dilbilgisini öğrendikten sonra, daha fazla veri çoğunlukla zor kenar durumları iyileştirir, ilk sıçramayı yeniden yaratmaz.

Önceki [küçük model kıyaslaması](/blog/tiny-vision-models-qwen38-reference/) ham 450M checkpoint'ini MLX üzerinden 1/100 ve 21.6% olarak raporlamıştı. Bu, yukarıdaki yayın soyu PyTorch satırından farklı bir çıkarım ve kod çözme yığınıdır, bu yüzden bir sayıyı diğerinden çıkarmıyoruz. Her iki ölçüm de aynı pratik hikâyeyi anlatıyor: ince ayarsız model, tarayıcıya özel checkpoint'lerin çok gerisindeydi.

## Dağıtılan WebGPU sonucu

Tarayıcı dışa aktarımı çökerse eğitim başarısı yetmez. Adaptörü birleştirdik, modeli ONNX'e dışa aktardık, küçük metin ve GUI detayını korumak için gömme ve görü kodlayıcıyı FP16'da tuttuk ve birleştirilmiş kod çözücüyü simetrik Q4'e niceledik.

Dağıtılan paket gerçek bir Transformers.js/WebGPU duman testini geçti ve bu yayın kapısı sonucunu üretti:

| Dağıtım | Katı geçişler | Ortalama rubrik | Altı bölüm tamamlama | Hatalar |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![webbrain-vl-2, üç Qwen 3.5 boyutu, gemma4-e4b ve lfm-2.5-vl-1.6b için katı geçiş sonuçları](/assets/browser-vision-benchmark-strict-passes.png)

*Dağıtılan WebGPU satırı, genişletilmiş karşılaştırmamızda kullanılan aynı kompakt model kıyaslama sonuçlarıyla gösteriliyor.*

Niceleme normalde daha yüksek kalite vaat etmez. Otoregresif üretim sayısal biçim, çalışma zamanı çekirdekleri ve kod çözme davranışıyla kayabilir ve bu takımda bu kaymalar şans eseri daha fazla katı eşiği aştı. Bir çalışma zamanını checkpoint'in evrensel bir özelliğiymiş gibi göstermek yerine her iki satırı da yayınlıyoruz.

[Birleştirilmiş model](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) ve [WebGPU hazır ONNX paketi](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) Hugging Face'te mevcut.

## 450M uzmanı çok daha büyük modellere karşı

İnce ayarlı 450M model, ham boyutunun öngöremeyeceği bir şey yaptı. Dağıtılan 44/100 sonucu, 39/100 alan Qwen 3.5 2B ve 41/100 alan Gemma 4 E4B ile aynı katı geçiş bandında oturuyor. Qwen ve Gemma daha yüksek ortalama rubrik puanlarını koruyor, bu yüzden doğru iddia görev bazlı eşitliktir, evrensel üstünlük değil.

![webbrain-vl-2, Qwen 3.5, gemma4-e4b ve lfm-2.5-vl-1.6b için performans-parametre saçılım grafiği](/assets/browser-vision-model-size.png)

*X ekseninde parametreler, Y ekseninde katı geçişlerle, tarayıcıya özel 450M modeli sol üstte ayrışıyor. Gemma E4B etkili 4B sınıfında gösteriliyor.*

LFM2.5-VL-3B karşısındaki sonuç daha çarpıcı. 3B MLX çalışması, zorunlu numaralandırılmış altı bölüm sözleşmesini tekrar tekrar yok saydığı için 0/100 katı geçiş ve 7.76% ortalama puanladı. WebBrain V2 bu sözleşmeyi çok daha güvenilir biçimde izledi ve kabaca yedide bir kadar parametreye rağmen 44/100 puanladı.

Bu, 450M'in LFM 3B'den genel olarak daha güçlü bir görü modeli olduğunu **kanıtlamaz**. Ürün mühendisliği için daha kullanışlı bir şeyi kanıtlar: WebBrain'in tam tarayıcı-gözlem istemi ve puanlayıcısı altında, küçük uzman daha büyük hazır checkpoint'ten çok daha etkilidir.

Liquid AI'yı tebrik ederiz. Bir ince ayar, yalnızca temelde var olan kapasite ve uyarlanabilirliği ortaya çıkarabilir. LFM2.5-VL-450M, eklentiyi multi-gigabaytlık bir çıkarım aygıtına dönüştürmeden kullanışlı bir tarayıcı uzmanı inşa etmeye yetecek kadar ikisini de verdi.

## Çok daha az pahalı bir WebBrain yığını

WebBrain, her tur için multimodal bir API'ye ödeme yapmak yerine planlamayı ve görüyü ayırabilir:

1. Ana metin-ve-araç döngüsünü [OpenRouter'da Poolside Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) gibi ucuz bir barındırılan planlayıcı üzerinden çalıştır.
2. Gerçekten piksel isteyen azınlıktaki çağrıları WebGPU üzerinden yerel olarak WebBrain VL 2 450M'e yönlendir.
3. Yüksek etkili gözlemleri DOM, erişilebilirlik ve tarayıcı-yerel durumuyla doğrulamaya devam et.

Ekonomik taraf cazip. Kaydettiğimiz 100 vakalık Laguna S yüksek akıllı planlayıcı tekrarı **$0.0227** bildirdi, ayrı bir GPT-5.6 Luna Pro 100 vakalık planlayıcı tekrarı ise **$0.228** bildirdi — yaklaşık on kat fazla. Bu çalışmalar farklı kıyaslama revizyonları kullandı ve kontrollü bir faturalandırma karşılaştırması gibi ele alınmamalı, ancak kullanılabilir bütçe katmanının ölçeğini gösteriyorlar. OpenRouter fiyatları ve önbellek davranışı da değişebilir.

Model indirmesinden sonra yerel görü tarafı uzak bir görüntü-token faturası eklemez. Bu, WebBrain'i ucuz bir yalnız-metin API ve özel yerel ekran görüntüsü yedeğiyle çalıştırmayı makul kılar; gözlemlenen planlayıcı maliyeti Luna gibi zaten ekonomik bir barındırılan rotaya göre kabaca bir mertebe daha düşüktür ve görsel geri kazanımdan tamamen vazgeçilmez.

Güçlü bir yerel multimodal model çalıştırabiliyorsanız veya bir uç görü API'sini tercih ediyorsanız, bunlar hâlâ mükemmel seçenekler. Nokta şu ki, artık bir tarayıcı ajanına göz vermenin tek tutarlı yolu onlar değil.

## Deneyim bize ne öğretti

Daha fazla parametre güçlü bir genel amaçlı prior'dir. Daha iyi veri güçlü bir ürüne özgü prior'dir.

Hazır 450M model, WebBrain'in ekran görüntüsü sözleşmesi için yeterince iyi değildi. İlk 16,646 kabul edilen örnek ona görevi öğretti. 50K külliyat zor tarayıcı durumlarını genişletti ve tutulmuş sonucu yeniden iyileştirdi. ONNX dışa aktarımı, kullanıcıların gerçekte çalıştıracağı çalışma zamanındaki davranışı korudu — ve bu yayın çalışmasında hafifçe iyileştirdi.

İnce ayarın gücü budur: 450M'i evrensel olarak 4B'ye eşitlemek değil, 450M'i sisteminizin ihtiyaç duyduğu tam işte olağanüstü iyi hale getirmek.

Etiketler: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
