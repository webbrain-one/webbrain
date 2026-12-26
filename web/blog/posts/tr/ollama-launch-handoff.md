---
title: >
  WebBrain artık bir Ollama başlatma devri sunuyor
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Yeni bir Ollama başlatma devri, tek bir terminal komutuyla WebBrain'i yerel bir Ollama modeli için yapılandırabiliyor. Entegrasyon henüz Ollama'nın upstream sürümünde değil, ama resmi entegrasyona doğru çalışırken bugün esokullu/ollama dalından kullanılabilir.
excerpt: >
  WebBrain artık bir Ollama başlatma komutuyla yapılandırabiliyor: yerel bir model seçin, WebBrain devir sayfasını açın, tarayıcı istemini onaylayın ve eklenti otomatik olarak Ollama'ya geçsin. Henüz upstream Ollama'da yok, ama bugün daldan deneyebilirsiniz.
titleTag: >
  WebBrain artık bir Ollama başlatma devri sunuyor - WebBrain Blogu
ogTitle: >
  WebBrain artık bir Ollama başlatma devri sunuyor
ogDescription: >
  Upstream Ollama entegrasyonuna doğru çalışırken, bir Ollama fork dalından yeni WebBrain devrini deneyin.
twitterTitle: >
  WebBrain artık bir Ollama başlatma devri sunuyor
twitterDescription: >
  Tek bir komut yerel bir Ollama modelini WebBrain'e devredip tarayıcı eklentisinde etkinleştirebilir.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  **Ollama başlatma** için çalışan ilk WebBrain devrine sahibiz. Yerel bir Ollama derlemesinden tek bir komut çalıştırabilir, bir model seçebilir, bir WebBrain tarayıcı istemini onaylayabilir ve WebBrain'in yerel sağlayıcısını bu Ollama modeline geçirebilirsiniz. Bu henüz upstream Ollama'ya entegre edilmedi. Şimdilik onu [esokullu/ollama'nın codex/ollama-webbrain-launch-handoff dalından](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) kurabilirsiniz. Ollama'nın bunu upstream'e entegre etmesini umuyoruz.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Başlatma devri duyurusu için WebBrain logosu, bir kalp ve Ollama logosu">
  <figcaption>WebBrain artık yerel Ollama kurulum ayrıntılarını bir Ollama başlatma komutundan alabiliyor.</figcaption>
</figure>

## Devir ne yapıyor

WebBrain, OpenAI uyumlu yerel bir sağlayıcı olarak Ollama'yı zaten destekliyor. Yeni devir, bu kurulumun ayarlar sayfası sürtünmesini ortadan kaldırıyor.

WebBrain ayarlarını açıp bir yerel temel URL yazmak, bir model seçmek ve bağlam penceresini elle kontrol etmek yerine Ollama, doğru değerler zaten eklenmiş bir WebBrain başlatma URL'si açabiliyor:

- seçilen Ollama modeli
- `http://127.0.0.1:11434/v1` gibi yerel OpenAI uyumlu temel URL
- algılanan bağlam penceresi
- WebBrain'in bunun Ollama'dan geldiğini bilmesi için bir kaynak işareti

WebBrain ardından yerel Ollama sağlayıcısını güncellemeden ve etkinleştirmeden önce tek bir tarayıcı onayı istiyor.

## Daldan deneyin

Bu yazının yazıldığı sırada entegrasyon, resmi upstream Ollama derlemelerinin bir parçası değil. Şimdi denemek için daldan derleyin:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Ollama'yı tarayıcı eklentisi origin'lerine izin vererek başlatın. Bu gerekli, çünkü WebBrain `chrome-extension://` ya da `moz-extension://` origin'inden çalışıyor ve Ollama yerel HTTP API'sini bir origin izin listesiyle koruyor:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Sonra başka bir terminalde:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Şuna benzer bir çıktı görmelisiniz:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Nasıl görünüyor

Başlatma URL'si WebBrain'i açıyor ve eklentiyi seçilen Ollama modeli için yapılandırıp yapılandırmamayı soruyor.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="qwen3.5:9b Ollama modelini yapılandırmak için WebBrain onay penceresi">
  <figcaption>WebBrain, Ollama başlatma devrinden modeli, sağlayıcı URL'sini ve bağlam penceresini alıyor.</figcaption>
</figure>

Onaydan sonra WebBrain sayfada bir başarı mesajı gösteriyor.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Ollama devrini kabul ettikten sonra WebBrain yapılandırıldı başarı mesajı">
  <figcaption>Eklenti, Ollama modelinin yapılandırıldığını ve hazır olduğunu onaylıyor.</figcaption>
</figure>

WebBrain panelini açın ve etkin sağlayıcı artık `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Yanıt verirken Ollama yerel sağlayıcısını kullanan WebBrain yan paneli">
  <figcaption>WebBrain, yan panelden yerel Ollama sağlayıcısını kullanıyor.</figcaption>
</figure>

Ardından model yerel Ollama sunucunuzdan yanıt veriyor.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Yerel qwen3.5:9b Ollama modelinden bir yanıt gösteren WebBrain yan paneli">
  <figcaption>Devirden sonra yerel bir Ollama modeli WebBrain içinde yanıtlıyor.</figcaption>
</figure>

## Bu neden önemli

Yerel tarayıcı ajanları baştan sona yerel hissettirmeli. Zaten kurulu Ollama modelleriniz varsa, WebBrain sizi sağlayıcı URL'lerini kopyalamaya ya da model adlarını elle eşleştirmeye zorlamamalı. Devir, Ollama'yı modeli seçtiğiniz, WebBrain'i ise onu tarayıcıda kullandığınız yer haline getiriyor.

Bu aynı zamanda daha iyi bir açık kaynak döngüsü: Ollama modeli sunuyor, WebBrain tarayıcıyı yönetiyor ve kullanıcı her iki parçayı da incelenebilir ve kendin barındırılabilir tutuyor.

Güncel uygulama [codex/ollama-webbrain-launch-handoff dalında](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) duruyor. Ollama'nın asıl projesine girebileceğini umuyoruz; böylece WebBrain kurulumu herkes için sıradan bir `ollama launch webbrain --model ...` yolu haline gelir.
