---
title: >
  Tarayıcı araç çağırmasında Liquid LFM 2.5-8B-A1B: yeni cihaz-üstü MoE nereye oturuyor
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Browser-agent araç-çağırma kıyaslamamıza Liquid AI'nın LFM 2.5-8B-A1B modelini (toplam 8.3B / etkin 1.5B MoE) ekledik. Claude Sonnet 4.6 karşısında iki küçük Qwen'i geçiyor ama Gemma 4-E2B'ye kaybediyor. Ayrıca: puanlamamızı baştan değiştiren bir araç-şeması sürüklenmesi hatası ve lisans asimetrisinin (LFM'nin 10 M$ gelir uçurumu ile Gemma 4'ün düz Apache 2.0'ı) damıtma kararını neden Gemma'ya çevirdiği.
excerpt: >
  Liquid AI'nın yeni yayımlanan LFM 2.5-8B-A1B'si (toplam 8.3B / etkin 1.5B seyrek MoE) tarayıcı-ajanı kıyaslamamıza katılıyor. Claude Sonnet 4.6 karşısında iki küçük Qwen'i geçiyor ve Gemma 4-E2B'nin erişim mesafesinde — ama küçük model damıtma yuvası için düz Apache 2.0, LFM'nin 10 M$-gelir-uçurumlu lisansına karşı hâlâ kazanıyor. Ayrıca: yakaladığımız bir araç-şeması sürüklenmesi hatası ve yayımladığımız dondurma düzeltmesi.
titleTag: >
  Tarayıcı araç çağırmasında Liquid LFM 2.5-8B-A1B: bir cihaz-üstü MoE WebBrain ile buluşuyor - WebBrain Blogu
ogTitle: >
  Tarayıcı araç çağırmasında Liquid LFM 2.5-8B-A1B: nereye oturuyor
ogDescription: >
  Liquid AI'nın 8B/1.5B-etkin cihaz-üstü MoE'si tarayıcı-ajanı kıyaslamamızda — ve ortaya çıkardığı metodoloji hatası.
twitterTitle: >
  Tarayıcı araç çağırmasında Liquid LFM 2.5-8B-A1B: nereye oturuyor
twitterDescription: >
  Bir cihaz-üstü 8B/1.5B-etkin MoE ile Sonnet 4.6. Ayrıca: gelecekteki tüm kıyaslama puanlamamızı geriye dönük değiştiren bir araç-şeması sürüklenmesi hatası.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Tarayıcı-ajanı araç-çağırma kıyaslamamıza Liquid AI'nın **LFM 2.5-8B-A1B**'sini — yeni yayımlanan cihaz-üstü seyrek Mixture-of-Experts modeli — ekledik. Claude Sonnet 4.6 karşısında iki küçük Qwen'i (0.8B ve 2B) geçiyor ve token başına yalnızca 1.5B parametre etkinleştirmesine rağmen Gemma 4-E2B'nin erişim mesafesine giriyor. Aynı çalıştırma, gelecekteki her kıyaslama puanlamamızı geriye dönük değiştiren bir metodoloji hatasını da yüzeye çıkardı: WebBrain araç şeması çalıştırmalar arasında sürüklendiğinde, “Sonnet'a karşı” puanı adil olmaktan çıkıyor. Şemayı dondurarak düzelttik.
---

## LFM 2.5-8B-A1B nedir?

Liquid AI, [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) modelini 28 Mayıs 2026'da — bu kıyaslamadan günler önce — yayımladı. Cihaz-üstü dağıtım için inşa edilmiş hibrit bir seyrek-MoE: **toplam 8.3B parametre, token başına 1.5B etkin** (isimdeki “A1B” kabaca 1B etkiye işaret ediyor). Mimari, Liquid'in LFM2 omurgasını (24 katman: 18 kapılı kısa konvolüsyon “LIV” bloğu ve 6 gruplanmış-sorgu-dikkat bloğu) katman 3'ten itibaren katman-başına seyrek-MoE FFN'lerle eşleştiriyor — katman başına 32 uzman, normalize-sigmoid kapılama üzerinden top-4 yönlendirme. Bağlam penceresi 131.072 token. Ön eğitim: 38T token, ayrıca talimat takibi, araç kullanımı, matematik ve bilgi muhakemesini açıkça hedefleyen büyük ölçekli RL sonrası eğitimi.

Laboratuvar, MIT'nin sıvı-sinir-ağı araştırmalarından doğdu ve LFM serisini uçta verimlilik — telefonlar, dizüstüler, NPU'lar — etrafında kurdu; frontier ölçeğinde doğruluğun peşinden koşmak yerine. 8B-A1B varyantı aynı zamanda açıkça bir *muhakeme* modeli: nihai cevabından önce açık bir düşünce zinciri üretiyor. Bu ayrıntı, modelin tarayıcı görevlerindeki davranışı için önemli çıkıyor. Açık ağırlıklar [Hugging Face](https://huggingface.co/LiquidAI) üzerinde. Ollama paketi `maternion/lfm2.5` üzerinden `localhost:11434` adresinde test ettik — kıyaslamamızın geri kalanıyla aynı düzenek.

Dikkatimizi çeken: Liquid AI, 2.5 serisinin IFEval ve IFBench'te akran küçük modellerin önünde olduğunu iddia ediyor ve araç kullanımını birincil bir RL eğitim hedefi olarak öne çıkardılar. Tarayıcı araç çağırması daha sıkı bir sınav — modelin geniş bir şemadan doğru aracı seçip geçerli argümanlar geçirmesi gerekiyor. Şema gerçek WebBrain araçları olduğunda, araç-kullanımı eğitim iddiasının tutup tutmadığını görmek istedik.

## Yakaladığımız hata (ve neyi değiştirdik)

İlk LFM 2.5 çalıştırması korkunç görünüyordu — Sonnet ile %34 eşleşme, 14 model arasında son sıra. Bunu yazmak üzereyken şüpheli bir şey fark ettik: LFM 2.5'in gördüğü sistem istemi ve araç listesi, bir hafta önce Sonnet'in gördüklerinin aynısı değildi.

WebBrain'in araç şeması `src/chrome/src/agent/tools.js` içinde yaşıyor ve sürümler arasında evriliyor. 23 Mayıs referans çalıştırması (ki Sonnet onu tanımlamıştı) ile 30 Mayıs LFM çalıştırması arasında iki araç kaldırılmıştı (`execute_js`, `download_file`) ve üçü eklenmişti (`drag_drop`, `hover`, `wait_for_stable`). Sistem istemi de değişmişti. Yani Sonnet'in 100 seçiminden 8'i, LFM 2.5'in erişiminin bile olmadığı araçlardı. Farklı bir şemaya karşı “Sonnet ile eşleşme” puanlamak geçersiz.

Bunu kıyaslama çalıştırıcısına bir **dondurulmuş referans** modu ekleyerek düzelttik: Sonnet'in çalıştırmasından sistem istemi ve araç dizisinin anlık görüntüsü, her karşılaştırmada birebir yeniden oynatılıyor. Çalıştırıcı artık `--freeze freeze/baseline-2026-05-23.json` kabul ediyor ve şemayı sabitliyor. LFM 2.5'i dondurulmuş referans altında yeniden çalıştırınca:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Dondurma kozmetik değil.</strong> Eklenmesi LFM 2.5'i Sonnet ile <strong>%34 → %40</strong> eşleşmeye taşıdı. Altı yüzde puanı, sadece modele referansın gördüğü aynı araç listesini ve sistem istemini vererek geri kazandık. Bu, daha önce işlediğimiz metodoloji hatasının büyüklüğü ve gelecekteki her karşılaştırmaya da gömülmüş olacaktı. Bu noktadan sonra yayımladığımız her kıyaslama dondurulmuş referansı kullanıyor.
</div>

## LFM 2.5 nasıl karşılaştırılıyor

Dondurulmuş referans altında LFM 2.5, Sonnet ile %40 eşleşmede, daha sıkı “Sonnet bir araç seçtiğinde eşleşme” metriğinde %38 (Sonnet'in araç döndürmediği 8 vakayı dışlıyor) ve %83 araç-çağırma oranında konumlanıyor. Liderlik tablosunda yerine bakın:

| # | Model | Sonnet'a karşı eşleşme | Eşleşme (yalnızca araç) | Araç çağırma oranı | Sınıf |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referans</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B yoğun |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B yoğun |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-etkin |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-etkin |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B yoğun |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B efektif |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B efektif |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-etkin |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">yeni</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-etkin** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B yoğun |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B yoğun |

## Doğru karşılaştırma: etkin / efektif hesaba göre

Ham sıra (14 içinde 12.) yanıltıcı çünkü “toplam parametre” sütunu bu modellerde çok farklı şeyler ifade ediyor. LFM 2.5-8B-A1B'nin 8.3B saklanan ağırlığı var ama token başına yalnızca 1.5B ateşliyor. Gemma 4 E-serisi MatFormer + Katman-Başına Gömme kullanıyor, böylece “2.3B efektif” gerçekten çalıştırma maliyeti, daha büyük bir saklanan ayak izine rağmen. Qwen 3.5 küçük modelleri düz yoğun. Dürüst karşılaştırma *çıkarım anındaki etkin veya efektif parametrelere* göre:

| Model | Etkin / efektif | Saklanan | Sonnet'a karşı eşleşme | Araç çağırma oranı |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B efektif | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (yoğun) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B etkin | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (yoğun) | 0.8B | 0.8B | 37.0% | 90% |

1–2.5B etkin-parametre bandında Gemma 4-E2B %63 ile tarayıcı-ajanı şampiyonu olmayı sürdürüyor — bu ağırlık sınıfında hiçbir şey ona yaklaşamıyor. LFM 2.5 aralarında ikinci, %40 ile, benzer etkin hesaplamayla iki küçük Qwen'i 3–4 puan geçiyor. Not etmeye değer: LFM 2.5 bu grubun en büyük *saklanan* ayak izine sahip (fp16'da 8.3 GB ağırlık, int4'te yaklaşık 4.6 GB), yani çalıştırırken küçük ama diskte küçük değil — MoE'nin ödünleşimi.

Liquid AI'nın 2.5 serisi araç kullanımı için ayarlı iddiası, veriler kısmen destekliyor. %83'lük araç-çağırma oranı, “araca güvenli-ama-yanlış” küçük Qwen'ler (%89–90) ile Sonnet'in daha ölçülü %92'si arasında oturuyor. Model doğru oranda araçlara *uzanmayı* öğrenmiş. Eksik kaldığı yer araç *seçimi* — belirli bir DOM'u yöneten görev için doğru aracı seçmek. Bunun bir kısmının yalnızca-muhakeme eğitiminden kaynaklandığını düşünüyoruz: CoT-önce bir model, eylemden önce düşünerek token yakıyor ve bu, tek atımlık bir kıyaslamada “araç çağrısı yok” gibi görünebiliyor, oysa altta yatan karar ikinci turda doğru olacaktı.

## LFM 2.5 nerede Sonnet ile ayrışıyor

Görev-bazlı döküme bakınca ayrışma rastgele değil, sistematik. LFM 2.5'in Sonnet'e kıyasla belirgin bir araç-tercihi yanlılığı var:

- **`get_accessibility_tree` aracını az kullanıyor:** 18 seçime karşılık Sonnet'in 32'si. Erişilebilirlik ağacı, “eylemden önce sayfa yapısına bak” aracının standart hâli ve Sonnet diğer her şeyden daha fazla ona uzanıyor.
- **`navigate` aracını az kullanıyor:** 14 vs Sonnet'in 23'ü. LFM 2.5 bazen `new_tab` veya `research_url`'e gidiyor; Sonnet ise mevcut sekmede doğrudan geziniyor.
- **`read_page` ve `research_url` araçlarını aşırı kullanıyor:** 13 + 9 vs Sonnet'in 5 + 0'ı. Sonnet bu 100 vakada hiç `research_url` seçmiyor. LFM 2.5 varsayılan yanıt olarak içerik-okuma araçlarına uzanıyor.
- **Daha sık araçsız dönüyor:** LFM 2.5'in yalnızca metin ürettiği 17 vaka, Sonnet'in 8'ine karşılık. On üçü, Sonnet'in gerçek bir araç seçtiği vakalarla örtüşüyor.

Bu, “model tarayıcı eylemleri hakkında muhakeme edemiyor”dan çok “modelin neyi önce yapacağına dair farklı bir teorisi var” gibi okunuyor. Onun içgüdüsü önce içeriği okumak; Sonnet'in içgüdüsü önce sayfa yapısını incelemek. İkisi de tutarlı stratejiler. Sadece farklılar.

## LFM 2.5 WebBrain için nereye oturuyor

Token başına 1.5B etkin parametreyle LFM 2.5-8B-A1B, cihaz-üstü çıkarım için kullanışlı bir nişte oturuyor: Gemma 4-E2B ile kıyaslanabilir çalıştırma maliyeti (2.3B efektif), açık ağırlıklar, ilk günden dizüstüler ve NPU'lar için tasarlanmış, araç kullanımına ayarlı. WebBrain'in gelecek sürümlerinde WebGPU üzerinden tarayıcı-içi çıkarım sunma isteğimizi [daha önce yazmıştık](/blog/llm-tool-calling-benchmark) ve bu yol için model-seçimi sorunu, “güçlü bir GPU'da en iyi model” sorusundan temelden farklı. *Token-başına hesabı* düşük kalan, tarayıcının kullanılabilir bellek bütçelerine sığan ve kullanıcının makinesi yük altındayken zarifçe düşen bir şey istersiniz. Bu mercekle bakınca, aynı anda yalnızca 1.5B etkinleştiren bir MoE tam olarak istediğiniz mimari — bir kerelik bir ağırlık-yükleme maliyeti ödersiniz, sonra ucuza çalışırsınız.

Bugün tarayıcı görevlerinde saf araç yönlendirme için Gemma 4-E2B hâlâ %63 ile küçük model tercihi. LFM 2.5 kendi hesap sınıfında %40 ile ikinci, ve model yepyeni — elimizdeki ilk WebBrain ölçümü bu. Liquid AI'nın cihaz-üstü dağıtıma odaklanması, çıkarım hikâyesinin (niceleme, mobil NPU yolları, deterministik gecikme) bulut ölçeğinde sunuma hedefleyen laboratuvarlarda olduğundan daha ciddiye alındığı anlamına da geliyor. Bu, bizim kullanım senaryomuz için önemli.

Sırada deneyeceğimiz iki somut şey: (1) araç seçimini önce-okuma değil önce-inceleme yönüne itmek için WebBrain sistem istemini ayarlamak — bu değişiklik tek başına, hiçbir şeyi yeniden eğitmeden birkaç puan geri getirebilir; (2) tek atımlık puanlama yerine çok turlu bir ajan döngüsüyle yeniden çalıştırmak, çünkü bir CoT-muhakeme modeli “ilk-araç-çağrısı” değerlendirmesiyle muhtemelen eksik puanlanıyor.

## Son söz: damıtma için hâlâ Gemma 4-E2B

*Kurmak* için küçük bir model seçen herkes — damıtmak, ince ayar yapmak, bir eklenti veya uygulama içinde dağıtmak — için karar şu an yakın değil. Gemma 4-E2B daha iyi tercih ve yalnızca 23 puanlık tarayıcı-araç-çağırma farkı (Sonnet'a karşı %63 vs %40) için değil.

Lisanslama da önemli. Gemma 4, [düz Apache 2.0](https://ai.google.dev/gemma/terms) altında geliyor — önceki Gemma nesillerinin taşıdığı özel kısıtlayıcı lisansa göre gerçek bir değişiklik. Gelir eşikleri yok, kullanım çekinceleri yok, gelip yeniden müzakere etme zorunluluğu yok. Gemma 4'ü ince ayarlayabilir, türevi ticari olarak yeniden dağıtabilir ve kimseden sormadan Google'ın kendi ürünleriyle rekabet edebilirsiniz.

LFM 2.5, [LFM Open License v1.0](https://www.liquid.ai/lfm-license) altında geliyor; Apache-2.0 türevi ama tek önemli bir madde ekliyor: ticari kullanım *yalnızca yıllık geliriniz 10 M$ USD'nin altındayken* ücretsiz. Eşiği geçerseniz ticari izin sona eriyor — ücretli lisans için `sales@liquid.ai` ile iletişime geçmeniz gerekiyor. Liquid'in açısından tamamen mantıklı. Onların Google'ın araştırmayı zarara katlanan lokomotif olarak kullanan bütçesi yok ve 10 M$ tabanı, meraklıların, araştırmacıların ve gelir-öncesi girişimlerin modelleri ücretsiz kullanıp kurumsal kuyruğun paraya çevrilmesine göre kalibre edilmiş. Genç bir laboratuvar için makul bir iş modeli.

Ama kendi donanım hedefinize hangi modeli damıtacağına karar veren bir girişim veya açık kaynak projesiyseniz, o 10 M$ uçurumu üzerinde düşünmeye değer bir gelecek-ben sorununuz. Projeniz başarılı olur ve üç yıl içinde eşiği geçerseniz, ya uçuş sırasında yeniden müzakere ya da yığını farklı bir tabana yeniden yazma pozisyonunda olursunuz. Gemma 4'te bu risklerin hiçbiri yok — başladığınız lisans, kalacağınız lisanstır.

Yani: LFM 2.5, izlemeye değer bir laboratuvarın ilginç bir cihaz-üstü mimarisi ve seri geliştikçe yeniden test edeceğiz. WebBrain'in bugünkü küçük model yuvası için Gemma 4-E2B'de kalıyoruz.

## Yinelenebilirlik

Dondurulmuş referans (Sonnet'in 23 Mayıs çalıştırmasından sistem istemi + araç dizisi, 41 araç, sistem özeti `5c4fac1387025050`) ve çalıştırıcı yaması depoda. Bu LFM 2.5 sonucunu kendi Ollama örneğinize karşı yeniden üretmek için:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Şöyle bir afiş görmelisiniz:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

O afişi görmüyorsanız, çalıştırma canlı (sürüklenen) şema üzerinde ve sayılar karşılaştırılabilir değil.

Tüm veriler ve etkileşimli gezgin:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — hesap tabloları ve görev-bazlı HTML matrisi
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — çalıştırıcının sabitlendiği anlık görüntü

Etiketler: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
