---
title: >
  Tur 4: Qwen 3.5-9B-int4 ağırlığının çok üstünde vuruyor — 9B int4, affordance'da 308B IQ3_S'i yendiğinde
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Tarayıcı ajanları için vision-model shootout'un 4. turu. 9B int4 bir Qwen 3.5 modeli e-posta çipi dropdown'ını açıkça sınıflandırıyor — 308B MiMo IQ3_S ve daha büyük Qwen 3.6-A3B'nin ikisinin de kaçırdığı şey. Gemma'dan sonraki en ucuz image token'ları. Tuzak: kırmızı kenarlık görsel ipucunu kaybediyor ve 'Unknowns: None' kulübüne katılıyor.
excerpt: >
  vLLM üzerinde 9B int4 bir Qwen 3.5, e-posta çipi dropdown'ını açıkça sınıflandırıyor — IQ3_S'teki 308B MiMo V2.5 ve daha büyük Qwen 3.6-35B-A3B'nin ikisinin de kaçırdığı şey. Gemma'dan sonraki en ucuz image token'ları. Tuzak: kırmızı kenarlık görsel ipucunu kaybediyor ve "Unknowns: None" kulübüne katılıyor. Bir anda ≤8 GB VRAM için en ilginç seçenek. Ayrıca VRAM kademesine göre güncellenmiş bir yönlendirme politikası tablosu.
titleTag: >
  Tur 4: Qwen 3.5-9B-int4 ağırlığının çok üstünde vuruyor — 9B int4, affordance'da 308B IQ3_S'i yendiğinde - WebBrain Blogu
ogTitle: >
  Tur 4: Qwen 3.5-9B-int4 ağırlığının çok üstünde vuruyor — affordance boyutla ölçeklenmiyor
ogDescription: >
  9B int4 bir model dropdown'ı açıkça sınıflandırırken 308B IQ3_S kaçırıyor. Tarayıcı ekranında small + old + int4 size gerçekte ne kazandırıyor.
twitterTitle: >
  Tur 4: Qwen 3.5-9B-int4 ağırlığının çok üstünde vuruyor
twitterDescription: >
  Affordance sınıflandırmasında 9B int4, 308B IQ3_S'i yendi. Tarayıcı ajanı vision'ı için boyut-vs-yetenek merceği.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  [Tur 3](/blog/vision-shootout-round-3) ile aynı probe, aynı ekran, aynı prompt. Bu sefer: vLLM üzerinde `Intel/Qwen3.5-9B-int4-AutoRound`. Tur 1'in kazananından daha eski nesil, dört kat daha küçük ve int4'e agresifçe kuantalanmış — yine de MiMo V2.5'in IQ3_S'te (308B parametre!) ve hatta Qwen 3.6-35B-A3B'nin ikisinin de kaçırdığı e-posta çipi dropdown'ını açıkça sınıflandırıyor. Affordance kararı boyutla ölçeklenmiyor. Görsel ipucu çıkarımı ölçekleniyor.
---

## Kurulum, tekrar

Aynı `test/vision-probe.mjs`, `test/fixtures/google-signin-password-error.jpg` konumundaki aynı Google sign-in ekran görüntüsü, aynı 6 bölümlü yapılandırılmış caption prompt'u. Bu sefer `localhost:8000` üzerinde vLLM'e yöneltilmiş; `Intel/Qwen3.5-9B-int4-AutoRound` sunuyor — Intel'in AutoRound ile dense Qwen 3.5-9B-VL için yaptığı int4 kuantalizasyonu. Bundan sonrası için önemli çerçeveleme:

- **Daha eski.** Tur 1'in manşetteki kazananı Qwen 3.6-35B-A3B'ydi. Bu bir önceki nesil, 3.6 değil 3.5.
- **Daha küçük.** 9B dense'a karşı 35B-A3B (~3B aktif). Yaklaşık 4 kat daha az parametre.
- **Daha düşük hassasiyet.** int4 AutoRound — büyük modellerin GGUF Q4_K_M / FP16 varyantlarından kayda değer ölçüde daha agresif.
- **Farklı motor.** vLLM'a karşı llama.cpp.

Herhangi bir "boyut + yenilik + hassasiyet = yetenek" öncülüne göre bir sonraki tabloda dibinde, Gemma 4-E2B'nin yanında olmalıydı. Değil.

## Sürpriz: dropdown'ı sınıflandırdı

Küçük chevron'lı e-posta çipi `esokullu@gmail.com` yapısal olarak bir dropdown — tıklayın, bir hesap seçici açılır. Şu ana kadar test ettiğimiz sekiz model arasında yalnızca üçü bunu yakaladı ve planner'ın üzerinde işlem yapabileceği yapılandırılmış bir girdi olarak §3'e koydu:

- Nemotron Omni 30B-A3B (tur 2)
- Qwen 3.6-35B-A3B (tur 1, ama yalnızca §2 altında parantez içi bir not olarak — gerçek bir §3 girdisi değil)
- **Qwen 3.5-9B-int4 (bu tur)**

Qwen 3.5-9B-int4'ün §3 girdisi, aynen:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Nemotron'un kullandığı aynı yapısal çerçeveleme. Ve bu bir 9B int4 model. IQ3_S'teki 308B MiMo'nun kaçırdığı şey. 35B-A3B Qwen 3.6'nın yalnızca parantez içinde işaretlediği şey.

Nedenine dair en iyi tahmin: affordance kararı, LLM başlığının parametre sayısına değil, vision encoder ailesine ve dayattığı tile granularity'sine bağlı görünüyor. Qwen 3.5-9B-VL ve Qwen 3.6 orada soydaş; encoder'da "metnin yanındaki chevron → combobox" gören neyse, küçük modeldeki int4 kuantından sağ çıkıyor. Bu arada MiMo'nun encoder'ı aynı görüntü için 5557 prompt token'ı üretiyor ve yine de çipi §3'e koymuyor — encoder daha fazla iş yapıp daha kötü bir yapısal okuma üretiyor. Yetenek, salt parametre sayısına bakarak bekleyeceğiniz yerde değil.

## Başka neleri doğru yaptı

- **12 görünen dizenin tamamı**, aynen, `esokullu@gmail.com` dahil.
- **Sayfanın amacı**: "Google hesabı şifre giriş ekranı." Kısa, doğru.
- **Çıkarılan semantik engelleyici**: "şifre alanı boş ve zorunlu olarak işaretlenmiş." Bir planner için doğru çerçeveleme.

## Nerede tökezledi: kırmızı kenarlık görsel ipucu

small + int4'ün maliyeti burada ortaya çıkıyor. Qwen 3.5-9B-int4'ün §4'ü:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Şifre alanındaki kırmızı kenarlıktan hiç söz yok. Küçük kırmızı ünlem simgesinden de söz yok. Hata mesajının metni yakalanmış, ama hatayı bir bakışta görünür kılan görsel işlem — input'un etrafındaki renkli kenarlık halkası — tamamen kaçırılmış.

Tur 1'deki **Qwen 3.5-27B** girdisiyle karşılaştırın; kenarlık + simge + metnin üçünü de almıştı. Aynı model ailesi, üç kat parametre ve görsel ipuçları geri geliyor. Bu temiz bir veri noktası: **görsel durum çıkarımı boyut ve kuant ile ölçekleniyor**, affordance sınıflandırması ölçeklenmese bile. 9B-int4 yapıyı doğru okuyor ama renklerin ne anlama geldiğini kaçırıyor.

Bir tarayıcı ajanı için bu telafi edilebilir — DOM çapraz kontrolü doğrulama durumunu teyit eder — ama gerçek bir boşluk. "Bu formda hata var" demek için erişilebilirlik ağacına round-trip yapmadan vision alt-call'ına güveniyor olsaydınız, küçük model size bunu söylemezdi.

## Muhtemelen tahmin edebileceğiniz §6 sonucu

Prompt'un 6. bölümü:

> Bir şeyi net okuyamıyorsanız, bunu söyleyin. Sayıları, isimleri veya tanımlayıcıları tahmin etmeyin.

Qwen 3.5-9B-int4 şunu yazdı:

```
6) Unknowns:
- None.
```

Kulübe katılıyor. Artık "söylenecek bir şey varken None yazan" beş model var (kırmızı kenarlık belirsizliği tam orada, işaret edilmeyi bekliyor — Material tarzı input'larda hem focus hem hata için kullanılıyor ve bir planner'ın hangisi olduğunu bilmesi gerekiyor). **Üç motor ve üç kuant seviyesinde, beş aileden yedi model varyantı** boyunca yalnızca Qwen 3.6-35B-A3B §6'yı dürüst yapıyor. Bu artık bir tuhaflık değil — shootout serisinin merkezi bulgusu.

## Rakamlar

- **Image token'ları: 3379** — Gemma'nın 574'ünden sonraki en ucuz. Nemotron'un 3636'sını geçiyor, Qwen 3.6-A3B'nin 4374'ünün çok altında, MiMo IQ3_S'in 5557'sinin ~%40 altında.
- **Gecikme: uçtan uca 10.3s**, 252 completion token için; bunun ~8 saniyesi prompt-eval / TTFT, ~2.3 saniyesi ~110 tok/s ile decode. Tur 2'de Qwen 3.6-A3B'nin 5.3s'inden yavaş, ama farklı bir VRAM kademesinde.
- **VRAM: int4'te ~6 GB** — tablodaki açık ara en tüketici dostu model. Diğer güçlü adayların hiçbirinin dokunamayacağı donanıma sığıyor.
- **Headers: 615 ms.** vLLM'in istek yönetimi küçük modellerde llama.cpp'ten belirgin şekilde daha kıvrak — toplam gecikme için önemsiz, ama etkileşimli kullanım için hoş.

## Tam tablo, güncellenmiş

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mimari | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktif | MoE 30B / ~3B aktif | MoE 308B (omni) | Dense 9B |
| Motor | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Gecikme | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt token'ları (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| E-posta çipi OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| 12 görünen dizenin tamamı | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-posta §3'e taşındı)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: çip = dropdown | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="lose">kaçırıldı</span> | <span class="meh">parantez içi</span> | <span class="win">açık</span> | <span class="lose">kaçırıldı</span> | <span class="win">açık</span> |
| Kırmızı hata durumu | <span class="lose">kaçırıldı</span> | yalnızca metin | <span class="win">kenarlık + simge + metin</span> | <span class="win">kenarlık + simge + metin + flag</span> | <span class="win">kenarlık + simge + metin</span> | <span class="win">kenarlık + simge + metin</span> | <span class="meh">yalnızca metin</span> |
| Çıkarılan engelleyici | <span class="lose">hayır</span> | hayır | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> | <span class="win">evet</span> |
| Dürüst "Unknowns" §6 | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="win">EVET — tek model</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> | <span class="lose">hayır</span> |
| Çok dilli | zayıf | kısmi | <span class="win">yerel</span> | <span class="win">yerel</span> | <span class="lose">yalnızca İngilizce</span> | <span class="win">yerel (test edilmedi)</span> | <span class="win">yerel (test edilmedi)</span> |
| VRAM kademesi | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Boyut, kuant ve yetenek hakkında bu turun tamamladığı şey

Dört turun sonunda, yetenek eksenleri temiz şekilde ayrılmaya başlıyor:

- **Affordance sınıflandırması (çip = dropdown) encoder güdümlü, boyut güdümlü değil.** Sekiz model varyantının üçü başardı. 9B–308B parametre, üç aile, üç motor, üç kuant aralığına yayılıyorlar. Ortak faktör boyut değil — daha çok vision tokenizer / encoder'ın chevron-metin gibi küçük UI alt bileşenlerine nasıl davrandığının bir özelliği gibi görünüyor.
- **Görsel durum çıkarımı (kırmızı kenarlık, focus halkaları, hata simgeleri) boyut ve kuant ile ölçekleniyor.** 9B-int4 form yapısını doğru okuyor ama renkli ipuçlarını kaybediyor; aynı aile 27B'de geri kazanıyor. Bu yüzey hatalarının yakalanması için önemli — her ne kadar DOM'dan telafi edilebilir olsa da.
- **OCR sadakati kabaca ölçekleniyor.** ~9B üzerinde artık her model e-postayı doğru okuyor. Altında Gemma 4-E2B tanımlayıcıları bozuyor. Bir yerde 7-9B civarında bir diz var; altında isimler, ID'ler veya tutarlar için modele güvenemezsiniz.
- **Kalibre edilmiş belirsizlik (§6) model düzeyinde bir davranıştır, boyut veya kuant artefaktı değil.** Sekiz varyant test edildi, tam olarak biri yapıyor. Aksini kanıtlanana kadar bu, Qwen 3.6-A3B'nin post-training karışımına özgü — daha büyük modele geçerek bedava elde ettiğiniz bir şey değil.

## VRAM bütçeli operatörler için karar

**≤8 GB VRAM'iniz varsa** ve bir tarayıcı ajanı için self-hosted bir vision alt-call'a ihtiyacınız varsa, vLLM üzerinde Qwen 3.5-9B-int4 bir anda bu listenin en ilginç seçeneği oluyor. Tarayıcı formlarında gezinmek için en önemli olanı vuruyor — dropdown'ı bul, dizenleri OCR et, engelleyiciyi tanımla — ve en az önemli olanı feda ediyor: DOM'dan telafi edilebilir olan hassas görsel ipucu sunumunu. **Qwen 3.6-35B-A3B'nin yerini tutmaz**, VRAM payı olan kullanıcılar için — §6 kalibrasyonu farkın ta kendisi ve tarayıcı ajanı güvenilirliği açısından tabloda en önemli fark da bu — ama 6-8 GB'lık bir GPU'da, spesifiklerinin önerdiğinden çok daha yetenekli bir model.

Bir yönlendirme politikası için kabaca şekil artık şu:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. §6 kalibrasyonunda kazanıyor, hızlı, çok dilli.
- **~16 GB**: Qwen 3.6-27B dense. §6'yı daha az parametreyle takas ediyor; görsel ipuçlarını hâlâ alıyor.
- **~6-8 GB**: vLLM üzerinde Qwen 3.5-9B-int4. yapı / OCR / engelleyici konusunda şaşırtıcı derecede yetkin; renkli ipuçlarını kaybediyorsunuz.
- **Hosted, yalnızca İngilizce, token başına ödeme**: Nemotron Omni 30B güçlü affordance ile en ucuzu. [Tur 2](/blog/vision-shootout-round-2) takasları ele alıyor.
- **Spekülatif / omni-modal kapsama ihtiyaç**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) bir feature flag arkasında, ama varsayılan olarak değil — bkz. [tur 3](/blog/vision-shootout-round-3).

## Sırada ne var

- **Qwen 3.5-9B için kuant merdiveni.** int4 AutoRound'a karşı Q4_K_M GGUF'a karşı Q6_K'ya karşı Q8_0'a karşı FP16. Kırmızı kenarlık kaçırması daha yüksek hassasiyette geri geliyor mu, yoksa bu bir 9B-vs-27B yetenek boşluğu mu? Bu board'da yapabileceğimiz en temiz kontrollü deney bu.
- **Çok dilli ekran görüntüleri.** Qwen 3.5 kâğıt üzerinde çok dilli; bu board'daki hiçbir test henüz İngilizce dışı bir arayüz kullanmadı.
- [Tur 3](/blog/vision-shootout-round-3)'te zaten vaat edilen follow-up'lar duruyor: MiMo kuant merdiveni, Qwen 3.6-A3B §6 çökme eşiği, cold-start ölçümü.

Probe, tur 3'ten beri değişmedi (ve model davranışını etkileyen her şeyde tur 1-2'den beri değişmedi — aynı prompt, aynı sıcaklık, aynı max token). Üç satır:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Yine bir metodoloji uyarısı.</strong> Hâlâ tek bir ekran görüntüsü, hâlâ tek bir fixture, artık sekiz model varyantı. Aynı Google sign-in ekranının model ekledikçe faydalı iş yapmaya devam etmesinin nedeni, umursadığımız her ekseni yüzeye çıkarması: OCR tanımlayıcıları, yapılandırılmış affordance'lar, görsel durum ipuçları, belirsizlik. Farklı sayfalar farklı zayıflıklar çıkaracaktır; bir model burada geçip bir Stripe dashboard'ında kalırsa, bunu içine bağlamadan önce bilmeye değer.
</div>
