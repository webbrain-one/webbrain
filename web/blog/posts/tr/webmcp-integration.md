---
title: >
  WebMCP: Yapay Zekâ Ajanları İçin Araç Olarak Web Siteleri ve Neden Bu Kadar Heyecanlıyız
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP, web sitelerinin yapay zekâ ajanlarına yapılandırılmış araçlar sunmasını sağlıyor. Google'ın Gemini-in-Chrome ekibiyle yapılan bir konuşma bizi entegrasyona doğru itiyor ve biz daha heyecanlı olamazdık.
excerpt: >
  Yeni bir tarayıcı standardı, web sitelerinin yapay zekâ ajanlarına bir eylem menüsü uzatmasına izin veriyor; onları ekran görüntülerine kısıp bakmaya zorlamak yerine. Bir GitHub issue'sı, WebBrain'in web ile nasıl çalıştığını değiştirebilecek bir konuşmayı tetikledi.
titleTag: >
  WebMCP: Yapay Zekâ Ajanları İçin Araç Olarak Web Siteleri ve Neden Bu Kadar Heyecanlıyız - WebBrain Blogu
ogTitle: >
  WebMCP: Yapay Zekâ Ajanları İçin Araç Olarak Web Siteleri ve Neden Bu Kadar Heyecanlıyız
ogDescription: >
  WebMCP, web sitelerinin yapay zekâ ajanlarına yapılandırılmış araçlar sunmasını sağlıyor. Google'ın Gemini-in-Chrome ekibiyle yapılan bir konuşma bizi entegrasyona doğru itiyor.
twitterTitle: >
  WebMCP + WebBrain: Ajan Web İçin Heyecanlıyız
twitterDescription: >
  WebMCP, web sitelerinin yapay zekâ ajanlarına yapılandırılmış araçlar sunmasını sağlıyor. Google'ın Gemini-in-Chrome ekibiyle GitHub üzerindeki bir konuşma, WebBrain'in web ile nasıl etkileşime girdiğini yeniden düşünmemizi sağlıyor.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Şu anda bir yapay zekâ ajanının bir web sitesiyle etkileşimini izlerseniz absürt bir şey görürsünüz: milyarlarca parametreli bir model ekran görüntülerine kısıp bakıyor, mavi dikdörtgenlerden hangisinin gönder düğmesi olduğunu tahmin ediyor, DOM öğelerini kazıyor ve son yenilemeden beri hiçbir şeyin yerinden oynamadığını umuyor. İşe yarıyor, bir nevi. Ama bu, bir hattata her harfin şeklini tarif ederek mektup dikte ettirmenin eşdeğeri.

Daha iyi bir yol var ve o yol tarayıcıya geliyor.

## WebMCP nedir?

[WebMCP](https://github.com/webmachinelearning/webmcp), Google ve Microsoft mühendisleri tarafından ortaklaşa yazılan ve W3C'nin Web Machine Learning Community Group bünyesinde kuluçkaya yatırılan, önerilmiş bir web standardı — web sitelerinin tarayıcıda çalışan yapay zekâ ajanlarına doğrudan yapılandırılmış "araçlar" sunmasına izin veriyor.

Ajan, sayfanın arayüzünü tersine mühendislikle çözüp nasıl arama yapılacağını, filtreleneceğini, rezervasyon alınacağını ya da satın alınacağını anlamaya çalışmak yerine, sayfanın kendisi neler yapabildiğini ilan ediyor: işte araçlar, işte girdileri, işte çıktıları. Ajan menüyü okur ve fonksiyonları çağırır. Ekran görüntüsü yok. Tahmin yok. Site her tasarım yenilediğinde kırılan kırılgan CSS seçicileri yok.

API yüzeyi sade. Bir sayfa, `document.modelContext.registerTool()` aracılığıyla araçlar kaydediyor — isimleri, açıklamaları ve JSON Schema girdi tanımları olan JavaScript fonksiyonları. Bir ajan bu araçları keşfediyor, kullanıcının niyetini doğru araçla eşleştiriyor ve çağırıyor. Tüm sürecin aracılığını tarayıcı üstleniyor.

## Origin trial

WebMCP 2026'nın başında Chrome 146 Canary'de yayınlandı ve Haziran 2026 itibarıyla Chrome 149 açık bir [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) sunuyor. Spesifikasyon hâlâ bir Community Group Draft — henüz W3C'nin resmi standartlar yolunda değil — ama yön açık. Angular deneysel destek sunuyor. Cloudflare Browser Run destekliyor. Ekosistem hareket halinde.

Erken kıyaslama sonuçları, ekran görüntüsü tabanlı ajan etkileşimine kıyasla hesaplamada yaklaşık %67 daha az yük gösteriyor. Token kullanımı dramatik biçimde düşüyor — bazı tahminler bunu piksel tabanlı yaklaşımlardan %89 daha verimli gösteriyor. Bu marjinal bir iyileştirme değil. Bu, gerçekten yardım edebilen bir yerel model ile tek bir düğmeye basmadan bağlamda boğulan bir model arasındaki fark.

## WebBrain için bu neden önemli

WebBrain DOM'u ve erişilebilirlik ağacını okur. Ekran görüntüsü almaz. Bu bizi zaten piksel tabanlı ajanlardan daha iyi bir konuma koyuyor, ama hâlâ temel bir sorunla karşı karşıyayız: sayfa insan gözleri için tasarlanmış, hangi öğeyle etkileşime geçeceğini çözmeye çalışan bir dil modeli için değil.

WebMCP denklemi değiştiriyor. Bir sayfa yeteneklerini yapılandırılmış araçlar olarak sunarsa, planlayıcı modelimizin eyleme geçmek için belirsiz arayüz durumlarını yorumlamasına gerek kalmaz — sadece doğru aracı seçmesi ve parametreleri doldurması yeterlidir. Bu daha hızlı, daha ucuz, daha güvenilir ve daha güvenli; çünkü ajan sayfadaki her öğede serbestçe at koşturmak yerine tanımlı bir yüzey içinde çalışıyor.

## Her şeyi başlatan konuşma

8 Temmuz'da, WebMCP ve Gemini-in-Chrome ekibinin itici güçlerinden [Dominic Farolino](https://github.com/domfarolino), depomuzda [issue #305](https://github.com/webbrain-one/webbrain/issues/305) başlığını açtı. Öneri basitti: WebBrain, Chrome DevTools Protocol üzerinden WebMCP araçlarını bulabilir ve bunları modelin bağlamına yükleyerek ajana, bir şey yapmaya çalışmadan önce sayfanın neler yapabildiğinin yapılandırılmış bir görünümünü verebilir.

Tam da sevdiğimiz türden bir konuşma bu. Tarayıcı platformunda derin deneyime sahip dış bir ekip, WebBrain'e bakıyor ve soruyor: bu daha iyi nasıl çalışır? Entegrasyon sade olabilir — araçları CDP ile keşfet, planlayıcıya sun, modeli seçtir — ama çıkarımları önemli. Bu, WebBrain'in iki düzeyde çalışabileceği anlamına geliyor: başka hiçbir şey olmadığında DOM'u okuyan genel amaçlı yedek yol ve sayfa ilan edilmiş araçlar sunduğunda onları kullanan hızlı yol.

Bunun için heyecanlıyız. Gerçekten.

## Bir davet

Ekosistemin farklı köşelerinden insanlar çarpıştığında olan bu. Dominic, Google'da tarayıcı-yerel yapay zekâ inşa ediyor. Biz yerel-öncelikli tarayıcı ajanları inşa ediyoruz. WebMCP aradaki köprü ve o dünyadan birinin bize el uzatması, hepimizin aynı problemi farklı açılardan çözdüğümüzü gösteriyor.

Bu çarpışmalardan daha fazlasını istiyoruz.

Tarayıcı ajanlarının yakınında bir şey üzerinde çalışıyorsanız — ister bir tarayıcı eklentisi, ister yerel bir model, bir erişilebilirlik aracı, bir MCP sunucusu ya da web otomasyonuna bel bağlayan bir ürün olsun — gelin bizimle konuşun. Bir issue açın. Bir tartışma başlatın. "faydali" fikirlerinizi paylaşın: faydalı olanları, tuhaf olanları, aklınızdan çıkaramadıklarınızı.

Ajan web kendi kendini inşa etmeyecek. Ama belki bulmacanın farklı parçalarına sahip yeterince insan notlarını karşılaştırmaya başlarsa, kendi kendini inşa eder.

[GitHub'daki konuşmaya katılın](https://github.com/webbrain-one/webbrain/issues/305) — ve en cesur fikirlerinizi getirin.
