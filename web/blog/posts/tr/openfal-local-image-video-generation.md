---
title: Yerel görüntü ve video üretimi için openfal'i tanıtıyoruz
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal, görüntü ve video modellerini istek kuyruğu, Python SDK ve tarayıcı tabanlı Studio ile birlikte fal tarzı bir API üzerinden yerel donanımda çalıştırır.
excerpt: >
  Qwen-Image-2.1, Wan 2.2 ve MiniMax H3 için uygulamaların kullanabileceği bir API ve kuyruk sunan yerel bir çıkarım sunucusu.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal**, uygulamalara görüntü ve video üretmek için yerel bir API sunar. Proje, WebBrain'de video açıklamaları taleplerinden doğdu. Bu talepleri çevrimdışı karşılamak, tarayıcı ajanıyla aynı makinede medya üretimi çalıştırmanın bir yolunu gerektiriyordu.

## İstemden dosyaya

Uygulamalar işleri fal tarzı bir HTTP API veya Python SDK üzerinden gönderebilir. Sunucu, kuyruğa alınan her iş için bir istek kimliği döndürür. İstemciler durumu sorgulayabilir veya sunucunun gönderdiği olaylara abone olabilir, ardından tamamlanan görüntüyü ya da videoyu çekebilir. Tarayıcı tabanlı Studio, geliştiricilerin aynı iş akışlarını etkileşimli olarak denemesini sağlar.

API; Qwen-Image-2.1 ile görüntü üretimi ve düzenlemesini, Wan 2.2 ile video üretimini ve MiniMax H3 ile seçili görüntü ve video iş akışlarını kapsar. Sunucu varsayılan olarak localhost üzerinde dinler. Gerekli model dosyaları ve girdiler diskte olduğunda üretim çevrimdışı çalışabilir.

## openfal belleği nasıl kullanıyor

Strata'nın donanım sınırlarına yaklaşımından kısmen esinlenen openfal, çıkarım sırasında model bloklarını sistem RAM'i ile hesaplama aygıtı arasında taşıyabilir. Bu sayede model ağırlıklarının daha azı aynı anda VRAM'i işgal eder. Bellek gereksinimleri modele ve yapılandırmaya göre değişir.

## RTX 5090 testleri neyi ölçtü

Yayımlanan testlerde tek bir RTX 5090 üzerinde openfal, 1344 × 768 çözünürlükte ve sekiz adımda ısınmış bir Qwen-Image-2.1 Turbo isteği başına ortalama **3.98 saniye** ölçtü. Kıyaslama, ComfyUI ve vLLM-Omni ile dört iş yükünde gecikmeyi ve tepe VRAM kullanımını karşılaştırır. En hızlı motor iş yüküne göre değişti. Rapor, motor ayarlarındaki farkları ve video çıktı uzunluklarını kaydeder. [RTX 5090 kıyaslama raporu](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## openfal'i çalıştırın

- [Kaynak kod ve kurulum rehberi](https://github.com/webbrain-one/openfal)
- [Proje web sitesi ve hızlı başlangıç](https://openfal.org/)

openfal bağımsız bir projedir. Sunucu kodu MIT lisanslıdır ve model ağırlıkları üst akış lisanslarını korur.

Daha küçük bir GPU'da bir çalışmayı paylaşırken GPU modelini, kullanılabilir VRAM'i, checkpoint'i ve üretim ayarlarını ekleyin.
