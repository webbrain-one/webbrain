---
title: >
  May handoff na sa pag-launch ng Ollama ang WebBrain
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Ang bagong Ollama launch handoff ay maaaring i-configure ang WebBrain para sa isang lokal na Ollama model mula sa iisang terminal command. Wala pa itong upstream sa Ollama, ngunit available na ngayon mula sa esokullu/ollama branch habang nagtatrabaho kami patungo sa opisyal na integrasyon.
excerpt: >
  Maaari nang i-configure ang WebBrain mula sa isang Ollama launch command: pumili ng lokal na model, buksan ang WebBrain handoff page, kumpirmahin ang browser prompt, at awtomatikong lilipat ang extension sa Ollama. Wala pa ito sa upstream Ollama, ngunit maaari mong subukan mula sa branch ngayon.
titleTag: >
  Anunsyo ng WebBrain Ollama launch handoff - WebBrain Blog
ogTitle: >
  May handoff na sa pag-launch ng Ollama ang WebBrain
ogDescription: >
  Subukan ang bagong WebBrain handoff mula sa isang Ollama fork branch habang nagtatrabaho kami patungo sa upstream Ollama integration.
twitterTitle: >
  May handoff na sa pag-launch ng Ollama ang WebBrain
twitterDescription: >
  Isang command ang maaaring mag-abot ng lokal na Ollama model sa WebBrain at gawing aktibo ito sa browser extension.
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
  May unang gumagana nang WebBrain handoff para sa **Ollama launch**. Mula sa isang lokal na Ollama build, maaari kang magpatakbo ng iisang command, pumili ng model, aprubahan ang WebBrain browser prompt, at lilipatin ng WebBrain ang lokal na provider nito sa Ollama model na iyon. Wala pa itong integrasyon sa upstream Ollama. Sa ngayon, maaari mong i-install ito mula sa [codex/ollama-webbrain-launch-handoff branch ng esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Sana ay i-integrate ito ng Ollama upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Logo ng WebBrain, isang puso, at ang logo ng Ollama para sa anunsyo ng launch handoff">
  <figcaption>Maaari nang tumanggap ang WebBrain ng mga detalye ng setup ng lokal na Ollama mula sa isang Ollama launch command.</figcaption>
</figure>

## Ano ang ginagawa ng handoff

Sinusuportahan na ng WebBrain ang Ollama bilang isang lokal na OpenAI-compatible provider. Inaalis ng bagong handoff ang friction ng settings page sa paligid ng setup na iyon.

Sa halip na buksan ang WebBrain settings, mag-type ng lokal na base URL, pumili ng model, at suriin ang context window nang manu-mano, maaaring buksan ng Ollama ang isang WebBrain launch URL na may tamang mga value na kalakip na:

- ang napiling Ollama model
- ang lokal na OpenAI-compatible base URL, tulad ng `http://127.0.0.1:11434/v1`
- ang nakitang context window
- isang source marker upang malaman ng WebBrain na galing ito sa Ollama

Pagkatapos, hihingin ng WebBrain ang isang browser confirmation bago i-update ang lokal na Ollama provider at gawing aktibo ito.

## Subukan mula sa branch

Hindi bahagi ng opisyal na upstream Ollama builds ang integrasyon sa oras ng post na ito. Upang subukan ito ngayon, mag-build mula sa branch:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

I-start ang Ollama na pinapayagan ang browser-extension origins. Kinakailangan ito dahil tumatakbo ang WebBrain mula sa isang `chrome-extension://` o `moz-extension://` origin, at pinoprotektahan ng Ollama ang lokal nito HTTP API gamit ang isang origin allowlist:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Pagkatapos, sa ibang terminal:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Dapat mong makita ang output na katulad nito:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Ano ang itsura nito

Binubuksan ng launch URL ang WebBrain at tinatanong kung i-configure ang extension para sa napiling Ollama model.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Dialog ng kumpirmasyon ng WebBrain para sa pag-configure ng Ollama model na qwen3.5:9b">
  <figcaption>Tinatanggap ng WebBrain ang model, provider URL, at context window mula sa Ollama launch handoff.</figcaption>
</figure>

Pagkatapos ng kumpirmasyon, nagpapakita ang WebBrain ng tagumpay na mensahe sa page.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Tagumpay na mensahe ng configuration ng WebBrain pagkatapos tanggapin ang Ollama handoff">
  <figcaption>Kinukumpirma ng extension na naka-configure at handa na ang Ollama model.</figcaption>
</figure>

Buksan ang WebBrain panel at ang aktibong provider ay `Ollama (Local)` na.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Side panel ng WebBrain na gumagamit ng lokal na Ollama provider habang sumasagot">
  <figcaption>Gumagamit ang WebBrain ng lokal na Ollama provider mula sa side panel.</figcaption>
</figure>

At pagkatapos tumutugon ang model mula sa iyong lokal na Ollama server.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Side panel ng WebBrain na nagpapakita ng tugon mula sa lokal na Ollama model na qwen3.5:9b">
  <figcaption>Sumásagot ang isang lokal na Ollama model sa loob ng WebBrain pagkatapos ng handoff.</figcaption>
</figure>

## Bakit ito mahalaga

Dapat pakiramdam na lokal ang mga lokal na browser agent hanggang sa pinakailalim. Kung may naka-install ka nang Ollama models, hindi dapat pinipilit ka ng WebBrain na kopyahin ang provider URLs o manu-manong itugma ang mga pangalan ng model. Ginagawa ng handoff na ang Ollama ang lugar kung saan pipili ka ng model at ang WebBrain ang lugar kung saan gagamitin mo ito sa browser.

Ito rin ay mas maayos na open-source loop: nagse-serve ang Ollama ng model, kontrolado ng WebBrain ang browser, at pananatili ng user ang parehong bahagi na inspectable at self-hostable.

Nananatili ang kasalukuyang implementation sa [codex/ollama-webbrain-launch-handoff branch](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Sana ay makapasok ito sa mismung Ollama upang ang WebBrain setup ay maging normal na `ollama launch webbrain --model ...` na daan para sa lahat.
