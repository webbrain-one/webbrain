---
title: >
  Liquid LFM3-VL-2B ile WebBrain Compass VLD: yayın gününde bir kıyaslama
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Liquid'in yeni LFM3-VL-2B modelini, MiniCPM-V-4.7-1B ince ayarımız olan WebBrain Compass VLD Tiny v5'e karşı, LFM3'ün yayınlandığı gece model başına 4,857 BenchKit görevinde çalıştırdık. LFM3 dokuz test setinin altısını kazanıyor.
excerpt: >
  LFM3-VL-2B, genel görü ve metin test setlerinin altısında Compass VLD Tiny v5'i geçiyor, üçünde berabere kalıyor ve hiçbirinde yenilmiyor. Compass, ikisinden de ayrıca bir karar modeli olan tek model olmayı sürdürüyor. Sırada: LFM3 tabanlı bir VLD.
titleTag: >
  LFM3-VL-2B ile WebBrain Compass VLD Tiny v5 - WebBrain Blogu
ogTitle: >
  Liquid LFM3-VL-2B ile WebBrain Compass VLD: yayın gününde bir kıyaslama
ogDescription: >
  Aynı görevler, aynı llama.cpp derlemesi, aynı kiralanan GPU. LFM3-VL-2B, MiniCPM-V tabanlı Compass'ımıza karşı dokuz BenchKit test setinin altısında kazanıyor. Compass tek bir avantajını koruyor: o ayrıca bir karar modeli.
twitterTitle: >
  LFM3-VL-2B ile WebBrain Compass VLD Tiny v5
twitterDescription: >
  Yayın gününde model başına 4,857 BenchKit görevi. LFM3 görü ve metinde kazanıyor; Compass kararları hâlâ aynı modelin içinde birleştiriyor. Sırada LFM3 tabanlı bir VLD inşa etmek var.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid, LFM3'ü 27 Ekim'de yayınladı ve o gece LFM3-VL-2B'yi, WebBrain'in içindeki küçük uçta çalışan model olan WebBrain Compass VLD Tiny v5'e karşı çalıştırdık.** Aynı görevler, aynı motor, aynı GPU: kiralanan bir RTX A4000 üzerinde model başına 4,857 BenchKit görevi. Açık konuşmak gerekirse Compass kaybediyor: LFM3-VL-2B dokuz test setinin altısını kazanıyor, Compass hiçbirisini. Compass yine de ikisinden de ayrıca bir karar modeli olan tek model ve bu, sıradaki adımda ne inşa edeceğimizi şekillendiriyor.
---

## Compass gerçekte ne

WebBrain Compass VLD Tiny v5 sıfırdan eğittiğimiz bir model değil. O, [OpenBMB'nin MiniCPM-V-4.7-1B modelinin](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) bizim yaptığımız ince ayarı; tek bir RTX 5090 üzerinde iki turda, toplam yaklaşık 20 saat eğitildi:

- **1. Tur:** 344,139 örnek üzerinde tek geçiş: WebBrain'in kendi ekran görüntüsü verileri, MolmoPoint GUI konumlandırma, WebChain yörüngeleri ve Compass metin sürümü. Dil modelinin tüm doğrusal katmanlarında LoRA (rank 64), görü-dil birleştiricisi baştan sona eğitildi, görü kulesi donduruldu.
- **2. Tur:** 51,811 örnek daha; d1 sayfa durumu karar verileri, daha büyük bir metin payı ve görsel verilerin bir tekrarını ekleyerek.

Sonuç, üç iş için tek bir checkpoint: görü-dil (ekran görüntülerini okuma, öğeleri işaret etme), metin ve araç çağrıları ve kararlar (görev tamamlandı mı, hangi seçenek sayfaya uyuyor). İsimdeki VLD budur. Tam tarif [model kartında](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) yer alıyor.

## Önce boyutlar

İki model aynı boyutta değil ve parametrelerini farklı yerlere harcıyor. Bu sayılar her bir checkpoint'in ağırlıklarından doğrudan alınmıştır:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Toplam parametre | 1.55B | 1.92B |
| Dil modeli, katmanlar | 498M | 1,467M |
| Dil modeli, gömme ve çıktı katmanı | 508M | 262M |
| Görü kodlayıcı | 522M | 164M |
| Görü-dil projeksiyon katmanı | 26M | 25M |
| Dil modeli tasarımı | Qwen3.5-0.8B tarzı: 18 Gated DeltaNet + 6 dikkat katmanı | LFM3: 13 kapılı kısa konvolüsyon, 5 kayan pencere ve 6 global dikkat katmanı |

LFM3-VL-2B genel olarak yaklaşık dörtte bir daha büyük. Dil modeli katmanlarına neredeyse üç kat fazla parametre koyuyor, MiniCPM ise görü kodlayıcısına yaklaşık üç kat fazla parametre koyuyor. Aşağıda bunu aklınızda tutun: metin ağırlıklı test setleri daha büyük dil modelinden yana ve küçük olan daha hızlı çözümleme yapıyor.

## Nasıl çalıştırdık

- **Test ortamı:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, başsız, sıcaklık 0, görev başına 300 saniye. Dokuz test seti: dördü görü (MMVP, V* Bench, OCRBench, ChartQA) ve beşi metin (BenchKit'in Sanity seti, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro ve BANKING77 sabit dilimlerde çalıştırıldı ve BenchKit görü dilimlerini kategorilere göre yayıyor.
- **Motor:** Yayın gününde hiçbir vLLM veya SGLang sürümü LFM3-VL'i sunamıyordu ve llama.cpp desteği açık bir pull request'ti, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). O dalı pod üzerinde derledik; aynı gün llama.cpp'ye birleştirildi. İki model de o tek derleme üzerinde, BF16 ağırlıklar ve F16 görü kodlayıcılarla, 16 eşzamanlı istekle çalıştı. Compass'ı llama.cpp'nin kendi dönüştürücüsüyle birleştirilmiş ağırlıklarından GGUF'a çevirdik.
- **Ayarlar:** İkisinde de düşünme kapalı. Compass'ın düşünme modu yok ve LFM3 bunu varsayılan olarak açıyor, bu yüzden eşit koşullarda karşılaştırmak için kapattık. LFM3, Liquid'in önerdiği 1.1 tekrar cezasını korudu; Compass hiç kullanmıyor.
- **Donanım:** RunPod topluluk bulutunda tek bir RTX A4000 16 GB. Tüm oturum, iki llama.cpp derlemesi, dönüştürme, aşağıda yer alan d1-2B çalıştırması ve sonda biraz boşta geçen süre dahil 121 dakika sürdü.
- **Porta dair bir kontrol:** LFM3'ün düşünme kapalı puanları, Liquid'in kendi model kartıyla yaklaşık bir puan içinde: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Sürüm öncesi llama.cpp desteği düzgün davranıyor.

İki model de birebir aynı görevleri yanıtladığı için, onları görev görev karşılaştırıyoruz. Tablo, eşleştirilmiş farkı %95'lik aralığıyla veriyor ve bir test seti yalnızca bu aralık sıfırın tek bir tarafında kaldığında galibiyet sayılıyor.

## Sonuçlar

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Test seti</th><th class="num">Görev</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Fark (%95 aralık)</th><th>Sonuç</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 ile +7.2 arası)</td><td><span class="pill tie">çok yakın</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 ile +22.3 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 ile +11.7 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 ile +19.3 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 ile +40.5 arası)</td><td><span class="pill tie">çok yakın</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 ile +19.3 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 ile +2.6 arası)</td><td><span class="pill tie">çok yakın</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 ile +30.2 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 ile +9.5 arası)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B dokuz test setinin altısını kazanıyor, üçü ayırt edilemeyecek kadar yakın ve Compass hiçbirisini kazanıyor.** Bu sayıların grafikleri [ekte](#appendix-charts).

**Görü farkı gerçek.** LFM3, yüksek çözünürlüklü görsellerdeki küçük ayrıntıları soran V* Bench'te 14 puan önde; ChartQA'da 16; OCRBench'te 9. Tek bir ayrıntıda farklılaşan görüntü çiftlerini ölçen MMVP berabere. OCRBench içinde Compass en çok belge sorularında (65.5 vs 80.0), anahtar bilgi çıkarımında (64.5 vs 79.0) ve el yazısı matematikte (46.0 vs 70.0) geride kalıyor. Sanatsal metinde önde (92.0 vs 84.0). ChartQA'da fark makine tarafından üretilen sorularda en büyük (74.4 vs 94.2) ve insan tarafından yazılanlarda hâlâ 13 puan (56.8 vs 69.8).

**Metin farkı dil modeli boyutlarını izliyor.** LFM3, IFEval'da 14.6 puan, MMLU-Pro'da 23.7 puan ve BANKING77'de 6.4 puan önde. GSM8K istisna: istatistiksel beraberlik, Compass 70.6'ya karşı 68.2 ile biraz önde.

**İki test ortamı etkisi her iki yönde de işliyor.** BenchKit ikisini de yanlış cevap sayıyor. LFM3, düşünme kapalıyken bile uzun açıklamalar yazıyor, MMLU-Pro sorusu başına yaklaşık 1,080 token ve 300 cevabından 52'si 300 saniyelik sınırı aştı. Compass, tekrar cezası olmadan BenchKit'in durdurduğu tekrar döngülerine girdi: IFEval'da 60 kez ve GSM8K'da 24 kez. Compass ayrıca çok kısa yanıtlıyor, MMLU-Pro sorusu başına ortalama 63 token; bu, orada düşük puan almasının bir parçası ve hızlı olmasının da bir parçası.

**Token başına Compass daha hızlı model.** A4000'de, tek istek aynı anda, saniyede 157 token çözümlüyor; LFM3 saniyede 91 çözümlüyor. Bu, daha küçük dil modelinden kaynaklanıyor ve bir kullanıcının makinesinde bu önemli: Compass, RTX 5090 üzerinde tarayıcıda bir sayfa durumu karar isteğini yaklaşık 0.94 saniyede yanıtlıyor.

LFM3'ün düşünme modunu kapalı bıraktık. Liquid, o açıkken daha yüksek puanlar bildiriyor (ChartQA 92.7, V* 86.4), ancak çok daha fazla üretilen token maliyetiyle.

## Bunlar genel kıyaslamalar, WebBrain'in görevleri değil

BenchKit'in test setleri genel görü ve metin becerisini ölçüyor. WebBrain'in kendi işleri daha dar: bir sayfanın tamamlanmış bir görevi gösterip göstermediğine karar vermek, doğru öğeyi işaretlemek, doğru tarayıcı aracını seçmek. Compass tam da bunlar için ayarlandı ve kendi değerlendirmelerimizde d1 sayfa durumu testinde, sıfır yanlış tamamlamayla, 126 üzerinden 120 puan alıyor ve görsel konumlandırma setimizde puanlarının %65.5'ini hedeften 0.05 uzaklık içinde yerleştiriyor. LFM3-VL-2B'yi bu testlerde henüz çalıştırmadığımız için, bu yazı WebBrain içinde hangi modelin daha iyi olduğunu kesinleştirmiyor.

## Compass aynı zamanda bir karar modeli

Büyük fark, her bir checkpoint'in ne yaptığında. Compass bir VLD: ekran görüntülerini okuyan ve araçları çağıran aynı model, WebBrain'in karar sorularını da yanıtlıyor. Her seçeneği bir evet/hayır doğrulama geçişi ve üzerine küçük bir probla puanlıyor, tümüyle tarayıcının içinde.

Liquid bu işleri ayırıyor. LFM3-VL-2B görü-dil sohbet modeli ve kararlar, aynı LFM3-VL-2B iskeleti üzerine kurulu ayrı bir checkpoint'ten geliyor, [d1-2B](https://huggingface.co/LiquidAI/d1-2B). Tek bir geçişte, metin üretmeden her seçenek için kalibre edilmiş olasılıklar döndürüyor. Bugün ikisini birden yapan tek bir Liquid modeli yok.

d1-2B'yi de çalıştırdık, llama.cpp'nin karar uç noktası üzerinden (`/v1/systemone`, desteği hâlâ [#31275](https://github.com/ggml-org/llama.cpp/pull/31275) pull request'inde), BenchKit'in karar modunda puanlayabildiği dört test setinde. Yukarıdakiyle aynı görevler:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Test seti</th><th class="num">d1-2B (karar)</th><th class="num">LFM3-VL-2B (sohbet)</th><th class="num">Compass v5 (sohbet)</th><th class="num">Kalibrasyon hatası</th><th class="num">Medyan gecikme</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Her satırdaki en iyi puan vurgulandı. V* Bench'te d1-2B ile LFM3-VL-2B birbirlerinin %95'lik aralığı içinde, bu yüzden ikisi de işaretlendi.

Listelenmiş seçenekler arasından seçim yapmak d1'in inşa edildiği iş ve bu belli oluyor. BANKING77'de sohbet modelleri 77 niyet adından birini birebir yazmak zorunda, d1 ise yalnızca birini seçmek zorunda. Olasılıkları iyi kalibre edilmiş ve bir karar A4000'de 120 ile 190 milisaniye sürüyor, V*'ın büyük görsellerinde yaklaşık 1.9 saniye. MMLU-Pro'da sohbet modundaki LFM3'e kaybediyor; orada gerekçeyi yazmak işe yarıyor.

BenchKit, Compass'ı karar moduna sokamıyor, çünkü llama.cpp o uç noktadan yalnızca yerel karar mimarilerini sunuyor. Compass'ın karar sayıları yukarıdaki kendi d1 testimizden geliyor.

## Bundan ne çıkarıyoruz

LFM3-VL-2B, genel görü ve metinde MiniCPM-V-4.7-1B'den belirgin şekilde daha güçlü bir taban; karşılığında yaklaşık dörtte bir daha fazla parametre ve kabaca çözümleme hızının %60'ı. Compass'ın avantajı, kararları zaten aynı modelin içinde birleştirmesi; Liquid'in ürün hattında bu yok.

Yani sıradaki adım iki fikri birleştirmek: **LFM3 tabanlı bir VLD**, Compass tarifiyle (bizim ekran görüntüsü verilerimiz, Compass metin sürümü ve d1 karar verileri) ince ayar yapılmış LFM3-VL-2B. Buna bakacağız ve kendi karar, konumlandırma ve yönlendirme testlerimizde tutarlı çıkarsa, tarayıcıda yeterince hızlı çalışırsa, ince ayarı tamamlandığında onu WebBrain'in varsayılan uçta çalışan modeli yapmayı bekliyoruz. Liquid zaten LFM3-VL-2B'nin bir ONNX derlemesini yayınlıyor, bu da WebGPU yoluna yardımcı oluyor.

Bu arada, LFM3-VL-2B llama.cpp üzerinden yerel bir model olarak WebBrain'de zaten çalışıyor.

## Ek: grafikler

<figure class="bench-fig" id="chart-difference">
<h3>A. Test seti başına fark</h3>
<figcaption>LFM3-VL-2B eksi Compass v5, puan cinsinden, görev başına farkın %95'lik aralığıyla. Sıfırın sağı LFM3'ten yana. Bir test seti yalnızca aralığı sıfırın tek bir tarafında kaldığında galibiyettir.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Ayırt edilemeyecek kadar yakın</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>Test seti başına LFM3-VL-2B eksi Compass v5, %95'lik aralıklarla</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass daha iyi</text>
<text class="tick" x="223.8" y="380">LFM3 daha iyi →</text>
<text class="grp" x="0" y="36">Görü</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Metin</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Test seti başına puan</h3>
<figcaption>İki model için 100 üzerinden doğruluk, %95'lik Wilson aralıklarıyla. Sağdaki sayılar iki puandır.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Test seti başına iki modelin puanı, %95'lik Wilson aralıklarıyla</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Görü test setlerinin içinde</h3>
<figcaption>OCRBench, ChartQA ve V* Bench'in raporladığı kategoriler, 100 üzerinden. Her test seti içinde, Compass'ın en çok geride kaldığı satırlar önce gelir.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>OCRBench, ChartQA ve V* Bench içinde kategori bazında puanlar, iki model</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">El yazısı matematik</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Belge soruları</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Anahtar bilgi çıkarımı</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Anlamsal olmayan metin</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">El yazısı</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Düzenli metin</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Düzensiz metin</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Sahne metni soruları</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Rakam dizileri</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Sanatsal metin</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Makine tarafından üretilen sorular</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">İnsan tarafından yazılan sorular</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Nesne nitelikleri</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Göreceli konum</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B karar modunda</h3>
<figcaption>Liquid'in karar modeli, aynı görevlerde iki sohbet modelinin yanında, 100 üzerinden.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (karar modu)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B karar modunda, sohbet modundaki LFM3-VL-2B ve Compass v5'in yanında</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Tags: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
