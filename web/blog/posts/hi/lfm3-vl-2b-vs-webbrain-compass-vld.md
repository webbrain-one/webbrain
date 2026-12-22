---
title: >
  Liquid LFM3-VL-2B बनाम WebBrain Compass VLD: लॉन्च-डे बेंचमार्क
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  हमने LFM3 के लॉन्च वाली रात Liquid के नए LFM3-VL-2B को WebBrain Compass VLD Tiny v5, हमारे MiniCPM-V-4.7-1B फाइन-ट्यून, के खिलाफ हर मॉडल पर 4,857 BenchKit टास्क्स पर चलाया। LFM3 नौ में से छह सूट जीतता है।
excerpt: >
  LFM3-VL-2B जनरल विज़न और टेक्स्ट के नौ में से छह सूट्स में Compass VLD Tiny v5 को हराता है, तीन में टाई करता है और एक भी नहीं हारता। Compass इन दोनों में अभी भी एकमात्र ऐसा है जो डिसीज़न मॉडल भी है। आगे: एक LFM3-बेस्ड VLD।
titleTag: >
  LFM3-VL-2B बनाम WebBrain Compass VLD Tiny v5 - WebBrain ब्लॉग
ogTitle: >
  Liquid LFM3-VL-2B बनाम WebBrain Compass VLD: लॉन्च-डे बेंचमार्क
ogDescription: >
  एक ही टास्क, एक ही llama.cpp बिल्ड, एक ही किराये की GPU। हमारे MiniCPM-V-बेस्ड Compass के खिलाफ नौ में से छह BenchKit सूट LFM3-VL-2B जीतता है। Compass के पास एक बढ़त बची है: वह डिसीज़न मॉडल भी है।
twitterTitle: >
  LFM3-VL-2B बनाम WebBrain Compass VLD Tiny v5
twitterDescription: >
  लॉन्च डे पर हर मॉडल पर 4,857 BenchKit टास्क्स। LFM3 विज़न और टेक्स्ट में जीतता है; Compass अब भी डिसीज़न उसी मॉडल में समेटता है। हम आगे LFM3-बेस्ड VLD बनाएँगे।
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
  **Liquid ने 27 अक्टूबर को LFM3 रिलीज़ किया, और उसी रात हमने LFM3-VL-2B को WebBrain Compass VLD Tiny v5 के खिलाफ चलाया — WebBrain के अंदर का छोटा ऑन-डिवाइस मॉडल।** एक ही टास्क, एक ही इंजन, एक ही GPU: किराये पर ली गई RTX A4000 पर हर मॉडल के लिए 4,857 BenchKit टास्क्स। साफ-साफ कहें तो Compass हारता है: LFM3-VL-2B नौ में से छह सूट जीतता है और Compass एक भी नहीं। Compass इन दोनों में अभी भी एकमात्र है जो डिसीज़न मॉडल भी है, और यही तय करता है कि हम आगे क्या बनाते हैं।
---

## Compass वास्तव में क्या है

WebBrain Compass VLD Tiny v5 कोई मॉडल नहीं है जिसे हमने शुरू से ट्रेन किया हो। यह [OpenBMB के MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) का हमारा फाइन-ट्यून है, जिसे एक RTX 5090 पर दो राउंड्स में, कुल मिलाकर करीब 20 घंटे तक ट्रेन किया गया:

- **राउंड 1:** 344,139 सैंपल्स पर एक पास: WebBrain का अपना स्क्रीनशॉट डेटा, MolmoPoint GUI ग्राउंडिंग, WebChain ट्रेजेक्टरीज़ और Compass टेक्स्ट रिलीज़। लैंग्वेज मॉडल की हर लीनियर लेयर पर LoRA (रैंक 64), विज़न-टू-लैंग्वेज मर्जर पूरी तरह ट्रेन किया गया, विज़न टावर को फ्रीज़ रखा गया।
- **राउंड 2:** 51,811 और सैंपल्स, जिनमें d1 पेज-स्टेट डिसीज़न डेटा, टेक्स्ट का बड़ा हिस्सा और विज़ुअल डेटा का रीप्ले जोड़ा गया।

नतीजा एक ही चेकपॉइंट है जो तीन काम करता है: विज़न-लैंग्वेज (स्क्रीनशॉट पढ़ना, एलिमेंट्स पर इशारा करना), टेक्स्ट और टूल कॉल्स, और डिसीज़न (क्या टास्क पूरा हो गया, कौन सा विकल्प पेज से मेल खाता है)। नाम में VLD इसी का संकेत है। [मॉडल कार्ड](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) में पूरी रेसिपी दी है।

## पहले आकार

दोनों मॉडल एक जैसे आकार के नहीं हैं और अपने पैरामीटर्स को अलग-अलग जगहों पर खर्च करते हैं। ये गिनतियाँ सीधे हर चेकपॉइंट के वेट्स से ली गई हैं:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| कुल पैरामीटर्स | 1.55B | 1.92B |
| लैंग्वेज मॉडल, लेयर्स | 498M | 1,467M |
| लैंग्वेज मॉडल, एम्बेडिंग्स और आउटपुट हेड | 508M | 262M |
| विज़न एन्कोडर | 522M | 164M |
| विज़न-टू-लैंग्वेज प्रोजेक्टर | 26M | 25M |
| लैंग्वेज मॉडल डिज़ाइन | Qwen3.5-0.8B-स्टाइल: 18 गेटेड डेल्टानेट + 6 अटेंशन लेयर्स | LFM3: 13 गेटेड शॉर्ट कन्वोल्यूशन, 5 स्लाइडिंग-विंडो और 6 ग्लोबल अटेंशन लेयर्स |

LFM3-VL-2B कुल मिलाकर करीब एक-चौथाई बड़ा है। वह अपनी लैंग्वेज-मॉडल लेयर्स में लगभग तीन गुना ज्यादा पैरामीटर्स लगाता है, जबकि MiniCPM अपने विज़न एन्कोडर में करीब तीन गुना ज्यादा लगाता है। नीचे यह ध्यान में रखें: टेक्स्ट-प्रधान सूट बड़े लैंग्वेज मॉडल के पक्ष में हैं, और छोटा मॉडल तेज़ी से डिकोड करता है।

## हमने इसे कैसे चलाया

- **हार्नेस:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, हेडलेस, टेम्परेचर 0, हर टास्क के लिए 300 सेकंड। नौ सूट: चार विज़न (MMVP, V* Bench, OCRBench, ChartQA) और पाँच टेक्स्ट (BenchKit का सैनिटी सेट, IFEval, GSM8K, MMLU-Pro, BANKING77)। ChartQA, GSM8K, MMLU-Pro और BANKING77 फिक्स्ड स्लाइसेस पर चले, और BenchKit विज़न स्लाइसेस को कैटेगरीज़ में फैलाता है।
- **इंजन:** लॉन्च डे को LFM3-VL को सर्व करने के लिए कोई vLLM या SGLang रिलीज़ उपलब्ध नहीं थी, और llama.cpp का सपोर्ट एक खुला पुल रिक्वेस्ट था, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252)। हमने वह ब्रांच pod पर खुद बनाई; उसी दिन बाद में वह llama.cpp में मर्ज हो गई। दोनों मॉडल उसी एक बिल्ड पर चले, BF16 वेट्स के साथ F16 विज़न एन्कोडर्स, एक साथ 16 रिक्वेस्ट इन फ्लाइट। हमने Compass को उसके मर्ज्ड वेट्स से llama.cpp के अपने कनवर्टर की मदद से GGUF में बदला।
- **सेटिंग्स:** दोनों के लिए थिंकिंग बंद। Compass में थिंकिंग मोड है ही नहीं और LFM3 उसे डिफ़ॉल्ट पर चालू करता है, इसलिए तुलना समान शर्तों पर हो, इसके लिए हमने उसे बंद कर दिया। LFM3 ने Liquid का सुझाया गया रिपीट पैनाल्टी 1.1 बनाए रखा; Compass कोई रिपीट पैनाल्टी नहीं इस्तेमाल करता।
- **हार्डवेयर:** RunPod कम्युनिटी क्लाउड पर एक RTX A4000 16 GB। पूरे सेशन में 121 मिनट लगे, जिसमें दो llama.cpp बिल्ड, कनवर्ज़न, नीचे दिया गया d1-2B रन और अंत में कुछ आइडल टाइम शामिल है।
- **पोर्ट पर एक जाँच:** LFM3 के थिंकिंग-ऑफ स्कोर Liquid के अपने मॉडल कार्ड के स्कोर्स से करीब एक पॉइंट के भीतर हैं: V* 79.6 बनाम 80.6, OCRBench 81.5 बनाम 82.2, ChartQA 82.0 बनाम 81.4। प्री-रिलीज़ llama.cpp सपोर्ट सही तरह बर्ताव कर रहा है।

दोनों मॉडलों ने बिल्कुल एक जैसे टास्क्स के जवाब दिए, इसलिए हम उनकी तुलना टास्क-दर-टास्क करते हैं। टेबल पेयर्ड डिफरेंस और उसका 95% इंटरवल देता है, और कोई सूट तभी जीत माना जाता है जब वह इंटरवल शून्य के एक ही तरफ रहे।

## नतीजे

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
<th>सूट</th><th class="num">टास्क्स</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>डिफरेंस (95% इंटरवल)</th><th>निष्कर्ष</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">बहुत करीब</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">बहुत करीब</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">बहुत करीब</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B नौ में से छह सूट जीतता है, तीन बहुत करीब हैं और Compass एक भी नहीं जीतता।** [एपेंडिक्स](#appendix-charts) में ये आँकड़े चार्ट्स के रूप में दिए हैं।

**विज़न का अंतर असली है।** LFM3 V* Bench में 14 पॉइंट आगे है, जो हाई-रिज़ोल्यूशन इमेजेज़ के छोटे-छोटे डिटेल के बारे में पूछता है; ChartQA में 16; OCRBench में 9। MMVP, यानी एक डिटेल से अलग होने वाली इमेज पेयर्स, टाई है। OCRBench के अंदर Compass डॉक्यूमेंट सवालों (65.5 बनाम 80.0), की-इंफॉर्मेशन एक्सट्रैक्शन (64.5 बनाम 79.0) और हाथ से लिखे गणित (46.0 बनाम 70.0) पर सबसे पीछे है। आर्टिस्टिक टेक्स्ट पर वह आगे है (92.0 बनाम 84.0)। ChartQA में अंतर मशीन-जनरेटेड सवालों पर सबसे ज्यादा है (74.4 बनाम 94.2) और इंसानों द्वारा लिखे गए सवालों पर भी 13 पॉइंट है (56.8 बनाम 69.8)।

**टेक्स्ट का अंतर लैंग्वेज-मॉडल के आकारों के साथ चलता है।** LFM3 IFEval में 14.6 पॉइंट, MMLU-Pro में 23.7 और BANKING77 में 6.4 आगे है। GSM8K अपवाद है: एक सांख्यिकीय टाई, जिसमें Compass 70.6 बनाम 68.2 पर थोड़ा आगे है।

**दो हार्नेस इफेक्ट्स दोनों तरफ कटते हैं।** BenchKit दोनों को गलत जवाब मानता है। LFM3 थिंकिंग बंद होने पर भी लंबी व्याख्याएँ लिखता है, हर MMLU-Pro सवाल पर करीब 1,080 टोकन्स, और उसके 300 जवाबों में से 52 300-सेकंड की लिमिट पार कर गए। Compass, रिपीट पैनाल्टी के बिना, दोहराव के लूप में फँस गया जिन्हें BenchKit ने रोक दिया: IFEval पर 60 बार और GSM8K पर 24 बार। Compass बहुत संक्षिप्त जवाब भी देता है, औसतन हर MMLU-Pro सवाल पर 63 टोकन्स — इसी का एक हिस्सा है कि वहाँ उसका स्कोर कम है और इसी का एक हिस्सा है कि वह तेज़ है।

**प्रति टोकन, Compass तेज़ मॉडल है।** A4000 पर, एक समय में एक रिक्वेस्ट, वह 157 टोकन्स प्रति सेकंड डिकोड करता है बनाम LFM3 के 91। यह छोटे लैंग्वेज मॉडल का स्वाभाविक नतीजा है, और यूज़र की मशीन पर यह मायने रखता है: Compass एक RTX 5090 पर ब्राउज़र के अंदर पेज-स्टेट डिसीज़न रिक्वेस्ट का जवाब करीब 0.94 सेकंड में देता है।

हमने LFM3 का थिंकिंग मोड बंद रखा। Liquid उसे चालू रखने पर ज्यादा स्कोर बताता है (ChartQA 92.7, V* 86.4), लेकिन बहुत ज्यादा जनरेटेड टोकन्स की कीमत पर।

## ये जनरल बेंचमार्क हैं, WebBrain के टास्क नहीं

BenchKit के सूट जनरल विज़न और टेक्स्ट स्किल जाँचते हैं। WebBrain के अपने काम ज्यादा तंग दायरे के हैं: यह तय करना कि क्या पेज पर टास्क पूरा दिखाई दे रहा है, सही एलिमेंट पर इशारा करना, सही ब्राउज़र टूल चुनना। Compass ठीक इन्हीं कामों के लिए ट्यून किया गया है, और हमारे अपने इवैल्यूएशन्स में वह d1 पेज-स्टेट टेस्ट पर शून्य फॉल्स कंप्लीशन के साथ 126 में से 120 स्कोर करता है, और हमारे विज़ुअल ग्राउंडिंग सेट पर अपने 65.5% पॉइंट्स टारगेट से 0.05 के भीतर रखता है। हमने LFM3-VL-2B को उन टेस्ट पर अभी तक नहीं चलाया, इसलिए यह पोस्ट यह तय नहीं करती कि WebBrain के अंदर कौन सा मॉडल बेहतर है।

## Compass एक डिसीज़न मॉडल भी है

बड़ा अंतर इस बात में है कि हर चेकपॉइंट क्या-क्या करता है। Compass एक VLD है: वही मॉडल जो स्क्रीनशॉट पढ़ता है और टूल्स कॉल करता है, वह WebBrain के डिसीज़न सवालों के जवाब भी देता है। वह हर विकल्प को एक येस/नो वेरिफिकेशन पास प्लस उसके ऊपर एक छोटे प्रोब से स्कोर करता है, और सब कुछ ब्राउज़र के अंदर।

Liquid इन कामों को बाँट देता है। LFM3-VL-2B विज़न-लैंग्वेज चैट मॉडल है, और डिसीज़न एक अलग चेकपॉइंट से आते हैं, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), जो उसी LFM3-VL-2B बैकबोन पर बना है। वह एक ही पास में हर विकल्प के लिए कैलिब्रेटेड प्रोबेबिलिटीज़ लौटाता है, बिना कोई टेक्स्ट जनरेट किए। आज Liquid की लाइनअप में एक ही ऐसा मॉडल नहीं है जो दोनों काम करे।

हमने d1-2B भी चलाया, llama.cpp के डिसीज़न एंडपॉइंट (`/v1/systemone`, सपोर्ट अभी भी पुल रिक्वेस्ट [#31275](https://github.com/ggml-org/llama.cpp/pull/31275) में है) के ज़रिए, उन चार सूट्स पर जिन्हें BenchKit डिसीज़न मोड में स्कोर कर सकता है। ऊपर वाले बिल्कुल एक ही टास्क्स:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>सूट</th><th class="num">d1-2B (डिसीज़न)</th><th class="num">LFM3-VL-2B (चैट)</th><th class="num">Compass v5 (चैट)</th><th class="num">कैलिब्रेशन एरर</th><th class="num">मीडियन लेटेंसी</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

हर रो में सबसे अच्छा स्कोर हाइलाइट किया गया है। V* Bench पर d1-2B और LFM3-VL-2B एक-दूसरे के 95% इंटरवल के भीतर हैं, इसलिए दोनों को चिह्नित किया गया है।

गिने-चुने विकल्पों में से चुनना ही वह काम है जिसके लिए d1 बना है, और वह दिखता भी है। BANKING77 पर चैट मॉडलों को 77 इंटेंट नेम में से एक बिल्कुल सही लिखना होता है, जबकि d1 को सिर्फ चुनना होता है। उसकी प्रोबेबिलिटीज़ अच्छी तरह कैलिब्रेटेड हैं, और एक डिसीज़न A4000 पर 120 से 190 मिलीसेकंड लेता है, V* की बड़ी इमेजेज़ पर करीब 1.9 सेकंड। MMLU-Pro पर वह चैट LFM3 से हार जाता है, जहाँ तर्क को लिखकर निकालने से फायदा होता है।

BenchKit Compass को डिसीज़न मोड में नहीं डाल सकता, क्योंकि llama.cpp उस एंडपॉइंट से सिर्फ नेटिव डिसीज़न आर्किटेक्चर्स सर्व करता है। Compass के डिसीज़न आँकड़े ऊपर दिए हमारे अपने d1 टेस्ट से हैं।

## हम इसमें से क्या लेते हैं

LFM3-VL-2B जनरल विज़न और टेक्स्ट पर MiniCPM-V-4.7-1B से साफ तौर पर मज़बूत बेस है, करीब एक-चौथाई ज्यादा पैरामीटर्स और डिकोड स्पीड का लगभग 60% खर्च करके। Compass की बढ़त यह है कि वह डिसीज़न को पहले से उसी मॉडल में समेट लेता है, जो Liquid की लाइनअप नहीं करती।

तो अगला कदम दोनों आइडियाज़ को मर्ज करना है: **एक LFM3-बेस्ड VLD**, यानी LFM3-VL-2B को Compass रेसिपी (हमारा स्क्रीनशॉट डेटा, Compass टेक्स्ट रिलीज़ और d1 डिसीज़न डेटा) से फाइन-ट्यून करके। हम इसमें जाएँगे, और अगर वह हमारे अपने डिसीज़न, ग्राउंडिंग और रूटिंग टेस्ट पर टिक जाता है और ब्राउज़र में काफ़ी तेज़ी से चलता है, तो हम उम्मीद करते हैं कि फाइन-ट्यून हो जाने पर उसे WebBrain का डिफ़ॉल्ट ऑन-डिवाइस मॉडल बनाएँगे। Liquid पहले से LFM3-VL-2B का ONNX बिल्ड पब्लिश करता है, जो WebGPU पाथ में मदद करता है।

तब तक, LFM3-VL-2B llama.cpp के ज़रिए लोकल मॉडल के रूप में WebBrain में पहले से काम करता है।

## एपेंडिक्स: चार्ट्स

<figure class="bench-fig" id="chart-difference">
<h3>अ. हर सूट का डिफरेंस</h3>
<figcaption>LFM3-VL-2B माइनस Compass v5, पॉइंट्स में, हर-टास्क डिफरेंस के 95% इंटरवल के साथ। शून्य के दाईं ओर LFM3 के पक्ष में। कोई सूट तभी जीत है जब उसका इंटरवल शून्य के एक ही तरफ रहे।</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>बहुत करीब, तय नहीं</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass बेहतर</text>
<text class="tick" x="223.8" y="380">LFM3 बेहतर →</text>
<text class="grp" x="0" y="36">विज़न</text>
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
<text class="grp" x="0" y="178">टेक्स्ट</text>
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
<h3>ब. हर सूट का स्कोर</h3>
<figcaption>दोनों मॉडलों के लिए 100 में से एक्यूरेसी, 95% विल्सन इंटरवल के साथ। दाईं ओर दी गई संख्याएँ दोनों स्कोर्स हैं।</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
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
<h3>स. विज़न सूट्स के अंदर</h3>
<figcaption>वे कैटेगरीज़ जो OCRBench, ChartQA और V* Bench रिपोर्ट करते हैं, 100 में से। हर सूट के अंदर, जिन रो में Compass सबसे पीछे है वे पहले आई हैं।</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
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
<text class="lab" x="0" y="44.5">हाथ से लिखा गणित</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">डॉक्यूमेंट सवाल</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">की-इंफॉर्मेशन एक्सट्रैक्शन</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">नॉन-सेमांटिक टेक्स्ट</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">हस्तलेखन</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">रेगुलर टेक्स्ट</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">इरेगुलर टेक्स्ट</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">सीन-टेक्स्ट सवाल</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">डिजिट स्ट्रिंग्स</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">आर्टिस्टिक टेक्स्ट</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">मशीन-जनरेटेड सवाल</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">इंसानों द्वारा लिखे सवाल</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">ऑब्जेक्ट अट्रिब्यूट्स</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">सापेक्ष स्थिति</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>ड. डिसीज़न मोड में d1-2B</h3>
<figcaption>एक ही टास्क्स पर Liquid का डिसीज़न मॉडल दोनों चैट मॉडल्स के बगल में, 100 में से।</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (डिसीज़न मोड)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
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

टैग्स: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod
