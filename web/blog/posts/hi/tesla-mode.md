---
title: >
  Vision mode का परिचय (यानी "Tesla" मोड): सिर्फ़ विज़न पर चलने वाला WebBrain
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Vision mode (यानी "Tesla" मोड) WebBrain को सिर्फ़ विज़न से काम करने देता है। जैसे कैमरों पर चलने वाली Tesla, वैसे ही WebBrain के Act runs पेज को सिर्फ़ स्क्रीनशॉट के रूप में देखते हैं और माउस व कीबोर्ड से काम करते हैं। इसे बंद करने पर WebBrain ज़्यादा Waymo जैसा काम करता है, यानी पेज का accessibility tree भी जोड़ लेता है।
excerpt: >
  Vision mode (यानी "Tesla" मोड) Act runs को पेज को स्क्रीनशॉट के ज़रिए देखने देता है, जैसे सिर्फ़ कैमरों पर चलने वाली कार। इसे बंद करने पर WebBrain ज़्यादा Waymo जैसा काम करता है और पेज की संरचना भी पढ़ता है।
titleTag: >
  Vision mode का परिचय - WebBrain ब्लॉग
ogTitle: >
  Vision mode का परिचय (यानी "Tesla" मोड)
ogDescription: >
  WebBrain का vision mode (यानी "Tesla" मोड): अंदर स्क्रीनशॉट, बाहर माउस और कीबोर्ड। इसे बंद करने पर यह ज़्यादा Waymo जैसा काम करता है, जिसमें accessibility tree एक अतिरिक्त सेंसर की तरह जुड़ जाता है।
twitterTitle: >
  WebBrain में Vision mode का परिचय
twitterDescription: >
  सिर्फ़ विज़न (यानी "Tesla" मोड), जैसे कैमरों पर चलती Tesla। इसे बंद करें तो Waymo वाला तरीका: स्क्रीनशॉट के साथ पेज का accessibility tree।
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Vision mode (यानी "Tesla" मोड) वेब को सिर्फ़ पिक्सल्स से देखता है।** जैसे कैमरों पर चलने वाली Tesla, वैसे ही WebBrain के Act runs सीधे स्क्रीनशॉट से काम कर सकते हैं।
---

## गाड़ी चलाने के दो तरीके

आत्मवाही कार बनाने के दो मशहूर तरीके हैं। Tesla ने कैमरों पर दांव लगाया: कार सड़क को वैसा ही देखती है जैसा एक इंसान देखता है और बाकी हर चीज़ तस्वीरों से ही निकालती है। Waymo सेंसरों की परतें चढ़ाता है: lidar, radar और कैमरे, साथ में विस्तृत नक्शे, ताकि कार कभी किसी एक तरह के इनपुट पर निर्भर न रहे।

एक browser agent के सामने भी यही चुनाव होता है।

**Vision mode** (यानी "Tesla" मोड) चालू होने पर, एक Act run टैब को सिर्फ़ स्क्रीनशॉट के रूप में देखता है। मॉडल की दृष्टि में कोई accessibility tree नहीं, कोई element reference नहीं और कोई CSS selector नहीं। यह स्क्रीन के निर्देशांक पर क्लिक करता है, टाइप करता है, स्क्रॉल करता है और ड्रैग करता है, बिल्कुल वैसे ही जैसे आप माउस और कीबोर्ड से करते हैं।

Vision mode **बंद** होने पर, WebBrain ज़्यादा Waymo जैसा काम करता है। एजेंट पेज का accessibility tree पढ़ता है, elements को reference और selector से चुनता है, और ज़रूरत पड़ने पर स्क्रीनशॉट को एक और इनपुट की तरह इस्तेमाल करता है।

## सिर्फ़ विज़न क्यों

- **यह वहां काम करता है जहां पेज की संरचना गायब या भ्रामक होती है।** Canvas editors, maps, charts, games और custom widgets अक्सर accessibility tree में एक खाली डिब्बे की तरह दिखते हैं। स्क्रीन पर वे बिल्कुल साफ़ दिखते हैं।
- **यह वही देखता है जो आप देखते हैं।** अगर कोई cookie banner किसी बटन को ढक रहा है, तो मॉडल banner को देखता है, न कि DOM में क्लिक करने योग्य दिखने वाले बटन को।
- **मॉडल अब इसमें अच्छे हो गए हैं।** मौजूदा vision models छोटे बटनों और लिंक को निशाना बनाने के लिए पर्याप्त सटीकता से निर्देशांक देते हैं। WebBrain उनके जवाबों को आपके लिए पेज पर वापस मैप कर देता है — retina displays, browser zoom, और 0–1000 निर्देशांक में जवाब देने वाले मॉडलों के माध्यम से।
- **यह सस्ता रहता है।** एक run एक पूरे स्क्रीनशॉट से शुरू होता है। हर action के बाद WebBrain सिर्फ़ स्क्रीन का बदला हुआ हिस्सा भेजता है, ज़्यादातर हिस्सा बदलने पर एक नया पूरा frame, या एक लाइन का "no visible change"। मॉडल ज़रूरत पड़ने पर छोटे टेक्स्ट पर ज़ूम कर सकता है।

## Waymo कब जीतता है

अकेला विज़न हमेशा काफ़ी नहीं होता, और WebBrain पहले से खुद accessibility tree पर चला जाता है जब काम सिर्फ़ पेज की संरचना ही कर सकती है:

- फ़ाइल अपलोड के आसपास कुछ कदमों के लिए, क्योंकि native file chooser पेज के बाहर खुलता है, जहां स्क्रीनशॉट पहुंच नहीं सकते;
- तब जब कोई site workflow चल रहा हो जिसके पूरा होने की पुष्टि पेज की अपनी element सूची से करानी होती है;
- बाकी टास्क के लिए जब आप उसे पूरी बातचीत पढ़ने को कहते हैं, क्योंकि WebBrain को यह पक्का करना होता है कि वह आख़िरी message तक पहुंचा;
- WhatsApp Web और Telegram पर, जहां WebBrain पेज की संरचना से चेक करता है कि chat किससे हो रही है।

अपलोड पूरा होने पर, या run के workflow या chat पेज से बाहर निकलने पर, वह नए स्क्रीनशॉट के साथ विज़न पर लौट आता है।

आप ख़ुद भी Vision mode बंद करना चाह सकते हैं: जब आप कोई छोटा local model इस्तेमाल कर रहे हों जो टेक्स्ट को पिक्सल्स से कहीं बेहतर पढ़ता है, या जब किसी लंबे forms वाली साइट पर सबसे सटीक element targeting चाहिए। अगर आपका model images बिल्कुल नहीं लेता, तो WebBrain अपने आप accessibility tree पर लौट जाता है।

## इसे कैसे इस्तेमाल करें

Vision mode डिफ़ॉल्ट रूप से **Auto** होता है, इसलिए हर Act run जिसका model images स्वीकार करता है, पहले से इसी का उपयोग करता है। इसे बदलने के लिए **Settings → Advanced → Vision mode** खोलें और **Auto** या **Off** चुनें। उसके बगल में **Vision screenshot size** detail और tokens के बीच सौदा करता है: Economy, Balanced या Sharp.

आपकी settings बनी रहती हैं: अगर आपने Vision mode बंद किया था, तो वह बंद रहेगा। Ask और Dev runs अपरिवर्तित हैं, क्योंकि Vision mode सिर्फ़ Act पर लागू होता है।

वह कार चुनें जो रास्ते को जमती हो। हमें जानकर खुशी होगी कि आप कौन सी गाड़ी चलाते हैं।

Tesla और Waymo अपने-अपने मालकों के ट्रेडमार्क हैं। WebBrain किसी भी कंपनी से संबद्ध नहीं है; ये नाम सिर्फ़ एक उपमा हैं।

टैग: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree
