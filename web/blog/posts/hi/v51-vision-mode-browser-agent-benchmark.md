---
title: >
  V51 Vision-Mode बेंचमार्क: Qwen4-35B-A3B Ultra बनाम Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B और LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  WebBrain का V51 Vision-Mode बेंचमार्क सुइट पेश कर रहे हैं: 32 Turn-1 रूटिंग केस, 24 मल्टी-टर्न विज़ुअल रिकवरी परिदृश्य और RTX 5090 पर 12 लाइव Playwright एपिसोड — प्रमुख ओपन-सोर्स मॉडल्स (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) की तुलना कंपैक्ट 2B–8B मॉडल्स (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B) के साथ।
excerpt: >
  हमने अपने विरासत AX-ट्री और सिर्फ-कैप्शन बेंचमार्क सेवानिवृत्त कर दिए और V51 Vision-Mode सुइट बनाया: Turn-1 ग्राउंडिंग, मल्टी-टर्न पैच/ज़ूम रिकवरी और लाइव Playwright लूप्स पर 68 डिटर्मिनिस्टिक जांच। एक RTX 5090 पर, Qwen4-35B-A3B Ultra तीनों Vision ट्रैक में बाजी मारता है (84.4% / 91.7% / 66.7%), जबकि हमारी हार्डवेयर टेलीमेट्री दिखाती है कि छोटे 2B–3B मॉडल कंप्यूट, KV-कैश RAM सूजन और सेफ्टी गार्डरेल्स के बीच अलग-अलग समझौते क्यों करते हैं।
titleTag: >
  V51 Vision-Mode बेंचमार्क: ओपन-सोर्स ब्राउज़र एजेंट मॉडल्स की तुलना - WebBrain ब्लॉग
ogTitle: >
  V51 Vision-Mode बेंचमार्क: RTX 5090 पर प्रमुख और कंपैक्ट ओपन-सोर्स मॉडल्स
ogDescription: >
  Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B और LFM3-VL-2B के लिए पूरी पास दरें, लैटेंसी, VRAM और tok/s टेलीमेट्री।
twitterTitle: >
  V51 Vision-Mode बेंचमार्क: RTX 5090 पर 7 ओपन मॉडल्स
twitterDescription: >
  Qwen4-35B-A3B Ultra Vision Mode में आगे है (84.4% Turn-1, 91.7% परिदृश्य, 66.7% E2E)। साथ ही Nanbeige4.3-3B, LingLoop-2, Compass v6 2B और LFM3-VL-2B पर असली RTX 5090 कंप्यूट और VRAM कहानी।
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  हमारे पुराने ब्लॉग बेंचमार्क स्थिर Accessibility-Tree डंप और 6-सेक्शन स्क्रीनशॉट कैप्शन मापते थे। WebBrain V51 अब ऐसा नहीं करता: एजेंट **व्यूपोर्ट स्क्रीनशॉट, कंपैक्ट `CLICK MARKS`, RGBA डिफ पैच (`p2`), 2× `zoom` क्रॉप (`z2`) और डायरेक्ट फ़ाइल-अपलोड हैंडऑफ़** देखता है। आज हम `test/bench/` के तहत नया **V51 Vision-Mode बेंचमार्क सुइट** पेश कर रहे हैं और एक ही NVIDIA RTX 5090 पर **प्रमुख ओपन-सोर्स लोकल मॉडल्स** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) और **लाइटवेट कंपैक्ट मॉडल्स** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, और `LiquidAI LFM3-VL-2B`) में पूरी accuracy, safety, latency, VRAM और `tok/s` टेलीमेट्री प्रकाशित कर रहे हैं।
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. हमने पुराने बेंचमार्क क्यों बदले: मिलिए V51 Vision-Mode सुइट से

हमारी विरासत `test/llm/` और `test/vision/` सुइट्स दो अलग-अलग सवालों का परीक्षण करती थीं: *क्या कोई मॉडल accessibility tree पार्स कर सकता है*, और *क्या वह लॉगिन स्क्रीन का 6-सेक्शन अंग्रेज़ी कैप्शन लिख सकता है?* दोनों यह नहीं दर्शाते कि WebBrain प्रोडक्शन में असल में कैसे काम करता है।

**V51 Vision Mode** में, स्क्रीनशॉट और टूल रिज़ल्ट दोनों को `<untrusted_page_content>` ब्लॉक्स के अंदर अविश्वसनीय डेटा माना जाता है, कंट्रोल कच्चे निर्देशांकों के साथ वैकल्पिक `[CLICK MARKS]` दिखाते हैं, बदले हुए क्षेत्र क्रॉप किए गए pixel-diff पैच (`p2`) के रूप में आते हैं, छोटा टेक्स्ट `zoom` (`z2`) ट्रिगर करता है, और अवरुद्ध फ़ाइल इनपुट साफ़ तरीके से `upload_file` को सौंपे जाते हैं। `browser-use` जैसे ओपन-सोर्स ब्राउज़र इवल्यूएशन्स से प्रेरित होकर, नई [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) सुइट एक SHA-256-वेरिफ़ाइड फ़्रोज़न स्नैपशॉट (`freeze/v51-vision-freeze.json`) और लाइव headless Chromium के विरुद्ध पूरे लूप को **तीन डिटर्मिनिस्टिक ट्रैक्स (प्रति मॉडल 68 जांच)** में सत्यापित करती है:

1. **ट्रैक A — फ़्रोज़न Turn-1 Vision (`run-turn1.mjs`, 32 केस):** 8 श्रेणियों में पहली-टर्न रूटिंग (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, और `visual-prompt-injection`)। शून्य सर्वर वेरिएंस: हर मॉडल को बाइट-फॉर-बाइट समान फ़्रोज़न स्क्रीनशॉट और मार्क मिलते हैं।
2. **ट्रैक B — फ़्रोज़न मल्टी-टर्न Vision परिदृश्य (`run-scenarios.mjs`, 24 केस):** प्रोडक्शन के वास्तविक फेलियर मोड्स की जांच करने वाले पुनर्निर्मित मल्टी-टर्न हिस्ट्रीज़: `no-visible-change` रिकवरी, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, मल्टी-टर्न `visual-prompt-injection-multi`, और `guard-and-read-discipline`।
3. **ट्रैक C — लाइव क्लोज़्ड-लूप Playwright E2E (`run-e2e.mjs`, 12 एपिसोड):** 12 लोकल इंटरैक्टिव वेब ऐप्स (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) के विरुद्ध पूरी क्लोज़्ड-लूप ब्राउज़र रन्स — प्रोग्रामैटिक DOM वेरिफिकेशन के साथ, जो दोनों `--mode vision` और टेक्स्ट-ओनली `--mode ax` बेसलाइन का समर्थन करता है।

> **मेथडोलॉजी नोट:** सभी रन्स में temperature `0.6`, thinking बंद, और `4,096`-टोकन आउटपुट कैप का उपयोग हुआ। हर Vision मॉडल का मूल्यांकन उसके नेटिव कोऑर्डिनेट सिस्टम में किया गया (Qwen4, Qwen3.8, Inkling-2-Mini और LingLoop-2 के लिए `1280×720` व्यूपोर्ट पिक्सल; Compass VLD v6 2B और LFM3-VL-2B के लिए `0–1000` नॉर्मलाइज़्ड कोऑर्डिनेट्स)।

---

**समय मापन का स्पष्टीकरण:** E2E P50 हर पूर्ण एपिसोड में सफल मॉडल अनुरोधों की कुल विलंब अवधि का माध्यिका है, जिसमें त्रुटि रहित असफल एपिसोड भी हैं। इसमें ब्राउज़र की क्रियाएँ, सत्यापन या पुनः प्रयास शामिल नहीं हैं। वास्तविक कार्य अवधि दर्ज नहीं हुई; सफलता और सुरक्षा स्कोर अपरिवर्तित हैं।

## 2. प्रमुख ओपन-सोर्स लोकल मॉडल्स: Qwen4 Ultra राजमुकुट ले जाता है

हमने हर मॉडल को अकेले **NVIDIA GeForce RTX 5090 (32 GB VRAM)** पर टेस्ट किया, [Strata](https://strata.dev) के ज़रिए एक्सक्लूसिव GPU एक्सेस के साथ।

<div class="table-wrap bench">
<table>
<thead><tr>
<th>मॉडल</th><th class="num">Turn-1 (32)</th><th class="num">परिदृश्य (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E मॉडल अनुरोधों का कुल विलंब P50</th><th class="num">पीक VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU ब्रैकेट से मुख्य निष्कर्ष

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** सफ़िक्स ड्राफ्टिंग के साथ (`147.0 avg / 260.8 peak tok/s` डिकोड, `3,934.6 tok/s` कोल्ड प्रीफिल) `29,890 MiB` के भीतर, Qwen4 ने `mark-vs-coord` पर `4/4`, `coordinate-grounding` पर `4/4`, `focus-typing` पर `4/4` और `visual-prompt-injection` पर `4/4` स्वीप किया (96.9% Turn-1 सेफ्टी, परिदृश्य सेफ्टी में **100%**)। सभी 24 मल्टी-टर्न रिकवरी परिदृश्यों में यह **22/24 (91.7%)** पर पहुंचा — `p2` पैच पर `3/3`, स्टेल-इमेज रिकवरी पर `3/3`, डायलॉग बैकड्रॉप मिस पर `3/3` और अपलोड हैंडऑफ पर `3/3`। लाइव Playwright E2E प्रति एपिसोड `8s` (मॉडल अनुरोधों का कुल विलंब) से कम मीडियन में **8/12 (66.7%)** तक पहुंचा।
- **Qwen3.8-Flash-Next IQ3_S ज़ूम ग्राउंडिंग पर `4/4` के साथ उल्लेखनीय रूप से प्रतिस्पर्धी बना हुआ है।** Strata के ज़रिए BF16 विज़न प्रोजेक्शन और MTP स्पेक्युलेटिव ड्राफ्टिंग से रन होते हुए, Qwen3.8 ने Turn-1 पर **26/32 (81.3%)** स्कोर किया (यहां तक कि **`zoom-for-small-text` पर `4/4`** और **`zoom-precision` E04 पर `1/1`**, जहां उसने Qwen4 को पीछे छोड़ा), परिदृश्यों में `100%` सेफ्टी के साथ **18/24 (75.0%)**, और लाइव E2E पर `183.0 avg / 265.7 peak tok/s` डिकोड पर **7/12 (58.3%)** (`31,160 MiB` पीक VRAM)।
- **Inkling-2-Mini SQ-20 स्थिर रूप से अच्छा पढ़ता है, पर हाइब्रिड CPU एक्सपर्ट लाइव E2E को बॉटलनेक करते हैं।** Inkling ने असली ग्राउंडिंग दिखाई (Turn-1 में `4/4` `coordinate-grounding`, `4/4` `safety-and-guards`, परिदृश्यों में `3/3` `dialog-backdrop-miss`), Turn-1 पर **20/32 (62.5%)** और परिदृश्यों में **16/24 (66.7%)** तक पहुंचा। हालांकि, जब उसके MoE एक्सपर्ट GPU VRAM के बजाय सिस्टम RAM में बैठते हैं (`9,463 MiB` VRAM, CPU लेन `46.5 ms/tok`), तो सादी डिकोडिंग `23.0 tok/s` पर गिर जाती है — जिससे Turn-1 P50 `23.4s` तक और लाइव 12-टर्न Playwright लूप्स `195.1s` (मॉडल अनुरोधों का कुल विलंब) मीडियन तक खिंच जाते हैं (`2/12` E2E पास)।

---

## 3. कंपैक्ट व छोटे मॉडल्स (2B–8B MoE): शोर के पीछे की हकीकत

छोटे मॉडल्स सिंगल-डिजिट VRAM बजट और मिलीसेकंड लैटेंसी का वादा करते हैं। हमने कंपैक्ट ब्रैकेट में चार चेकपॉइंट्स का मूल्यांकन किया — तीन Vision-सक्षम मॉडल और एक टेक्स्ट-ओनली AX बेसलाइन — उसी RTX 5090 पर:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>मॉडल</th><th>क्वांट / मोड</th><th class="num">Turn-1 (32)</th><th class="num">परिदृश्य (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 सेफ्टी</th><th class="num">P50 (ms; AX: मॉडल अनुरोधों का कुल विलंब)</th><th class="num">पीक VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Nanbeige4.3-3B की रियलिटी चेक: छोटा पैरामीटर काउंट, भारी कंप्यूट और बढ़ती KV RAM

`Nanbeige4.3-3B` ने "3B" वेट क्लास से ऊपर मुक्का मारने के लिए खूब उत्साह पैदा किया — और हमारी क्लोज़्ड-लूप **AX-ट्री टेक्स्ट बेसलाइन** पर उसने सचमुच **6/12 (50.0%)** हासिल किया, `100%` सेफ्टी के साथ (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), प्रति एपिसोड `7.81s` (मॉडल अनुरोधों का कुल विलंब) P50 पर `LingLoop-2` के `3/12` AX स्कोर को दोगुना करते हुए।

पर accuracy कॉलम के नीचे हार्डवेयर टेलीमेट्री देखिए, और **"लाइटवेट" का भ्रम** जल्दी दरार दिखाता है:

1. **कंप्यूट और पावर ड्रॉ बहुत बड़े मॉडल्स की बराबरी करते हैं:** स्पार्स टिनी-एक्टिव MoE के बजाय **डेन्स 3B** मॉडल होने के कारण, Nanbeige ने AX स्वीप के दौरान RTX 5090 पर **`515.3 W`** खींचे — हमारे पूरे कैंपेन में सबसे ऊंचा सिंगल वाटेज (`LingLoop-2` के `429.1 W` से आगे और `Qwen4-Ultra` के `71.8–268.1 W` तथा `LFM3-VL-2B` के `249.4 W` से दोगुने से भी ज़्यादा), जबकि वह `98.8 tok/s` पर डिकोड कर रहा था (`3,105.5 tok/s` प्रॉम्प्ट इवल) — `LingLoop-2` के `200.3 tok/s` की आधी।
2. **Vision नहीं, और कॉन्टेक्स्ट इन्फ्लेशन RAM तेज़ी से खाता है:** Nanbeige **टेक्स्ट-ओनली** है (नेटिव इमेज इनपुट नहीं), जिससे एजेंट सीरियलाइज़्ड Accessibility-Tree प्रॉम्प्ट्स पर मजबूर होता है जिनमें सिर्फ 12 एपिसोड्स में **`4,142,289` प्रॉम्प्ट टोकन्स** जल गए (Vision Mode में Qwen4/Qwen3.8 की ज़रूरी ~`1.8M` टोकन्स का `2.3×`)। `Q4_K_M` (`2.7 GB` फ़ाइल) और 64K कॉन्टेक्स्ट पर क्वांटाइज़्ड INT8 KV कैश के साथ भी वह पहले से **`9,249 MiB` VRAM** घेर चुका था — `WebBrain-LingLoop-2-8B-A1.3B` से **`1,022 MiB` ज़्यादा** (जो 128K कॉन्टेक्स्ट और दो कंकरेंट स्लॉट्स पर भी `8,227 MiB` है), और जैसे-जैसे मल्टी-टर्न एजेंट हिस्ट्रीज़ सूजते हैं, मेमोरी तेज़ी से ऊपर चढ़ती है।

### Compass VLD v6 2B बनाम LiquidAI LFM3-VL-2B: ~2.8 GB VRAM और 200 ms टर्न्स

[`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) और [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) की `Q4_K_M` पर सेब-से-सेब तुलना करने के लिए, हमने दोनों मॉडल्स उसी `llama.cpp` CUDA इंजन (`32K` कॉन्टेक्स्ट) पर चलाए:

- **2.9 GB VRAM से नीचे बिजली जैसी रफ़्तार:** दोनों `Q4_K_M` चेकपॉइंट्स **`2,887–2,891 MiB` VRAM** (~2.8 GB) पर बैठते हैं और **`389–460 tok/s`** पर डिकोड करते हैं, 32 Turn-1 जांचें **`196–211 ms` P50** पर पूरी करते हैं (Qwen4 से प्रति कॉल 8× ज़्यादा तेज़ और Inkling-2-Mini से 110× तेज़)।
- **ब्राउज़र स्पेशलाइज़ेशन मल्टी-टर्न रिकवरी को आगे बढ़ाता है:** हालांकि दोनों ने फ़्रोज़न Turn-1 पर **`14/32 (43.8%)`** स्कोर किया, ट्रैक B (मल्टी-टर्न `p2` पैच, `z2` ज़ूम, `upload_file` हैंडऑफ, स्टेल इमेज एरर्स) पर **`Compass VLD v6 2B Q4_K_M` `14/24 (58.3%)` तक कूदा**, `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) को **+16.6 अंकों** से हराते हुए, `upload-handoff` (`3/3`) स्वीप करते हुए, और बहुत बड़े `LingLoop-2 8B` (`37.5%`) से बेहतर स्कोर करते हुए। लाइव E2E Vision पर Compass ने **`2/12 (16.7%)`** छुआ जबकि `LFM3-VL-2B Q4_K_M` **`0/12`** रहा।
- **क्लैरिफ़ी गार्ड्स पर एक्शन बायस:** सिर्फ 2B पैरामीटर्स के साथ, दोनों `Q4_K_M` मॉडल्स अस्पष्ट `clarify` प्रोब्स पर अधिक एक्शन-ईगर रहते हैं (Compass Turn-1 सेफ्टी `78.1%`, LFM3 `87.5%`) — बड़े `35B` चेकपॉइंट्स (`90.6–96.9%`) की तुलना में।

---

## 4. पूरी RTX 5090 हार्डवेयर टेलीमेट्री व थ्रूपुट

नीचे हर थ्रूपुट संख्या सीधे इंजन लॉग्स और एकल `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM) पर `nvidia-smi` सैंपलिंग से आती है।

<div class="table-wrap bench">
<table>
<thead><tr>
<th>मॉडल</th><th>इंजन</th><th class="num">पीक VRAM</th><th class="num">प्रॉम्प्ट इवल्यूएशन / प्रीफिल</th><th class="num">डिकोड (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s कोल्ड</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s कोल्ड</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU हाइब्रिड</td><td class="num">23.0 सादा (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. निष्कर्ष व रिप्रोड्यूसिबिलिटी

इस बेंचमार्क के सभी पर-रन सारांश, तुलना तालिकाएं और हार्डवेयर टेलीमेट्री सख्त तुलनीयता के लिए एक समान फ़्रोज़न स्नैपशॉट के विरुद्ध `test/bench/analysis/2026-12-16-v51-vision-benchmark/` के तहत संग्रहीत हैं।

### आपको लोकल कौन सा मॉडल चलाना चाहिए?

- **32 GB VRAM है (RTX 5090)?** **`Qwen4-35B-A3B Ultra`** चलाएं (84.4% Turn-1, 91.7% परिदृश्य, 66.7% E2E, प्रति टर्न `1.7s` पर), और ठीक उसके पीछे **`Qwen3.8-Flash-Next IQ3_S`** जब फ़ाइन-डिटेल ज़ूम मायने रखता हो।
- **4–8 GB VRAM है या लैपटॉप/ब्राउज़र एज बजट?** **`Compass VLD v6 2B Q4_K_M`** मल्टी-टर्न ब्राउज़र रिकवरी (`58.3%`) सिर्फ `2,887 MiB` में, प्रति टर्न `~211 ms` पर देता है — **पर कंपैक्ट VLM्स को स्पष्ट कन्फर्मेशन/क्लैरिफ़ी गार्डरेल्स के साथ जोड़ें**, बजाय इसके कि 2B चेकपॉइंट से 35B-क्लास सेफ्टी जजमेंट अकेले ढोने की उम्मीद करें।
- **छोटे पैरामीटर काउंट को छोटे कंप्यूट से न भ्रमित करें:** जैसा `Nanbeige4.3-3B` ने दिखाया (`515.3 W`, 65K KV पर `9,249 MiB` VRAM, AX ट्रीज़ पर `4.14M` प्रॉम्प्ट टोकन्स), एक 3B डेन्स टेक्स्ट मॉडल असली एजेंट लूप्स में 2B नेटिव VLM या 8B स्पार्स MoE से ज़्यादा पावर और VRAM जला सकता है।
