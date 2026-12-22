---
title: >
  Dört görü modeli, tek ekran görüntüsü: bir tarayıcı ajanı için yerel çalıştırmaya hangisi gerçekten değer?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B ve Qwen3.6-35B-A3B'yi, WebBrain'in görü alt çağrısının birebir prompt'u ile aynı tarayıcı ekran görüntüsünde kıyasladık. İşte rakamlar nasıl görünüyor ve tek bir model varsayılan önerimizi neden değiştirdi.
excerpt: >
  Aynı Google oturum açma sayfasını, WebBrain'in görü alt çağrısıyla birlikte gelen birebir sistem prompt'unu kullanarak Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B ve Qwen3.6-35B-A3B'den geçirdik. OCR doğruluğu, gecikme ve token maliyeti arasındaki fark tahmin edeceğinizden daha geniş — ve bir model, hangi mimariye yönelmek gerektiği konusundaki fikrimizi sessizce değiştirdi.
titleTag: >
  Dört görü modeli, tek ekran görüntüsü: bir tarayıcı ajanı için yerel çalıştırmaya hangisi gerçekten değer? - WebBrain Blogu
ogTitle: >
  Dört görü modeli, tek ekran görüntüsü — WebBrain kıyaslaması
ogDescription: >
  Aynı tarayıcı ekran görüntüsünde, aynı prompt'la Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B. OCR, gecikme ve token maliyeti — bir tarayıcı ajanı için asıl önemli olan ne.
twitterTitle: >
  Dört görü modeli, tek ekran görüntüsü — WebBrain kıyaslaması
twitterDescription: >
  Bir tarayıcı ajanının görü prompt'unda Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Aynı Google oturum açma sayfasını, WebBrain'in görü alt çağrısıyla birlikte gelen birebir sistem prompt'unu kullanarak dört açık ağırlıklı görü modelinden geçirdik. OCR doğruluğu, gecikme ve token maliyeti arasındaki fark tahmin edeceğinizden daha geniş — ve bir model, hangi mimariye yönelmek gerektiği konusundaki fikrimizi sessizce değiştirdi.
---

## Bu neden önemli (ve gerçekte neyi ölçüyoruz)

WebBrain tamamen tarayıcınızın içinde çalışır ve *sağlayıcı bölmeli* bir görü kurulumunu destekler: hızlı planlayıcınız (GPT-4o-mini, Sonnet, yerel bir Qwen, ne olursa olsun) araç çağrılarını yönetir; ayrı bir görü modeli ise ekran görüntülerini, planlayıcının bağlamına geri işlenen kısa, yapılandırılmış metne çevirir. Bu daha ucuz, daha düşük gecikmeli ve — önemlisi — görüyü kendi donanımınızda yerel olarak çalıştırmanıza olanak tanırken planlayıcıyı daha akıllı bir bulut modelinde tutmanızı sağlar.

Ama bu yalnızca görü modeli sayfayı gerçekten *görebiliyorsa* işe yarar. Bir tarayıcı ajanı için bu, önem sırasına göre üç şey anlamına gelir:

1. **Birebir OCR** — düğme/bağlantı metnini harfi harfine aktarabiliyor mu? Çünkü `click({text: "Next"})` yalnızca açıklama "Next" yazdıysa çalışır, "next step" ya da "continue button" yazdıysa değil.
2. **Durum sinyalleri** — kırmızı kenarlıkları, devre dışı bırakılmış düğmeleri, hata metinlerini, modalleri, CAPTCHA'ları fark edebiliyor mu?
3. **Kalibre edilmiş belirsizlik** — bir şeyi net okuyamıyorsa bunu söylüyor mu, yoksa halüsinasyon mu görüyor?

Görü alt çağrımızın sistem prompt'u, tam olarak bu kaygıları karşılayan 6 bölümlü yapılandırılmış bir açıklama istiyor. Eklentinin kullandığı aynı prompt + aynı görsel + aynı parametreleri gönderen minik bir CLI sondası (depodaki `test/vision-probe.mjs`) yazdık; böylece modelleri kendi ekran görüntüleriniz üzerinden elma ile elma kıyaslayabilirsiniz.

<div class="callout">
<strong>Test görseli.</strong> Gerçek bir Gmail hesabı için Google'ın şifre giriş ekranı; şifre alanı boş bırakılmış — dolayısıyla sayfada kırmızı hata kenarlığı, bir simge, <em>"Enter a password"</em> mesajı ve "Try another way" bağlantısı görünüyor. Gerçekçi, bilgi yoğun bir ekran: 12 ayrı görünür metin dizisi, odaklı bir giriş alanı, bir onay kutusu, bir hata durumu ve açılır menü işareti taşıyan küçük bir e-posta çipi. Açıklama üretmek kolay; ama hiçbir şey atlamayan ya da halüsinasyon görmeyen bir açıklama üretmek zor.
</div>

## Dört aday

- **Gemma 4-E2B-It** — Google'ın 2B etkin parametreli modeli, olası en küçük görü seçeneği.
- **Gemma 4-31B-It** — aynı aile, yoğun 31B parametre, yüksek verimli kuantalama.
- **Qwen3.5-27B** — Alibaba'nın yoğun 27B çok modelli modeli.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: toplam 35B, token başına ~3B aktif.

Dördü de llama.cpp ile yerel olarak sunuldu, aynı endpoint, aynı kuantalama ailesi. Birebir aynı prompt, aynı sıcaklık (0), aynı max_tokens (800), aynı `chat_template_kwargs.enable_thinking: false`.

## Sonuçlar

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Gecikme | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Tamamlama token'ları | 187 | 183 | 262 | 311 |
| Prompt token'ları (görsel) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| E-posta çipi OCR | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">doğru</span> | <span class="win">doğru</span> |
| 12 görünür dizinin tamamı | <span class="lose">12'den 5</span> | <span class="win">12'den 12</span> | <span class="win">12'den 12</span> | <span class="win">12'den 12</span> |
| Kırmızı hata durumu yansıtıldı | <span class="lose">hayır</span> | yalnızca metin | metin + simge | <span class="win">kenarlık + simge + metin</span> |
| Anlamsal engel çıkarıldı | hayır | hayır | evet (1) | <span class="win">evet (2)</span> |
| Dürüst Unknowns bölümü | hayır | hayır | hayır | <span class="win">evet</span> |

## Rakamlar ne anlama geliyor

### Gemma 4-E2B bu iş için bir görü modeli değil

Hızlı — 1.5 saniye — ve ucuz — görsel başına 574 prompt token'ı — ama e-postayı uyduruyor (`esokullu@gmail.com` yerine `emreillu@gmail.com`), var olmayan bir "I agree" düğmesi icat ediyor, görünür metnin çoğunu kaçırıyor ve tüm sayfalık girişi "modal dialog" diye adlandırıyor. Bunlar OCR eksiklikleri değil; planlayıcıyı zehirleyen hatalar. Bu açıklamayla beslenen bir tarayıcı ajanı, var olmayan bir ekran hakkında muhakeme yapardı.

### Gemma 4-31B kullanılabilir ama dar bir zayıf noktası var

12 dizinin tamamını sıraladı, alanı ve hatayı doğru tanımladı, uydurma etiket yok. Ama e-posta çipini okumaya devam ediyor — bir kez `ecookullu@gmail.com`, bir kez `esokullullu@gmail.com`. Farklı hatalar, aynı yapısal sorun: çipin küçük yazı tipi, yanındaki avatar balonu ve açılır menü oku OCR geçişini şaşırtıyor gibi görünüyor ve model 6. bölümde belirsizliği işaretlemiyor. Çoğu eylem görevi (düğmeye tıklama, alana yazma) için bu sorun değil, çünkü DOM tabanlı `verify_form` zaten doğruluk referansı. Ama planlayıcı bir gün o açıklamayı size geri okursa (*"I've signed you in as ecookullu@gmail.com"*) ya da az önce yazdığı bir alanı çapraz kontrol etmek için kullanırsa, sessiz bir bozulma probleminiz olur. Giriş bedeli: yalnızca 574 görsel token'ı ve 5 saniyenin altında süre.

### Qwen3.5-27B sağlam ama kendi halefi tarafından eziliyor

Doğru e-posta, 12'den 12 dizi, doğru hata ayrıştırması, hatta *Next* düğmesinin gönderimi büyük olasılıkla başarısız kılacağını bile çıkardı. Tercih maliyeti: 4374 görsel token'ı (Qwen görü kodlayıcısının kireç çözünürlüğü nedeniyle Gemma'nın oranının 7.6 katı) ve 7.9 saniye gecikme. İyi kalite, ama az sonra neden büyük olasılıkla A3B'yi isteyeceğinizi göreceğiz.

### Qwen3.6-35B-A3B sessiz kazanan

Fikrimizi değiştiren model bu. MoE mimarisi (toplam 35B parametre, token başına ~3B aktif) şunları sunuyor:

- **Yoğun 27B'den daha hızlı** — 5.3s ile 7.9s — çünkü iletim geçişi yalnızca aktif uzmanlara dokunur.
- **Yoğun 27B'den daha iyi açıklama kalitesi**, daha kötü değil. Bu kıyaslamadaki *tek* model o ki: e-posta çipindeki açılır ok işaretini fark etti, kırmızı kenarlığın "alan odakta" ile "alan hatalı" arasındaki belirsizliğini tek bir okumaya bağlanmadan tarif etti ve 6. bölümü (*Unknowns*) prompt'un istediği gibi kullandı — piksellerden tek başına doğrulayamadığı şeyleri işaretlemek için — uydurup "None" demek yerine.
- **Yoğun 27B ile aynı prompt token maliyeti** (4374 görsel token'ı), çünkü görü kodlaması dil yığınından önce gerçekleşir.

Bu üçüncü madde, kulağa geldiğinden daha önemli. "Honest uncertainty", test ettiğimiz her modelde en az ciddiye alınan görü prompt maddemiz. *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* diyen bir açıklama almak tam da planlayıcının istediği şey — artık yanlış bir algıyla hareket etmek yerine DOM'u yeniden okumaya karar verebilir. Diğer her model ya 6. bölümü yok saydı ya da belirsiz olmak için görünür nedenleri varken "None" yazdı.

## Yerel görü için MoE dersi

Görü modellerini yoğun parametre sayısına göre seçiyorsanız — "27B, 35B'den küçük, dolayısıyla çalıştırmak daha ucuz olur" — bu kıyaslama, MoE'nin o sezgiyi altüst ettiğini hatırlatır. Yaklaşık aynı VRAM için (aynı ailenin 4-bit kuantalamaları ikisi için de 18–22 GB aralığına düşer), A3B varyantı yoğun 27B'yi *her* eksende geride bırakır: gecikme, açıklama kalitesi ve kalibre edilmiş belirsizlik. Yükleme anında 35B parametre ödersiniz, çıkarım anında token başına ~3B değerinde gecikme alırsınız.

Tarayıcı ajanı ekran görüntüleri sık tetiklenir — WebBrain'in `state_change` modunda durumu değiştiren her araç çağrısından sonra bir — dolayısıyla görsel başına gecikme hızla birikir. 10 adımlık bir görevte otomatik ekran görüntüsü başına beş saniye ile sekiz saniye arasında anlamlı bir UX farkı var.

## Bu WebBrain'de neyi değiştiriyor

Kodda hiçbir şey, ama önerilen yapılandırmada bir şey. Adanmış görü modelini **Settings → Models → Vision** altında kuruyorsanız:

- **VRAM'iniz varsa (makul bir kuantalama için ~20 GB):** Qwen3.6-35B-A3B yeni varsayılan önerimiz.
- **VRAM açısından kısıtlıysanız ya da gecikmeye duyarlıysanız:** Gemma 4-31B, görsel başına 574 prompt token'ıyla cazip, ama muhtemelen prompt'un 6. bölüm ifadesini sıkılaştırmak istersiniz — *"say so"* düzeyinden, açık bir "if any text is a username, email, dollar amount, date, or ID and you are even slightly unsure of a single character, list it in Unknowns verbatim and leave it out of section 2" cümlesine taşımak — ki tanımlayıcı OCR hata modu uydurmak yerine kendini işaretlesin.
- **A3B'yi çalıştıramıyorsanız Qwen3.5-27B'yi kullanmayın.** Aynı maliyet, daha kötü kalite, daha yavaş.
- **Gemma 4-E2B bu iş için ciddi bir seçenek değil.** Onu spekülatif kod çözme için kullanın, sayfa anlama için değil.

## Bunu yeniden üretmek

Sonda, depodaki `test/vision-probe.mjs`. Eklentinin kullandığı aynı sistem prompt'unu, kullanıcı metnini ve parametreleri herhangi bir OpenAI uyumlu endpoint'e gönderir:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Onu kendi ekran görüntülerinize yöneltin. Eğer açıklama düğme metnini serbestçe çeviriyor, etiket uyduruyor ya da küçük yazıyla dolu bir görsel için "Unknowns: None" yazıyorsa, planlayıcının tam olarak neyle çalışacağını yeniden üretmiş olursunuz. Test budur.

<div class="callout">
<strong>Kayıt.</strong> Tek bir ekran görüntüsü tek bir veri noktasıdır. Gemma'daki e-posta OCR zayıflığı glif okumaya özgü olabilir (çip küçük, italikimsi bir yazı tipine ve onu sıkıştıran bir avatar balonuna sahip). Diğer zayıflıklar başka ekranlarda ortaya çıkar. Aktarılan şey yöntemdir — aynı prompt, aynı parametreler, aynı görsel. Bir modele bağlanmadan önce, ajanın gerçekten ele almasını istediğiniz sayfalara karşı çalıştırın.
</div>
