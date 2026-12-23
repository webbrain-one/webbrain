---
title: >
  Hizmet güncellemesi: Novita kaynaklı üst akış sorunlarının ardından WebBrain Compass yeniden işlevsel
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Novita'daki bir altyapı sorununun neden olduğu geçici WebBrain Compass kesintilerine ilişkin kısa bir durum güncellemesi; sorun artık çözüldü.
excerpt: >
  Novita'daki üst akış altyapı sorununun ardından WebBrain Compass'ı etkileyen aralıklı hatalar giderildi. Hizmet normal durumuna döndü.
titleTag: >
  Hizmet Güncellemesi: WebBrain Compass Yeniden İşlevsel - WebBrain Blogu
ogTitle: >
  Hizmet güncellemesi: WebBrain Compass yeniden işlevsel
ogDescription: >
  Altyapı sağlayıcımız Novita ile yaşanan geçici aksaklıkların ardından WebBrain Compass yeniden tam olarak çalışıyor.
twitterTitle: >
  Hizmet güncellemesi: WebBrain Compass yeniden işlevsel
twitterDescription: >
  Üst akış Novita hataları nedeniyle yaşanan geçici WebBrain Compass bağlantı sorunları giderildi.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Son birkaç günde WebBrain Compass ile bağlantı hataları ya da zaman aşımlarıyla karşılaştıysanız, yalnız değildiniz. Barındırılan çıkarım için altyapı sağlayıcımız olan Novita'daki bir üst akış sorunu, Compass trafiğinde aralıklı aksaklıklara yol açtı. Temel sorun belirlendi ve giderildi; Compass artık istikrarlı, normal çalışmasına döndü.
---

## Ne oldu

WebBrain Compass, kullanıcıların yerel GPU donanımına veya kendi API anahtarlarına ihtiyaç duymadan WebBrain'i kutudan çıktığı gibi test edip çalıştırabilmesi için tasarlanmış barındırılan yönlendirme hizmetimizdir. Bu hizmeti destekleyen çıkarım, Novita'nın altyapısında barındırılmaktadır.

Bu haftanın başlarında Novita, Compass üzerinden yönlendirilen isteklerde aralıklı bağlantı kopmalarına, bozulan yanıt sürelerine ve başarısız çıkarımlara yol açan bir üst akış platform hatası yaşadı. Tam bir kesinti olmasa da, pek çok oturum tur ortasında başarısız oldu ya da uzak worker'a bağlanamadı.

## Güncel durum

Novita sorunu çözdü ve telemetrimiz, istek başarı oranlarının, hata sayılarının ve yanıt gecikmelerinin temel seviyelere döndüğünü doğruluyor. Tüm WebBrain Compass uç noktaları sağlıklı.

Kendi API anahtarınızı getirirseniz (OpenRouter, Anthropic, OpenAI vb. üzerinden) veya WebBrain'i Ollama, LM Studio ya da vLLM aracılığıyla tamamen yerel bir modelle çalıştırırsanız, kurulumunuz yerel olarak çalışır ya da seçtiğiniz sağlayıcıya doğrudan bağlanır; bu nedenle bu olaydan hiç etkilenmediniz.

Bu sorun çözülürken gösterdiğiniz sabır için teşekkürler. Kalıcı bir sorun fark ederseniz lütfen [GitHub](https://github.com/webbrain-one/webbrain/issues) üzerinden bize bildirin veya Discord'dan ulaşın.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
