---
title: >
  राउंड 4: Qwen 3.5-9B-int4 वज़न से कहीं बढ़कर मार करता है — जब affordance पर 9B int4, 308B IQ3_S को हरा देता है
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  ब्राउज़र एजेंट्स के लिए विज़न-मॉडल शूटआउट का राउंड 4. एक 9B int4 Qwen 3.5 मॉडल ईमेल-चिप ड्रॉपडाउन को स्पष्ट रूप से श्रेणीबद्ध करता है — जो 308B MiMo IQ3_S और बड़े Qwen 3.6-A3B दोनों से छूट गया था. Gemma के बाद सबसे सस्ते इमेज टोकन. शर्त: यह लाल-बॉर्डर का विज़ुअल संकेत खो देता है और 'Unknowns: None' क्लब में शामिल हो जाता है.
excerpt: >
  vLLM पर एक 9B int4 Qwen 3.5 ईमेल-चिप ड्रॉपडाउन को स्पष्ट रूप से श्रेणीबद्ध करता है — जो IQ3_S पर 308B MiMo V2.5 और बड़े Qwen 3.6-35B-A3B दोनों से छूट गया था. Gemma के बाद सबसे सस्ते इमेज टोकन. शर्त: यह लाल-बॉर्डर का विज़ुअल संकेत खो देता है और "Unknowns: None" क्लब में शामिल हो जाता है. अचानक ≤8 GB VRAM के लिए सबसे दिलचस्प विकल्प. साथ में VRAM ब्रैकेट के अनुसार अपडेटेड रूटिंग-पॉलिसी टेबल.
titleTag: >
  राउंड 4: Qwen 3.5-9B-int4 वज़न से कहीं बढ़कर मार करता है — जब affordance पर 9B int4, 308B IQ3_S को हरा देता है - WebBrain ब्लॉग
ogTitle: >
  राउंड 4: Qwen 3.5-9B-int4 वज़न से कहीं बढ़कर मार करता है — affordance साइज़ के साथ नहीं बढ़ता
ogDescription: >
  एक 9B int4 मॉडल ड्रॉपडाउन को स्पष्ट रूप से श्रेणीबद्ध करता है जबकि 308B IQ3_S उसे छूट जाता है. ब्राउज़र स्क्रीन पर small + old + int4 असल में क्या दिलाता है.
twitterTitle: >
  राउंड 4: Qwen 3.5-9B-int4 वज़न से कहीं बढ़कर मार करता है
twitterDescription: >
  affordance श्रेणीबदन में 9B int4 ने 308B IQ3_S को हराया. ब्राउज़र-एजेंट विज़न के लिए size-vs-capability लेंस.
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
  [राउंड 3](/blog/vision-shootout-round-3) के समान probe, वही स्क्रीन, वही prompt. इस बार: vLLM पर `Intel/Qwen3.5-9B-int4-AutoRound`. राउंड 1 के विजेता से पुरानी पीढ़ी, चार गुना छोटा, और int4 में आक्रामक रूप से क्वांटाइज़्ड — फिर भी यह उस ईमेल-चिप ड्रॉपडाउन को स्पष्ट रूप से श्रेणीबद्ध करता है जिसे IQ3_S पर MiMo V2.5 (308B पैराम्स!) और यहां तक कि Qwen 3.6-35B-A3B दोनों से छूट गया. affordance कॉल साइज़ के साथ नहीं बढ़ती. विज़ुअल क्यू एक्सट्रैक्शन बढ़ता है.
---

## सेटअप, फिर से

वही `test/vision-probe.mjs`, वही `test/fixtures/google-signin-password-error.jpg` पर Google साइन-इन स्क्रीनशॉट, वही 6-सेक्शन स्ट्रक्चर्ड कैप्शन prompt. इस बार `localhost:8000` पर vLLM की ओर, जो `Intel/Qwen3.5-9B-int4-AutoRound` सर्व कर रहा है — AutoRound के ज़रिए dense Qwen 3.5-9B-VL के Intel के int4 क्वांटाइज़ेशन. आगे जो आता है उसके लिए ज़रूरी framing:

- **पुरानी.** राउंड 1 का हेडलाइन विजेता Qwen 3.6-35B-A3B था. यह पिछली पीढ़ी है, 3.6 नहीं 3.5.
- **छोटा.** 9B dense बनाम 35B-A3B (~3B सक्रिय). लगभग 4× कम पैराम्स.
- **कम प्रिसिज़न.** int4 AutoRound — बड़े मॉडल्स के GGUF Q4_K_M / FP16 वेरिएंट्स से काफ़ी आक्रामक.
- **अलग इंजन.** vLLM बनाम llama.cpp.

किसी भी "साइज़ + नयापन + प्रिसिज़न = कैपेबिलिटी" पूर्वधारणा से इसे अगली टेबल में सबसे नीचे Gemma 4-E2B के बगल में होना चाहिए था. नहीं है.

## सरप्राइज़: इसने ड्रॉपडाउन को श्रेणीबद्ध कर दिया

छोटे chevron वाला ईमेल चिप `esokullu@gmail.com` संरचनात्मक रूप से एक ड्रॉपडाउन है — उस पर क्लिक करो, account picker मिलता है. अब तक जिन आठ मॉडल्स को हमने टेस्ट किया है, उनमें सिर्फ़ तीन ने इसे पकड़ा और §3 में एक structured input के रूप में डाला जिस पर planner कार्रवाई कर सकता है:

- Nemotron Omni 30B-A3B (राउंड 2)
- Qwen 3.6-35B-A3B (राउंड 1, पर सिर्फ़ §2 के नीचे एक कोष्ठक-टिप्पणी के रूप में — असली §3 एंट्री नहीं)
- **Qwen 3.5-9B-int4 (यह राउंड)**

Qwen 3.5-9B-int4 की §3 एंट्री, ज्यों-की-त्यों:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Nemotron ने यही structural framing इस्तेमाल किया था. और यह एक 9B int4 मॉडल है. वह चीज़ जो IQ3_S पर 308B MiMo से छूट गई. वह चीज़ जिसे 35B-A3B Qwen 3.6 ने सिर्फ़ कोष्ठक में flag किया.

अंदाज़ा कि क्यों: affordance कॉल शायद vision encoder family और उसकी tile granularity पर निर्भर करती है, LLM head के parameter count पर नहीं. Qwen 3.5-9B-VL और Qwen 3.6 उसमें lineage साझा करते हैं; encoder में जो भी चीज़ "टेक्स्ट के बगल में chevron → combobox" देखती है, वह छोटे मॉडल पर int4 क्वांट से बच निकलती है. वहीं MiMo का encoder उसी इमेज के लिए 5557 prompt tokens बनाता है और फिर भी चिप को §3 में नहीं डालता — encoder ज़्यादा काम कर रहा है और बदतर structural read दे रहा है. कैपेबिलिटी वहां नहीं है जहां आप सिर्फ़ parameter count से उम्मीद करेंगे.

## और क्या इसने सही किया

- **सभी 12 दिखने वाले स्ट्रिंग्स**, ज्यों-की-त्यों, जिसमें `esokullu@gmail.com` भी शामिल है.
- **पेज का उद्देश्य**: "Google अकाउंट पासवर्ड एंट्री स्क्रीन." संक्षिप्त, सही.
- **अनुमानित semantic blocker**: "पासवर्ड फ़ील्ड खाली है और required मार्क किया गया है." प्लानर के लिए सही framing.

## कहाँ यह चूका: लाल-बॉर्डर का विज़ुअल संकेत

यहीं पर small + int4 की क़ीमत दिखती है. Qwen 3.5-9B-int4 का §4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

पासवर्ड फ़ील्ड के लाल बॉर्डर का कहीं ज़िक्र नहीं. छोटे लाल exclamation आइकन का भी नहीं. एरर मैसेज का टेक्स्ट तो कैप्चर हुआ, पर वह विज़ुअल treatment जो एरर को एक नज़र में दिखलाता है — इनपुट के चारों ओर रंगीन border ring — पूरी तरह छूट गया.

राउंड 1 के **Qwen 3.5-27B** एंट्री से तुलना करो, जिसने border + icon + text तीनों लिए. वही model family, तीन गुना parameters, और विज़ुअल क्यू वापस आ जाते हैं. यह एक clean data point है: **visual state extraction साइज़ और क्वांट के साथ बढ़ता है**, भले ही affordance classification न बढ़े. 9B-int4 संरचना सही पढ़ता है पर रंगों का मतलब छूट जाता है.

एक ब्राउज़र एजेंट के लिए यह recoverable है — DOM cross-check validation state की पुष्टि करता है — पर यह एक असली gap है. अगर आप vision sub-call पर "यह form एरर में है" flag करने के लिए निर्भर होते, बिना accessibility tree से round-trip किए, तो छोटा मॉडल आपको नहीं बताता.

## §6 का नतीजा जो आप शायद पहले से अनुमान लगा चुके हों

Prompt का सेक्शन 6:

> अगर आप कुछ साफ़ नहीं पढ़ पा रहे, तो वह कहें. संख्याओं, नामों या identifiers का अनुमान न लगाएं.

Qwen 3.5-9B-int4 ने लिखा:

```
6) Unknowns:
- None.
```

क्लब में शामिल. अब "None लिखा जब कहने को कुछ था" वाली बकेट में पांच मॉडल हो गए हैं (लाल बॉर्डर की ambiguity तो ठीक सामने है — Material-style inputs पर उसका इस्तेमाल focus और error दोनों के लिए होता है और planner को पता होना चाहिए कि कौन-सा). **तीन इंजनों पर, तीन क्वांट लेवल पर, पांच families के सात model variants** में से सिर्फ़ Qwen 3.6-35B-A3B §6 ईमानदारी से करता है. यह अब कोई quirk नहीं — शूटआउट सीरीज़ का केंद्रीय finding है.

## आंकड़े

- **Image tokens: 3379** — Gemma के 574 के बाद सबसे सस्ता. Nemotron के 3636 से बेहतर, Qwen 3.6-A3B के 4374 से काफ़ी नीचे, MiMo IQ3_S के 5557 से ~40% कम.
- **Latency: 10.3s end-to-end** 252 completion tokens के लिए, जिनमें ~8 सेकंड prompt-eval / TTFT और ~2.3 सेकंड decode ~110 tok/s पर. राउंड 2 में Qwen 3.6-A3B के 5.3s से धीमा, पर अलग VRAM ब्रैकेट में.
- **VRAM: ~6 GB** int4 पर — अब तक टेबल पर सबसे consumer-friendly मॉडल. ऐसे हार्डवेयर पर फिट आता है जिसे बाकी मज़बूत दावेदारों में से कोई नहीं छू सकता.
- **Headers: 615 ms.** छोटे मॉडल्स पर vLLM का request handling llama.cpp से काफ़ी ज़्यादा snappy है — कुल latency के लिए अप्रासंगिक, पर interactive use के लिए सुखद.

## पूरी टेबल, अपडेटेड

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| आर्किटेक्चर | डेंस ~2B | डेंस 31B | डेंस 27B | MoE 35B / ~3B सक्रिय | MoE 30B / ~3B सक्रिय | MoE 308B (omni) | डेंस 9B |
| इंजन | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| लेटेंसी | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt tokens (इमेज) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| ईमेल चिप OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| सभी 12 दिखने वाले स्ट्रिंग्स | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (ईमेल §3 में चला गया)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: चिप = ड्रॉपडाउन | <span class="lose">छूट गया</span> | <span class="lose">छूट गया</span> | <span class="lose">छूट गया</span> | <span class="meh">कोष्ठक में</span> | <span class="win">स्पष्ट</span> | <span class="lose">छूट गया</span> | <span class="win">स्पष्ट</span> |
| लाल एरर स्टेट | <span class="lose">छूट गया</span> | सिर्फ़ टेक्स्ट | <span class="win">बॉर्डर + आइकन + टेक्स्ट</span> | <span class="win">बॉर्डर + आइकन + टेक्स्ट + flag</span> | <span class="win">बॉर्डर + आइकन + टेक्स्ट</span> | <span class="win">बॉर्डर + आइकन + टेक्स्ट</span> | <span class="meh">सिर्फ़ टेक्स्ट</span> |
| अनुमानित blocker | <span class="lose">नहीं</span> | नहीं | <span class="win">हां</span> | <span class="win">हां</span> | <span class="win">हां</span> | <span class="win">हां</span> | <span class="win">हां</span> |
| ईमानदार "Unknowns" §6 | <span class="lose">नहीं</span> | <span class="lose">नहीं</span> | <span class="lose">नहीं</span> | <span class="win">हां — इकलौता मॉडल</span> | <span class="lose">नहीं</span> | <span class="lose">नहीं</span> | <span class="lose">नहीं</span> |
| मल्टीलिंगुअल | कमज़ोर | आंशिक | <span class="win">नेटिव</span> | <span class="win">नेटिव</span> | <span class="lose">सिर्फ़ अंग्रेज़ी</span> | <span class="win">नेटिव (अनटेस्टेड)</span> | <span class="win">नेटिव (अनटेस्टेड)</span> |
| VRAM ब्रैकेट | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## साइज़, क्वांट और कैपेबिलिटी के बारे में यह राउंड क्या तय करता है

चार राउंड बाद, capability axes साफ़-साफ़ अलग होना शुरू हो रही हैं:

- **Affordance classification (चिप = ड्रॉपडाउन) encoder-driven है, size-driven नहीं.** आठ model variants में से तीन ने इसे पाया. वे 9B–308B parameters, तीन families, तीन engines, तीन quants में फैले हैं. आम कारक साइज़ नहीं है — यह वैसा लगता है जैसे vision tokenizer / encoder छोटे UI sub-components जैसे chevron-with-text को कैसे treat करता है, उसकी property.
- **Visual state extraction (लाल बॉर्डर, focus rings, error icons) साइज़ और क्वांट के साथ बढ़ता है.** 9B-int4 form structure सही पढ़ता है पर रंगीन क्यू खो देता है; वही family 27B पर उन्हें वापस पा लेता है. यह surface-level error detection के लिए मायने रखता है — हालांकि यह DOM से recoverable है.
- **OCR fidelity मोटे तौर पर बढ़ती है.** ~9B के ऊपर, अब हर मॉडल ईमेल सही पढ़ता है. उसके नीचे, Gemma 4-E2B identifiers बिगाड़ देता है. कहीं 7-9B के आसपास एक knee है; उसके नीचे नाम, IDs या amounts पर मॉडल पर भरोसा नहीं किया जा सकता.
- **Calibrated uncertainty (§6) एक model-level behavior है, न कि size या quant का artifact.** आठ variants टेस्ट किए, सिर्फ़ एक यह करता है. जब तक साबित न हो, यह Qwen 3.6-A3B के post-training mix का अंतर्निहित गुण है — बड़े जाने पर मुफ़्त में नहीं मिलता.

## VRAM-बजट ऑपरेटर्स के लिए फैसला

**अगर आपके पास ≤8 GB VRAM है** और ब्राउज़र एजेंट के लिए self-hosted vision sub-call चाहिए, तो vLLM पर Qwen 3.5-9B-int4 अचानक इस लिस्ट का सबसे दिलचस्प विकल्प है. वह ब्राउज़र forms नेविगेट करने के लिए सबसे ज़रूरी चीज़ें पकड़ता है — ड्रॉपडाउन ढूंढो, स्ट्रिंग्स OCR करो, blocker पहचानो — और सबसे कम ज़रूरी चीज़ कुर्बान करता है: precise visual cue surfacing, जो DOM से recoverable है. **यह Qwen 3.6-35B-A3B की जगह नहीं लेता** उन यूज़र्स के लिए जिनके पास VRAM headroom है — §6 calibration ही फ़र्क़ है, और browser-agent reliability के लिए टेबल पर सबसे महत्वपूर्ण फ़र्क़ भी — पर 6-8 GB GPU पर यह अपने specs से कहीं ज़्यादा capable मॉडल है.

रूटिंग पॉलिसी के लिए, मोटा आकार अब यह है:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. §6 calibration पर जीत, तेज़, multilingual.
- **~16 GB**: Qwen 3.6-27B dense. §6 के बदले कम params; फिर भी विज़ुअल क्यू मिलते हैं.
- **~6-8 GB**: vLLM पर Qwen 3.5-9B-int4. structure / OCR / blocker पर हैरान करने वाला competent; रंगीन क्यू खो जाते हैं.
- **Hosted, सिर्फ़ अंग्रेज़ी, per token पेमेंट**: Nemotron Omni 30B मज़बूत affordance के साथ सबसे सस्ता है. [राउंड 2](/blog/vision-shootout-round-2) tradeoffs बताता है.
- **Speculative / omni-modal coverage चाहिए**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) feature flag के पीछे, पर default के रूप में नहीं — [राउंड 3](/blog/vision-shootout-round-3) देखें.

## आगे क्या

- **Qwen 3.5-9B के लिए quant ladder.** int4 AutoRound बनाम Q4_K_M GGUF बनाम Q6_K बनाम Q8_0 बनाम FP16. क्या ज़्यादा precision पर लाल-बॉर्डर की miss recover होती है, या यह 9B-vs-27B का capability gap है? इस board पर यह सबसे clean controlled experiment है जो हम चला सकते हैं.
- **Multilingual screenshots.** कागज़ पर Qwen 3.5 multilingual है; इस board पर अब तक किसी test में non-English UI इस्तेमाल नहीं हुआ.
- [राउंड 3](/blog/vision-shootout-round-3) में पहले वादे हुए follow-ups अब भी बरक़रार: MiMo quant ladder, Qwen 3.6-A3B §6-collapse threshold, cold-start measurement.

probe राउंड 3 से अपरिवर्तित है (और राउंड 1-2 से भी हर उस चीज़ में अपरिवर्तित जो model behavior को affect करती है — वही prompt, वही temperature, वही max tokens). तीन लाइनें:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Methodology caveat, फिर से.</strong> अब भी एक स्क्रीनशॉट, अब भी एक fixture, अब आठ model variants. वह वही Google साइन-इन स्क्रीन हर बार उपयोगी काम करती है क्योंकि जैसे-जैसे हम मॉडल जोड़ते हैं, वह हर उस axis को उजागर करती है जिसकी हमें फ़िक्र है: OCR identifiers, structured affordances, visual state cues, ambiguity. अलग पेज अलग कमज़ोरियां उजागर करेंगे; अगर कोई मॉडल यहां पास होकर Stripe dashboard पर फेल हो जाए, तो उसे wiring करने से पहले जानना ज़रूरी है.
</div>
