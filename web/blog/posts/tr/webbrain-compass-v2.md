---
title: >
  WebBrain Compass Tiny v2: küçük model, keskin araç yönlendirme
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  MiniCPM5-2B tabanlı araç yönlendirme modelimiz WebBrain Compass Tiny v2 ile tanışın. Birleştirilmiş BF16 sonuçlarını, daha büyük referans modeller dahil 11 diğer modelle karşılaştırın.
excerpt: >
  MiniCPM5-2B üzerine kurulan Compass Tiny v2, 89 senaryoda 16 tam eylem ve 41 araç ailesi eşleşmesine ulaşıyor. WebBrain entegrasyonuna doğru umut verici bir adım.
titleTag: >
  WebBrain Compass Tiny v2: MiniCPM5 Tabanlı Araç Yönlendirme - WebBrain Blogu
ogTitle: >
  WebBrain Compass Tiny v2 ile tanışın
ogDescription: >
  Küçük, uzman bir araç yönlendirme modeli: Compact yönlendirme kıyaslamamızda 16/89 tam eylem ve 41/89 araç ailesi eşleşmesi.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **WebBrain Compass Tiny v2 ile tanışın**, WebBrain tarayıcı araçlarını ve bunların argümanlarını seçmek için yeni küçük modelimiz. MiniCPM5-2B üzerine kurulan model, tabanına göre önemli bir yönlendirme iyileşmesi gösteriyor. Çalışma zamanı doğrulaması ve sürüm kontrollerine bağlı olarak, yakında WebBrain'e dahil etmeyi bekliyoruz.
---

## Odaklı bir yükseltme

Compass Tiny v2, [OpenBMB'nin MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) modelinin yaklaşık 2.6B parametreli bir LoRA ince ayarıdır. Onu 7.311 gözden geçirilmiş örnekte bir epoch boyunca eğittik, 213 tanesi doğrulama için ayrıldı. Görevi uzmanlaşmış araç yönlendirmedir; genel amaçlı bir planlayıcının yerini almak değil.

Ayrı test edilen tabana karşı, birleştirilmiş BF16 modeli **9'dan 16 tam eyleme** ve **21'den 41 araç ailesi eşleşmesine** çıkıyor. Yapılandırılmış çağrı kapsamı 100 üzerinden 96'dan 94'e düşüyor.

## Tek karşılaştırma, tüm modeller

Önce sıkı tam eylem, sonra gevşek eşleşmeye göre sıralandı. Daha büyük Qwen modelleri referans noktaları olarak dahil edildi. İki çubuk sütunu da aynı 0–89 ölçeğini kullanıyor.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model karşılaştırma grafiği; tüm sütunları görmek için yatay kaydırın">
<table>
<thead><tr><th scope="col">Model</th><th scope="col">Parametreler</th><th scope="col">Yapılandırılmış çağrılar</th><th scope="col">Sıkı tam eylem</th><th scope="col">Gevşek araç ailesi eşleşmesi</th><th scope="col">Gevşek oran</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Birleştirilmiş BF16 · yeni</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B bildirilen</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Compass Tiny v2'nin tabanı</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 ilk tur istemi; 89 puanlanan sonraki eylem senaryosu. Sıkı, referans aracı ve argümanları gerektirir. Gevşek, yalnızca ada dayalı eşleşmeleri ve eşdeğer terminal metnini de sayar. Yapılandırılmış çağrılar biçimi ölçer, doğruluğu değil. Çubuklar sayıları gösterir, yürütülen tarayıcı görevi başarısını değil. Dar ekranlarda grafiği yana kaydırın.</figcaption>
</figure>

Compass Tiny v2 bu çalışmalarda Qwen3.8-27B'nin bir tam eşleşme gerisinde ve iki araç ailesi eşleşmesi önünde — yaklaşık onda bir parametre sayısında umut verici bir sonuç, genel 27B düzeyinde yetenek iddiası değil.

## Sırada ne var

[BF16 araştırma önizlemesi](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) Hugging Face'te özel. ONNX uyumluluk çalışması sürüyor; entegrasyon planlandı, yayınlanmadı. Çalışma zamanı kontrolleri ve eğitim verisi lisans temizliği ön koşul olmaya devam ediyor.

Sonuçlar [önceki karşılaştırmamızı](/blog/compact-tool-routing-models-compared), yazarın ayrı MiniCPM5 taban çalışmasını ve Compass Tiny v2'nin [birleştirilmiş BF16 çalışması ile kaydedilmiş sonuçlarını](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) birleştiriyor. Arka uçlar ve hassasiyet farklı; bu kontrollü bir hız karşılaştırması değil. Tarayıcı eylemleri yürütülmedi. Compass Tiny v2 bir bozuk XML yanıtını korudu ve önceki adaptöre göreli gevşek eşleşme hedefimizi kaçırdı (41'e karşı 43), bu yüzden deneysel kalıyor.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
