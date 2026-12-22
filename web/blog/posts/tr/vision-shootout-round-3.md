---
title: >
  Tur 3: Xiaomi MiMo V2.5 görüş atışmasına katılıyor — ve "Unknowns: None" kulübüne giriyor
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Tarayıcı ajanları için görüş modellerinin üçüncü tur benchmark'ı. Xiaomi'nin MiMo-V2.5'i — araştırma notlarımızdaki "umut verici" model — aynı Google oturum açma ekranıyla aynı probun başına oturuyor. Güçlü OCR, pahalı görüntü token'ları, kalibre edilmiş belirsizlik yok.
excerpt: >
  Geçen haftaki MiMo spekülasyon yazısının ampirik devamı. Aynı prob, aynı Google oturum açma ekranı, aynı prompt. IQ3_S'deki MiMo, OCR ve durum çıkarımında Qwen 3.6 seviyesini vuruyor — ama kırmızı kenarlık belirsizliğini işaretlemek yerine Nemotron ve Gemma ile "Unknowns: None" yazanlar kulübüne katılıyor. Token maliyeti en pahalı kova ile eşit; gecikme bambaşka bir sınıfta. Ayrıca büyük akıl yürütme modellerinin varsayılan fetch headers zaman aşımına takılmasını engelleyen bir prob yükseltmesi.
titleTag: >
  Tur 3: Xiaomi MiMo V2.5 görüş atışmasına katılıyor — ve "Unknowns: None" kulübüne giriyor - WebBrain Blogu
ogTitle: >
  Tur 3: Xiaomi MiMo V2.5 görüş atışmasına karşı — omni-modal amiral gemisi Qwen 3.6'yı deviriyor mu?
ogDescription: >
  IQ3_S'deki MiMo-V2.5 OCR ve durum çıkarımını kusursuz yapıyor ama Nemotron ve Gemma ile 'Unknowns: None' kulübüne katılıyor. Token maliyeti Qwen 27B-dense ile eşit — en pahalı kova. Spekülasyon yazısı ampirik rakamlarla buluşuyor.
twitterTitle: >
  Tur 3: Xiaomi MiMo V2.5 görüş atışmasına katılıyor
twitterDescription: >
  Güçlü OCR, belirsizlikte zayıf, token'da pahalı. MiMo spekülasyon yazımızın ampirik devamı.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Bir hafta önce [Xiaomi'nin MiMo V2.5'i hakkında bir araştırma notu](/blog/mimo-v25-pro-vs-flash) yazmış ve onu WebBrain için umut verici bir aday olarak nitelendirmiştik — tasarım gereği multimodal, uzun bağlam, güçlü üretici benchmark'ları. Bu yazı ampirik devamı: [tur 2](/blog/vision-shootout-round-2) ile aynı prob, aynı Google oturum açma ekranı, aynı prompt. Spekülasyon çoğu eksende tuttu. Bir tarayıcı ajanın en çok değer verdiği tek eksende MiMo yanlış kulübe girdi.
---

## Kurulum, tekrar

Depodan aynı `test/vision-probe.mjs`, WebBrain'in görüş alt çağrısıyla gelen aynı 6 bölümlü yapılandırılmış altyazı prompt'u, aynı görüntü (odakta şifre alanı, kırmızı hata kenarlığı ve açılır menü oku taşıyan e-posta çipi ile Google oturum açma). MiMo-V2.5, `llama.cpp` (`localhost:8080`) üzerinde **IQ3_S** ile yüklendi — ~3.0 bpw'de toplam 308B parametre; test kutusuna sığan en küçük makul nicelleme. `chat_template_kwargs.enable_thinking: false` VE `think: false` VE `thinking: false` ile çalıştırıldı; MiMo bunlardan birine uydu ve görüş çağrısı sırasında akıl yürütme token'ı üretmedi.

## Bir prob yükseltmesi ara veriş

İlk deneme: `UND_ERR_HEADERS_TIMEOUT`. Node'un `fetch`'i (undici) yanıt başlıkları için en fazla 5 dakika bekleyip sonra vazgeçer. Multimodal ön doldurma yapan 308B-IQ3_S bir model için tek başına prompt-eval bu sınırı aşabilir — sunucu ilk üretilen token gelene kadar başlık yayınlamaz, ilk üretilen token da görüntü gömme artı bellek bant genişliğine takılan bir nicellemede birkaç bin token'lık ön doldurma bitene kadar gelmez.

İki satırlık çözüm: `fetch`'i bırakıp doğrudan varsayılan başlık zaman aşımı olmayan `node:http` kullanmak. Bu arada prob ayrıca akış çıktısı (askıda bir sürece bakmak yerine token'ları geldikçe görürsünüz), ayrı `reasoning_content` yakalama (MiMo ve DeepSeek-R1 ailesi akıl yürütme farklarını görünür çıktıdan ayrı kendi kanallarında yayınlar) ve sunucu sağladığında prompt-eval ile predict token-saniye değerlerini gösteren bir `timings` okuması kazandı. Depodaki prob artık bunların tamamını otomatik hallediyor — bayrak yok, cerrahi yok.

Bu, tur 2 yazısının gelecek iş olarak işaretlediği türden bir şey: *"X davranışının ne kadarı modelden, ne kadarı motor / nicellemeden kaynaklanıyor?"* Prob her iki konuda da dürüst olmalı. Artık öyle.

## MiMo'nun doğru yaptığı şeyler

OCR ve durum çıkarımı Qwen 3.6 seviyesinde konumlandı; doğru seviye de bu:

- **Görünür 12 dizenin tamamı**, birebir, karakter kayması olmadan `esokullu@gmail.com` dahil. Qwen 3.5/3.6 ile aynı sadakat — Gemma'nın `esokullullu` türü OCR hatalarından belirgin şekilde iyi.
- **Kırmızı hata durumu**: kenarlığı, ünlem simgesini ve "Enter a password" mesajını birlikte yüzeye çıkardı — tam görsel üçlü, yalnızca biri değil.
- **Çıkarılan anlamsal engel**: "şifre alanı boş ve hata durumu gösteriyor... devam etmek için şifre gerekiyor." Bir planlayıcı için doğru çerçeveleme.
- **Sayfanın amacı**: "Google hesabı şifre doğrulama sayfası." Tek satır, doğru. Süslü ifade yok.

## MiMo tabloda nerede konumlandı

### Görüntü token maliyeti: en pahalı kova ile eşit

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — kabaca Qwen 27B-dense ile eşit

MiMo'nun görüş kodlayıcısı (bu çözünürlükte Qwen2.5-VL türevi bir patch tokenizer) Qwen 27B-dense ile aynı pahalı bracket'te. Gemma'nın 574'ünün ~9.7 katı, Nemotron'dan ~%53 fazla. Barındırılan bir uç noktada görüntü token'ı başına ödeme yapıyorsanız, bu tahtadaki en pahalı seçenekler MiMo ve Qwen-dense ailesi.

### Gecikme: nicellemenin darboğazında

Tamamen soğuk KV önbelleğiyle, 27 token'lık bir prompt için yalnız-metin TTFB 93 saniye oldu — bu, bu donanımda 308B'yi IQ3_S'de çalıştırmanın taban çizgisi ve konuşan model/nicelleme, motor değil. Prompt önbelleğe alındıktan sonra (sıcak çalıştırmada 5557'nin `cached_tokens: 5553`'ü), görüş çağrısı 61 saniyede 209 tamamlama token'ı döndürdü. Soğuk önbellekli görüş temiz ölçülemedi çünkü ilk deneme zaman aşımına uğradı; ancak prompt-eval hızından ve prompt boyutundan dışavurum yaparsanız soğuk multimodal için iki dakikanın üzerinde bir yer bekleyin — varsayılan `fetch` başlık zaman aşımını tetiklemeye fazlasıyla yeterli, ki tam olarak olan buydu.

Karşılaştırma için, tur 2'de Qwen 3.6-35B-A3B aynı donanımda uçtan uca 5.3s'ydi. IQ3_S'deki MiMo gecikme sınıfı olarak bambaşka bir yerde.

### Affordance sınıflandırması: açılır menüyü kaçırdı

E-posta çipi — küçük bir okla `esokullu@gmail.com` — yapısal olarak bir açılır menü. MiMo §2'de metni doğru yakaladı ama §3'te çipi bir input olarak sınıflandırmadı:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Gemma, Qwen 27B-dense ve Qwen 3.6-A3B'deki (oku yalnızca parantez içinde işaretledi) aynı kaçırma. Nemotron'dan kötü; §3'e açıkça `Type: dropdown` yazan tek model oydu. Tıklanabilir inputları bulmak için §3'ü tarayan bir planlayıcı için, bu "burada farklı bir hesap seçebilirim" ile "e-posta sadece bir başlık" arasındaki fark — tarayıcı ajanları için doğru çerçeveleme Nemotron'unki.

### "Unknowns: None" kaçırması

Prompt'un 6. bölümü birebir şöyle:

> Bir şeyi net okuyamıyorsan bunu söyle. Sayı, isim ya de tanımlayıcı tahmin etme.

Şifre alanındaki kırmızı kenarlık gerçekten belirsiz: Material tarzı bileşenlerde hem odak halkaları hem de doğrulama hataları için aynı renk kullanımı var ve planlayıcı eyleme geçmeden önce hangisine baktığını bilmek zorunda. Tur 2'nin manşet bulgusu şuydu: **Qwen 3.6-35B-A3B bu belirsizliği işaretleyen tek modeldi** — açıkça "kenarlık odak da olabilir hata da; DOM ile çapraz kontrol edin" dedi.

MiMo şunu yazdı:

```
6) Unknowns: None.
```

Böylece MiMo; Nemotron, Qwen 27B-dense, Gemma 4-E2B ve Gemma 4-31B ile "işaretlenecek bir şey varken bile None yazanlar" kulübüne katılıyor. Tur 2, bunun bir tarayıcı ajan için gerisini belirleyen kurşun olduğunu savunuyordu — affordance kaçırmaları erişilebilirlik ağacıyla, OCR kaçırmaları DOM çapraz kontrolüyle telafi edilir, ama aşırı özgüven yapısal olarak telafi edilemez. §6 olmadan modelin algısı ground truth haline gelir ve ground truth, modelin halüsinasyon gördüğü her şeyi içerir.

## Spekülasyon, yeniden ele alındı

[Pro vs Flash yazısı](/blog/mimo-v25-pro-vs-flash) bir araştırma notuydu: üretici benchmark'ları güçlü görünüyordu, omni-modal konumlandırma WebBrain'in ekran görüntüsü ağırlıklı döngüsüyle örtüşüyordu, öneri MiMo'yu opt-in bir yönlendirme bayrağının arkasına ekleyip değerlendirme koşumunun karar vermesiydi. Ampirik olarak:

- **Tasarım gereği multimodal tuttu.** OCR ve durum çıkarımı gerçek, teorik değil.
- **Uzun bağlam iddiaları bu probun test alanı dışında** — bu tek ekran görüntülü bir benchmark, ajan izi tekrarı değil. Oraya da geleceğiz.
- **Güçlü benchmark duruşu kalibre edilmiş belirsizliğe dönüşmedi.** MiMo, geleneksel VLM benchmark'larıyla örtüşen görünür metin ve durum çıkarımı bölümlerini kusursuz yapıyor. §6'nın dürüst-belirsizlik maddesi hiçbir standart benchmark'ta yok ve bu belli oluyor.

Bunların hiçbiri MiMo'yu elemiyor — ama "tarayıcı ajan görüşü için varsayılan olarak ona mı yönlendirmeliyiz?" yanıtı hayır, IQ3_S'de hayır, kalibre-edilmiş-belirsizlik ekseninde hayır. Aynı VRAM bracket'indeki Qwen 3.6-35B-A3B, en çok önemsenen metrikte onu geçiyor.

## Nicelleme uyarısı — tur 2'nin gündeme getirdiğinin aynısı, şimdi bir veri noktasıyla

Tur 2 bir soruyla kapanıyordu: *"Özellikle Qwen 3.6-35B-A3B için: kalibre edilmiş belirsizlik davranışını koruyan en küçük nicelleme hangisi? §6 hangi noktada tekrar 'None'a çöküyor?"*

IQ3_S'deki MiMo bize kardeş bir veri noktası veriyor: **308B'lik bir modelde 3.0 bpw'de §6 çöküyor.** MiMo'nun Q4_K_M, Q6_K, Q8_0 ya da BF16'sının farklı davranıp davranmayacağını henüz bilmiyoruz. Ayrıca bu listedeki diğer hiçbir model için ilgili nicelleme-§6 eğrisini de bilmiyoruz. Depolama alanı ve sabır bulduğumuzda bu eğriyi haritalamak prob sayesinde ucuz. Açık soru, gerçek takip işi.

## Tam tablo, güncellenmiş

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Mimari | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) |
| Motor | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Gecikme (sıcak) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| Soğuk TTFB (yalnız metin) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Prompt token (görüntü) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| E-posta çipi OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Görünür 12 dizenin tamamı | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-posta §3'e taşındı)</span> | <span class="win">12</span> |
| Affordance: çip = açılır menü | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="meh">parantez içinde</span> | <span class="win">açık <code>Type: dropdown</code></span> | <span class="lose">kaçırıldı</span> |
| Kırmızı hata durumu | <span class="lose">kaçırıldı</span> | yalnız metin | <span class="win">kenarlık + simge + metin</span> | <span class="win">kenarlık + simge + metin + işaret</span> | <span class="win">kenarlık + simge + metin</span> | <span class="win">kenarlık + simge + metin</span> |
| Çıkarılan engel | <span class="lose">hayır</span> | hayır | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> |
| Dürüst "Unknowns" §6 | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="win">EVET — tek model</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> |
| Çok dillilik | zayıf | kısmi | <span class="win">yerel</span> | <span class="win">yerel</span> | <span class="lose">yalnız İngilizce</span> | <span class="win">yerel (burada test edilmedi)</span> |

## Karar

**Qwen 3.6-35B-A3B hâlâ tercih** — kendi sunucunda çalışan tarayıcı ajan görüşü için. Tur 2'nin gerekçesi — en hızlı, kalibre edilmiş belirsizliğe sahip tek model, çok dilli, tüketici donanımına sığar — tur 3'ten değişmeden çıktı. IQ3_S'deki MiMo V2.5 orta seviye: hem token maliyetinde hem çıktı kalitesinde kabaca Qwen 27B-dense ile kıyaslanabilir, ama çok daha ağır bir gecikme sınıfında ve A3B varyantını özel kılan kalibrasyon olmadan. Eğitim dağılımının muhtemelen öngörmediğinden daha zor bir prob üzerinde gerçek bir model.

### MiMo'nun yine de mantıklı olacağı yerler

- MiMo'nun iddia ettiği omni-modal kapsama (ses + video + görüntü) ihtiyacınız var, yalnızca statik ekran görüntülerine değil.
- Çok adımlı ajan izlerinde MiMo'nun uzun bağlam akıl yürütme davranışına ihtiyacınız var — bu prob tek atışlı ve o konuda konuşamaz.
- Daha yüksek hassasiyette §6 kalibrasyonunun geri gelip gelmediğini görmek için daha yüksek bir nicelleme (Q4_K_M veya üzeri) çalıştırmaya hazırsınız. Henüz bilmiyoruz. Bunu öğrenmeyi prob ucuz hale getiriyor.

Bir tarayıcı ajan döngüsünün içindeki ayrılmış tek ekran görüntülü görüş alt çağrısı için IQ3_S'deki yanıt: henüz değil. Pro vs Flash yazısındaki spekülatif yönlendirme katmanı için — opt-in tutun, belirsizlikte ona yükseltin, ama varsayılan yapmayın.

## Sırada ne var

- **MiMo için nicelleme merdiveni.** IQ3_S → Q4_K_M → Q6_K → Q8_0. §6 kalibrasyonu herhangi bir noktada geri geliyor mu, yoksa bu bir nicelleme artefaktı değil de model düzeyinde bir davranış mı?
- **Qwen 3.6-35B-A3B için aynı merdiven.** Tur 2'nin açık sorusu — kalibre edilmiş belirsizlik davranışı hangi bpw'de tekrar "None"a çöküyor? Tabanı bilmek, modeli daha sıkı VRAM bütçelerine sığdırmaya çalışan herkes için faydalı.
- **Çok dilli ekran görüntüleri.** MiMo kâğıt üstünde çok dilli; Türkçe, İspanyolca veya Çince sayfalarda test etmedik. Tur 2, WebBrain kullanıcılarına bir benchmark göstermeden bu eksende Nemotron'u elemişti; MiMo burada toparlayabilir.
- **Doğru ölçümle soğuk başlangıç.** Bu donanımda soğuk multimodal gecikme, dışavurum yapmak yerine yayımlamamız gereken gerçek bir sayı.

Prob yerinde kalıyor — üç satır, uzantının gerçek alt çağrısıyla ayna eşdeğeri:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Yine, yöntem uyarısı.</strong> Tek ekran görüntüsü, tek nicelleme, tek motor. Prob, gerçekten umursadığınız sayfalarda ve nicellemelerde modelleri karşılaştırmanın mümkün olan en ucuz yolu — ama tek bir Google oturum açma ekranı her tarayıcı ajan iş yüküne genellenemez. Bir model burada geçip bir Stripe panelinde kalıyorsa, bunu yönlendirme politikasına bağlamadan önce bilmeye değer.
</div>
