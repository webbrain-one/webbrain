---
title: >
  13 LLM, 100 ब्राउज़र कार्य, दो बेसलाइन: आखिर सही टूल कौन सा मॉडल चुनता है?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  हमने 13 स्थानीय और API LLM का बेंचमार्क 100 वास्तविक ब्राउज़र-एजेंट टूल-कॉलिंग कार्यों पर किया — कंसेंसस वोटिंग और Claude Sonnet 4.6 दोनों के मुकाबले। विजेता इस बात पर निर्भर करता है कि आप कौन सा सवाल पूछते हैं।
excerpt: >
  हमने 13 स्थानीय और API मॉडलों का बेंचमार्क 100 वास्तविक ब्राउज़र-एजेंट टूल-कॉलिंग कार्यों पर किया, कंसेंसस वोटिंग और Claude Sonnet 4.6 दोनों के मुकाबले। कंसेंसस विजेता (Qwen 3.6-35B-A3B, 94%) और Sonnet-मैच विजेता (Qwen 3.6-27B, 77%) एक नहीं हैं — और यह अंतर टूल कॉलिंग में “सही” का मतलब समझने में काम आता है।
titleTag: >
  13 LLM, 100 ब्राउज़र कार्य, दो बेसलाइन: आखिर सही टूल कौन सा मॉडल चुनता है? - WebBrain ब्लॉग
ogTitle: >
  13 LLM, 100 ब्राउज़र कार्य: सही टूल कौन सा मॉडल चुनता है?
ogDescription: >
  कंसेंसस वोटिंग और Claude Sonnet 4.6 के मुकाबले 100 वास्तविक ब्राउज़र-एजेंट कार्यों पर 13 मॉडलों का बेंचमार्क। कंसेंसस विजेता, Sonnet-मैच विजेता नहीं है।
twitterTitle: >
  13 LLM, 100 ब्राउज़र कार्य: सही टूल कौन सा मॉडल चुनता है?
twitterDescription: >
  कंसेंसस विजेता ≠ Sonnet-मैच विजेता। पूरा डेटा और इंटरैक्टिव एक्सप्लोरर शामिल।
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  हमारे पिछले ब्लॉग पोस्ट दृष्टि (vision) पर केंद्रित थे — कौन सा मॉडल स्क्रीनशॉट सबसे अच्छा पढ़ता है। यह पोस्ट ब्राउज़र एजेंट के दूसरे आधे हिस्से के बारे में है: **टूल उपयोग और रीज़निंग**। हमने 13 मॉडलों को 100 वास्तविक WebBrain प्रॉम्प्ट्स से गुज़ारा और दो तरीकों से स्कोर किया: बहुमत-वोट कंसेंसस और Claude Sonnet 4.6 के मुकाबले। कंसेंसस विजेता, Sonnet-मैच विजेता नहीं है — और यह अंतर टूल कॉलिंग में “सही” का मतलब क्या है, इस बारे में कुछ काम की बात बताता है।
---

## सेटअप

WebBrain ब्राउज़र ऑटोमेशन को टूल कॉल्स के ज़रिए रूट करता है — `click`, `type`, `scroll`, `navigate`, इसी तरह। प्लैनर LLM एक पेज का विवरण और यूज़र प्रॉम्प्ट देखता है, फिर एक टूल और उसके arguments चुनता है। हमने असली सेशन से 100 प्रतिनिधि प्रॉम्प्ट्स इकट्ठे किए और उन्हें 13 मॉडलों से गुज़ारा — ज़्यादातर llama.cpp और vLLM के ज़रिए लोकल हार्डवेयर पर self-hosted, और एक API मॉडल (OpenRouter के ज़रिए MiniMax M2.7)।

हर मॉडल को वही system prompt, वही page context और वही user instruction मिली। हमने पहला tool pick, latency, token counts और cost दर्ज किए।

## स्कोर करने के दो तरीके

इन 100 प्रॉम्प्ट्स के लिए हाथ से लगाया गया ground truth नहीं है। इसलिए हमने दो reference signals इस्तेमाल किए:

- **Consensus voting** — हर प्रॉम्प्ट के लिए वह टूल लें जिसे सभी 13 मॉडलों में से बहुमत ने चुना। फिर हर मॉडल को इस बात से स्कोर करें कि उसने कितनी बार बहुमत से सहमति जताई।
- **Sonnet 4.6 match** — मज़बूत reference के तौर पर Claude Sonnet 4.6 (API से) का उपयोग करें। हर मॉडल को इस बात से स्कोर करें कि उसका चुनाव कितनी बार Sonnet के चुनाव से मेल खाता है।

दोनों पूर्ण नहीं हैं। consensus सटीकता नहीं, लोकप्रियता को पुरस्कृत करता है — अगर ज़्यादातर मॉडल वही गलती करें तो कंसेंसस गलत है। Sonnet मज़बूत मॉडल है पर अचूक नहीं, और उसकी stylistic preferences उतनी ही valid वैकल्पिक पसंदों से अलग हो सकती हैं। दोनों baselines इस्तेमाल करने से ऐसे मॉडल सामने आते हैं जो *robust* हैं (भीड़ से सहमत) और ऐसे जो *मज़बूत reference से aligned* हैं (Sonnet के निर्णय का पीछा करते हैं)।

## नतीजे: consensus leaderboard

| # | Model | सहमति | Tool-call दर | Valid-tool दर |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**दोनों Qwen 3.6 मॉडल यहाँ उत्कृष्ट हैं।** 35B-A3B MoE कंसेंसस में 94% के साथ राज करता है, और dense 27B 87% के साथ उसके करीब है। Deployment के लिए MoE architecture मायने रखती है: कुल 35B पर सिर्फ़ 3B active, यानी यह modest हार्डवेयर पर चलता है और तब भी कहीं बड़े parameter pool का लाभ उठाता है। Intel का Gemma 4 int4 quant भी top tier में आता है। इसके नीचे ज़्यादातर मॉडल 78–86% की रेंज में जुट जाते हैं। Sub-4B मॉडल (0.8B और 2B) बिखर जाते हैं — वे अभी भी उच्च दर पर tool calls *करते* हैं, पर लगभग आधी बार ग़लत टूल चुनते हैं।

## नतीजे: Sonnet 4.6 match

| # | Model | Match (सभी) | Match (सिर्फ़ tool) | Tool-call दर |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">reference</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

यहाँ leaderboard पलट जाता है। **Qwen 3.6-27B** (dense मॉडल, MoE नहीं) 77% match के साथ शीर्ष पर है, MiniMax के साथ बराबरी पर — यानी frontier reference के मुकाबले नापने पर दोनों Qwen मॉडलों में 27B ज़्यादा सटीक है। कंसेंसस चैंपियन Qwen 3.6-35B-A3B 70% के साथ छठे स्थान पर गिर जाता है।

## दिलचस्प अंतर

एक ही मॉडल कंसेंसस पर 1वां और Sonnet match पर 6वां हो सकता है। हो क्या रहा है?

Qwen 3.6-35B-A3B वह मॉडल है जिससे बाकी मॉडल सबसे ज़्यादा सहमत होते हैं — यही कंसेंसस को टिकाए रखता है। पर Sonnet 4.6 अक्सर *अलग* चुनाव करता है जिनका 35B MoE पीछा नहीं करता। Dense 27B Sonnet के अधिक करीब है, संभवतः इसलिए कि Sonnet भी एक dense मॉडल है और दोनों ambiguous मामलों में मिलते-जुलते reasoning patterns साझा करते हैं।

<div class="callout">
<strong>व्यावहारिक अर्थ:</strong> अगर आप self-hosted browser agent बना रहे हैं और आपको वह मॉडल चाहिए जो सबसे सुरक्षित, सबसे predictable चुनाव करे, तो Qwen 3.6-35B-A3B आपकी सबसे अच्छी शर्त है — यही वह मॉडल है जिससे बाकी सभी सहमत हैं। अगर आपको वह मॉडल चाहिए जिसका निर्णय frontier API मॉडल जैसा हो, तो dense Qwen 3.6-27B Sonnet की reasoning के करीब है। दोनों strategies वैध हैं। चुनें इस आधार पर कि आपको consensus safety चाहिए या frontier alignment।
</div>

## अन्य निष्कर्ष

### Sub-4B Qwen मॉडल tool calling के लिए तैयार नहीं

Qwen 3.5-0.8B और 3.5-2B दोनों 82% से ऊपर tool-call rates बनाए रखते हैं — वे tools को call करने की *कोशिश* करते हैं। पर 43–53% बार वे ग़लत टूल चुनते हैं। कम accuracy के साथ उच्च tool-call rate, call करने से इनकार करने से भी बुरा है, क्योंकि agent ग़लत action पर भरोसे के साथ आगे बढ़ता है।

### Gemma 4 तेज़ी में बाज़ी है

Gemma 4 मॉडल हर मोर्चे पर latency के विजेता हैं। llama.cpp पर median response times करीब 450–630 ms — पूरे test में सबसे तेज़। Qwen मॉडल काफ़ी धीमे हैं, और dense 27B ~10.3 seconds के साथ सबसे धीमा है। हमने Qwen मॉडलों पर कोई inference optimization (speculative decoding, continuous batching, quantization tuning) नहीं लगाई, इसलिए यह अंतर घटाने की गुंजाइश है। पर out of the box, अगर आपको sub-second tool routing चाहिए, तो जवाब Gemma 4 है।

### MiniMax M2.7: मज़बूत पर trade-offs के साथ

MiniMax M2.7 Sonnet match पर 77% के साथ पहले स्थान पर बराबरी करता है और कंसेंसस पर अच्छा स्कोर लाता है। यह सच में एक अच्छा tool-calling मॉडल है। पर इसमें vision capability नहीं है, और parameter-wise यह काफ़ी बड़ा मॉडल है — आप इसे consumer hardware पर self-host नहीं कर सकते। Browser agent को *दोनों* चाहिए — tool routing भी और screenshot समझ भी — तो MiniMax उनमें से सिर्फ़ एक भूमिका निभा सकता है। OpenRouter के ज़रिए पूरे 100-prompt run की लागत $0.16 थी, जो API के लिए सस्ता है पर $0 वाले self-hosted मॉडलों से असीम रूप से ज़्यादा।

### Nemotron Omni 30B भरोसेमंद है

NVIDIA का Nemotron Omni 30B-A3B यहाँ किसी leaderboard पर ऊपर नहीं आता, पर 53% कंसेंसस और 66% Sonnet match के साथ यह भरोसेमंद mid-tier चुनाव है। इसका कम tool-call rate (76%) मतलब routing में यह ज़्यादा सतर्क है — ग़लत अनुमान लगाने के बजाय कभी-कभी यह टूल चुनने से इनकार कर देता है। जिन use cases में false positives महँगे पड़ते हैं, वहाँ यह सावधानी काम की है।

### Qwen 3.5-4B: benchmark की सबसे बड़ी हैरानी

यही वह नतीजा है जिसने हमें सच में हैरान किया। सिर्फ़ 4B parameters पर Qwen 3.5-4B 86% consensus agreement और 73% Sonnet match पाता है — अपने से 7× बड़े मॉडलों की बराबरी पर। दोनों metrics पर यह 9B Qwen को पीछे छोड़ देता है। कंसेंसस पर यह हर Gemma 4 variant को हरा देता है। Sonnet match पर तो यह MiniMax को भी मामूली अंतर से आगे कर देता है। जितना VRAM यह इस्तेमाल करता है (≤8 GB) के हिसाब से tool-calling quality शानदार है। अगर आप constrained hardware पर browser agent बना रहे हैं, तो इस छोटे मॉडल को गंभीर विचार मिलना चाहिए।

### Sub-2B: छोटे वर्ग में Gemma 4-E2B सबसे अच्छा

सबसे छोटे weight class (2B parameters से कम) में, Gemma 4-E2B दोनों Qwen 3.5-0.8B और 3.5-2B को साफ़ मात देता है। यह 82% consensus agreement तक पहुँचता है जहाँ दोनों sub-2B Qwen मॉडल सिर्फ़ 43–49% कर पाते हैं। E2B के पास पूरे benchmark की सबसे तेज़ latency भी है। यह बिना निगरानी भरोसा करने लायक पर्याप्त सटीक नहीं है, पर अगर आपको बेहद सीमित hardware पर pre-filtering या speculative routing के लिए छोटा मॉडल चाहिए, तो Gemma 4-E2B ही sub-2B में विचार के लायक इकलौता विकल्प है।

## कच्चा डेटा देखें

पूरा benchmark डेटा खुला है। Repo में दोनों spreadsheets और एक interactive HTML explorer है, जिससे आप per-task अंतरों में उतर सकते हैं:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

शामिल files:

- `llm_browser_agent_vs_consensus.xlsx` — per-task breakdowns के साथ पूरा consensus benchmark
- `llm_browser_agent_vs_sonnet.xlsx` — per-task breakdowns के साथ Sonnet 4.6 comparison
- `llm_browser_agent_vs_sonnet_simple.html` — interactive leaderboard और per-task matrix (browser में locally खोलें)

## हम इसका क्या कर रहे हैं

WebBrain पहले से self-hosted deployments के default planner के तौर पर Qwen 3.6-35B-A3B इस्तेमाल करता है। यह benchmark consensus-safe routing के लिए उस चुनाव की पुष्टि करता है। हम एक hybrid approach भी देख रहे हैं: साफ़-सुथरे prompts पर तेज़ routing के लिए MoE, और ambiguous मामलों में dense 27B (या Sonnet को API call) पर fallback, जहाँ frontier judgment रफ़्तार से ज़्यादा मायने रखता है।

Per-task डेटा ने उन विशेष prompt categories का भी पता लगाया जहाँ सभी local models Sonnet से अलग हो जाते हैं — ये tool-calling pipeline में बेहतर system prompts या few-shot examples के दावेदार हैं।

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
