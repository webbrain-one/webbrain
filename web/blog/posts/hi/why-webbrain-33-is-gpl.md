---
title: >
  WebBrain 33.0.0 GPL क्यों है
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 GPL-3.0-or-later के तहत जारी होता है क्योंकि एक्सटेंशन में पूर्ण-पाठ विकिपीडिया ZIM खोज के लिए Xapian/libzim WebAssembly रनटाइम बंडल होता है। 33.0.0 से पहले के रिलीज़ MIT बने रहते हैं।
excerpt: >
  33.0.0 GPL है क्योंकि एक्सटेंशन में पूर्ण-पाठ विकिपीडिया खोज के लिए पैकेज में एक GPL रनटाइम चाहिए। पहले के टैग MIT बने रहते हैं।
titleTag: >
  WebBrain 33.0.0 GPL क्यों है - WebBrain ब्लॉग
ogTitle: >
  WebBrain 33.0.0 GPL क्यों है
ogDescription: >
  ऑफलाइन विकिपीडिया खोज के लिए Xapian/libzim Wasm रनटाइम बंडल करने के बाद हमने 33.0.0 को GPL-3.0-or-later में बदल दिया। पुराने रिलीज़ MIT बने रहते हैं।
twitterTitle: >
  WebBrain 33.0.0 GPL क्यों है
twitterDescription: >
  पूर्ण-पाठ विकिपीडिया ZIM खोज के लिए Chrome और Firefox पैकेजों में एक GPL रनटाइम चाहिए। इसीलिए 33.0.0 GPL है।
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 GPL-3.0-or-later है।** उससे पहले के टैग किए गए रिलीज़ MIT बने रहते हैं।
---

Apocalypse Mode के विकिपीडिया रीडर को ZIM संग्रहों पर वास्तविक पूर्ण-पाठ खोज चाहिए थी, सिर्फ शीर्षक खोज नहीं। ब्राउज़र में इन फाइलों के अंदर Xapian अनुक्रमणिका को क्वेरी करने का काम करने वाला तरीका WebAssembly में संकलित [libzim](https://github.com/openzim/libzim) है। वह रनटाइम GPL है। एक बार जब वह Chrome और Firefox पैकेजों में बंडल होकर जोड़ दिया जाता है, तो संयुक्त कार्य को संगत GPL शर्तों के तहत जारी करना होता है। Apocalypse Mode को छिपाने वाला सेटिंग्स टॉगल वितरित की गई चीज़ के लाइसेंस को नहीं बदलता।

संस्करण GPL-3.0-or-later इसलिए है क्योंकि javascript-libzim GPL-3.0-or-later है जबकि libzim और Xapian GPL-2.0-or-later हैं, और "or later" दोनों को ऊपर जाने देता है। GPL-3.0 हमारे पहले से शामिल Apache-2.0 लाइब्रेरीज़ के साथ भी संगत रहता है।

MCP सर्वर और LM Studio प्लगइन MIT बने रहते हैं। तृतीय-पक्ष फाइलें अपने स्वयं के नोटिस रखती हैं। हर 33.x रिलीज़ बंडल किए गए Wasm का संगत स्रोत प्रकाशित करता है। लंबा रिकॉर्ड [लाइसेंसिंग निर्णय](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md) में है।
