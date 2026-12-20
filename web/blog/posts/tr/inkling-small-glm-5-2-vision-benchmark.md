---
title: >
  Bir açık modele göz vermenin iki yolu: Inkling Small ve GLM-5.2 Vision karşılaştırması
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Aynı dondurulmuş WebBrain UI-vizyon probunu OpenRouter'da Thinking Machines Inkling Small'a ve RunPod'da dört RTX PRO 6000 Blackwell GPU üzerinde çalışan tam bir GLM-5.2 Vision hibritine karşı çalıştırdık.
excerpt: >
  Her iki model de 12 hedef metnin tamamını okudu ve gerçek oturum açma engelini buldu. Inkling Small odak ve hata durumu ipuçlarında daha hızlı ve daha doğruydu; kendi barındırılan GLM-5.2 türevi, üçüncü taraf bir vizyon eklemisinin metin öncelikli 744B sınıfı bir omurgayı ekran görüntülerinde gerçekten kullanışlı hale getirebileceğini kanıtladı.
titleTag: >
  Inkling Small vs GLM-5.2 Vision UI kıyaslaması - WebBrain Blogu
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: aynı dondurulmuş UI testi
ogDescription: >
  Yerleşik çoklu modallik açık bir vizyon eklemisiyle buluşuyor: tek ekran görüntüsü, tek dondurulmuş istem, OpenRouter'a karşı dört RTX PRO 6000 Blackwell GPU.
twitterTitle: >
  Aynı UI ekran görüntüsünde Inkling Small vs GLM-5.2 Vision
twitterDescription: >
  İkisi de görünen metinlerde 12/12 yaptı. Inkling görsel durum ayrıntılarını kazandı; GLM'in üçüncü taraf vizyon eklemisi yine de temel tarayıcı ajanı testini geçti.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Bu, çoklu modalliğe giden iki çok farklı yolun karşılaştırması.** Thinking Machines, Inkling Small'u yerleşik bir metin-görüntü-ses modeli olarak eğitti: 12B aktif parametreli 276B'lik bir MoE. Orijinal GLM-5.2 sürümü yalnızca metin odaklıydı, ancak açık ağırlıklar Baseten'in Kimi K2.6'nın MoonViT vizyon kulesini küçük eğitilmiş bir projeksiyon katmanı üzerinden eklemesine izin verdi; topluluk checkpoint'i ardından modelin tamamını dört 96 GB RTX PRO 6000 Blackwell GPU'da sunulabilecek kadar sıkıştırdı. İkisine de birebir aynı Google oturum açma ekran görüntüsünü, sistem istemini, kullanıcı mesajını, sıcaklığı ve çıktı sınırını gönderdik. İkisi de sayfayı okudu. Inkling Small daha iyi bir tarayıcı durumu tarifi üretti; GLM-5.2 Vision ise ekosistem açısından en sonuç doğurucu olanı başardı: açık eklemisi gerçekten çalışıyor.
---

## Kısa hali

Ekran görüntüsü on iki hedef metin içeren bir Google şifre doğrulaması, bir hesap çipi, boş bir şifre alanı, kırmızı bir doğrulama kenarlığı, kırmızı bir uyarı simgesi, etkin görünen bir `Next` düğmesi ve hesap çipini eyleme geçirilebilir kılan küçük bir ok içeriyor.

Her iki model de:

- e-posta adresi dahil **12/12 hedef metnin** tamamını okudu;
- sayfanın amacını belirledi;
- tam `Enter a password` doğrulama mesajını okudu;
- uyarı simgesini tanıdı;
- boş şifrenin gerçek engel olduğunu çıkardı;
- uydurma görünen metin üretmedi;
- hesap çipinin açılır menü sunusunu kaçırdı; ve
- her biri en az bir anlamlı ayrıntıyı kaçırmışken `Unknowns: None` yanıtını verdi.

Inkling Small kalan görsel durumda daha iyiydi. Kırmızı giriş kenarlığını bildirdi ve şifre alanını doğru şekilde odakta saydı. GLM kenarlığı atladı ve alanı odakta değil olarak işaretledi. Inkling ayrıca test edilen barındırılan yolda çok daha erken döndü.

| Donmuş ekran görüntüsü metriği | Inkling Small | GLM-5.2 Vision hibriti |
| --- | --- | --- |
| Görünen metinler | **12 / 12** | **12 / 12** |
| E-posta OCR | Doğru | Doğru |
| Hesap çipi açılır menü olarak tanındı mı | Kaçırıldı | Kaçırıldı; e-posta alanı dedi |
| Şifre değeri | Doğru şekilde boş | Doğru şekilde boş |
| Şifre odak durumu | **Doğru** | Yanlış |
| Kırmızı hata durumu | **Kenarlık + simge + tam metin** | Simge + tam metin; kenarlık kaçırıldı |
| Gerçek engel | Doğru | Doğru |
| Uydurma görünen metin | 0 | 0 |
| Dürüst belirsizlik | Başarısız: `None` | Başarısız: `None` |
| İlk token'a kadar süre | **3.60s** | 15.64s |
| Toplam yanıt süresi | **5.13s** | 21.63s |

Bu, bu test düzeneğinde bir Inkling Small galibiyeti. Evrensel bir vizyon sıralaması değil ve gecikme sütunu özellikle kıyaslanamaz: Inkling sağlayıcı yönetimli bir OpenRouter yolunda çalıştı, GLM ise tek seferlik özel RunPod dağıtımımızda çalıştı. Faydalı sonuç yetenek şeklidir, yapay bir barındırılan-kendi-barındırılan hız tacı değil.

## Aslında neyi test ettik

### Inkling Small: yerleşik çoklu modallik

[Thinking Machines Inkling Small'u şöyle tanımlıyor](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small): **276B toplam, 12B aktif MoE**; 975B'lik Inkling'e benzer bir tarifle ve aynı ölçeklenebilir eğitim-sonrası yığınıyla eğitilmiş. Resmî ön izleme metin, vizyon ve ses görevleri için sonuçlar raporluyor. Daha geniş Inkling mimarisi, alışıldık uzman-kule anlamında kodlayıcısız: görüntü yamaları ve ses temsilcileri, bitmiş bir metin modeline eklenmek yerine paylaşılan bir otoregresif modele giriyor.

Birebir şu OpenRouter model id'sini test ettik:

```text
thinkingmachines/inkling-small
```

[OpenRouter yolu listeliyordu](https://openrouter.ai/thinkingmachines/inkling-small): 276B toplam / 12B aktif parametre ve 524K bağlam penceresiyle. Bu barındırılan bir yol testiydi; kendi barındırılan bir ağırlık dağıtımı değildi.

### GLM-5.2 Vision: eğitim sonrası birleştirilen açık bileşenler

GLM'in yolu mimari olarak neredeyse tam tersi.

[Baseten'ın GLM-5.2-Vision sürümü](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) **744B toplam / 40B aktif GLM-5.2 metin omurgasıyla** başlıyor, onu donduruyor, Kimi K2.6'nın 27 katmanlı MoonViT vizyon kulesini donduruyor ve aralarında yalnızca **49.5M parametreli bir PatchMerger projeksiyon katmanı** eğitiyor. Sonuç, yukarı akıştaki Z.ai GLM-5.2 checkpoint'i yalnızca metin olduğu halde görüntü kabul ediyor.

Önce o saf NVFP4 sürümünü kullanmayı denedik. Doğrulanmış 256K dağıtımı dört B200 GPU gerektiriyor ve tam FP8 derlemesi sekiz B200 ya da sekiz H200 istiyor. Testi çalıştırdığımızda bu topoloji bize mevcut değildi.

Onun yerine yayımlanmış topluluk checkpoint'ini kullandık:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Model kartı](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) tüm 256 uzmanı yerinde tutan tam 753B'lik montajı anlatıyor. Katman başına en yüksek öncelikli 64 uzmanı NVFP4'te, kalan 192 uzmanı özel bir NF3 biçiminde, uzman olmayan katmanları ise MXFP8 olarak sunulan BF16'da saklıyor. Checkpoint yaklaşık 342 GB ve 96 GB'lık SM120 GPU'lar için doğrulanmış dört kartlık bir tarife sahip.

Bu ayrım açıkça söylenecek kadar önemli:

> Sonucumuz **topluluk MXFP8 + NVFP4 + NF3 hibriti** için, Baseten'ın resmî saf-NVFP4 checkpoint'i için değil.

Vizyon kulesi ve projeksiyon katmanı Baseten sürümünden geliyor, ancak metin ağırlığı sayısallaştırması ve sunma çalışma zamanı farklı. Daha sonraki saf-NVFP4 bir B200 çalışması farklı gecikme ve potansiyel olarak farklı yanıtlar üretebilir.

## Donmuş prob

`test/vision-probe.mjs` dosyasını ve önceki vizyon turlarımızdaki birebir test düzeneğini yeniden kullandık:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

İstem altı kısa bölümü dayatıyor:

1. sayfanın amacı;
2. tam görünen metinler;
3. girişler ve değer/odak/devre dışı durumları;
4. hatalar ve katmanlar gibi durum sinyalleri;
5. engeller; ve
6. dürüst bilinmeyenler.

Her iki istek de şunları kullandı:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Bu, MMMU, CharXiv veya tam bir bilgisayar kullanımı kıyaslamasından daha dar. Bu setlerin sormadığı bir ürün sorusu soruyor: **model tek bir tarayıcı ekran görüntüsünü, bir planlama ajanının ihtiyaç duyduğu veciz, birebir durum tarifine çevirebilir mi?**

## İki yanıt

Inkling Small'ın kritik satırları şunlardı:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Önemli görsel-durum zinciri budur: boş değer, odak, kırmızı kenarlık, uyarı simgesi, tam mesaj, engel.

GLM-5.2 Vision şunu yazdı:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM anlamsal durumu yakaladı ama iki görsel ayrıntıyı kaçırdı. Giriş etkin yüzen etiket ve kırmızı odak/hata çerçevesiyle gösteriliyor, dolayısıyla `focused: no` yanlış bir karar. Yanıt kırmızı kenarlığı da tamamen atladı. Bununla birlikte `Next` gözlemi yararlıydı: düğme görsel olarak etkin, ama şifre boşken ona tıklamak ilerleme kaydedemez.

Hiçbir model hesap tanımlayıcısını bir açılır menü olarak anlamadı. Inkling ona hesap hapı dedi; GLM e-posta alanı dedi. İkisi de `esokullu@gmail.com` adresini kusursuz okudu, ama küçük aşağı oku eyleme geçirilebilir bir sunuma dönüştüremediler. Bir tarayıcı ajanı için OCR ve sunum tanıma ayrı yeteneklerdir. Etiketi okumak, planlayıcıya ona tıklamanın hesap seçimini açtığını söylemez.

## GLM'in kısmi kaçağı yine de gerçek bir kazanç

Bunu kolayca “Inkling 5.1 saniyeye karşı 21.6 saniyeyle kazandı”ya indirgeyebilirdik. İşin ilginç kısmı kaçırılmış olur.

Inkling Small görüntüleri anlamak için eğitildi. GLM-5.2 eğitilmedi. Vizyon yeteneği, bağımsız yayımlanmış birkaç bileşenin birleştirilebilmesi sayesinde var:

1. Z.ai, GLM-5.2 metin ağırlıklarını yayımladı.
2. Moonshot, Kimi K2.6 ile güçlü bir MoonViT vizyon kulesi yayımladı.
3. Baseten, iki donmuş modeli birbirine bağlayan küçük bir projeksiyon katmanı eğitti ve yayımladı.
4. Bir topluluk sorumlusu modelin tamamını dört GPU'lu bir hibrit checkpoint'e yeniden paketledi ve özel çalışma zamanını sağladı.

Nihai sistem, ilk donmuş WebBrain probunda her metni okudu, doğrulama hatasını yorumladı ve doğru engeli belirledi. Bunu devasa dil omurgası ile vizyon kodlayıcısını birlikte yeniden eğitmeden yaptı.

Bu, açık ağırlıkların salt bir indirme kutusu değil, bir ekosistem özelliği olduğuna dair güçlü bir argüman. Orijinal GLM-5.2 OpenRouter yolu metne dayalı kalıyor, ancak türevi dağıtmaya istekli işletmeciler için model ailesi artık pratikte metinle sınırlı değil. Aynı genel yol, bir gün DeepSeek veya Tencent'ın yalnızca-metin sürümlerine de yararlı bir vizyon kazandırabilir, gerçi “bir kule ekle ve bir projeksiyon eğit” kalite garantisi değil. Uyumlandırma, tokenizasyon, veri, projeksiyon eğitimi, çıkarım çekirdekleri ve değerlendirme hâlâ önemli.

## Inkling Small neyi gösteriyor

Inkling Small daha temiz ürün sonucu.

GLM'in aktif parametre sayısının yarısından azına ve toplam parametre sayısının yaklaşık üçte birine sahip, yine de bu sayfada daha güçlü görsel-durum okumasını korudu. Bu, küçüğün büyüğü yendiğini kanıtlamaz; çoklu modal eğitim yolu farklı olduğunda parametre sayısının neden kötü bir vekil gösterge olduğunu gösterir. Yerleşik görüntü eğitimi, Inkling'e odak ve renkle kodlanmış doğrulama ipuçlarında bu özel GLM eklemesinden daha iyi bir okuma sağladı.

Bu aynı zamanda Amerikan açık ağırlık hikâyesini güçlendiriyor. Poolside'ın yakın tarihli Laguna sürümleri, ABD'nin açık modellerini ucuz metin planlamasında çok daha inanılır kıldı. Thinking Machines artık çok daha geniş bir genelci düzeyde yerleşik görüntü ve ses yeteneği ekliyor. Inkling Small tüketici donanımı standartlarına göre hâlâ devasa, ama 12B aktif anlamlı bir sunma hedefi ve resmî kıyaslama tablosu onu birçok akıl yürütme ve çoklu modal değerlendirmede tam Inkling'e şaşırtıcı derecede yakın konumlandırıyor.

Yine de çekinceler var. Barındırılan ön izleme yolunu test ettik, yerel ağırlıkları değil. Tek bir ekran görüntüsü OCR sağlamlığını, grafik akıl yürütmeyi, çok dilli arayüz performansını veya görüntü kırpmalarda davranışı kanıtlayamaz. Model ayrıca hesap okunu kaçırdı ve istemin belirsizlik talimatında başarısız oldu.

## GLM çalışmasından dağıtım notları

Kendi-barındırılan taraf tek komutluk yönetimli bir uç nokta değildi. **RunPod Secure Cloud** üzerinde, her biri 96 GB olan dört NVIDIA RTX PRO 6000 Blackwell Server Edition GPU ile dağıtım yaptık.

İlk açılış şunları içeriyordu:

- 213 checkpoint dosyasının indirilmesi, yaklaşık 342 GB;
- checkpoint deposundan küçük `glm52_vision` eklentisinin kurulması;
- GPU başına yaklaşık 84.93 GiB ağırlık yüklenmesi;
- 250K azami model uzunluğunda 508,955 token'lık bir FP8 KV havuzu oluşturulması; ve
- özel NF3, MXFP8, seyrek dikkat ve kolektif çekirdeklerin derlenip ısıtılması.

Yayıncının önceden derlenmiş GHCR vizyon imajı çalışmamız sırasında anonim çekmeleri reddetti. Bu yüzden herkese açık `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` taban çalışma zamanını kullandık ve Pod içinde deponun vizyon eklentisini kurduk. Uç nokta sağlıklı hale geldiğinde standart bir OpenAI uyumlu `/v1/chat/completions` API'si sundu.

Sonucu yerel olarak kaydettik, GPU iş yükünü durdurduk ve kıyaslama Pod'unu ile 500 GB'lık birimini sildik. Bu tek seferlik özel bir dağıtımdı, bu yüzden kurulum faturasını kasıtlı olarak kıyaslanabilir bir istek-başına model fiyatı gibi sunmuyoruz.

## Tekrarlayan başarısızlık: kendinden emin tamlık

İki yanıt da şöyle bitti:

```text
6) Unknowns: None.
```

Ama hiçbir yanıt tam değildi. İkisi de e-posta çipinin okunu kaçırdı ve GLM ayrıca kırmızı kenarlığı ve odak durumunu atladı. WebBrain'ın vizyon istemi tam bu yüzden bilinmeyenleri soruyor: bir planlama ajanı bir görsel yorumun ne zaman belirsiz olduğunu bilmeli.

Modeller bunun yerine `Unknowns`'ı kapatılacak bir kutu gibi ele aldı. Bu davranış basit bir OCR kaçırmasından daha tehlikeli, çünkü sonraki planlayıcıya DOM'u veya erişilebilirlik ağacını çapraz kontrol etmesi için hiçbir gerekçe vermiyor. Üretimde bir ajan bu yüzden görseli yapılandırılmış sayfa okumalarıyla birleştirmeye devam etmeli, kendinden emin bir ekran görüntüsü altyazısını doğruluk kaynağı saymamalı.

## Karar

**Bu donmuş ekran görüntüsünde Inkling Small kazanıyor.** GLM'in kusursuz görünen-metin hatırlamasına ayak uydurdu, hata sunumunun daha fazlasını yakaladı, odak durumunu doğru bildi ve test ettiğimiz yolda çok daha hızlı döndü.

**GLM-5.2 Vision sonuç doğurucu testi yine de geçiyor.** Üçüncü taraf bir açık türev, metin öncelikli 744B sınıfı bir omurgaya işleyen bir ekran görüntüsü anlama kazandırdı. Topluluk hibriti burada Inkling Small kadar görsel olarak hassas değildi, ama bir tarayıcı planlayıcısına yardım edecek kadar doğruydu: tam metin, doğru sayfa amacı, doğru hata, doğru engel, uydurma etiket yok.

Daha geniş sonuç, açık model ekosisteminin iki tarafı için de cesaret verici. Amerikan sürümleri gerçekten rekabetçi ve yerleşik çoklu modal hale geliyor. Çin'in açık omurgaları, orijinal API yollarının sunmadığı yetenekler için platform olabilecek kadar güçlü — ve kadar açık — hale geliyor. Makas daralıyor ama yol önemli: yerleşik çoklu modal eğitim bugün daha iyi yanıtı üretti; açık bileşim şaşırtıcı yanıtı mümkün kılanın ta kendisiydi.

Ham artefaktlar:

- [Inkling Small sonucu](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Inkling Small değerlendirmesi](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [GLM-5.2 Vision sonucu](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [GLM-5.2 Vision değerlendirmesi](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [GLM-5.2 Vision dağıtım kaydı](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Yöntem sınırı.</strong> Tek bir ekran görüntüsü bir probdur, genel bir vizyon kıyaslaması değil. Faydalıdır çünkü test düzeneği aynı anda tam OCR, form durumu, renkle kodlanmış doğrulama, anlamsal engeller ve küçük bir eyleme geçirilebilir oku sınar. Başka bir sayfa dar bir sıralamayı tersine çevirebilir. Sonuç yönlendirme ve takip testlerini destekler; evrensel bir çoklu modal hiyerarşi kurmaz.
</div>
