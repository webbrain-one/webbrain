---
title: WebBrain Float ile sayfaya daha çok yer açtık
slug: webbrain-float
sortOrder: -1080
date: 2026-12-30
readTime: 2 min read
description: >
  WebBrain’in deneysel yüzen çubuğu Float ile sayfa daralmadan soru sorun. İstediğiniz zaman daha kararlı çalışan sağ panele dönebilirsiniz.
excerpt: >
  Bir soru sorarken okuduğunuz tablonun son sütunu gözden kaybolmasın. Float sayfanın genişliğini koruyor. Yeni çubuğu nasıl kullanacağınızı ve sağ panele nasıl döneceğinizi gösteriyoruz.
keywords:
  - WebBrain Float
  - floating command bar
  - browser sidebar
  - browser extension
tags:
  - release
  - browser extension
author: Emre Sokullu
authorUrl: https://emresokullu.com
layout: guide
html: true
---

**Yeni arayüzümüz Float’ı deneysel olarak kullanıma açtık.** Artık sayfanın altında beliren küçük bir çubuktan WebBrain’e soru sorabilirsiniz. Siz yazarken sayfanın genişliği aynı kalır.

<figure>
  <a href="/assets/blog/webbrain-float/bar-tr.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/bar-tr.webp" width="2160" height="1288" alt="Dört sütunlu karşılaştırma tablosunun altındaki WebBrain Float çubuğunda “Hangileri ekran görüntüsü okuyabiliyor?” sorusu yazılı."></a>
  <figcaption>Sorunuzu yazarken hem soldaki model adlarını hem de en sağdaki yanıtları görebilirsiniz.</figcaption>
</figure>

[Modelleri karşılaştırdığımız tabloyu](/blog/tr/lfm25-24b-vs-gemma4-qwen35-16gb-gpu#dort-model-daha-kucuk-bir-dag-t-ma-iki-yol) açıp deneyin. Tarayıcınızın araç çubuğundaki WebBrain simgesine tıklayın veya **Alt+Shift+W** tuşlarına basın. Hangi modellerin ekran görüntüsü okuyabildiğini sorun. Sohbet sayfanın üzerinde açılır. İşiniz bittiğinde **Esc** tuşuna basıp kaldığınız yerden okumaya devam edebilirsiniz.

Özellikle dizüstü bilgisayarda yan paneli açınca bazen tablonun son sütunu ekranın dışına taşar. Bazen de satır sonları değişir ve okuduğunuz yeri kaybedersiniz. WebBrain’in ekranda daha az yer kaplamasını ve dikkatinizi daha az dağıtmasını istiyoruz. **Bundan böyle WebBrain’in arayüzünü Float’ı temel alarak geliştireceğiz.**

## Sağ paneli ne zaman tercih etmeli?

Float’ın şimdilik daha az özelliği var ve **sağdaki yan panel hâlâ daha kararlı çalışıyor**. Örneğin `/schedule` komutuyla Float’ta WebBrain’den beş dakika sonra açık sekmeyi kontrol etmesini isteyebilirsiniz. Yan panelde ayrıca göreve ad verebilir, farklı bir adres seçebilir ve görevin çalışacağı saati belirleyebilirsiniz.

<figure>
  <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:16px">
    <a style="flex:2.25 1 360px; min-width:0" href="/assets/blog/webbrain-float/schedule-float.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/schedule-float.webp" width="1494" height="1076" loading="lazy" alt="Float’ta görevin beş dakika sonra başlamasını, tekrar aralığını ve çalışma modunu seçebileceğiniz zamanlama formu."></a>
    <a style="flex:1 1 160px; min-width:0; max-width:320px" href="/assets/blog/webbrain-float/schedule-sidebar.webp" target="_blank" rel="noopener"><img src="/assets/blog/webbrain-float/schedule-sidebar.webp" width="986" height="1594" loading="lazy" alt="Yan panelde görev adı, zamanlama ve hedef adres alanlarını içeren ayrıntılı form."></a>
  </div>
  <figcaption>Aynı komutun Float’taki ve yan paneldeki görünümü. Tam boyutta görmek için görsellere tıklayabilirsiniz.</figcaption>
</figure>

İstediğiniz an sağ panele geçmek için Float’ta **×** işaretinin yanındaki bölünmüş pencere simgesine (**Open full Side Panel**) tıklayın. Henüz göndermediğiniz soru da panele taşınır. WebBrain’in her seferinde sağ panelde açılmasını isterseniz **Ayarlar → Genel** bölümünden **Sayfa içi yüzen katman** seçeneğini kapatın.

## Float’ı deneyin, bize yazın

Her gün kullandığınız bir sitede Float’ı deneyin. Hangi işi daha kolay yaptınız? Ne zaman sağ panele dönmek istediniz? [GitHub’da bize yazın](https://github.com/webbrain-one/webbrain/issues). Hangi tarayıcıda, hangi sitede ne yapmaya çalıştığınızı da belirtin. Float’a önce hangi özellikleri ekleyeceğimize sizin deneyimleriniz yol gösterecek.
