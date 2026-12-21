---
title: >
  O WebBrain agora tem um handoff de inicialização do Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Um novo handoff de inicialização do Ollama pode configurar o WebBrain para um modelo Ollama local a partir de um único comando de terminal. A integração ainda não está no Ollama upstream, mas já está disponível hoje no branch esokullu/ollama enquanto trabalhamos rumo à integração oficial.
excerpt: >
  O WebBrain agora pode ser configurado a partir de um comando de inicialização do Ollama: escolha um modelo local, abra a página de handoff do WebBrain, confirme o prompt do navegador e a extensão muda para o Ollama automaticamente. Ainda não está no Ollama upstream, mas você pode experimentar pelo branch hoje mesmo.
titleTag: >
  Anúncio do handoff de inicialização do Ollama no WebBrain - Blog do WebBrain
ogTitle: >
  O WebBrain agora tem um handoff de inicialização do Ollama
ogDescription: >
  Experimente o novo handoff do WebBrain a partir de um branch fork do Ollama enquanto trabalhamos rumo à integração com o Ollama upstream.
twitterTitle: >
  O WebBrain agora tem um handoff de inicialização do Ollama
twitterDescription: >
  Um único comando pode entregar um modelo Ollama local ao WebBrain e ativá-lo na extensão do navegador.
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
  Temos um primeiro handoff do WebBrain funcional para a **inicialização do Ollama**. A partir de uma compilação local do Ollama, você pode executar um comando, escolher um modelo, aprovar um prompt do navegador do WebBrain e o WebBrain alternará seu provedor local para esse modelo Ollama. Isso ainda não está integrado ao Ollama upstream. Por enquanto, você pode instalá-lo a partir do [branch codex/ollama-webbrain-launch-handoff do esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Esperamos que o Ollama o integre upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Logo do WebBrain, um coração e o logo do Ollama para o anúncio do handoff de inicialização">
  <figcaption>O WebBrain agora pode receber detalhes de configuração do Ollama local a partir de um comando de inicialização do Ollama.</figcaption>
</figure>

## O que o handoff faz

O WebBrain já oferece suporte ao Ollama como provedor OpenAI compatível local. O novo handoff remove o atrito da página de configurações em torno dessa configuração.

Em vez de abrir as configurações do WebBrain, digitar uma URL base local, escolher um modelo e verificar a janela de contexto manualmente, o Ollama pode abrir uma URL de inicialização do WebBrain com os valores corretos já anexados:

- o modelo Ollama selecionado
- a URL base OpenAI compatível local, como `http://127.0.0.1:11434/v1`
- a janela de contexto detectada
- um marcador de origem para que o WebBrain saiba que isso veio do Ollama

O WebBrain então solicita uma confirmação do navegador antes de atualizar o provedor Ollama local e ativá-lo.

## Experimente pelo branch

A integração não faz parte das compilações oficiais do Ollama upstream no momento desta publicação. Para experimentar agora, compile a partir do branch:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Inicie o Ollama com as origens de extensões do navegador permitidas. Isso é necessário porque o WebBrain executa a partir de uma origem `chrome-extension://` ou `moz-extension://`, e o Ollama protege sua API HTTP local com uma allowlist de origens:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Em seguida, em outro terminal:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Você deve ver uma saída como esta:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Como é

A URL de inicialização abre o WebBrain e pergunta se deseja configurar a extensão para o modelo Ollama selecionado.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Diálogo de confirmação do WebBrain para configurar o modelo Ollama qwen3.5:9b">
  <figcaption>O WebBrain recebe o modelo, a URL do provedor e a janela de contexto do handoff de inicialização do Ollama.</figcaption>
</figure>

Após a confirmação, o WebBrain mostra uma mensagem de sucesso na página.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Mensagem de sucesso da configuração do WebBrain após aceitar o handoff do Ollama">
  <figcaption>A extensão confirma que o modelo Ollama está configurado e pronto.</figcaption>
</figure>

Abra o painel do WebBrain e o provedor ativo agora é `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Painel lateral do WebBrain usando o provedor local Ollama enquanto responde">
  <figcaption>O WebBrain usa o provedor local Ollama pelo painel lateral.</figcaption>
</figure>

E então o modelo responde a partir do seu servidor Ollama local.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Painel lateral do WebBrain mostrando uma resposta do modelo Ollama qwen3.5:9b local">
  <figcaption>Um modelo Ollama local responde dentro do WebBrain após o handoff.</figcaption>
</figure>

## Por que isso importa

Agentes de navegador locais devem ser locais até a última camada. Se você já tem modelos Ollama instalados, o WebBrain não deve fazer você copiar URLs de provedores ou combinar nomes de modelos manualmente. O handoff faz do Ollama o lugar onde você escolhe o modelo e do WebBrain o lugar onde você o usa no navegador.

Este também é um loop open-source melhor: o Ollama atende o modelo, o WebBrain controla o navegador e o usuário mantém as duas partes inspecionáveis e hospedáveis por conta própria.

A implementação atual está no [branch codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Esperamos que ela possa chegar ao Ollama oficial, para que a configuração do WebBrain se torne um caminho normal de `ollama launch webbrain --model ...` para todos.
