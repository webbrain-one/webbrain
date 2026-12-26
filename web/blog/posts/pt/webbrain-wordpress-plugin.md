---
title: >
  WebBrain for Websites: o plugin para WordPress foi lançado
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  O WebBrain for Websites leva o assistente de IA para o seu site WordPress. Veja as instruções de lançamento e instalação, incluindo controles de consentimento do visitante.
excerpt: >
  O assistente de IA para o seu site WordPress chegou. Veja como instalar o ZIP atualizado do plugin e configurar o portão opcional de consentimento do visitante.
titleTag: >
  WebBrain for Websites: o plugin para WordPress foi lançado - Blog do WebBrain
ogTitle: >
  WebBrain for Websites: o plugin para WordPress foi lançado
ogDescription: >
  O WebBrain for Websites coloca um assistente de IA no seu site WordPress. Veja as instruções de lançamento e instalação.
twitterTitle: >
  WebBrain for Websites: o plugin para WordPress foi lançado
twitterDescription: >
  O assistente de IA para o seu site WordPress chegou. Veja as instruções atualizadas de instalação do plugin.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O WebBrain for Websites — o assistente de IA que roda no seu próprio site — agora está disponível como plugin do WordPress.** O plugin original foi lançado em 23 de dezembro. Veja as instruções atualizadas de instalação manual abaixo enquanto a listagem no WordPress.org está em revisão.
---

Primeiro, um esclarecimento sobre o que é isto. Isto **não** é a extensão do navegador. O WebBrain for Websites é o produto que coloca um assistente de IA no *seu* site: seus visitantes fazem perguntas sobre suas páginas, e ele responde a partir do seu conteúdo. O plugin do WordPress é a forma mais simples de adicioná-lo a um site WordPress.

## Instale o plugin atualizado (o ZIP)

A listagem do plugin foi enviada ao diretório do WordPress.org em 23 de dezembro. Enquanto estiver em revisão, use o ZIP atualizado assim que for publicado. Para o portão corrigido de consentimento do visitante, aguarde a versão **1.0.1 ou posterior** em vez de instalar o pacote original 1.0.0:

1. Encontre o lançamento específico para WordPress na [página de releases](https://github.com/webbrain-one/webbrain/releases). Baixe `webbrain-ai-assistant-for-websites-1.0.1.zip` (ou uma versão posterior do plugin WordPress) quando disponível e verifique-o contra o `SHA256SUMS` daquele lançamento. Se a versão corrigida ainda não estiver listada, aguarde a publicação.
2. No painel administrativo do WordPress, acesse **Plugins → Adicionar novo plugin → Enviar plugin**, faça o upload do ZIP e ative-o.
3. Abra **Configurações → WebBrain**, crie seu site em [sites.webbrain.one](https://sites.webbrain.one/dashboard), cole seu Site ID, revise o aviso de processamento hospedado, marque a caixa de consentimento e ative.

Para uma primeira configuração, o modo **Somente perguntas** é o ponto de partida recomendado — o assistente responde a dúvidas sobre suas páginas sem executar nenhuma ação.

## O que o plugin faz

- **Apenas opt-in explícito.** Nenhuma requisição externa acontece antes de você configurar o plugin e dar consentimento no painel admin. Seu site permanece silencioso até você dizer o contrário.
- **Carregador oficial.** Ele carrega `https://sites.webbrain.one/embed.js` por meio das APIs de scripts do WordPress (`data-site-id`, `defer`) — nenhuma tag de script de terceiros inserida por trás dos panos.
- **Segmentação de páginas.** Exiba o assistente em todas as páginas públicas, apenas em posts ou em páginas selecionadas. Por padrão, ele ignora `wp-admin`, login, pré-visualizações, conteúdo privado ou protegido por senha e páginas de checkout e conta do WooCommerce.
- **Ask Button e shortcode.** Um bloco opcional do Gutenberg **WebBrain Ask Button** e um shortcode `[webbrain_ask]` permitem posicionar o assistente exatamente onde você quiser. Nenhum dos dois dispara uma requisição de IA ao carregar a página.
- **Portão de consentimento.** Com o portão opcional de consentimento do visitante ativado na versão 1.0.1 ou posterior, o portão local aguarda uma escolha explícita do visitante ou consentimento afirmativo da WordPress Consent API no modo opt-in antes de carregar o embed. Uma permissão padrão não é consentimento. Limpe os caches de página e script após atualizar; a revogação interrompe o assistente no próximo carregamento da página.
- **Seguro para Multisite.** Isolamento de configurações por site para WordPress Multisite e remoção limpa das configurações do plugin ao desinstalar.

## As ressalvas honestas

- A listagem no WordPress.org foi enviada em 23 de dezembro e a aprovação é separada do lançamento no GitHub. Use o ZIP atualizado somente quando estiver disponível (os passos acima).
- O assistente utiliza **processamento hospedado**: as perguntas dos seus visitantes são processadas pelo serviço WebBrain. É exatamente por isso que a configuração exige que você revise um aviso e dê consentimento explícito antes de ativar qualquer coisa.
- A versão 1.0.0 foi o lançamento original; a 1.0.1 contém o portão opcional de consentimento do visitante corrigido. Se você instalou a 1.0.0, atualize quando o novo ZIP estiver disponível. Se algo quebrar, por favor [abra uma issue](https://github.com/webbrain-one/webbrain/issues).

## Links

- Código-fonte: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Documentação: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Política de Privacidade](https://www.webbrain.one/privacy) · [Termos de Serviço](https://www.webbrain.one/terms)

## Resumo

O WebBrain for Websites leva o assistente de IA para sites WordPress, com opt-in do administrador, portão opcional de consentimento do visitante e isolamento de configurações no Multisite. Confira a página de releases para obter o ZIP corrigido do WordPress (1.0.1 ou posterior) antes de instalar ou atualizar.