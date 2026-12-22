---
title: Apresentando o openfal para geração local de imagens e vídeos
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  O openfal atende modelos de imagem e vídeo em hardware local por meio de uma API no estilo fal, com fila de requisições, um SDK em Python e um Studio baseado no navegador.
excerpt: >
  Um servidor de inferência local para Qwen-Image-2.1, Wan 2.2 e MiniMax H3 com uma API e uma fila que os aplicativos podem usar.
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

**openfal** oferece aos aplicativos uma API local para gerar imagens e vídeos. O projeto surgiu das solicitações por explicações em vídeo no WebBrain. Atender essas solicitações offline exigia uma forma de executar a geração de mídia na mesma máquina do agente de navegador.

## Do prompt ao arquivo

Os aplicativos podem enviar trabalhos por uma API HTTP no estilo fal ou pelo SDK em Python. O servidor retorna um ID de requisição para cada trabalho na fila. Os clientes podem consultar o status (polling) ou assinar eventos enviados pelo servidor (server-sent events) e, em seguida, buscar a imagem ou o vídeo concluído. O Studio baseado no navegador permite que desenvolvedores experimentem os mesmos fluxos de trabalho de forma interativa.

A API abrange geração e edição de imagens com Qwen-Image-2.1, geração de vídeo com Wan 2.2 e fluxos de trabalho selecionados de imagem e vídeo com MiniMax H3. Por padrão, o servidor escuta em localhost. Com os arquivos de modelo e as entradas necessários em disco, a geração pode ser executada offline.

## Como o openfal usa a memória

Inspirado em parte pela abordagem da Strata aos limites de hardware, o openfal pode mover blocos do modelo entre a RAM do sistema e o dispositivo de computação durante a inferência. Isso permite que menos pesos do modelo ocupem a VRAM de uma só vez. Os requisitos de memória variam conforme o modelo e a configuração.

## O que os testes na RTX 5090 mediram

Nos testes publicados em uma RTX 5090, o openfal registrou média de **3.98 segundos** por requisição aquecida (warm) do Qwen-Image-2.1 Turbo em 1344 × 768 e oito passos. O benchmark compara latência e pico de VRAM em quatro cargas de trabalho com ComfyUI e vLLM-Omni. O motor mais rápido variou conforme a carga de trabalho. O relatório registra diferenças nas configurações dos motores e na duração das saídas em vídeo. [Relatório do benchmark na RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Executar o openfal

- [Código-fonte e guia de configuração](https://github.com/webbrain-one/openfal)
- [Site do projeto e início rápido](https://openfal.org/)

O openfal é um projeto independente. O código do servidor tem licença MIT, e os pesos dos modelos mantêm suas licenças upstream.

Ao compartilhar uma execução em uma GPU menor, inclua o modelo da GPU, a VRAM disponível, o checkpoint e as configurações de geração.
