---
title: >
  Jev ve SafeSocial, WebBrain 36.8.0 ile geliyor
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0, isteğe bağlı hızlı tarayıcı kararları için Jev'i ve kendi geliştirdiğimiz 13.6 MB'lık yerel Instagram görüntü sınıflandırıcısı SafeSocial'ı ekliyor. Sonuçlarımız bilinçli olarak karışık: Jev iş yüklerimizi hızlandırmadı, buna karşılık çok daha küçük olan SafeSocial modeli kendi dar işi için iyi çalışıyor.
excerpt: >
  WebBrain 36.8.0 birbirinden çok farklı iki küçük model özelliği ekliyor. Jev, testlerimizde anlamlı bir hız artışı sağlamayan, sınıflandırıcı artı LLM tabanlı bir tarayıcı sidecar'ı. SafeSocial ise anlık Instagram filtrelemede şaşırtıcı derecede iyi çalışan, kendi geliştirdiğimiz ve kamuya açık 13.6 MB'lık yerel sınıflandırıcımız.
titleTag: >
  Jev ve SafeSocial, WebBrain 36.8.0'da - WebBrain Blogu
ogTitle: >
  Jev ve SafeSocial, WebBrain 36.8.0 ile geliyor
ogDescription: >
  İki küçük model eklentisi, iki çok farklı sonuç: Jev tarayıcı ajanı iş yüklerimizi hızlandırmadı, SafeSocial ise kompakt bir yerel Instagram filtresini pratik hale getiriyor.
twitterTitle: >
  Jev ve SafeSocial, WebBrain 36.8.0'da
twitterDescription: >
  Jev bir sınıflandırıcı artı LLM sidecar'ı. SafeSocial 13.6 MB'lık yerel bir Instagram görüntü sınıflandırıcısı. İkisini de yayımladık ve performans hikâyesi aynı değil.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0, ikisi de daha büyük bir sistemi odakta tutmak için küçük bir model kullanan iki isteğe bağlı özellik sunuyor: **Jev** bir tarayıcı işlemi seçmeye yardımcı olurken **SafeSocial** Instagram görüntülerini cihazınızda sınıflandırıyor. Kulağa aynı fikrin varyasyonları gibi geliyorlar. Pratikte bize faydalı bir ders verdiler: soru dar olduğunda küçük bir model mükemmel olabilir, ama genel bir tarayıcı döngüsüne bir tane eklemek döngüyü otomatik olarak hızlandırmaz.
---

## İki küçük model, iki çok farklı iş

36.8.0'ın manşetini özetlemek kolay: **Jev ve SafeSocial artık WebBrain'de kullanıma hazır.** Daha ilgi çekici hikâye, neredeyse birbirinin zıddı sorunları çözmeleri.

Jev, ana tarayıcı ajanının yanında durur. Sayfanın sınırlı, yapılandırılmış bir görünümüne bakar ve desteklenen bir sonraki işlemi sınıflandırabilir: click, fill, select, check, scroll, wait veya olası bir tamamlama. Daha büyük model; akıl yürütme, görsel girdi, desteklenmeyen kontroller, metin üretimi ve doğrulama için kullanılabilmeye devam eder. Diğer bir deyişle Jev yedek bir beyin değildir. Bir beynin etrafında hızlı bir karar katmanıdır.

SafeSocial çok daha dardır. Bir Instagram görüntüsüne veya video kapak görseline bakar ve küçük bir sınıf sorusu kümesini yanıtlar: bu romantizm ve kıskançlık mı, lüks ve statü mü, seyahat ve yaşam tarzı mı, sosyal FOMO mu, yoksa seçilmiş başka bir sosyal karşılaştırma kategorisi mi? Skor yapılandırılmış eşiği aştığında WebBrain, görüntüyü göstermeye karar vermeden önce bulanıklaştırabilir, gizleyebilir, karartabilir veya uyarabilir.

Bu fark önemli. Bir sınıflandırıcı, karar sınırı netse tüm görevi anlamak zorunda değildir. Bir tarayıcı ajanı genellikle mecburdur.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev, esprili bir karşılaştırma memesinde kendisinden çok daha büyük bir transformer sınıflandırıcının yanında dururken" loading="lazy">
  <figcaption>Bazen küçük sınıflandırıcı tam da doğru araçtır. Bazen sayfa hâlâ bir tarayıcı ajanı sorunudur.</figcaption>
</figure>

## Jev: bir sınıflandırıcı artı bir LLM

Jev entegrasyonumuzu düşünmenin en basit yolu **sınıflandırıcı + LLM**.

Tarayıcı durumu, gözlemlenen kontrollerin kompakt bir envanterine dönüştürülür. Jev bir sonraki işlemi ve gerektiğinde o envanterden hedef kontrolü sınıflandırır. Seçilen işlem bir alanı doldurmaksa, bir dil modeli metin değerini yine de hazırlar. Sayfa görsel anlama, bir iframe, bir canvas, bir dosya yükleme, rastgele bir klavye widget'ı veya desteklenen kümenin dışında bir eylem gerektiriyorsa WebBrain ana modele geri düşer. Seçilen bir hedef ayrıca gözlemlenen belge durumuna bağlanır ve çalıştırmadan önce tekrar kontrol edilir.

Bu düzen bir sebeple caziptir: tarayıcı adımlarının çoğu uçsuz bucaksız yazı değildir. Kararlı bir sayfada "bu görünen butona tıkla" sorusu, "tüm tarayıcı transkripti, araç şeması ve ekran görüntüsü üzerinde akıl yürüt, sonra geçerli bir araç çağrısı üret" sorusundan çok daha küçüktür. Bir uzman, o küçük soruyu daha küçük bir çıktı uzayıyla yanıtlayabilir.

Ama sidecar kendi varlığının maliyetini ödemek zorunda. WebBrain yine de sayfayı gözlemlemek, sınırlı durumu kurmak, Jev isteğini yapmak, sonucu doğrulamak ve ana modele ihtiyaç olup olmadığına karar vermek zorunda. Sık sayfa değiştiren, ekran görüntüsü isteyen, doğrulamaya ihtiyaç duyan veya ana modele geri düşen bir iş akışında bu ek adımlar baskın hale gelebilir.

## Dürüst performans sonucu

Burada deneyimimiz, topluluktaki Jev entegrasyonları çevresindeki coşkudan ayrışıyor.

[Browser Use Jev Ultrafast projesi](https://github.com/browser-use/jev-ultrafast), küçük eşleştirilmiş bir Google Flights karşılaştırmasında medyan görev süresinde %25 düşüş bildiriyor: 9.450 saniyeden 7.092 saniyeye. Ayrıca tarayıcı protokolü çağrılarında büyük bir azalma bildiriyor: 1,092 medyan değerden 101'e. [Performans notları](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) sınırlar konusunda alışılmadık derecede net: altı dönüşümlü çalışma, tek görev, tek Chrome profili, üç çift ve bunun geniş bir ajan kıyaslaması olduğuna dair bir iddia yok. [X'teki topluluk tartışması](https://x.com/Layton_Gott/status/2101031818413650111) aynı temel vaadi yakalıyor: Jev, döngü indekslenmiş eylemler ve küçük bir yardımcı model etrafında şekillendiğinde tarayıcı ajanlarını dramatik biçimde hızlandırabilir.

Biz WebBrain'de Jev'den bu performans kazancını almadık.

Bu, Jev'in yavaş olduğuna ya da Browser Use sonucunun yanlış olduğuna dair bir iddia değil. Bu, bizim iş yükümüz ve bizim mimarimiz hakkında bir rapor. WebBrain'de ana model çoğu zaman temiz bir eylem seçiminden fazlasını ele almak zorunda: ekran görüntüleri, sayfa yorumlama, göreve bağlı değerler, güvenlik kapıları, bayat sayfa kurtarma, tamamlanma kanıtı ve dar yapılandırılmış-kontrol yoluna uymayan siteler. Jev, küçük ve desteklenen bir adımı kendinden emin biçimde attığında faydalıdır. Sistem gözlemi zaten finanse etmiş ve hemen ardından hâlâ ana modele ihtiyaç duyuyorsa o kadar faydalı değildir.

Dolayısıyla mevcut 36.8.0 önerisi mütevazı: hızlı bir eylem sidecar'ıyla deneme yapmak istiyorsanız ve elinizde bir TypeSafe yapılandırması varsa Jev'i etkinleştirin, ama onu garanti bir hız çarpanı beklentisiyle açmayın. Kendi görevlerinizi ölçün. Durum gösterimi, geri düşme politikası ve eylem kapsamı geliştikçe sonuç değişebilir.

## SafeSocial: soruya uyan küçük model

SafeSocial'ın performans hikâyesi çok daha dostça, çünkü işi bilinçli olarak küçük.

  Bu bir sohbet sağlayıcısı değil, **isteğe bağlı yerel bir çok etiketli görüntü sınıflandırıcısı**. SafeSocial kendi modelimiz: WebBrain'in sosyal karşılaştırma kullanım senaryosu için tetikleyici sınıflandırıcıyı biz geliştirdik, ardından diğer projeler de kullanabilsin diye [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) üzerinde yayımladık. Etkinleştirmek, Hugging Face'ten bir kez 13.6 MB'lık bir EfficientNet-Lite0 modeli indirir ve onu tarayıcıda tutar. Görüntü sınıflandırması cihazda çalışır. Varsayılan olarak kapalıdır ve yalnızca Instagram görüntüleri ile video kapak görselleri üzerinde işlem yapar.

  Bu, özel bir özellik kontrol noktasından önemli bir ayrım. Tarayıcı entegrasyonu bize ait, ama model bağımsız bir artefakt olarak kullanılabilir. Bir akış filtresi, bir tarayıcı uzantısı, bir toplu analiz aracı veya başka bir yerel-önce deney geliştiriyorsanız, sınıflandırıcıyı denemek için WebBrain arayüzünü yeniden üretmenize gerek yok. [Herkese açık SafeSocial modeli](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) ile başlayın, sonra etiketler, eşikler ve sunum hakkında kendi kararlarınızı verin.

Mevcut kategoriler sosyal karşılaştırma tetikleyicileri etrafında tasarlandı:

- Romantizm ve kıskançlık
- Sosyal FOMO
- Lüks ve statü
- Seyahat ve yaşam tarzı
- Beden ve güzellik karşılaştırması
- Başarı ve zafer
- Popülerlik
- Münhasırlık ve erişim

Sizin için hangi kategorilerin önemli olduğunu siz seçersiniz, skor eşiğini ayarlar ve bir eşleşme olduğunda ne olacağına siz karar verirsiniz. Filtrelenmiş bir görüntü her zaman gösterilebilir. Sınıflandırıcı bir güvenlik garantisi değildir; onun skorları model tahminleridir ve özellik bilinçli olarak deneyseldir.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="İsteğe bağlı yerel Instagram görüntü sınıflandırıcısını, kategorileri ve skor eşiğini gösteren WebBrain SafeSocial ayarları" loading="lazy">
  <figcaption>SafeSocial seçmeli yapılandırılabilir ve tek seferlik model indirmesinden sonra yereldir.</figcaption>
</figure>

Model yalnızca yaklaşık 13.6 MB, ama önemli kısım tek başına dosya boyutu değil. Önemli kısım, modelin küçük bir yanıt uzayı olan bir soruyu, bir görüntü akışınıza girdiği anda sorması. Bir paragraf yazmasına, bir sitede gezinmesine, çok adımlı bir hedefi çıkarmasına veya bir görevin tamamlanıp tamamlanmadığına karar vermesine gerek yok. Hızlı yeterince kullanışlı bir etiket üretmesi gerekiyor.

Bu anlık Instagram kararları için basit sınıflandırıcı elimizde şaşırtıcı derecede etkili oldu. İsteğe bağlı bir özellikten tam olarak böyle bir sonuç istiyoruz: gerekmediğinde yok sayacak kadar küçük, sınıflandırmayı cihazınızda tutacak kadar yerel ve ne yaptığını açıklayacak kadar odaklı.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="SafeSocial ile yumuşatılmış bir görüntü ve bir Show image düğmesi içeren Instagram akışı" loading="lazy">
  <figcaption>SafeSocial seçili bir kategoriyi eşleştirdiğinde görüntü yumuşatılır ve açıkça gösterilebilir.</figcaption>
</figure>

## Kontrast neden faydalı

Jev ve SafeSocial, aynı geniş mühendislik içgüdüsünün iki örneği: dar bir kararı, her şeyi genel amaçlı bir modelden istemek yerine daha küçük bir modele yönlendirmek.

İçgüdü sağlam, ama ekonomi farklı.

SafeSocial için sınıflandırıcı, aksi halde sizin dikkatinizi gerektirecek bir kararın yerini alır. Akışın kenarında, sabit bir etiket kümesiyle ve bir kez indirilecek kadar küçük yerel bir modelle çalışır. Her görüntü için genel bir LLM'i uyandırmaya gerek yoktur.

Jev için sınıflandırıcı daha büyük bir ajan döngüsünün içine yerleştirilir. Ana modelin yükünü azaltabilir, ama ayrıca uzak bir karar, bir durum çıkarma yolu, doğrulama ve geri düşmeler ekler. Bu maliyetler, önlediği akıl yürütme işinden küçük olduğunda kazanır. İş akışı görsel akıl yürütme, sayfa geçişleri veya doğrulama tarafından domine edildiğinde kaybeder ya da sadece başa baş olur.

Bu yüzden "küçük model" tek başına bir performans kategorisi değildir. Doğru sorular şunlardır:

1. Karar sınırı tam olarak nedir?
2. Küçük model ne sıklıkla geri düşme olmadan yanıt verebilir?
3. Girdisini hazırlamanın ve doğrulamanın maliyeti, yerine geçtiği işten daha mı düşük?
4. Emin olmadığında ne olur?

SafeSocial bugün dördüne de net bir yanıta sahip. Jev, daha geniş tarayıcı ajanı iş yükümüz için hâlâ aktif bir deney.

## 36.8.0'da ne beklemeli

İki özellik de isteğe bağlı.

Kendi görevlerinizde sınıflandırıcı-artı-LLM tarayıcı yolunu test etmek istediğinizde Jev'i kullanın. Ana modeli, akıl yürütme, görsel anlama, desteklenmeyen kontroller ve bağımsız tamamlanma kontrolleri gerektiren kısımlardan sorumlu tutmaya devam edin.

Seçili Instagram karşılaştırma temalarına karşı yapılandırılabilir bir tampon istediğinizde SafeSocial'ı kullanın. Kapalı başlar, küçük modelini yalnızca siz hazırladığınızda indirir, yerelde sınıflandırır ve filtrelediği her şeyi göstermenize izin verir.

Bu sürümün daha büyük dersi keyifsiz derecede gösterişsiz: iki özelliği de yayımladık, dürüstçe ölçtük ve iki farklı yanıt aldık. Yol daraldıkça ve tarayıcı döngüsünün daha fazlası yapılandırılmış kararlarla karşılanabildikçe Jev WebBrain için hızlanabilir. SafeSocial, soru yeterince küçük olduğunda basit ve odaklı bir sınıflandırıcının ne kadar uzağa gidebileceğini zaten gösteriyor.

Başlamak için iyi bir yer burası.

Etiketler: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification
