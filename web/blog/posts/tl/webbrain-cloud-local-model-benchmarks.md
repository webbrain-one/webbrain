---
title: >
  Live na ang WebBrain Compass, at ito ang mga local model na susunod naming i-benchmark
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  Live na ang WebBrain Compass sa pinakabagong main branch, kaya maaari mong subukan ang WebBrain nang hindi nagpapatakbo ng local LLM o nagdadala ng sarili mong API key. May limitasyon sa bilang ng request ang hosted route, pero sapat na ito para makita kung paano pakiramdam ng browser agent. Susunod: mga benchmark para sa VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B, at Cohere North-Mini-Code 30B sa mga praktikal na band ng local VRAM.
excerpt: >
  Live na ang WebBrain Compass sa pinakabagong main branch, ibig sabihin maaari mong subukan ang WebBrain nang walang local LLM o API access. Limitado sa bilang ng request, pero kapaki-pakinabang para sa unang tingin. Inihahanda rin namin ang susunod na set ng local-model benchmark ayon sa band ng hardware: 4-12GB, 12-24GB, at 24-64GB VRAM.
titleTag: >
  Live na ang WebBrain Compass, kasama ang susunod na listahan ng local model benchmark - WebBrain Blog
ogTitle: >
  Live na ang WebBrain Compass, kasama ang susunod na listahan ng local model benchmark
ogDescription: >
  Subukan ang WebBrain mula sa pinakabagong main branch nang walang local LLM o API key, pagkatapos ayunin ang aming susunod na benchmark para sa mga praktikal na local model ayon sa tier ng VRAM.
twitterTitle: >
  Live na ang WebBrain Compass
twitterDescription: >
  Walang kailangang local LLM o API key para sa limitadong unang tingin. Susunod: mga benchmark ng local model ayon sa tier ng VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Dalawang update. Una: **live na ang WebBrain Compass** sa pinakabagong `main` branch, kaya maaari mong simulan ang paggamit ng WebBrain nang walang local LLM at nang hindi nagdadala ng sarili mong API access. Limitado ito sa kaunting bilang ng hosted request, pero sapat na para makita ang loop ng produkto, subukan ang daloy ng browser-agent, at desisyunan kung nais mong ikonekta ang sarili mong local o API-backed model. Pangalawa: ang susunod naming benchmark pass ay tututok sa pinakamahusay na local model para sa hardware na aktwal na mayroon ang mga tao, nakagrupo ayon sa VRAM.
---

## Live na ang WebBrain Compass

Sa ngayon, ang seryosong pagsubok sa WebBrain ay nangangahulugang may handa kang isa sa dalawang bagay: isang local model server, o isang API key para sa hosted model provider. Iyon pa rin ang pinakamahusay na setup para sa tuloy-tuloy na paggamit, pero masyadong maraming friction para sa unang tingin.

Ang bagong cloud path ay inaalis ang blocker sa unang pagpapatakbo. I-download at i-install ang pinakabagong `main` branch mula sa [WebBrain GitHub repo](https://github.com/webbrain-one/webbrain), pagkatapos patakbuhin ang WebBrain nang karaniwan. Maaari mong gamitin ang built-in na WebBrain Compass route para sa limitadong bilang ng request nang hindi nagko-configure ng local LLM o external API provider.

Hindi ito nilalayon bilang unlimited hosted tier. Mas simple ang punto: dapat kayang i-install ang WebBrain, subukan ang browser agent, at makita kung may saysay ang workflow bago gumugol ng oras sa model setup.

<div class="callout">
<strong>Inirerekomendang path:</strong> mag-install mula sa pinakabagong <code>main</code> branch, subukan muna ang limitadong mga request ng WebBrain Compass, pagkatapos lumipat sa local o API-backed model kapag handa ka na para sa mas mabigat na paggamit.
</div>

## Ano ang susunod naming i-benchmark

Ang susunod na benchmark set ay tungkol sa praktikal na local deployment. Ang "pinakamahusay na model" ay hindi iisang kategorya. Isang model na mahusay sa 48GB card ay maaaring walang kabuluhan para sa may GPU ng laptop, at isang maliliit na model na sapat ang bilis para maging kaaya-aya ay maaaring masyadong mahina para sa mas mabigat na planning ng browser-agent.

Kaya grinugpo namin ang susunod na mga kandidato ayon sa tinatayang band ng VRAM.

## 4GB hanggang 12GB VRAM

| Model | Kung bakit ito nasa listahan |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Ito ang kandidato sa maliliit na model na pinaka-malaki ang tsansang lampasan ang timbang ng klase nito. Simple ang claim mula sa komunidad: tinitinalo nito ang mga model sa malapit sa klase ng sukat nito at hinahamon ang mas malalaking model, na may nakaraang bersyon na nagpapakita na ng malakas na performance sa math benchmark. Para sa WebBrain, ang tanong ay kung naililipat ang reasoning na iyon sa tool selection at browser control. |

Ang kapaki-pakinabang sa 3B model ay hindi lang ang pagkakasyo nito. Maaari itong maging sapat ang bilis para panatilihing pakiramdam na interactive ang loop ng browser-agent sa hardware na magpapakagalit sa mga 12B+ model. Kung matibay ang VibeThinker-3B sa tool calling, magiging seryosong kandidato ito bilang default para sa entry-level local use.

## 12GB hanggang 24GB VRAM

| Model | Kung bakit ito nasa listahan |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Itinayo sa ibabaw ng isang malakas nang base, tinuning patungo sa coding, binawasan ang mga pagtanggi, at inilathala na may 262k context-window target. Ang mga bakas ng Fable ang nagpapaganda lalo para sa trabahong agent-style kung saan kailangang panatilihin ng model ang mahabang task state at edit intent sa memory. |

Malamang ito ang pinaka-mahahalagang tier para sa mga user ng WebBrain na may isang consumer GPU. Ang magandang 12B coder ay maaaring malaki na sapat para mag-reason tungkol sa magugulo na mga page at maliit na sapat para patakbuhin nang local nang hindi ginagawang paghihintay ang bawat aksyon.

## 24GB hanggang 64GB VRAM

| Model | Kung bakit ito nasa listahan |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Ang Gemma 4 26B ay isa na sa pinaka-functional na open local-model families para sa aming use case. Ang diffusion variant ay interesting dahil umuulot ng napakataas na throughput ang mga tao sa consumer hardware. Kung manatili ang bilis na iyon habang pinapanatili ang kalidad ng tool, maaari itong baguhin ang tradeoff ng local-agent. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Bagong 30B coding model mula sa lab na consistent na seryoso sa code at retrieval. Ito ang kandidato sa "itulak ang kisame ng local coding": hindi para sa pinakamaliit na setup, pero napakahalaga subukan para sa mga user na nais ng mas malakas na local planning at code-edit behavior. |

Dito sa tier na ito nagsisimulang makipagkompetensya ang local sa maliliit na hosted-model route sa kalidad habang pinapanatili ang privacy at latency profile ng sarili mong hardware. Ang tanong ng benchmark ay hindi lang "alin model ang pinakamataas ang score?" Ito rin ay "alin model ang nagbibigay ng pinakamahusay na kalidad ng aksyon kada segundo?"

## Ano ang hindi muna namin sinusubok

Ang mas malawak na listahan ng rekomendasyon ni 0xSero ay tumukoy din sa GLM-5.2-REAP para sa napakalaking multi-GPU setup. Sinasadya naming hindi isama iyon sa unang WebBrain local benchmark pass na ito.

Hindi iyon isang husga sa model. Desisyon ito sa saklaw. Kapag kailangan ng setup ng isang bagay tulad ng maraming workstation GPU o clustered maliliit na system, humihinto ito sa pagtugon sa tanong na pinaka-laging itinatanim ng mga user ng WebBrain: ano ang dapat kong patakbuhin nang local sa hardware na meron na ako?

## Paano namin i-score ang mga ito

Ang unang pass ay gagamit ng parehong batayang pamantayan tulad ng aming mga kamakailang browser-agent post: frozen prompts at tool schemas, tool selection sa unang aksyon, parseability, latency, at mga failure mode. Pinahahalagahan namin ang model behavior na nakakatagal sa aktwal na browser loop, hindi lang mga claim sa leaderboard.

Para sa bawat model, ang pangunahing mga tanong ay:

- Nagtatawag ba ito ng mga tool nang maaasahan, o bumabalik ba ito sa prose ng chat-assistant?
- Napipili ba nito ang tamang unang browser action?
- Naglalabas ba ito ng parseable na argumento sa tuwing pagkakataon?
- Nananatili ba itong sapat ang bilis para pakiramdam na usable pa rin ang agent?
- Tumatanggi ba ito ng normal na browser work mas madalas kaysa dapat?

Ang cloud path ay nagbibigay sa lahat ng mababang-friction na paraan para subukan ang WebBrain ngayon. Ang local benchmark pass ay dapat gawing mas malinaw ang susunod na desisyon: kapag handa ka nang lumampas sa limitadong mga hosted request, aling model ang dapat mong patakbuhin sa sarili mong hardware?
