---
title: >
  WebBrain Compass Tiny v2: छोटा मॉडल, तेज़ टूल रूटिंग
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  WebBrain Compass Tiny v2 से मिलिए, हमारा MiniCPM5-2B-आधारित टूल-रूटिंग मॉडल। इसके मर्ज किए गए BF16 परिणामों की तुलना 11 अन्य मॉडलों से करें, जिनमें बड़े संदर्भ मॉडल शामिल हैं।
excerpt: >
  MiniCPM5-2B पर निर्मित, Compass Tiny v2 89 परिदृश्यों में से 16 सटीक क्रियाएँ और 41 टूल-परिवार मिलान प्राप्त करता है। WebBrain एकीकरण की ओर एक आशाजनक कदम।
titleTag: >
  WebBrain Compass Tiny v2: MiniCPM5-आधारित टूल रूटिंग - WebBrain ब्लॉग
ogTitle: >
  WebBrain Compass Tiny v2 से मिलिए
ogDescription: >
  एक छोटा, विशेष टूल-रूटिंग मॉडल: हमारे Compact रूटिंग बेंचमार्क में 16/89 सटीक क्रियाएँ और 41/89 टूल-परिवार मिलान।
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
  **WebBrain Compass Tiny v2 से मिलिए**, WebBrain ब्राउज़र टूल्स और उनके तर्क चुनने के लिए हमारा नया छोटा मॉडल। MiniCPM5-2B पर निर्मित, यह अपने बेस की तुलना में उल्लेखनीय रूटिंग सुधार दिखाता है। हम रनटाइम सत्यापन और रिलीज़ जाँच के अधीन, जल्द ही इसे WebBrain में शामिल करने की अपेक्षा करते हैं।
---

## एक केंद्रित अपग्रेड

Compass Tiny v2 [OpenBMB के MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) का एक LoRA फाइन-ट्यून है, लगभग 2.6B पैरामीटर। हमने इसे 7,311 समीक्षित उदाहरणों पर एक युग (epoch) के लिए प्रशिक्षित किया, जिसमें 213 सत्यापन के लिए आरक्षित रखे गए। इसका काम विशेष टूल रूटिंग है—एक सामान्य-उद्देश्य प्लानर की जगह लेना नहीं।

अलग से परीक्षित बेस के मुकाबले, मर्ज किया गया BF16 मॉडल **9 से 16 सटीक क्रियाओं** और **21 से 41 टूल-परिवार मिलानों** तक पहुँचता है। संरचित-कॉल कवरेज 100 में से 96 से गिरकर 94 हो जाता है।

## एक तुलना, सभी मॉडल

सख्त सटीक क्रिया के अनुसार क्रमबद्ध, फिर ढीले मिलान। बड़े Qwen मॉडलों को संदर्भ बिंदुओं के रूप में शामिल किया गया है। दोनों बार कॉलम समान 0–89 पैमाना उपयोग करते हैं।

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
<div class="chart-scroll" role="region" tabindex="0" aria-label="मॉडल तुलना चार्ट; सभी कॉलम देखने के लिए क्षैतिज रूप से स्क्रॉल करें">
<table>
<thead><tr><th scope="col">मॉडल</th><th scope="col">पैरामीटर</th><th scope="col">संरचित कॉल</th><th scope="col">सख्त सटीक क्रिया</th><th scope="col">ढीला टूल-परिवार मिलान</th><th scope="col">ढीला दर</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>मर्ज किया BF16 · नया</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B रिपोर्ट किया गया</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Compass Tiny v2 का बेस</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 पहली-टर्न प्रॉम्प्ट्स; 89 अंकित अगली-क्रिया परिदृश्य। सख्त के लिए संदर्भ टूल और तर्क आवश्यक हैं। ढीला केवल-नाम मिलानों और समतुल्य टर्मिनल गद्य को भी श्रेय देता है। संरचित कॉल प्रारूप को मापते हैं, सटीकता को नहीं। बार गिनती दिखाते हैं, निष्पादित ब्राउज़र-कार्य सफलता नहीं। संकरी स्क्रीन पर, चार्ट को बगल में स्क्रॉल करें।</figcaption>
</figure>

Compass Tiny v2 इन रनों में Qwen3.8-27B से एक सटीक मिलान पीछे और दो टूल-परिवार मिलान आगे है—लगभग एक-दहाई पैरामीटर संख्या पर एक आशाजनक परिणाम, सामान्य 27B-स्तरीय क्षमता का दावा नहीं।

## आगे क्या

[BF16 रिसर्च प्रीव्यू](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) Hugging Face पर निजी है। ONNX संगतता पर काम जारी है; एकीकरण योजनाबद्ध है, जारी नहीं। रनटाइम जाँचें और प्रशिक्षण-डेटा लाइसेंसिंग स्वीकृति पूर्व शर्तें बनी रहती हैं।

परिणाम हमारी [पिछली तुलना](/blog/compact-tool-routing-models-compared), लेखक के अलग MiniCPM5 बेस रन, और Compass Tiny v2 के [मर्ज किए BF16 रन और सहेजे गए परिणाम](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) को जोड़ते हैं। बैकएंड और सटीकता भिन्न हैं; यह एक नियंत्रित गति तुलना नहीं है। ब्राउज़र क्रियाएँ निष्पादित नहीं की गईं। Compass Tiny v2 ने एक विकृत-XML प्रतिक्रिया बरकरार रखी और हमारा पिछला adapter-relative ढीला-मिलान लक्ष्य चूक गया (41 बनाम 43), इसलिए यह प्रायोगिक बना रहता है।

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI
