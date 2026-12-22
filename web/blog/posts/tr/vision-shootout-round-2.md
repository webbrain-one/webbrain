---
title: >
  2. Tur: Nemotron Omni 30B ile Qwen 3.6 — daha ucuz görüntü token'ları kalibre edilmiş belirsizliği yener mi?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Tarayıcı ajanları için görüntü modeli kıyaslamasının ikinci turu. NVIDIA'nın Nemotron Omni 30B-A3B-Reasoning modeli ve yoğun Qwen 3.6-27B devreye giriyor — ve birinin görüntü başına maliyeti %17 daha düşük. Gerçek bir tarayıcı-ajanı iş yükü için nelerin değiştiğini, nelerin değişmediğini ölçüyoruz.
excerpt: >
  Tarayıcı ajanları için görüntü modeli kıyaslamasının ikinci turu. NVIDIA'nın Nemotron Omni 30B-A3B-Reasoning modeli görüntü başına %17 daha ucuz ve Qwen 3.6-35B-A3B'den daha iyi girdi sınıflandırıyor — ama kalibre edilmiş belirsizlikte kaybediyor ve yalnızca İngilizce. Ayrıca MoE'nin kendin-barındırılan görüntü için doğru mimari olduğunu açıklayan yoğun Qwen 3.6-27B ile baş başa bir karşılaşma.
titleTag: >
  2. Tur: Nemotron Omni 30B ile Qwen 3.6 — daha ucuz görüntü token'ları kalibre edilmiş belirsizliği yener mi? - WebBrain Blogu
ogTitle: >
  2. Tur: Nemotron Omni 30B ile Qwen 3.6 — tarayıcı ajanları için görüntü kapışması
ogDescription: >
  NVIDIA'nın Nemotron Omni 30B'si görüntü başına %17 daha ucuz ve girdileri daha iyi sınıflandırıyor — ama bir tarayıcı ajanı için en kritik eksende kaybediyor. Artı: İngilizce dışı kullanıcılar için hangi model kazanıyor.
twitterTitle: >
  2. Tur: Nemotron Omni 30B ile Qwen 3.6 görüntü kapışması
twitterDescription: >
  Daha ucuz görüntü token'ları ile kalibre edilmiş belirsizlik — ve kazananı belirleyen çok dilli bir tuzak.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Geçen hafta [dört yönlü bir görüntü modeli kapışması](/blog/vision-model-shootout) çalıştırdık ve turu Qwen 3.6 35B-A3B aldı. O zamandan beri iki yeni aday ortaya çıktı: NVIDIA'nın **Nemotron Omni 30B-A3B-Reasoning**'i ve aynı model ailesi içinde MoE ile elma-elmaya bir kıyaslama için yoğun **Qwen 3.6-27B**. Nemotron'un Qwen'e karşı iki gerçek üstünlüğü var — ve kötü kaybettiği üçüncü bir eksen. Üstüne bir de benchmark'a dokunmadan turu çoğu okur için belirleyen çok dilli bir tuzak.
---

## Kurulum, tekrar

Aynı probe (repo'da `test/vision-probe.mjs`), aynı prompt (WebBrain'in görüntü alt çağrısının kullandığı 6 bölümlü yapılandırılmış açıklama), aynı görüntü (odakta bir parola alanı, kırmızı hata çerçevesi ve açılır kutu imi taşıyan küçük bir e-posta çipi olan Google oturum açma ekranı). Probe, uzantımızın görüntü alt çağrısının gönderdiği system prompt'u, kullanıcı mesajını ve parametreleri aynen herhangi bir OpenAI uyumlu uç noktaya gönderir.

1. turu kaçırdıysanız: Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B ve Qwen 3.6-35B-A3B test etmiştik. Ana bulgu, Qwen 3.6'nın MoE varyantının yoğun 27B'yi her eksende geçtiğiydi — aynı VRAM, daha iyi kalite, daha düşük gecikme. [1. tur burada](/blog/vision-model-shootout). Bu yazı ikisinin üstüne iki model daha ekliyor.

## Akıl yürütme baskılama sapması, sonra sayılar

Nemotron'da ilk test: **18.4 saniye**. 195 tamamlama token'ı üreten bir 30B-A3B için bu yanlış. Probe `chat_template_kwargs.enable_thinking: false` ayarlıyor — Qwen tarzı kapı — ama Nemotron bunun yerine `think: false` kullanıyor, dolayısıyla bizim bayrağımız yok sayılıyordu. Model, yapılandırılmış açıklamayı üretmeden önce sessizce akıl yürütüyordu.

Her iki anahtarı eklemek (`enable_thinking: false` AND `think: false` — sunucular bilinmeyen kwargs'leri yok sayar, ikisini birden koymak zararsız) süreyi **12.0 saniyeye** indirdi. NVIDIA'nın dokümanlarına göre system prompt öneki olarak `/no_think` de denedik; kwarg'ın üstüne neredeyse hiçbir şey yapmadı. Repo'daki probe artık üç anahtarın hepsini gönderiyor (`enable_thinking`, `think`, DeepSeek ailesi için `thinking`) ki gelecekteki akıl yürütme modelleri elle cerrahi olmadan muhtemelen düzgün davransın.

Kapı doğru ayarlanınca kıyaslama bekleme üzerine olmaktan çıktı ve açıklama kalitesi üzerine olmaya başladı. İşin ilginç olduğu yer burası.

## Nemotron'un daha iyi yaptığı iki şey

### 1. Qwen 3.6-A3B'den görüntü başına %17 daha ucuz

Aynı ekran görüntüsü, prompt token sayıları:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (Nemotron'a göre +%20)
- Qwen 3.6-27B dense: **5570** (Nemotron'a göre +%53)

Tamamen farklı görüntü kodlayıcı aileleri — Nemotron-3-Nano'nun karo bütçesi Qwen2.5-VL'den daha sıkı. Bunu yerelde bir 5090 üzerinde çalıştırıyorsanız fark etmez (parayla değil, prompt değerlendirme süresiyle ödüyorsunuz). Adanmış görüntü modelini ücretli bir uç noktaya yöneltiyorsanız çok fark eder — Nemotron, birebir aynı girdi için Qwen varyantlarından %17–53 daha ucuz.

### 2. E-posta çipini gerçekten açılır kutu olarak sınıflandırıyor

Test görüntüsündeki e-posta çipi — yanında küçük bir chevron olan `esokullu@gmail.com` — görsel olarak bir açılır kutu imi. Üstüne tıklayınca hesap seçici açılıyor. Ana içeriği metin olmasına rağmen başlık, bağlantı, düğme, sekme veya menü öğesi değil.

Nemotron onu doğru şekilde sınıflandırdı:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B aynı imi fark etti, ama yapılandırılmış bir girdi olarak değil, "visible text" altında *parantez içi meta veri* olarak:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

`click({text: "esokullu@gmail.com"})` mi yoksa bir combobox rolü üzerinde `click_ax({ref_id: "..."})` mi yapacağına karar vermesi gereken bir planlama modeli için (Qwen'in çerçevesi → "görünen metne tıkla" → tanımlı davranış yok; Nemotron'un çerçevesi → seçiciyi açmak için tık), Nemotron'un okuması doğru olanı. İmi, planlayıcının eyleme geçirilebilir öğeleri aradığı yere doğrudan kodluyor.

Bunun gerçek bir maliyeti de var: çipi girdi olarak sınıflandırarak Nemotron *teknik olarak prompt'un 2. bölümünü ihlal ediyor* ("düğmeler, bağlantılar, başlıklar, sekmeler ve menü öğelerindeki birebir dizgileri listele"). E-postayı görünen metin listesinden çıkardı, çünkü çipin bunların hiçbiri olmadığına karar verdi. Savunulabilir bir okuma — ama aşağı akıştaki kod e-posta adreslerini bulmak için §2 üzerinde `.includes("@")` kontrolü yapıyorsa, Nemotron bunu sessizce kaçırır. Buna kazanç deyip dememeniz, prompt'unuza mı yoksa modelinize mi güvendiğinize bağlı.

## Nemotron'un daha kötü yaptığı tek şey — ve neden önemli

Görüntü prompt'umuzun 6. bölümü bir "Unknowns" listesi istiyor — modelin net okuyamadığı metinler, belirsiz durumlar, emin olmadığı her şey. Talifat aynen şöyle:

> Eğer bir şeyi net okuyamıyorsanız, bunu söyleyin. Sayı, isim veya tanımlayıcı tahmin etmeyin.

Test ettiğimiz her modelde en az ciddiye alınan madde bu. Çoğu model, belirsiz olmak için görünür nedenleri olsa bile varsayılan olarak "None" yazar. 1. turun ana bulgusu şuydu: **Qwen 3.6-35B-A3B, 6. bölümü gerçekten dürüst kullanan tek modeldi** — parola alanındaki kırmızı çerçeveyi belirsiz olarak işaretlemişti (odak da olabilirdi, hata da) ve yorumun DOM ile çapraz kontrol edilmesi gerektiğini not etmişti.

Nemotron da "Unknowns: None" yazdı — oysa işaretleyeceği aynı kırmızı çerçeve belirsizliği vardı. Yoğun Qwen 3.6-27B de aynı şeyi yaptı.

Bir tarayıcı ajanı için bu, geri kalan her şeyi belirleyen madde. Bir imin yanlış sınıflandırılması telafi edilebilir — planlayıcı, bir şeyin gerçekten combobox olup olmadığını çapraz kontrol etmek için `get_accessibility_tree`'e sahip. Bir OCR okuma hatası da telafi edilebilir — `verify_form` pikselleri değil, DOM'u okur. Ama **aşırı özgüven telafi edilemez.** Görüntü modeli "bu bir hata değil, odak göstergesi" diye taahhüde girer ve planlayıcı bunu doğru kabul ederse, bir şeylerin ters gittiğine dair hiçbir sinyal almadan halüsinasyonla üretilmiş bir durum üzerinde işlem yaparsınız. "Unknowns" bölümü planlayıcının kaçış kapısıdır — onsuz modelin algısı doğru kabul haline gelir.

Yani Nemotron'un daha ucuz görüntü token'ları AND daha iyi im sınıflandırması olmasına rağmen, bir tarayıcı ajanının en çok değer verdiği eksende kaybediyor. İki kazanç, bir kayıp — ama kayıp yapısal, kazançlar hoş-ama-gereksiz.

## Nemotron'un turu çoğu okur için belirleyen eksiği

**Nemotron Omni 30B yalnızca İngilizce.**

İspanyolca, Fransızca, Türkçe, Çince, Almanca, Arapça, Japonca, Korece, Rusça kullanan WebBrain kullanıcıları — ajanını kendi dilindeki sayfalarda çalıştıran herkes — Nemotron'dan kullanılamaz açıklamalar alır. Sayfa metni bozuk, yarısı çevrilmiş ya da transkribe edilmiş döner. Qwen 3.x ailesi tasarımı gereği çok dillidir ve İngilizce dışı sayfa metnini yerel olarak ele alır.

Ücretli bir görüntü uç noktasıyla İngilizce sayfalar üzerinde İngilizce bir ajan için Nemotron'un %17 token indirimi gerçek bir argüman. Geri kalan herkes için, görüntü başına ne kadar ucuz olursa olsun, gerçek bir seçenek değil.

## Tam tablo

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Mimari | Yoğun, ~2B efektif | Yoğun 31B | Yoğun 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif, akıl yürütme |
| Test edilen motor | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Gecikme | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (akıl yürütme düzeltmesinden sonra) |
| Prompt token (görüntü) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| E-posta çipi OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 12 görünen dizinin tamamı | <span class="lose">12'den 5'i</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">§2'de 11 (e-posta §3'e girdi olarak taşındı)</span> |
| İm sınıflandırması (e-posta çipi = açılır kutu) | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="meh">parantez içinde not edildi</span> | <span class="win">açık <code>Type: dropdown</code></span> |
| Kırmızı hata durumu yansıtıldı | <span class="lose">kaçırıldı</span> | yalnızca metin | <span class="win">çerçeve + simge + metin</span> | <span class="win">çerçeve + simge + metin + belirsizlik işareti</span> | <span class="win">çerçeve + simge + metin</span> |
| Çıkarılan anlamsal engelleyici | <span class="lose">hayır</span> | hayır | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> |
| Dürüst "Unknowns" bölümü | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="win">EVET — bunu yapan tek model</span> | <span class="lose">hayır</span> |
| Çok dillilik | zayıf | kısmi | <span class="win">yerel</span> | <span class="win">yerel</span> | <span class="lose">yalnızca İngilizce</span> |

## Baş başa: Qwen 3.6-35B-A3B ile Nemotron Omni 30B-A3B

Adanmış-görüntü-modeli koltuğu için gerçekçi biçimde rekabet eden iki A3B MoE için:

| Eksen | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR sadakati (e-posta, vb.) | berabere | berabere — ikisi de doğru |
| Durum çıkarımı (kırmızı çerçeve, hata, odak) | berabere | berabere |
| İm sınıflandırması (e-posta çipi = açılır kutu mu?) | parantez içi not | <span class="win">§3'te açık <code>Type: dropdown</code> ← Nemotron önde</span> |
| Kalibre edilmiş belirsizlik (§6 Unknowns) | <span class="win">✓ kırmızı çerçeve belirsizliğini işaretledi ← Qwen önde</span> | ❌ "None" |
| Görüntü token maliyeti | 4374 | <span class="win">3636 (-17%) ← Nemotron önde</span> |
| Gecikme (akıl yürütme düzeltmesinden sonra) | <span class="win">5.3s ← Qwen önde</span> | 12.0s |
| Çok dilli sayfa metni | <span class="win">yerel ← Qwen önde</span> | yalnızca İngilizce |

## Tüketici cihazları için karar

**Qwen 3.6-35B-A3B hâlâ tercih**, ve 2. tur davayı zayıflatmıyor, güçlendiriyor:

- **Daha hızlı.** Nemotron'un 12s'sine karşı 5.3s, Nemotron'un akıl yürütme kapısı düzeltildikten sonra bile.
- **Kendi yoğun kardeşinden daha hızlı.** Yoğun Qwen 3.6-27B 5.9s — MoE'nin token başına yalnızca ~3B parametre aktive etmesi sayesinde daha büyük olan 35B-A3B'den yavaş. İkisi de benzer şekilde kuantalandığında aynı VRAM bandı, ama çıkarım maliyetinde MoE kazanıyor.
- **Belirsizliği işaretleyen tek model**, ki bir tarayıcı ajanı bunu Nemotron'un hoş-ama-gereksiz özelliklerinden çok daha değerli bulur.
- **Çok dilli.** WebBrain'in İspanyolca, Türkçe, Fransızca, Çince kullanıcıları var — Nemotron'un yalnızca-İngilizce tavanı, görüntü başına ne kadar ucuz olursa olsun onu onların hiçbiri için eler.

Akıl yürütme + görsel + yoğun 27B'den daha hızlı + çok dilli; tüketici donanımına sığan tek bir 35B-A3B üzerinde dikkat çekici bir kombinasyon. Test ettiğimiz 5090 bunu rahatça çalıştırabilir; doğru kuant ile bir 4090 da. Kendin-barındırılan tarayıcı-ajanı görüntüsü için geçilmesi gereken model bu.

### Nemotron'un yine de mantıklı olduğu yer

Şunların hepsini karşılıyorsanız:

- Yalnızca İngilizce çalışıyorsunuz ve sayfalar yalnızca İngilizce.
- Görüntü token'ı başına ücretli bir görüntü API'sine ödeme yapıyorsunuz (%17 indirim gerçekten faturaya yansıyor).
- Kalibre edilmiş belirsizlik kaçış kapısından vazgeçmeye hazırsınız.
- Nemotron'un etkileşimli öğeleri §2'den §3'e itme eğiliminin etrafından mühendislik kurabilirsiniz.

O zaman Nemotron gerçek bir argüman. Aksi halde ilginç bir veri noktası — varsayılan değil.

## Gemma 4 nerede konumlanıyor

1. tur zaten Gemma'ya nazik değildi. 2. tur bunu değiştirmiyor — hem Gemma 4-E2B hem Gemma 4-31B, bir tarayıcı ajanı için önemli metriklerde her Qwen ve Nemotron varyantından açıkça geride. Gemma'nın ana cazibesi 574 görüntü-token sayısı (Qwen / Nemotron'un 3636–5570 aralığından çok daha ucuz), ama OCR tanımlayıcıları bozmaya devam ediyor (`esokullu` → `esokullullu`, `emreillu`, vb.) ve 6. bölüm her zaman "None". Okuduğu üzerinde işlem yapması gereken bir tarayıcı ajanı için bu bir takas değil — baştan elenen bir durum. Gemma, isimler, ID'ler veya dolar tutarlarında hassasiyet gerekmiyorsa çok yüksek seviyeli sayfa-amacı tespiti için yeterli. Gerçek form doldurma veya oturum açma ekranı yönetimi yapan bir ajan için hiçbir varyant rekabetçi değil.

## Sırada ne var

Yeni modeller çıktıkça bu probe'u çalıştırmaya devam edeceğiz — özellikle tüketici GPU'larına (8–32 GB VRAM) kullanılabilir gecikmeyle sığanlara odaklanarak. Gemma ile diğerleri arasındaki fark artık o kadar büyük ki, orada önemli bir şey değişmedikçe Gemma'yı ana tablolara muhtemelen dahil etmeyi bırakacağız.

Netleştirmek istediğimiz diğer boyut: **kuantalama ve çıkarım motoru etkileri.** Henüz temiz yanıt veremediğimiz birkaç soru:

- Aynı model llama.cpp'de mi vLLM'de mi LM Studio'da aynı prompt-token sayısıyla aynı açıklama kalitesini üretir? Yoksa motorlar görüntüleri farklı ön işler ve maliyeti kaydırır mı?
- Gemma'nın `esokullullu` hatasının ne kadarı modelden, ne kadarı kuantaldan kaynaklanıyor? Q8 düzeltir mi? FP16 düzeltir mi?
- Özellikle Qwen 3.6-35B-A3B için: kalibre edilmiş belirsizlik davranışını koruyan en küçük kuant hangisi? §6 hangi noktada tekrar "None"a çöküyor?
- NVFP4 gerçekten bir 5090'da int4 AutoRound'dan daha hızlı mı, yoksa pratikte berabere mi / geride mi?

Sonraki yazılar bunlar. Probe olduğu yerde kalıyor — küçük, tekrarlanabilir, her seferinde aynı prompt. Kendi kıyaslamalarınızı yapmak isterseniz, üç satır:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Yöntem uyarısı.</strong> Tek ekran görüntüsü tek bir veri noktasıdır — 1. turdaki aynı uyarı. Farklı sayfalar farklı model zayıflıklarını ortaya çıkarır. Probe, gerçekten önemsediğiniz sayfalarda modelleri kıyaslamanın en ucuz yoludur; bir aday model Google oturum açma ekranında geçip Stripe panelinde kalıyorsa, onu devreye almadan önce bunu bilmeye değer. Taahhüde girmeden önce kendi ekranlarınızda çalıştırın.
</div>
