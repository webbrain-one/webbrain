---
title: >
  WebBrain Compass yayında, ve işte sıradaki benchmark'larını yapacağımız yerel modeller
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass artık en son main dalında yayında, böylece yerel bir LLM çalıştırmadan veya kendi API anahtarınızı getirmeden WebBrain'i deneyebilirsiniz. Barındırılan güzergâh istek sınırlı, ancak tarayıcı ajanının nasıl hissettirdiğini görmek için yeterli. Sırada: VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B ve Cohere North-Mini-Code 30B için pratik yerel-VRAM bantlarında benchmark'lar.
excerpt: >
  WebBrain Compass en son main dalında yayında, yani yerel bir LLM veya API erişimi olmadan WebBrain'i deneyebilirsiniz. İstek sayısı sınırlı, ama ilk bakış için faydalı. Donanım bandına göre sıradaki yerel model benchmark setini de hazırlıyoruz: 4-12GB, 12-24GB ve 24-64GB VRAM.
titleTag: >
  WebBrain Compass yayında, ve işte sıradaki benchmark'larını yapacağımız yerel modeller - WebBrain Blogu
ogTitle: >
  WebBrain Compass yayında, artı sıradaki yerel model benchmark listesi
ogDescription: >
  Yerel bir LLM veya API anahtarı olmadan en son main dalından WebBrain'i deneyin, ardından VRAM seviyesine göre pratik yerel modeller için sıradaki benchmark'larımızı takip edin.
twitterTitle: >
  WebBrain Compass yayında
twitterDescription: >
  Sınırlı bir ilk bakış için yerel LLM veya API anahtarı gerekmiyor. Sırada: VRAM seviyesine göre yerel model benchmark'ları.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  İki güncelleme. Birincisi: **WebBrain Compass artık yayında** en son `main` dalında, yani yerel bir LLM olmadan ve kendi API erişiminizi getirmeden WebBrain kullanmaya başlayabilirsiniz. Az sayıda barındırılan istekle sınırlı, ama ürün döngüsünü görmek, tarayıcı-ajanı akışını denemek ve kendi yerel veya API destekli modelinizi bağlamak isteyip istemediğinize karar vermek için yeterli. İkincisi: sıradaki benchmark geçişimiz, insanların gerçekten sahip olduğu donanım için en iyi yerel modellere, VRAM'e göre gruplanmış şekilde odaklanacak.
---

## WebBrain Compass yayında

Şimdiye kadar WebBrain'i ciddi şekilde denemek, iki şeyden birinin hazır olmasını gerektiriyordu: yerel bir model sunucusu veya barındırılan bir model sağlayıcısı için API anahtarı. Sürdürülebilir kullanım için hâlâ en iyi kurulum bu, ama ilk bakış için fazla sürtünme.

Yeni bulut yolu, bu ilk çalıştırma engelini kaldırıyor. [WebBrain GitHub deposundan](https://github.com/webbrain-one/webbrain) en son `main` dalını indirip kurun, ardından WebBrain'i her zamanki gibi çalıştırın. Yerel bir LLM veya harici API sağlayıcısı yapılandırmadan sınırlı sayıda istek için yerleşik WebBrain Compass güzergâhını kullanabilirsiniz.

Bu, sınırsız bir barındırılan katman olmak için tasarlanmadı. Nokta daha basit: WebBrain'i kurabilmeli, tarayıcı ajanını denemeli ve model kurulumuna zaman harcamadan önce iş akışının mantıklı olup olmadığını görebilmelisiniz.

<div class="callout">
<strong>Önerilen yol:</strong> en son <code>main</code> dalından kurun, önce sınırlı WebBrain Compass isteklerini deneyin, ardından daha ağır kullanım için hazır olduğunuzda yerel veya API destekli bir modele geçin.
</div>

## Sırada neyi benchmark ediyoruz

Sıradaki benchmark seti pratik yerel dağıtım hakkında. "En iyi model" tek bir kategori değildir. 48GB kartta mükemmel olan bir model, dizüstü GPU'su olan biri için anlamsız olabilir ve yeterince hızlı olduğu için keyif veren minik bir model, daha zor tarayıcı-ajanı planlaması için fazla zayıf olabilir.

Bu yüzden sıradaki adayları yaklaşık VRAM bandına göre grupluyoruz.

## 4GB ile 12GB VRAM

| Model | Listede neden var |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Ağırlığının üzerinde vurması en muhtemel küçük model adayı bu. Topluluğun iddiası basit: kendi boyut sınıfının yakınındaki modelleri yeniyor ve çok daha büyük olanlara meydan okuyor; önceki sürüm zaten güçlü matematik-benchmark performansı göstermişti. WebBrain için soru, bu akıl yürütmenin araç seçimini ve tarayıcı kontrolünü aktarıp aktarmadığı. |

3B model hakkında faydalı olan sadece sığması değil. 12B+ modelleri sinir bozucu kılacak donanımda, tarayıcı-ajanı döngüsünü etkileşimde tutacak kadar hızlı olabilir. VibeThinker-3B araç çağırma konusunda kendini kanıtlarsa, giriş seviyesi yerel kullanım için ciddi bir varsayılan aday haline gelir.

## 12GB ile 24GB VRAM

| Model | Listede neden var |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Zaten güçlü bir tabanın üzerine inşa edilmiş, kodlamaya yönelik ayarlanmış, retler azaltılmış ve 262k bağlam penceresi hedefiyle yayınlanmış. Fable izleri, modelin uzun görev durumunu ve düzenleme niyetini bellekte tutması gereken ajan tarzı çalışmalar için onu özellikle ilginç kılıyor. |

Bu, tek bir tüketici GPU'su olan WebBrain kullanıcıları için muhtemelen en önemli katman. İyi bir 12B kodlayıcı, dağınık sayfalar hakkında akıl yürütecek kadar büyük ve yerel olarak çalışıp her eylemi bir beklemeye çevirmeyecek kadar küçük olabilir.

## 24GB ile 64GB VRAM

| Model | Listede neden var |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B zaten bizim kullanım senaryomuz için en işlevsel açık yerel model ailelerinden biriydi. Difüzyon varyantı, insanların tüketici donanımında son derece yüksek throughput bildirmesi nedeniyle ilginç. O hız, araç kalitesini koruyarak sürerse, yerel-ajan dengesini değiştirebilir. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Kodu ve geri getirmeyi tutarlı şekilde ciddiye almış bir laboratuvarın yeni 30B kodlama modeli. Bu "yerel kodlama tavanını zorlama" adayı: en küçük kurulum için değil, ama daha güçlü yerel planlama ve kod düzenleme davranışı isteyen kullanıcılar için test etmeye çok değer. |

Bu katman, yerelin kendi donanımınızın gizlilik ve gecikme profilini korurken kalite açısından küçük barındırılan-model güzergâhlarıyla rekabet etmeye başladığı yer. Benchmark sorusu sadece "hangi model en yüksek puanı alıyor?" değil. Aynı zamanda "hangi model saniye başına en iyi eylem kalitesini veriyor?"

## Önce neyi test etmiyoruz

0xSero'nun daha geniş öneri listesi, çok büyük çoklu-GPU kurulumları için GLM-5.2-REAP'e de değinmişti. Bunu bu ilk WebBrain yerel benchmark geçişinden bilinçli olarak dışarıda bırakıyoruz.

Bu, model hakkında bir yargı değil. Bir kapsam kararı. Bir kurulum birden fazla iş istasyonu GPU'su veya kümelendiş küçük sistemler gibi bir şeye ihtiyaç duymaya başladığında, çoğu WebBrain kullanıcısının sorduğu soruya cevap vermeyi bırakır: zaten sahip olduğum donanımda yerelde ne çalıştırmalıyım?

## Onları nasıl puanlayacağız

İlk geçiş, son tarayıcı-ajanı yazılarımızla aynı temel standardı kullanacak: dondurulmuş istemler ve araç şemaları, ilk-eylem araç seçimi, ayrıştırılabilirlik, gecikme ve hata modları. Bizi ilgilendiren, gerçek tarayıcı döngüsüyle temasta hayatta kalan model davranışı, sadece sıralama tahtası iddiaları değil.

Her model için ana sorular şunlar:

- Araçları güvenilir şekilde mi çağırıyor, yoksa sohbet-asistanı düz yazısına mı geri düşüyor?
- Doğru ilk tarayıcı eylemini mi seçiyor?
- Her seferinde ayrıştırılabilir argümanlar mı üretiyor?
- Ajan hâlâ kullanılabilir hissettirecek kadar hızlı mı kalıyor?
- Normal tarayıcı işlerini gerektiğinden daha sık mı reddediyor?

Bulut yolu, herkese bugün WebBrain'i denemenin düşük sürtünmeli bir yolunu veriyor. Yerel benchmark geçişi sıradaki kararı netleştirmeli: sınırlı barındırılan isteklerin ötesine geçmeye hazır olduğunuzda, kendi donanımınızda hangi modeli çalıştırmalısınız?
