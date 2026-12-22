---
title: >
  DiffusionGemma, WebBrain yerel planlayıcı kıyaslamasında 0.35s medyan değerine ulaştı
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code ve VibeThinker-3B, WebBrain'in dondurulmuş ilk araç çağrısı tarayıcı ajanı koşumunda.
excerpt: >
  Gemma 4 12B Coder, North Mini Code ve DiffusionGemma, dondurulmuş eski araç çağrısı kıyaslamasını farklı sunum yollarıyla tamamladı. DiffusionGemma vLLM altında hız sürprizi oldu ve ayrıca görüş yoklamasını da yönetti; ancak difüzyon tarzı üretimi hâlâ WebBrain'e özgü daha fazla güvenilirlik çalışması gerektiriyor. VibeThinker kendi model kartı uyarısını doğruladı: o bir tarayıcı ajanı araç çağırma modeli değil.
titleTag: >
  DiffusionGemma, WebBrain yerel planlayıcı kıyaslamasında 0.35s medyan değerine ulaştı - WebBrain Blogu
ogTitle: >
  DiffusionGemma, WebBrain yerel planlayıcı kıyaslamasında 0.35s medyan değerine ulaştı
ogDescription: >
  Gemma 4 12B Coder, North Mini Code ve DiffusionGemma, WebBrain'in dondurulmuş yerel planlayıcı koşumunu tamamladı; DiffusionGemma hızlı ama WebBrain için henüz yeterince güvenilir değil ve VibeThinker bir araç çağıran ajan modeli değil.
twitterTitle: >
  DiffusionGemma, WebBrain yerel planlayıcı kıyaslamasında 0.35s medyan değerine ulaştı
twitterDescription: >
  WebBrain için dört yeni tarayıcı ajanı planlayıcı adayı üzerinde pratik bir yerel sunum denemesi.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  WebBrain kıyaslamasına dört yeni yerel aday soktuk: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** ve **VibeThinker-3B**. Pratik sonuç: Gemma ve North, dondurulmuş eski ilk araç çağrısı koşumunu Q4'te tamamladı; DiffusionGemma normal llama.cpp sunucusu yolunu kullanamadı ama koşumu vLLM üzerinden çok yüksek hızda bitirdi; VibeThinker ise kendi uyarısını doğruladı: araç çağırma veya otonom ajanlar için eğitilmemiş. DiffusionGemma umut verici, ama henüz WebBrain'in varsayılan yoluna koyacağım bir şey değil.
---

## Ne çalıştırdık

Bu bir sıralama koşusu değildi. Bu bir yerel sunum gerçeklik kontrolüydü: bu modeller WebBrain'in arkasında ilk eylem tarayıcı planlayıcısı olarak durabilir mi?

Kıyaslanabilir koşular için dondurulmuş ilk araç çağrısı koşumunu kullandık:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Yani:

- 100 tek turluk tarayıcı ajanı istemi.
- 23 Mayıs tarihli Claude Sonnet 4.6 WebBrain system prompt'u ve 41 araç şeması, dondurulmuş.
- Eski metin çağrısı uyumluluğu: yerel OpenAI `tools` alanı gönderilmiyor.
- Bir seferde tek etkin istek.
- Bir GGUF yolu varsa ve çalışabiliyorsa `Q4_K_M` GGUF'ler.

Aşağıdaki sıkı sayılar yalnızca modelin ilk eylemini puanlıyor. **Exact**, araç adının ve argümanların beklenen ilk çağrıyla eşleşmesi demek. **Name**, araç adının eşleştiğini ama argümanların farklı olduğunu gösteriyor. **Parsed calls** doğruluktan çok biçim güvenilirliğini ölçer.

## Sonuçlar

| Model | Sunum yolu | Parsed calls | Exact | Name | Medyan | p95 | Gözlemlenen VRAM | Durum |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Temiz metin koşusu |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Parser geçici çözümüyle temiz koşu |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB rezerve | Çok hızlı; görüş yoklaması çalışıyor |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 sunucu dizisi | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB rezerve | Puanlandı ama önerilmiyor |

İki VRAM uyarısı:

- llama.cpp sayıları bir RTX 5090 üzerinde masaüstünde gözlemlenen okumalardır, yalıtılmış laboratuvar ölçümleri değil. 32k bağlam, tam GPU aktarımı, kullanılabildiğinde flash attention, q4 KV ve tek slot dahil.
- vLLM sayıları modellerin asgari bellek ihtiyaçları değil. DiffusionGemma uç noktası RTX 5090'ın neredeyse tamamını rezerve etti ve VibeThinker sunucusu 64k bağlam ile 8 eşzamanlı diziyle yapılandırılmıştı.

## Gemma 4 12B Coder

Model: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Yerel dosya:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma, bu partideki en temiz llama.cpp koşusuydu.

| Metrik | Değer |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hatası | 0 |
| Parsed calls | 94/100 |
| İlk çağrı birebir eşleşmesi | 9/100 |
| Araç adı eşleşmesi | 26/100 |
| Ortalama gecikme | 2.34s |
| Medyan gecikme | 1.91s |
| p95 gecikme | 2.81s |
| En yavaş vaka | 40.5s |
| Gözlemlenen VRAM | ~8.8-9.0 GB |

İyi taraf biçim güvenilirliği. Dondurulmuş eski yol altında Gemma, taşıma hatası olmadan 94 vakada ayrıştırılabilir çağrı üretti. Ayrıca hızlıydı: isteklerin çoğu iki saniye civarında tamamlandı.

Zayıf taraf ilk eylem seçimi. 100 kezden 57'sinde `get_accessibility_tree` çağırdı. Gerçek bir tarayıcı oturumunda bu çoğu zaman güvenli bir davranıştır, ama bu kıyaslama beklenen ilk eylemi ölçüyor. Kullanıcı açıkça bir yere gitmeyi, bir şey aramayı veya bilinen bir sayfayı açmayı istediğinde, "mevcut boş sekmeyi incele" genelde fazla muhafazakâr kalır.

Aynı sunucuya karşı `test/vision-probe.mjs` de çalıştırdık. Yoklama şu hatayla başarısız oldu:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Dolayısıyla bu GGUF, mevcut kurulumda yalnızca bir metin planlayıcı adayı.

## North Mini Code

Model: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF'si [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF) adresinden

Yerel dosya:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North, aşamalı mevcut llama.cpp derlemesinde başarıyla yüklendi:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Ama ilk duman testi bir sunum katmanı sorunuyla karşılaştı. Yerel şablonla North mantıklı bir eylem üretti:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

llama.cpp'nin OpenAI uç noktası, normal bir yanıt dönmeden önce bunu reddetti:

```text
The model produced output that does not match the expected peg-native format
```

Kıyaslanabilir koşu için sunucuyu `--skip-chat-parsing` ile yeniden başlattık ve koşucuya North/Cohere tarzı JSON için dar kapsamlı bir ham eylem çıkarıcı ekledik. İstem aynı dondurulmuş eski istem olarak kaldı ve yapılandırılmış OpenAI araçları gönderilmedi.

| Metrik | Değer |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hatası | 0 |
| Parsed calls | 93/100 |
| İlk çağrı birebir eşleşmesi | 9/100 |
| Araç adı eşleşmesi | 24/100 |
| Ortalama gecikme | 3.30s |
| Medyan gecikme | 3.19s |
| p95 gecikme | 4.02s |
| En yavaş vaka | 5.16s |
| Gözlemlenen VRAM | ~19.5 GB |

North daha yavaştı ve Gemma'dan çok daha ağırdı, ama ilk şablon hatasının düşündürdüğünden daha istikrarlıydı. Gemma gibi o da `get_accessibility_tree`'yi güçlü biçimde tercih etti: 93 ayrıştırılmış çağrısının 59'u o aracı kullandı. 7 araçsız yanıtı vardı.

Görüş yoklaması Gemma ile aynı şekilde başarısız oldu:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Yani North da bu yerel koşuda yalnızca metin.

## DiffusionGemma

Model: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), `nvidia/diffusiongemma-26B-A4B-it-NVFP4` köklü vLLM uç noktası. Yerel llama.cpp uyumu için [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) adresindeki Q4 GGUF'yi de denedik.

Yerel dosya:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma manşetteki sürprizdi.

Baştaki beklenti basitti: model, Gemma 4 26B-A4B'ye yakın eylem kalitesini koruyup çok daha hızlı çalışabiliyorsa yerel ajan dengesi değişir. Büyük ölçüde olan buydu. Eski Gemma 26B koşusunu sıkı eylem kalitesinde geçmedi, ama ilgi çekmeye yetecek kadar yaklaştı ve vLLM sunucusu ısındıktan sonra dramatik biçimde hızlandı.

| Metrik | Değer |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hatası | 0 |
| Parsed calls | 79/100 |
| İlk çağrı birebir eşleşmesi | 10/100 |
| Araç adı eşleşmesi | 26/100 |
| Ortalama gecikme | 0.38s |
| Medyan gecikme | 0.35s |
| p95 gecikme | 0.65s |
| En yavaş vaka | 0.88s |
| Gözlemlenen VRAM | ~32.0 GB vLLM tarafından rezerve |

İlk tek vakalık duman testi 8.8s sürdü ve Firefox'un beklediği `about:addons` yerine `about:extensions` seçti. O ısınmadan sonraki tam 100 vaka koşusu 37.8s duvar süresinde bitti ve vakaların çoğu 200ms ile 650ms arasındaydı. Göz alıcı kısım bu: büyük bir yerel model gibi davranıyor, ama ısınmış vLLM yolu hafif bir yönlendiriciye daha çok benziyordu.

Kalite daha karışıktı. Önceki Gemma 4 26B-A4B kayıtlı koşusuyla karşılaştırıldığında DiffusionGemma:

- Gemma 4 12B Coder ve North Mini Code'dan az miktarda daha iyi exact puanı aldı,
- Gemma 4 12B Coder ile aynı %26 araç adı puanını aldı,
- Gemma 26B'den daha düşük ayrıştırılabilirlik ve 21 araçsız yanıt gösterdi,
- bu tablodaki diğer tüm büyük sınıfı yerel koşullardan çok daha iyi gecikme elde etti.

Uyarı önemli: DiffusionGemma henüz WebBrain'in varsayılan planlayıcısı için yeterince güvenilir hissettirmiyor. Etkileşimli kullanımda bazen, aslında henüz alınmamış bir eylem gerçekleşmiş gibi davranabiliyor. Çalışma hipotezimiz, difüzyon üretim yolunun bu hata biçiminin bir parçası olduğu: normal bir otoregresif planlayıcı kadar adım adım belirlenimli değil ve tarayıcı otomasyonu bu tür durum sürüklenmesini hızlı cezalandırıyor. Hız gerçek; eylem-durumu kalibrasyonu ise hâlâ çalışma istiyor.

Diğer sürpriz görüş. Gemma 4 12B Coder ve North Q4 GGUF'lerinin aksine, vLLM DiffusionGemma uç noktası `vision-probe.mjs` ekran görüntüsünü kabul etti ve Google şifre hatası sayfasının kullanışlı, yapılandırılmış bir açıklamasını üretti. Sayfanın amacını, görünen metni, odaklı şifre girişini ve "Enter a password" hata durumunu doğru tanımladı. Bu onu bir metin planlayıcı merakından öteye taşıyor.

Bilinmesi gereken bir sunum bölünmesi daha var. Standart `llama-server` ve `llama-cli`, kontrol ettiğimiz üç derlemede de Q4 GGUF'yi yüklemedi:

- mevcut Nisan dönemi `G:\llama` derlemesi,
- `G:\llama-b9286`,
- aşamalı resmî Windows CUDA `b9714` derlemesi.

Üçü de aynı mimari hatayla başarısız oldu:

```text
unknown model architecture: 'diffusion-gemma'
```

Bu şu an beklenen bir durum. DiffusionGemma normal bir otoregresif model değil ve GGUF notları DiffusionGemma llama.cpp PR'ına ve özel `llama-diffusion-cli` koşucusuna işaret ediyor. Unsloth GGUF'sinin Hugging Face tartışması da bu yolun şimdilik yalnızca CLI olduğunu, henüz `llama-server` desteği bulunmadığını not ediyor.

Bu yüzden PR dalını yerelde derledik:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Duman testi komutu:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Bu işe yaradı. Tek cümlelik tutarlı bir yanıt üretti ve duman koşusunda toplam 5090 belleğinde ~21.3 GB civarında tepe yaptı. CLI, entropi sınırlı erken durma kullanarak 256 token'lık tuval için yaklaşık 1.3s toplam üretim süresi bildirdi.

Ama yukarıdaki WebBrain puanı GGUF CLI yolundan değil, vLLM'den geliyor. Yerel llama.cpp kullanıcıları için bu hâlâ tak-çalıştır değil. Yeterli VRAM'i olan vLLM kullanıcıları için ise aniden partinin en ilgi çekici adaylarından biri.

## VibeThinker

Model: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

VibeThinker'ı iki şekilde denedik.

Önce bir `Q4_K_M` GGUF çektik ve llama.cpp üzerinden çalıştırdık. O sayılar elendi. Q4 koşusu tekrarlayan yanıtlar, bitmeyen cevaplar, yüksek gecikme ve zayıf araç çağrısı davranışı gösterdi. 3B'lik bir model için bu nicemleme bu kullanım durumu için basitçe fazla kayıplı olabilir.

Sonra BF16 modelini 8000 portunda vLLM üzerinden yeniden çalıştırdık. Bu daha temiz bir veri noktası verdi:

| Metrik | Değer |
| --- | ---: |
| Tamamlanan vaka | 100/100 |
| Taşıma hatası | 0 |
| Parsed calls | 84/100 |
| İlk çağrı birebir eşleşmesi | 2/100 |
| Araç adı eşleşmesi | 19/100 |
| Ortalama gecikme | 6.20s |
| Medyan gecikme | 4.97s |
| p95 gecikme | 15.13s |
| En yavaş vaka | 24.4s |
| Gözlemlenen VRAM | ~26.8 GB vLLM tarafından rezerve |

Bu daha temiz koşu yine de üst akış uyarısını destekliyor. VibeThinker model kartı, araç çağırma veya ajan tabanlı programlama verisiyle eğitilmediğini söylüyor ve onu function calling, API orkestrasyonu veya otonom kodlama ajanları için önermiyor. Bunun yerine yarışmacı programlama tarzı görevleri öneriyor.

Bu burada da görüldü. VibeThinker çoğu zaman çağrı üretti, ama ilk eylem yönlendirmesi zayıftı, araçsız yanıtlar sıradandı ve model çoğu zaman, koşumun somut bir tarayıcı eylemi beklediği yerde genel okuma/inceleme davranışını seçti.

Yani adil yorum dar: VibeThinker akıl yürütme veya yarışmacı programlama istemleri için hâlâ ilginç olabilir, ama bu WebBrain planlayıcı sonuçları onun amaçlanan kullanım durumu için lehine ya da aleyhine kanıt olarak kullanılmamalı.

## Hangilerini test etmeye devam ederdim

Bu partinin pratik yerel adayları vLLM üzerinde DiffusionGemma, Gemma 4 12B Coder ve North Mini Code.

Gemma llama.cpp şeridinde daha hafif ve daha hızlı. North daha ağır, biraz daha yavaş ve bir parser geçici çözümü gerektirdi, ama ham eylemlere izin verildikten sonra tam koşuyu temiz biçimde tamamladı. İkisinin de exact eşleşme puanı aynı ve ikisi de `get_accessibility_tree`'yi aşırı kullanıyor.

Bu da bir sonraki faydalı deneyin model tarafında değil istem tarafında olduğunu düşündürüyor:

- doğrudan gezinme talimatlarını güçlendirin,
- mevcut sekme bariz biçimde ilgisizken incelemeyi caydırın,
- elma-elma karşılaştırma için dondurulmuş eski parser yolunu koruyun,
- istem değişikliğinden sonra Gemma ve North'u yeniden çalıştırın.

DiffusionGemma hız hattı. Partinin en sıra dışı modeli ve vLLM koşusu insanların neden heyecanlandığını gösterdi: ısınmış yönlendirme gecikmesi saniyenin altında olan büyük model davranışı. Geriye kalan soru, istem değişikliklerinin o hızı kaybetmeden araçsız yanıt oranını düşürüp düşüremeyeceği.

Araç eğitimi almış bir varyant çıkana kadar VibeThinker tarayıcı ajanı planlayıcı tablosunun dışında kalmalı.

## Önceki planlayıcı koşularıyla karşılaştırma

Bağlam için, daha önce test ettiğimiz kayıtlı koşular üzerinde aynı sıkı ilk araç çağrısı karşılaştırması aşağıda. Bu, Mayıs kıyaslama gönderisinin puanlama merceğiyle aynı değil; o gönderi modelleri konsensüs ve Sonnet'e karşı karşılaştırmıştı. Bu tablo, her kayıtlı sonucu mevcut `expected/NNN.json` ideal ilk çağrısına karşı yeniden oynatıyor: exact ad artı argüman demek, name yalnızca araç adı demek.

| Model | Parsed calls | Exact | Name | Medyan gecikme |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Daha faydalı karşılaştırma sınıfa göre yapılıyor.

### Orta yoğun: Gemma 4 12B Coder ile Qwen 3.5 9B

Gemma 4 12B Coder ruh olarak Qwen 3.5 9B'ye en yakın olan: dev model katmanının rahat biçimde altında çalışması beklenen orta boy yoğun planlayıcılar.

| Model | Parsed calls | Exact | Name | Medyan gecikme |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma ayrıştırılabilirlikte kazanıyor, ama bu kayıtlı sıkı yeniden oynatmada Qwen 3.5 9B hâlâ daha iyi bir ilk eylem yönlendiricisi. Gemma'nın zayıflığı biçim değil. Eylem seçimi: Qwen'in beklenen aracı daha sık doğrudan seçtiği yerlerde fazla sayıda güvenli ama genel `get_accessibility_tree` çağrısı.

### Mini sınıf: VibeThinker 3B ile Gemma 4 E4B ile Qwen 3.5 4B

Küçük model karşılaştırması, VibeThinker'ın akıl yürütmeyi tarayıcı ajanı araç kullanımına aktarabildiğini kanıtlaması gereken yer. Önceki mini sınıf koşularına karşı bunu yapamıyor.

| Model | Parsed calls | Exact | Name | Medyan gecikme |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Bu, VibeThinker sonucunu daha da netleştiriyor. Kötü Q4 GGUF koşusu yerine BF16/vLLM kullanılsa bile, exact ve yalnızca ad eşleştirmede Gemma 4 E4B ve Qwen 3.5 4B'nin belirgin biçimde gerisinde kalıyor. Bu da model kartı uyarısıyla uyumlu: VibeThinker bir yarışmacı programlama/akıl yürütme modeli olabilir, ama bir tarayıcı ajanı planlayıcı modeli değil.

### Büyük MoE sınıfı: North ile Qwen 3.6 35B-A3B ile Gemma 4 26B

North, sorunun daha ağır bir modelin eski büyük MoE adaylarından daha iyi yönlendirme verip vermediği olduğu büyük yerel katmana ait.

| Model | Parsed calls | Exact | Name | Medyan gecikme |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North operasyonel olarak umut verici çünkü yüklendi, sığdı ve `--skip-chat-parsing` geçici çözümünden sonra ayrıştırılabilir eylemler üretti. Ama ilk eylem kalitesinde eski büyük yerel modelleri geçmiyor. Qwen 3.6 35B-A3B büyük katman eylem seçimi referansı olarak kalıyor. Gemma 4 26B-A4B bu kayıtlı yeniden oynatmada hâlâ DiffusionGemma'dan daha iyi sıkı yönlendirme kalitesine sahip, ama DiffusionGemma hızdaki ayrıklık: 0.35s medyan, Gemma 26B için 1.4s ve Qwen 35B için 10.3s.

O Qwen gecikmesini model hakkında son söz olarak okumamak gerekir. Yaklaşık on saniyede, Gemma 4 26B'nin bir saniye civarı koşusundan ve DiffusionGemma'nın ısınmış saniyenin altındaki vLLM yolundan çok daha yavaş, ama daha iyi bir vLLM yapılandırmasıyla Qwen 3.6 35B-A3B'de geliştirme payı olduğunu hâlâ düşünüyorum. Kalite sinyali o kadar güçlü ki, gecikme farkını kalıcı saymadan önce sunum yığını daha fazla ayarlamayı hak ediyor.

Yeni modeller sıkı ilk eylem doğruluğunda önceki liderleri geçmedi. Onların daha güçlü sinyali operasyonel: DiffusionGemma vLLM üzerinden gerçekten hızlı ve görüş yetenekli, Gemma 4 12B Coder hafif ve ayrıştırılabilir, North Mini Code ise ağır ama yerel eylem biçimine izin verildiğinde o da ayrıştırılabilir. Üçü de eylem seçiminde eski Qwen, MiniMax, Sonnet veya Nemotron koşularına meydan okumadan önce istem çalışması gerektiriyor.
