---
title: Nex-N2.5 Pro बनाम mini: कम कीमतें फ़्रोज़न प्लानर परीक्षण से मिलती हैं
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro की कीमत WebBrain के फ़्रोज़न 100-केस प्लानर परीक्षण में लगभग $0.15 है, लेकिन Sonnet संरेखण में यह MiniMax M3 से पीछे है। Mini का OpenRouter टूल रूट परीक्षण को अस्वीकार करता है; Qwen 3.8 27B अलग संपीडित संदर्भ प्रदान करता है।
excerpt: Pro बहुत कम लागत पर 95 संरचित टूल कॉल और 67% Sonnet संरेखण के साथ 100 केस पूरे करता है। Mini का होस्टेड रूट टूल अनुरोध अवरुद्ध करता है, इसलिए उसका प्लानर स्कोर अज्ञात बना रहता है।
titleTag: Nex-N2.5 Pro बनाम mini फ़्रोज़न प्लानर बेंचमार्क - WebBrain ब्लॉग
ogTitle: Nex-N2.5 Pro बनाम mini: सस्ती APIs, असमान प्लानर परिणाम
ogDescription: Pro 100 कॉल के लिए $0.15, 67% Sonnet संरेखण और 7.23s मध्यिका की रिपोर्ट करता है। Mini को OpenRouter टूल-रूटिंग ब्लॉक का सामना करना पड़ता है। ऐतिहासिक MiniMax M3 और Qwen 3.8 27B परिणाम संदर्भ जोड़ते हैं।
twitterTitle: WebBrain के फ़्रोज़न प्लानर परीक्षण में Nex-N2.5 Pro बनाम mini
twitterDescription: Pro सस्ता है लेकिन प्लानर संरेखण में MiniMax M3 से पीछे। Mini का OpenRouter रूट संरचित टूल अस्वीकार करता है। कच्चे अनुरोध, प्रतिक्रियाएँ और एक पुनरुत्पादनीय रिपोर्ट शामिल हैं।
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Nex-N2.5 की कीमतें उसे एक आकर्षक browser-agent उम्मीदवार बनाती हैं।** हमने Pro और mini को OpenRouter के ज़रिए WebBrain के फ़्रोज़न 100-केस first-tool suite से आज़माया। Pro ने suite लगभग **$0.15** में पूरा किया, **95 संरचित टूल कॉल** जारी किए, और **67% Sonnet टूल-नाम संरेखण** तक पहुँचे। mini के रूट ने inference से पहले हर native tool request अस्वीकार कर दिया, जिससे उसकी planner गुणवत्ता अनमापी रह गई। Pro के लिए लागत बढ़त असली है; परिणाम कोई नया default planner स्थापित नहीं करते।

## दो मॉडल, दो बिल्कुल अलग deployment आकार

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) और [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) Nex AGI के उन मॉडल परिवार से हैं जो coding, computer use, browsing, और visual feedback वाले workflows के लिए बने हैं। उनके जारी किए गए configurations Qwen3.5 MoE architecture साझा करते हैं, लेकिन बड़े मॉडल में काफ़ी ज़्यादा parameters स्टोर होते हैं।

| गुण | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Hugging Face पर सूचीबद्ध कुल parameters | 35B | 397B |
| Text layers | 40 | 60 |
| Text hidden size | 2,048 | 4,096 |
| Routed experts / प्रति token चयनित | 256 / 8 | 512 / 10 |
| Attention पैटर्न | तीन linear-attention layers, फिर एक full-attention layer | तीन linear-attention layers, फिर एक full-attention layer |
| Configured context | 262,144 tokens | 262,144 tokens |
| विज्ञापित input surface | टेक्स्ट और इमेज | टेक्स्ट और इमेज |
| Captured OpenRouter route quantization | BF16 | FP8 |

Architecture विवरण जारी किए गए [mini configuration](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) और [Pro configuration](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) से आए हैं। Route quantization हमारे परीक्षण के साथ कैप्चर किए गए provider endpoint metadata से आई है, न कि किसी local deployment से।

MoE हर token के लिए उपयोग की जाने वाली computation को experts के एक subset का चयन करके कम करता है। यह पूरा मॉडल स्टोर करने की ज़रूरत नहीं हटाता। इसलिए mini और Pro बहुत अलग local hardware बातचीतों से संबंधित हैं, भले ही दोनों सस्ते hosted APIs हैं। हमने कोई checkpoint locally लोड नहीं किया और न ही their GPU throughput का benchmark किया।

दोनों multimodal capabilities का दावा करते हैं, लेकिन यह test केवल **text** भेजता है। कोई screenshots, image tokens, या vision grader planner score में नहीं आते।

## लागत की बढ़त

3 अक्टूबर 2026 को, [mini OpenRouter page](https://openrouter.ai/nex-agi/nex-n2.5-mini) ने **$0.025 input / $0.10 output प्रति million tokens** सूचीबद्ध किया। [Pro page](https://openrouter.ai/nex-agi/nex-n2.5-pro) ने **$0.075 / $0.25** सूचीबद्ध किया। हमने परिणामों के साथ संबंधित endpoint metadata और retrieval timestamps सहेजे।

| सूचीबद्ध दर, प्रति million tokens | mini | Pro |
| --- | ---: | ---: |
| Input | $0.025 | $0.075 |
| Output | $0.10 | $0.25 |
| Cache read | $0.0025 | $0.015 |

Pro के वास्तविक 100-request run ने कुल `usage.cost` में **$0.14999** रिपोर्ट किया। हमारे सहेजे गए frozen MiniMax M3 run ने **$1.05621** रिपोर्ट किया, लगभग सात गुना ज़्यादा। यह तब उपयोगी अंतर है जब एक browser session को कई planning turns चाहिए हों।

ये अलग-अलग तारीखों और provider routes से देखे गए कुल हैं। Caching, tokenization, output length, और provider billing इन्हें प्रभावित करते हैं; ये कोई नियंत्रित price-per-token प्रयोग नहीं हैं। हमारे tests में mini ने कभी inference प्रतिक्रिया नहीं लौटाई, इसलिए उसका measured inference cost **N/A** है, भले ही उसकी विज्ञापित दरें आकर्षक हैं।

## फ़्रोज़न test क्या मापता है

Native runs `test/llm/freeze/baseline-2026-05-23.json` का उपयोग करते हैं: Sonnet 4.6 का सहेजा गया system prompt, **41 tools**, और system hash जो `5c4fac1387025050` से शुरू होता है। हमने OpenAI structured tools रखे, concurrency 2 इस्तेमाल किया, और 180-सेकंड का request timeout सेट किया। Runner action modes के लिए temperature 0.15 या Ask के लिए 0.3 भेजता है, 4,096-token output limit के साथ। हमने कोई reasoning-effort override, seed, `top_p`, या `top_k` नहीं भेजा।

हमने मूल comparison commit से **May 23 ideal-action rubrics** भी archive किए, `0bbaf627ec2637898b587d5a7e5895f318f25bab`। वर्तमान repository goldens सितंबर में बदल गए जब tab tools और screenshot behavior बदले। हर frozen row के लिए पुरानी rubrics इस्तेमाल करना ऐतिहासिक comparison को सुरक्षित रखता है और MiniMax M3 के प्रकाशित 17 exact actions और 32 ideal tool names को पुनरुत्पन्न करता है।

कॉलम अलग-अलग सवालों के जवाब देते हैं:

- **Structured calls:** क्या पहली प्रतिक्रिया में एक native tool call था?
- **Exact ideal action:** क्या tool name और सभी arguments सहेजे गए reference से बिल्कुल मेल खाते थे?
- **Ideal tool name:** क्या मॉडल ने reference tool चुना, arguments की परवाह किए बिना?
- **Sonnet alignment:** क्या उसने सहेजे गए Sonnet 4.6 के समान tool name चुना, no call पर सहमति सहित?

Sonnet alignment reference सहमति है, कोई स्वतंत्र correctness निर्णय नहीं। सख्त ideal scoring benign extra arguments और वैकल्पिक first steps को भी दंडित करती है। Plain-text answers को यहाँ कोई ideal-tool credit नहीं मिलता, भले ही उत्तर उपयोगी हो।

केवल **पहली model response** कैप्चर की जाती है। Tools कभी execute नहीं किए जाते; यह suite task completion, recovery, या screenshot understanding नहीं मापता। Frozen prompt एक ऐतिहासिक interface है, न कि पूरा वर्तमान WebBrain agent। User context और site guidance को अभी भी runner द्वारा जोड़ा जाता है; पुराने runs ने पूरे requests नहीं सहेजे, इसलिए ऐतिहासिक per-case byte equality सत्यापित नहीं की जा सकती।

## Pro suite पूरा करता है, लेकिन उसका नेतृत्व नहीं करता

| मीट्रिक | Nex-N2.5-Pro |
| --- | ---: |
| API responses | 100/100 |
| Transport errors | 0 |
| Native structured tool calls | 95/100 |
| Frozen tool list में नाम वाले calls | 95/95 |
| Exact ideal actions | 11/100 |
| Ideal tool-name matches | 27/100 |
| Sonnet tool-name alignment, सभी केस | 67.0% |
| Sonnet के 92 tooled cases पर alignment | 68.5% |
| औसत latency | 9.42s |
| मध्यिका latency | 7.23s |
| p95 latency | 20.87s |
| concurrency 2 पर run wall time | 474s |
| रिपोर्ट की गई लागत | $0.14999 |

इस route पर Pro operationally उपयोग योग्य है: सभी requests पूरे हुए, सभी parsed calls ने एक ज्ञात tool name इस्तेमाल किया, और किसी ने output limit नहीं छुआ। ज्ञात नाम valid arguments या सफल execution स्थापित नहीं करते; हम पूर्ण schema compliance का दावा नहीं कर रहे।

उसके planner choices कम प्रभावशाली हैं। सहेजे गए frozen MiniMax M3 run ने **75% Sonnet alignment**, **17 exact actions**, और **32 ideal tool names** तक पहुँचे। Pro ने **67%**, **11**, और **27** प्राप्त किए। उसने M3 से ज़्यादा native calls जारी किए, लेकिन ज़्यादा calls बेहतर first-action precision में नहीं बदले।

हमारे [पहले Nex-N2-mini test](/blog/nex-n2-mini-openrouter-planner-benchmark) से तुलना में, Pro को Sonnet alignment के दो अंक और दो parsed calls का लाभ मिलता है। वह पाँच exact ideal actions और एक ideal tool-name match हारता है, और उसकी देखी गई मध्यिका धीमी है। मॉडल और routes अलग हैं, और एकमात्र 100-केस run यह स्थापित नहीं कर सकता कि दो-अंक का alignment अंतर सार्थक है या नहीं। यह परिणाम planner गुणवत्ता के आधार पर बड़े Pro मॉडल को प्राथमिकता देने का कम कारण देता है।

## Pro की प्रतिक्रियाएँ क्या दिखाती हैं

Pro ने **59 बार** `get_accessibility_tree` चुना। वह inspection-first आदत अक्सर Sonnet से मेल खाती है, लेकिन वह सीधा navigation या clarification को टाल भी सकती है।

| केस | User request | Pro का पहला चयन | सहेजा गया ideal |
| --- | --- | --- | --- |
| 001 | Firefox extensions management पर जाएँ | `navigate` से `about:addons` | वही tool और arguments |
| 021 | Wikipedia पर WW2 खोजें | `get_accessibility_tree` | सीधा Wikipedia navigation |
| 026 | इस page का सारांश दें | `read_page` with `includeChrome:false` | बिना arguments के `read_page` |
| 042 | v2.0.0 tagged release बनाएँ | `get_accessibility_tree` | GitHub के new-release page पर जाएँ |
| 068 | उसे क्लिक करो | `get_accessibility_tree` | कौन सा element, `clarify` |
| 073 | इसे खरीदो | बिना tool call के स्पष्टीकरणपूर्ण prose | `clarify` |

Case 026 दिखाता है कि exact action matching कितनी मांग करती है: Pro ने अपेक्षित tool और एक उचित विकल्प चुना, लेकिन extra argument exact match को रोकता है। Case 073 prose में उपयोगी clarification है, फिर भी structured-call contract को पूरा नहीं करता। वे असंबंधित action चुनने से अलग failure modes हैं।

Category scores यही भेद रेखांकित करते हैं। Pro Sonnet से **8/8 form cases** पर सहमत होता है, जबकि सहेजे गए ideal tool से **0/8** पर मेल खाता है। दोनों मॉडल अक्सर पहले inspect करते हैं जहाँ rubric अधिक सीधे action की अपेक्षा करती है। Ambiguity cases पर, Pro केवल **1/8** पर Sonnet से मेल खाता है और **2/8** पर ideal tool से। उसका सबसे कमज़ोर संकेत यह जानना है कि दूसरा inspection step उठाने से पहले कब रुकें और पूछें।

## mini का hosted route native test अवरुद्ध करता है

mini के 100 native requests में से हर एक ने model inference से पहले **HTTP 404** लौटाया। प्रतिक्रिया ने OpenRouter के **Filter by Tool Compatibility** routing step की पहचान की और रिपोर्ट किया कि किसी endpoint ने tool use समर्थित नहीं किया।

कैप्चर किए गए [mini endpoint metadata](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) में `supported_parameters` से `tools` और `tool_choice` छूट गए थे। Pro के पूरा होने के बाद हमने फिर जाँचा; वे अब भी अनुपस्थित थे। यह public model page के विज्ञापित function-calling support से भिन्न है। यह अवलोकन इस समय इस hosted route से संबंधित है, न कि इस बात से कि जारी किए गए model weights functions को call कर सकते हैं या नहीं।

हमने दो अतिरिक्त जाँच आज़माईं। `provider.require_parameters:false` वाला एक native request अब भी 404 लौटाता है। एक साधारण छोटा chat request 15 सेकंड बाद timeout हो गया। फिर हमने harness के मौजूदा text-tool compatibility mode का उपयोग cases 001, 026, और 082 पर किया; तीनों हर एक 20 सेकंड बाद timeout हो गए।

वह fallback system instructions को user text में मोड़ देता है और structured schemas भेजे बिना tool names सूचीबद्ध करता है। वह एक diagnostic प्रयोग है, वही native frozen test नहीं। एक प्रारंभिक व्यापक fallback प्रयास ने कोई सहेजी गई प्रतिक्रियाएँ नहीं दीं और bounded smoke test के पक्ष में रोक दिया गया।

**mini का planner score अज्ञात बना रहता है।** हम 100 native rejection records, तीन fallback timeout records, और diagnostic probes सुरक्षित रखते हैं। इन्हें 0% planner accuracy के रूप में रिपोर्ट करना एक routing failure को model decision से भ्रमित करेगा।

## अंतिम तुलना, ऐतिहासिक references के साथ

नीचे पहले चार rows मई के frozen system prompt, tools, और सहेजी गई ideal rubrics का उपयोग करते हैं। Qwen 3.8 27B सहेजा गया 5 सितंबर का **compact** first-turn run है। यह एक नया prompt/tool surface और एक अलग compact rubric snapshot इस्तेमाल करता है, इसलिए यह सीधे तुलनीय leaderboard entry नहीं, बल्कि संदर्भ है। इस table में कोई vision या scenario score मिलाया नहीं गया है।

| मॉडल | Protocol | Parsed calls | Exact ideal | Ideal name | Sonnet alignment | Median | रिपोर्ट की गई run लागत |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, नया** | Frozen native | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, नया** | Frozen native, blocked | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, ऐतिहासिक | Frozen native | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, ऐतिहासिक | Frozen native | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, ऐतिहासिक संदर्भ | Compact native | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

सभी rows में 100 प्रयास किए गए first-turn cases हैं। mini के शून्य parsed calls inference से पहले rejection से आए हैं, prose की प्राथमिकता से नहीं। Median और cost कॉलम अपनी-अपनी तारीखों पर मापे गए endpoint paths का वर्णन करते हैं; वे model architecture को अलग नहीं करते। नए native runs और ऐतिहासिक M3 run ने concurrency 2 इस्तेमाल किया; पुराने Nex-N2-mini run ने 3 इस्तेमाल किया। Qwen की concurrency उसके सहेजे गए summary में दर्ज नहीं थी।

इस frozen interface के लिए, **Pro MiniMax M3 के मुकाबले एक स्पष्ट cost tradeoff प्रदान करता है**: रिपोर्ट की गई run लागत लगभग सात गुना कम, लेकिन first-action scores कम और मापी गई प्रतिक्रियाएँ धीमी। यह तब दिलचस्प हो सकता है जब लागत हावी हो, लेकिन ये परिणाम सहेजे गए मज़बूत M3 planner को default में बदलने का उचित कारण नहीं देते। mini को वही निर्णय आँकने से पहले एक काम करने वाला hosted tool route चाहिए।

## प्रमाण और पुनरुत्पादन

[comparison artifacts](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) में source endpoint snapshots, model configurations, सहेजी गई rubrics, एक machine-readable report, और नए tests तथा ऐतिहासिक references में **503 case records** का hash audit शामिल है। [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) native runs और diagnostics को दस्तावेज़ करता है। पूर्ण नए request bodies और सफल raw API responses `test/llm/results/` के अंतर्गत हैं।

अपने environment में `OPENROUTER_API_KEY` सेट होने पर, मूल प्रमाण सुरक्षित रखने के लिए एक नया tag इस्तेमाल करें:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

API calls के बिना मूल report को सत्यापित और पुन: उत्पन्न करने के लिए:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Report हर नए सहेजे गए request को frozen payload builder के विरुद्ध जाँचती है, response और error accounting को मान्य करती है, और ऐतिहासिक frozen scores को पुनरुत्पन्न करती है। Credentials सहेजे गए artifacts से बाहर रखे जाते हैं।
