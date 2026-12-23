---
title: >
  LingLoop: araç çağırmada 27B'lik ternary bir modeli yenen Inkling ilhamlı 8B MoE
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Ling-3.0-tiny'nin çekirdek katmanlarını Thinking Machines'in Inkling 2 Mini'yi döngüye aldığı şekilde döngüye aldık, taban donmuşken 12.63M parametreli bir adaptör eğittik ve WebBrain-LingLoop-8B-A1.3B'yi elde ettik. Eşleştirilmiş nicelleştirilmiş çalıştırmamızda, 5.62 GB'lık Q4_K_M derlemesi örneklenmiş BFCL ortalamamızda 59.38% skorlarken 5.99 GB'lık ternary Bonsai 2.5 27B 57.50% aldı.
excerpt: >
  LingLoop donmuş bir 8B hibrit MoE tabanını alır ve 16 çekirdek katmanını küçük, eğitilmiş bir cross-pass adaptörü üzerinden iki kez çalıştırır. Sonuç, örneklenmiş BFCL araç çağırma ortalamamızda 61.25% puan alır — tabanın 10.63 puan üzerinde — ve eşleştirilmiş nicelleştirilmiş bir çalıştırmada 5.62 GB'lık Q4_K_M derlemesi, 5.99 GB'lık ternary Bonsai 2.5 27B'yi yener (59.38% vs 57.50%).
titleTag: >
  LingLoop: araç çağırmada 27B'lik ternary bir modeli yenen Inkling ilhamlı 8B MoE - WebBrain Blogu
ogTitle: >
  8 GB GPU'lar için LingLoop: Inkling ilhamlı 8B MoE
ogDescription: >
  Donmuş bir 8B MoE tabanında döngülü derinlik: örneklenmiş BFCL'de tabana göre +10.63 puan ve 5.99 GB'lık ternary Bonsai 2.5 27B'yi geçen eşleştirilmiş bir Q4_K_M çalıştırması.
twitterTitle: >
  LingLoop: 8B döngülü MoE, 1.3B aktif, 8 GB'a sığar
twitterDescription: >
  Donmuş taban + 12.63M parametreli döngü adaptörü. 61.25% örneklenmiş BFCL; eşleştirilmiş bir Q4_K_M çalıştırmasında ternary Bonsai 2.5 27B'yi yener.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny) modelini aldık, 16 çekirdek katmanını [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark)'nin orta katmanlarını döngüye aldığı şekilde iki kez çalıştırdık ve taban ağırlıkları donmuş haldeyken **12.63M parametreli bir adaptör** eğittik. Ortaya çıkan [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): toplam kabaca 8B parametre, token başına 1.3B aktif, nicelleştirilmiş yaklaşık 5.3 GB ve **eşleştirilmiş nicelleştirilmiş bir çalıştırmada örneklenmiş BFCL araç çağırma ortalamamızda 59.38%** — 57.50% alan 5.99 GB'lık ternary Bonsai 2.5 27B'nin önünde. Tüm ayrıntıları [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) adresinde yayımladık.
---

## LingLoop nedir

LingLoop bizim ilk döngülü derinlik modelimiz. Fikir, orta 12 katmanı her ileri geçişte üç kez çalışan ve daha önce OpenRouter planlayıcı harness'ımızda benchmarkladığımız Thinking Machines'in Inkling 2 Mini'sinden geliyor. Inkling 2 Mini büyük — toplam 26.4B, 5.4B aktif, karışık hassasiyette yaklaşık 20 GB — bu yüzden WebBrain'in hedeflediği 8 GB GPU sınıfına sığmıyor.

LingLoop aynı yapısal fikri küçük ve zaten açık bir tabana uyguluyor: 128 uzmanlı (token başına 8 aktif) 24 katmanlı hibrit bir mixture-of-experts modeli olan Ling-3.0-tiny. Taban ağırlıkları donmuş kalır; yalnızca, döngüdeki katmanların ikinci geçişinin birinciden durum okumasını sağlayan küçük bir cross-pass adaptörü eğitiyoruz. Yaklaşık 12.63M eğitilebilir parametre işi halletti.

Asıl mesele tam olarak bu tasarım tercihidir. Döngülü derinlik genellikle bir mimari değişikliği olarak sunulur — modeli yeniden eğitir veya yeniden yazarsınız. Burada bu bir eklenti: taban checkpoint'i değişmemiş, adaptör küçük ve ikinci geçiş fiziksel katmanlar yerine yalıtılmış sanal katmanlardan çalışıyor, dolayısıyla ilk geçiş orijinal modelin ilk geçişiyle bit bit aynı.

## Döngü nasıl çalışıyor

Ling-3.0-tiny'nin 24 katmanı altı adet `[3 KDA + 1 MLA]` bloku şeklinde düzenlenmiş — her blokta üç KDA dikkat katmanı artı bir MLA katmanı. LingLoop'un düzeni şöyle:

- **Prelude, katmanlar 0..3:** bir kez çalışır
- **Core, katmanlar 4..19:** iki kez çalışır
- **Coda, katmanlar 20..23:** bir kez çalışır

Pass 0 fiziksel slotları `4..19` kullanır. Pass 1 aynı 16 mantıksal katmanı yine çalıştırır, ama **yalıtılmış sanal slotlar `24..39`** üzerinden — yinelenen durum için ayrı ağırlık setleri, böylece ikinci geçiş birincinin üzerine yazamaz.

İki geçiş arasında durum, eğitilen adaptör üzerinden değiştirilir:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Eklenen 12.63M parametre, bu değişimdeki depth-attention okuyucuları ve rank-64 zero-init kapılarıdır. Zero-init, eğitimin başında adaptörün neredeyse bir kimlik geçişi olduğu anlamına gelir; bu da döngü ikinci gezintiyle faydalı bir şey öğrenirken donmuş tabanın davranışını bozulmadan tutar.

Model yine token başına yaklaşık 1.3B aktif barındıran 8B parametreli bir makine. Çekirdek katmanlarda 2x geçiş kapasite değil hesaplama mal eder — ki bir 5.3 GB'lık nicelleştirilmiş derlemenin 8 GB'lık bir GPU'da göze alabileceği takas tam olarak budur.

Aynı fikri önce daha büyük bir tabanda denedik: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) Ring-mini-2.0'ın 5..14 katmanlarını 10.5M ek parametreyle döngüye alıyor. LingLoop, hibrit KDA/MLA tabanına uygulanan daha küçük kardeş:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Taban | Ring-mini-2.0 | Ling-3.0-tiny |
| Toplam / aktif | 16.4B / 1.4B | ~8B / 1.3B |
| Fiziksel katmanlar | 20 | 24 |
| Döngüdeki katmanlar | `5..14` | `4..19` |
| Geçişler | 2 | 2 |
| Sanal slotlar | `20..29` | `24..39` |
| Eklenen parametreler | 10.5M | 12.63M |
| GGUF mimarisi | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Araç çağırma: tabana göre +10.63 puan

Benchmark, örneklenmiş BFCL araç çağırma değerlendirmemiz: 80 tek turluk Python AST vakası ve 20 çok turluk simülatör vakası. Aşağıdaki altı modelin tamamı aynı vakaları çalıştırdı. LingLoop'u safetensors checkpoint'inden, Inkling-2-Mini'yi IQ4_NL GGUF olarak ve diğer baseline'ları Q4_K_M GGUF olarak değerlendirdik; ortalama iki paketi eşit ağırlıklandırır.

| Model | BFCL iki paket ortalaması |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Döngülü model, 35B aktifli Qwen3.6 MoE'yi ve Inkling 2 Mini'yi geniş bir farkla geçiyor ve token başına aktif parametrelerin yaklaşık üçte biriyle 27B'lik dense Qwen3.8'in 6.25 puan yakınına yerleşiyor.

İşin ilgi çekici kısmı dökümde. Ling-3.0-tiny tabanına karşı:

- Tek tur: **73/80 → 74/80** — taban tek atımlık araç çağrılarında zaten tavanına yakındı, bu yüzden döngü orada neredeyse hiçbir şey kazandırmıyor.
- Çok tur: **2/20 → 6/20** — döngü, çok turluk tamamlamayı üçe katladı.

Bu desen, ajan ortamlarında döngülü derinliğin argümanıdır: tek atımlık araç çağrıları küçük MoE modelleri için çözülmüş bir sorun, ancak çok turluk araç kullanımı 8B sınıfı modellerin dağıldığı yer; ve çekirdek katmanlarda ikinci bir geçiş, modele çok adımlı bir araç sohbetinin ipini koruması için ikinci bir şans vermenin ucuz yolu.

## Eşleştirilmiş 8 GB çalıştırması: LingLoop Q4_K_M vs Bonsai 2.5 27B

Bu ağırlık boyutunda araç çağırma için LingLoop'u mevcut en iyi ternary nicelleştirilmiş seçenekle eşleştirdik: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), açık kaynak hale geldiğinde haberini yapmıştık. İki GGUF derlemesi de eşleştirilmiş promptlar, token sınırları ve puanlamayla aynı vakaları çalıştırdı. Dosya boyutları ondalık GB.

| Eşleştirilmiş benchmark | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL tek tur | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL çok tur | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop, tek tur ve IFEval marjlarını alıyor, çok turda berabere kalıyor. Örneklenmiş ortalamamızda: **59.38% vs 57.50%** — 1.3B aktif parametreli bir 8B model, 0.37 GB daha büyük bir 27B ternary modeli, bir tarayıcı ajanının hayatının söz konusu olduğu araç çağırma iş yükünde geride bırakıyor.

İki dürüst çekince. Çok tur iki modelde de hâlâ 25%, ki mutlak olarak düşük; döngü LingLoop'ta bunu tabana göre ikiye katladı, ama tüm model sınıfı henüz kesintisiz araç sohbetlerinde iyi değil. Ve iki sayı da örneklenmiş alt kümemizden, BFCL paketinin tamamından değil.

## LingLoop ne değil

Baştan söylemeye değer bazı sınırlar, çünkü bunları model kartında da belirtiyoruz:

- **Yalnızca metin.** LingLoop bir metin modeli. Sayfalara da bakabilen yerel bir model istiyorsanız, bu ayrı bir yazı.
- **Belirli bir llama.cpp derlemesi gerekir.** GGUF mimarisi `bailingmoe3_loop`, ki henüz stok llama.cpp'de yok. `bailingmoe_loop` ailesi desteği olan bir derleme kullanın — doğrulamamız `bailingmoe2_loop`, `bailingmoe3_loop` ve `inkling2_loop` üzerinde `test-llama-archs -a loop` testini yeşil geçirdi.
- **Nicelleştirilmiş derlemeler deneysel.** BF16 ve nicelleştirilmiş checkpoint'ler tek geçişli modeli yakından yeniden üretiyor — 58 tokenlık bir parite promptunda PPL 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — ama bunların üzerine üretim yolları kurmadan önce bağımsız değerlendirme önerilir.

Yine de asıl manşet 8 GB'a sığması: Q4_K_M derlemesi tam offload ile tek bir 8 GB GPU'da çalışıyor.

## Başlarken

İndirmeler (boyutlar ondalık GB, [model sayfası](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)ndan):

| Dosya | Tür | Boyut |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

`bailingmoe3_loop` yetenekli bir llama.cpp derlemesiyle hızlı başlangıç:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Doğrulama yanıtımızı üreten yol bu completion yoluydu (`17 × 23` için `391`). Temel Ling sohbet şablonunu uygulamak için `--no-conversation` yerine `--single-turn` kullanın; sohbet yolunda model nihai yanıttan önce kısa bir düşünce zinciri üretebilir.

## Topluluk tartışması ve neleri izliyoruz

[r/LocalLLaMA başlığı](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) ayrıntıların ve soruların yaşadığı yer. En yakından izlediğimiz iki şey:

1. **Döngülü mimariyi upstream'e taşımak.** `bailingmoe3_loop` bizim llama.cpp derlememizde çalışıyor, ama döngülü-MoE mimarileri stok ya da yaygın kullanılan bir derlemeye gelene kadar modeli çalıştırmak kolay değil. Onu destekleyen her ek ekosistem derlemesi, sürümü daha fazla insan için gerçeğe dönüştürür.
2. **Asıl sınır çok tur.** Eşleştirilmiş bir 8 GB çalıştırmasında 25% çok tur, bu boyutta elimizdeki en iyi sayı, ama mutlak olarak hâlâ kötü. Döngü bunu tabana göre üçe katladı, ki yönün doğru olduğunu söylüyor; kalan farkın büyüklüğü küçük model ajan eğitiminde daha çok iş olduğunu söylüyor.

Ve 8 GB hikâyesi tutarsa, göz önündeki devamı 12–16 GB sınıfı için 16B'de RingLoop — aynı döngü, daha büyük taban, zaten Hugging Face'te.

## Sonuç

LingLoop büyük bir fikre küçük bir bahis: döngülü derinliğin, tam bir mimari yeniden yazımı yerine küçük açık MoE tabanları için ucuz, eklemeli bir yükseltme olduğu fikri. Donmuş bir 8B model artı 12.63M eğitilebilir parametre, tabanına göre örneklenmiş BFCL'de 10.63 puan kazandı, eşleştirilmiş nicelleştirilmiş çalıştırmalarda 35B aktifli bir MoE'yi ve 27B ternary bir modeli yendi ve tek bir 8 GB GPU'ya sığıyor.

Yalnızca metin, belirli bir llama.cpp derlemesi istiyor ve çok tur skoru mutlak olarak düşük. Ama 5.3 GB'ta, küçük GPU'lu bir WebBrain kurulumunu yönlendirebileceğimiz şu anki en güçlü araç çağırma modeli — ve bizim modelimiz, dolayısıyla geliştirmeye devam edebiliriz.
