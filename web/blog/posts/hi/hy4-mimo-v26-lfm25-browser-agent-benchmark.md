---
title: HY4, MiMo V2.6 और Liquid LFM2.5: 600 ब्राउज़र-एजेंट परीक्षण
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: चार नए OpenRouter प्लैनर और दो स्क्रीनशॉट रन: HY4 Preview, MiMo V2.6 Pro और Flash, और Liquid LFM2.5. स्थिर इनपुट, सत्रह-मॉडल सहमति, मापी गई विलंबता और लागत, और कमिट किए गए कच्चे परिणाम।
excerpt: MiMo Pro सहमति और आदर्श-टूल चयन में चारों नए प्लैनरों में आगे है। Flash 81 स्क्रीनशॉट पास हासिल करता है, 1.20-सेकंड प्लैनर मीडियन और एक सेंट के प्लैनर बिल के साथ। HY4 और Liquid सटीक-क्रिया समानता में पीछे हैं।
titleTag: HY4, MiMo V2.6 और Liquid LFM2.5 ब्राउज़र बेंचमार्क - WebBrain ब्लॉग
ogTitle: HY4, MiMo V2.6 और Liquid LFM2.5: 600 ब्राउज़र-एजेंट परीक्षण
ogDescription: 400 प्लैनर केस और 200 स्क्रीनशॉट, शून्य API त्रुटियाँ। वही संग्रहित इनपुट, समय-अंकित ऐतिहासिक संदर्भ, वास्तविक उपयोग बिल, और पूर्ण कच्चे प्रमाण।
twitterTitle: WebBrain में HY4 बनाम MiMo V2.6 बनाम Liquid LFM2.5
twitterDescription: सत्रह-मॉडल प्लैनर सहमति प्लस Qwen3.8 और GLM-5.3 Flash के विरुद्ध MiMo स्क्रीनशॉट परिणाम। पहली-क्रिया गुणवत्ता, दृष्टि, विलंबता और लागत अलग-अलग मापी गईं।
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash इस नए बैच में सबसे स्पष्ट बजट परिणाम है:** 81 सख्त स्क्रीनशॉट पास, एक **1.20s प्लैनर मीडियन**, और **100 प्लैनर अनुरोधों के लिए $0.0110 का बिल**। हमने इसे Tencent HY4 Preview, MiMo-V2.6-Pro, और Liquid LFM2.5-24B-A2B के साथ परखा: **400 नए पहली-क्रिया प्लैनर केस और 200 नए स्क्रीनशॉट**, सभी बिना किसी API त्रुटि या पुनःप्रयास के पूर्ण। उनकी अलग-अलग ताकतें अधिक समझ में आती हैं जब नियोजन, दृष्टि, सर्विंग विलंबता और लागत अलग-अलग कॉलम में रखे जाएँ।

**Pro सहमति और आदर्श-टूल गिनती में नए प्लैनरों में आगे है; Flash मापे गए बजट और स्क्रीनशॉट ट्रेडऑफ में जीतता है।** HY4 नए समूह में सबसे अधिक schema-valid पहली कॉल उत्पन्न करता है, जबकि Liquid एक बहुत छोटे मॉडल से तेज़ी से डिस्पैच करता है। दोनों MiMo जोड़ी से सटीक-क्रिया समानता में पीछे हैं, इसलिए इस परीक्षण में कोई भी मजबूत ऐतिहासिक प्लैनर का स्वचालित विकल्प नहीं बनता।

## चार बिल्कुल अलग मॉडल

यह पोस्ट हमारे [अमेरिकी और चीनी फ्रंटियर प्लैनर बेंचमार्क](/blog/american-chinese-open-model-frontier-gap-benchmark) और [Qwen3.8 Flash बनाम GLM-5.3 Flash तुलना](/blog/qwen38-flash-vs-glm53-flash) को आगे बढ़ाती है। चारों नए OpenRouter रूट नेटिव टूल्स का समर्थन करते हैं; केवल MiMo जोड़ी स्क्रीनशॉट स्वीकार करती है।

| मॉडल | घोषित कुल / सक्रिय पैरामीटर | अनुरोधित रूट पर इनपुट | विज्ञापित संदर्भ |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B backbone | टेक्स्ट | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | टेक्स्ट, छवि, वीडियो, ऑडियो | 1,050,000 तक |
| MiMo-V2.6-Flash | 309B / 15B | टेक्स्ट, छवि, वीडियो, ऑडियो | 1,050,000 तक |
| Liquid LFM2.5-24B-A2B | 24B / लगभग 2B | टेक्स्ट | इस रूट पर 128,000 |

[Tencent का HY4 कार्ड](https://huggingface.co/tencent/Hy4-preview) 78-परत MoE का वर्णन करता है जिसमें gated sparse attention और cross-layer index reuse है। इसके backbone counts एक अलग 10B multi-token-prediction परत को शामिल नहीं करते। Tencent अतिरिक्त reasoning और over-verification को preview की सीमाओं के रूप में भी दर्शाता है। एक पहली-क्रिया परीक्षण उसका opening dispatch आँक सकता है, लेकिन एक लंबे सेशन में वह कितना कार्य पूरा करता है, यह स्थापित नहीं कर सकता।

[MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) और [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) कार्ड्स sparse language backbones, native visual/audio घटकों, और agent domains व harnesses में reinforcement learning का वर्णन करते हैं। Pro में काफ़ी अधिक संग्रहित क्षमता है। इसका यह अर्थ नहीं कि उसे एक प्रतिबंधित screenshot-description परीक्षण में जीतना होगा या एक विशेष provider के ज़रिए तेज़ी से प्रतिक्रिया देनी होगी।

[Liquid का 13 अक्टूबर रिलीज़](https://www.liquid.ai/blog/lfm2-5-24b-a2b) लोकल एजेंट्स के लिए एक छोटा open-weight मॉडल है। यह gated short convolutions, grouped-query attention, और sparse experts को जोड़ता है; अपने पूर्ववर्ती के विपरीत, यह reasoning-only है। Liquid checkpoint के लिए 131,072 संदर्भ का विज्ञापन करता है, जबकि यह OpenRouter endpoint 128,000 सूचीबद्ध करता है। हमने उसका hosted route परखा, इसलिए ये माप लोकल-डिवाइस गति या मेमोरी के परिणाम नहीं हैं। Active counts प्रति token होने वाले कार्य को दर्शाते हैं, लोड किए जाने वाले कुल weights को नहीं।

## स्कोर की तुलना से पहले इनपुट मिलाना

चारों प्लैनर अगस्त की full-tier स्रोत **`7182c21f`** को दोहराते हैं: **100 Chrome Act केस, 48 native tools, temperature 0.15, और max_tokens 4,096**। हम कोई reasoning-effort override, prompt folding, या compatibility syntax लागू नहीं करते। केवल अनुरोधित model ID बदलता है। नई फ़ाइलें अनुरोध और कच्चे API response दोनों सहेजती हैं।

ऑफ़लाइन ऑडिट पहले **1,300 ऐतिहासिक responses** से तेरह मूल मॉडलों की consensus, schema-valid-call, ideal-tool, और exact-ideal गिनतियाँ दोहराता है। फिर हम ये चार पूर्ण नए runs जोड़ते हैं और पूरे **सत्रह-मॉडल pool** को पुनःस्कोर करते हैं, सोलह साथियों के साथ और **प्रति मॉडल 1,600 तुलनाएँ**। पुरानी तेरह-मॉडल प्रतिशत नई तालिका में अपरिवर्तित रूप से कॉपी नहीं किए जाते।

Exact consensus ऑब्जेक्ट keys को पुनरावृत्तिपूर्वक sort करने के बाद प्रस्तावित पहले tool और उसके arguments की तुलना करता है। Values, defaults, और अतिरिक्त arguments महत्वपूर्ण बने रहते हैं। Tool consensus arguments को नज़रअंदाज़ करता है। Schema validity और संग्रहित canonical ideal action अलग-अलग जाँचें हैं। No-tool responses एक-दूसरे से सहमत हो सकते हैं; consensus सहमति मापता है, ground truth नहीं। कोई browser tool निष्पादित नहीं होता।

**केवल चार नए planners और दो MiMo screenshot runs 14 अक्टूबर के inference हैं।** Planner peers 2 अगस्त के परिणाम रखते हैं, Qwen/GLM screenshot references 27 अगस्त के परिणाम रखते हैं, और Ling की screenshot row उसके 7 अक्टूबर के run को दोबारा इस्तेमाल करती है। उनका बुनियादी ढाँचा, कीमतें, caches, और serving dates भिन्न हैं। पुराने planner bodies छोड़े गए; source reconstruction मेल खाते इच्छित payload को सत्यापित करता है बिना पूर्ण ऐतिहासिक byte equality साबित किए। Raw UTC timestamps 13 अक्टूबर से शुरू होते हैं; Istanbul में स्थानीय test date 14 अक्टूबर है।

## Planner गुणवत्ता, गति, और वास्तविक बिल

नीचे दिए ranks सभी सत्रह मॉडलों से आते हैं; तालिका चार नए routes और पाँच उपयोगी ऐतिहासिक references दिखाती है। पूरा pool सहेजी गई report में बना रहता है।

| रैंक | मॉडल | सटीक सहमति | टूल सहमति | वैध / उत्सर्जित | आदर्श टूल | सटीक आदर्श | मीडियन | p95 | लागत / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 **98 native पहली कॉल** उत्पन्न करता है, जिनमें से **98** संग्रहित schema को संतुष्ट करती हैं, और **36 ideal tool names** तक पहुँचता है। उसका 5.81s median और $0.2961 बिल परखे गए Tencent route से संबंधित है। HY3 का छोटा मॉडल अपना समय-अंकित परिणाम रखता है; साझा सत्रह-मॉडल पुनःस्कोरिंग उनकी agreement कॉलमों को तुलनीय बनाती है बिना समान serving conditions सुझाए।

HY4 का **27.5% exact consensus** HY3 के 47.4% से काफ़ी नीचे है, भले ही उसका **78.6% tool consensus** HY3 के 77.8% से थोड़ा ऊपर हो। वह अक्सर अलग arguments के साथ वही व्यापक tool family चुनता है। यह परिणाम साफ़ dispatch प्रमाण देता है, लेकिन HY3 से planner upgrade स्थापित नहीं करता और न ही लंबे-कार्य reasoning गुणवत्ता के बारे में किसी दावे का समर्थन करता है।

MiMo Pro **पूरे सत्रह-मॉडल pool में तीसरे स्थान** पर है, और चार नए मॉडलों में **43.6% exact consensus, 44 ideal tools, और 95 valid पहली कॉल** के साथ आगे है। उसका स्थान Sonnet की agreement score से केवल थोड़ा ऊपर है, इसलिए rank व्यापक capability बढ़त का प्रमाण नहीं है। उसका **46.68s p95** एक इंटरैक्टिव planner के लिए बड़ी serving सीमा है। केस 070 में, उपयोगकर्ता खाली New Tab पेज पर बस “log in” कहता है। Pro पूछता है कौन सा site इस्तेमाल करना है, जो ideal tool family से मेल खाता है; उसके लंबे प्रश्न, options, और व्याख्या rubric के exact argument string को चूक जाते हैं। वह उपयोगी clarification है, भले ही वह एक ऐसे साथी से असहमत हो जो पहले खाली पेज पढ़ता है। न असहमति न ही latency अपने आप underlying cause पहचानती है।

Flash **97 native पहली कॉल** उत्पन्न करता है, जिनमें **96 schema-valid**, सबसे कम नए-run बिल और median पर। Liquid **95 native पहली कॉल** उत्पन्न करता है, जिनमें **94 valid**, और एक **1.83s median** पर प्रतिक्रिया देता है। Liquid का छोटा active path उसके hosted result को दिलचस्प बनाता है, लेकिन Flash इन runs में दोनों तेज़ और सस्ता है; hosted price केवल active parameter count का पालन नहीं करता।

Liquid routing conformity में भी पीछे है: **23 ideal tools, छह exact ideals, और 24.9% exact consensus**। वह 56 केसों में पहले accessibility tree पढ़ता है। वह एक उपयोगी observation step हो सकता है, लेकिन यह suite उसे निष्पादित नहीं करता या यह परखता नहीं कि मॉडल कार्य पूरा करने के लिए recovery करता है। उच्च native coverage कम agreement और ideal-action परिणामों को मिटाता नहीं है।

दो ठोस पहली-कॉल दोष बने रहते हैं: **Flash केस 058** आवश्यक `type` फ़ील्ड के बिना `extract_data({headings: ""})` उत्पन्न करता है; **Liquid केस 092** `press_keys({key: "m"})` उत्पन्न करता है, भेजे गए key enum के बाहर। हम दोनों को invalid चिह्नित करते हैं और मूल responses रखते हैं। HY4 और Pro की पहली कॉलों में इस run में कोई schema दोष नहीं है। Native function calling को निष्पादन से पहले argument validation से लाभ होता है।

वैध prose उत्तर भी हैं। केस 082 France की राजधानी पूछता है; tool के बिना सही “Paris” उत्तर native-call coverage घटाता है और canonical `done` action चूक जाता है। हम scores सुधारने के लिए ऐसे उत्तरों को tool calls में नहीं बदलते। नए runs में **क्रमशः 2, 5, 3, और 5 no-tool responses** हैं, HY4/Pro/Flash/Liquid क्रम में। कोई भी API failure नहीं है।

Multi-call replies को समान सावधानी चाहिए: **6, 3, 11, और 1 responses** में कई native calls हैं। Benchmark केवल उनके **पहले** call की तुलना और validation करता है। अन्य calls कच्चे प्रमाण में रहते हैं और निष्पादित या scored नहीं होते। पहली-कॉल validity यह दावा नहीं है कि reply में हर प्रस्तावित action valid है।

## दृष्टि: Flash इस छोटे cohort में आगे है

दोनों MiMo routes **100 वास्तविक 1280×720 screenshots** प्राप्त करते हैं, मूल production six-section prompt, स्थिर user text, temperature **0**, और **800-token** अधिकतम। मूल thinking-disabling kwargs बरकरार रखे जाते हैं, बिना अतिरिक्त reasoning override या provider pin। HY4 और Liquid कोई images नहीं प्राप्त करते और दृष्टि के लिए unscored रहते हैं।

Report image/prompt/question/rubric/scorer parity की जाँच करती है और सभी **300 सहेजे गए Qwen/GLM/Ling grades** दोहराती है। एक सख्त pass केस threshold और critical-check gate के साथ पर्याप्त weighted substring evidence जोड़ता है। छह numbered sections एक अलग coverage माप है, स्वतंत्र कठोर pass आवश्यकता नहीं। Literal matching एक मान्य synonym को अस्वीकार कर सकता है, और score सामान्य दृश्य बुद्धिमत्ता का मानवीय माप नहीं है।

| मॉडल | सख्त पास / 100 | औसत rubric | मीडियन | p95 | लागत / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Flash के **81 passes** पाँच rows में आगे हैं, Pro के **77** के मुक़ाबले। उसका screenshot median **1.91s** है, Pro के **5.73s** से तुलना में, और उसका $0.0214 बिल Pro के $0.0645 का लगभग एक-तिहाई है। Qwen और GLM समय-अंकित references बने रहते हैं; GLM का पुराना बिल उसके अगस्त launch promotion को दर्शाता है, यह दावा नहीं कि वह कीमत आज उपलब्ध रहती है। एक-एक run से छोटे pass gaps स्थिर सांख्यिकीय रैंकिंग स्थापित नहीं करते।

**Ling 3.0 Flash VL एक संगत ऐतिहासिक vision reference है।** उसके [7 अक्टूबर screenshot test](/blog/ling30-flash-vl-compared-with-budget-vision-models) में वही 100 image hashes, system/user prompt, temperature 0, 800-token अधिकतम, thinking-disabling kwargs, और अपरिवर्तित scorer इस्तेमाल हुए। उसके 65 passes $0.0054 कीमत वाले हैं, Flash के बिल का लगभग एक-चौथाई, 3.46-सेकंड median के साथ। वह बिल Novita की समय-अंकित promotion और cache स्थिति को दर्शाता है। Ling के पहले text-planner test ने मई का 41-tool protocol इस्तेमाल किया, इसलिए वह ऊपर की सत्रह-मॉडल planner ranking में नहीं आता। इस जोड़ के लिए कोई नया Ling inference नहीं चलाया गया।

Qwen के पास अब भी सबसे उच्च **mean weighted rubric score, 94.8%** है, Flash के 94.3% के मुक़ाबले। Flash और Qwen दोनों 75 screenshots पास करते हैं; Flash अकेले छह पास करता है और Qwen अकेले चार। Flash और Pro भी 75 passes साझा करते हैं, छह Flash-only और दो Pro-only passes के साथ। सख्त threshold passes और औसत recovered evidence एक ही responses के अलग-अलग पहलू वर्णित करते हैं।

कठिनाई के अनुसार strict-pass दरें, प्रति band बीस images:

| बैंड | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| आसान | 85% | 70% | 85% | 80% | 70% |
| बुनियादी | 75% | 85% | 80% | 70% | 70% |
| मध्यम | 90% | 85% | 80% | 85% | 65% |
| उन्नत | 75% | 80% | 65% | 80% | 70% |
| चुनौतीपूर्ण | 80% | 75% | 75% | 65% | 50% |

Flash **multilingual OCR में 4/5** स्कोर करता है, Pro के **2/5** की तुलना में। वह सभी पाँच checkout, email, chart, photo, और map केस संभालता है। Pro calendar comparison 4/5 से 3/5 और occlusion/contrast 5/5 से 4/5 जीतता है। हर category में केवल पाँच केस हैं, इसलिए एक screenshot उसकी प्रतिशत बीस अंक बदल देता है।

साझा विफलताएँ महत्वपूर्ण बनी रहती हैं: **दोनों MiMo models modal overlays पर 0/5 और form validation पर 1/5** स्कोर करते हैं, जैसे दोनों Qwen3.8 और GLM-5.3 ने अपने सहेजे गए runs में किया था। Flash का उच्च aggregate pass count इन विशिष्ट contract कमज़ोरियों को नहीं हटाता।

सभी नए screenshot outputs nonempty हैं और छह parsed sections हैं। **दोनों MiMo runs token cap नहीं छूते।** Pro disabling kwargs के बावजूद completion usage में **1,438 reasoning tokens** रिपोर्ट करता है; Flash शून्य रिपोर्ट करता है। Ling के सहेजे गए run में उसी budget में **33,885 reasoning tokens और 22 length-limited responses**, 98 parsed six-section outputs के साथ रिपोर्ट होते हैं। उसके route ने रिपोर्ट किए गए reasoning को खत्म नहीं किया; इसलिए score delivered configuration को मापता है, अलग reasoning controls के साथ मॉडल की ceiling नहीं। Qwen/GLM के ऐतिहासिक finish reasons capture नहीं हुए, इसलिए उनके clipping counts अज्ञात रहते हैं। MiMo और Ling raw streams reasoning प्रमाण सुरक्षित रखते हैं; ऐतिहासिक `reasoningChars: 0` फ़ील्ड एक पुराना parser convention हैं।

## Cache, provider, और budget context

Planner token usage बताता है कि list prices अकेले बिल का बड़ा हिस्सा चूक जाते हैं:

| प्लैनर | Prompt tokens | Completion tokens | Completion के भीतर Reasoning tokens | Cached prompt हिस्सा |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

System prompt और tools केसों में दोहराते हैं, हर मॉडल को पर्याप्त रिपोर्ट किया गया cache reuse देते हैं। Flash का Makora route विशेष रूप से कम cache-read price सूचीबद्ध करता है; Liquid का cache-read discount उसके input rate के सापेक्ष काफ़ी छोटा है, और उसका reasoning भी completion tokens में योगदान देता है। यह समझाने में मदद करता है कि छोटा Liquid model hosted replay में अधिक खर्च करता है। भविष्य का एक uncached run, दूसरा provider, या लंबे outputs का अलग बिल होगा।

HY4 के 100 planner responses Tencent की पहचान करते हैं। Flash दोनों suites के लिए Makora इस्तेमाल करता है; Liquid अपने स्वयं के provider का। Pro के planner responses DeepInfra और Novita इस्तेमाल करते हैं, जबकि सभी Pro screenshots DeepInfra का उपयोग करते हैं। Routes स्वचालित रूप से चुने गए। HY4 का captured Tencent endpoint भी time-of-day pricing रखता है; हम API की रिपोर्ट की गई charge इस्तेमाल करते हैं, हर token पर एक single headline rate लागू करने के बजाय।

छह स्वतंत्र runners concurrently चलते हैं, प्रति planner model तीन requests और प्रति vision model दो। Median latency दो मध्यवर्ती सफल requests के औसत का उपयोग करता है; p95 nearest-rank 95th percentile है। दोनों network, provider, और generation time शामिल करते हैं। वे अलग किए गए model-compute या uncached-throughput measurements नहीं हैं।

सभी reference latencies उसी प्रक्रिया से पुनःगणना की जाती हैं। एक median किसी पहले article से थोड़ा भिन्न हो सकता है जिसने निचला मध्यवर्ती observation चुना था, जैसे यहाँ Qwen का screenshot median 8.49 seconds बनाम मूल post में 8.42 seconds।

14 अक्टूबर का campaign **606 Chat Completions requests दर्ज करता है: 600 scored cases प्लस छह अलग preflights**, शून्य API errors और शून्य retries के साथ। Scored runs कुल मिलाकर **$0.6005** खर्च करते हैं; preflights सहित, observed bill **$0.6335** है। उन 600 नए responses में से कोई भी length limit के साथ समाप्त नहीं होता। दोबारा इस्तेमाल किए गए ऐतिहासिक reference runs इस campaign bill से बाहर हैं। API keys और authorization headers प्रमाण से बाहर हैं।

इस workload के लिए, **Flash जाँच के लिए सबसे मज़बूत नया budget default है**: सस्ता, तेज़ पहला dispatch, यहाँ सबसे उच्च screenshot pass count, और व्यापक multimodal input। HY4 और Pro अब भी अपने ideal-tool choices और argument validity के माध्यम से आकलन के योग्य हैं, एकमात्र consensus rank तक सीमित किए जाने के बजाय। Liquid समूह का local-agent-उन्मुख सदस्य है, एक उपयोगी hosted dispatch परिणाम के साथ; उसकी on-device बढ़त का आकलन एक वास्तविक local run माँगता है। ये निष्कर्ष मापे गए opening action और screenshot contract से संबंधित हैं, long-horizon task completion से नहीं।

## कच्चे परिणाम और पुनरुत्पादन

[विश्लेषण डायरेक्टरी](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) में सत्रह-मॉडल report, case hashes, archived ideal actions, historical regressions, pairwise pass differences, provider metadata, campaign timings, और छहों runners के logs हैं। Raw [planner परिणाम](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182` tag इस्तेमाल करते हैं; raw [MiMo vision परिणाम](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) `2026-10-14-openrouter-mimo26-vision` इस्तेमाल करते हैं। अलग preflight directories उनके साथ कमिट किए जाते हैं।

हर नया planner केस पूर्ण request और API response सहेजता है। हर नया vision case raw SSE, final text, usage, provider, finish reason, latency, prompt metadata, और image hashes सहेजता है; साझा PNGs corpus में बने रहते हैं। सभी 600 नए case results और छह preflights इस post के साथ आते हैं। [100 raw Ling vision cases](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) पहले से कमिट हैं; यह update उन्हें दोबारा जाँचता और इस्तेमाल करता है।

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Analysis README live settings और reconstruction commands दर्ज करता है। Orchestrator सहेजे गए प्रमाण को overwrite करने से इनकार करता है; भविष्य के inference के लिए fresh tags चुनें। Historical regression और report generation को API key की आवश्यकता नहीं होती।

टैग: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain
