---
title: >
  Seu plano Compass agora pode executar um agente de código
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  O WebBrain Companion pode servir uma assinatura Compass para programas no seu computador, então o plano que responde a perguntas no seu navegador agora também é o modelo por trás do DeepSeek Harness. Uma assinatura, um agente de navegador e um agente de código.
excerpt: >
  Uma assinatura Compass significava um assistente dentro do navegador. Agora também significa um modelo para o agente de código na sua máquina — mesmo plano, mesma cota semanal, dois trabalhos.
titleTag: >
  Seu plano Compass agora pode executar um agente de código - Blog do WebBrain
ogTitle: >
  Seu plano Compass agora pode executar um agente de código
ogDescription: >
  O Companion serve o Compass como um modelo compatível com OpenAI em 127.0.0.1, então o DeepSeek Harness pode programar com o plano que você já paga. A integração com o navegador continua funcionando, e ela não precisa mais pagar pelo raciocínio.
twitterTitle: >
  Plano Compass, agente de código incluso
twitterDescription: >
  A mesma cota semanal agora cobre o seu assistente de navegador e o agente na sua máquina. Veja o que isso muda, e o que não muda.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Até agora, uma assinatura Compass significava uma coisa: um assistente dentro do seu navegador. O novo Companion muda isso. Em um plano pago, ele agora pode servir o Compass a programas no seu computador como um modelo comum compatível com OpenAI, o que significa que o plano que você paga também pode ser o modelo por trás de um agente de código. Mesma cota, mesmo plano, um segundo trabalho.
---

Essa é a manchete, e vale dizê-la sem rodeios porque muda a finalidade da assinatura. Antes, o Compass ficava preso à aba: útil enquanto você navegava, ocioso no resto do dia. Serví-lo em loopback faz dele o modelo para tudo o que você executa localmente — e o mais óbvio a executar localmente é um agente de código.

## O que realmente mudou

O WebBrain Companion sempre foi um app de bandeja que coloca suas assinaturas em um endereço local. Desde esta versão, ele pode fazer o mesmo pelo próprio Compass: abra o painel em um plano pago, ative **Servir o WebBrain Compass a apps neste computador**, e `compass` e `compass-max` aparecem em `http://127.0.0.1:8327/v1` ao lado de todo o resto. O interruptor vem desligado por padrão, escuta apenas em loopback, o acesso à rede precisa continuar desligado, e o serviço recusa planos gratuitos para esse tráfego, então é um recurso de plano pago e não uma configuração que qualquer pessoa pode ligar.

Qualquer cliente compatível com OpenAI na máquina pode usá-lo, não apenas este harness: OpenCode, Goose, Kilo Code, Aider e Pi aceitam a mesma URL base e nome de modelo, e [o guia de agentes de código](/docs/coding-agents/) traz as configurações exatas de cada um. O DeepSeek Harness é um deles, e é um agente de código em primeiro lugar: ele planeja, edita arquivos, executa comandos e testes.

## Um plano, dois trabalhos

| Trabalho | Quem faz | O que consome |
| --- | --- | --- |
| Responder perguntas sobre a página em que você está, ler formulários, preenchê-los | Extensão WebBrain, Compass | Sua cota semanal |
| Escrever e alterar código, rodar a suíte, ler o repositório | DeepSeek Harness, mesmo plano | A mesma cota semanal |

Antes, um agente de código significava uma segunda conta: uma chave de API, uma assinatura separada ou um modelo local que você precisava dimensionar e instalar. Agora, o plano que já cobre o seu navegador também cobre o trabalho de código do dia a dia, e o assistente do navegador continua funcionando enquanto você faz isso. Para quem está em cima do muro sobre o plano pago, esse é o argumento: o mesmo dinheiro compra duas superfícies em vez de uma.

O DeepSeek Harness é um bom parceiro para isso porque é pequeno e honesto sobre o que é. Tudo nele é um plugin, inclusive o adaptador de modelo, então apontá-lo para um endpoint local compatível com OpenAI é uma mudança de configuração, não um fork. E o log de sessões mantém cada chamada de ferramenta inspecionável, o que importa quando o modelo está em um plano medido.

## Honestidade sobre a metade de código

Duas coisas são verdadeiras ao mesmo tempo. Ele é genuinamente útil para um dia de trabalho com mudanças pequenas: scripts, uma correção de bug com um teste, a leitura de um repositório desconhecido, ligar dois arquivos, uma refatoração que você consegue descrever em um parágrafo. Não é um modelo de código de fronteira, e não vai carregar uma grande mudança multiarquivo como uma assinatura de código dedicada faz. Se a maior parte do seu trabalho parece o segundo tipo, mantenha o harness apontado para um modelo mais forte e use o Compass para o que o Compass faz bem.

A cota também é compartilhada, não dobrada. O Compass pago é medido por semana, e um agente de código reenvia seu contexto a cada turno, então uma sessão longa gasta o mesmo pote de onde também sai a sua navegação. Acompanhe o medidor no painel; o 402 da extensão é o serviço dizendo que a semana acabou, não um palpite local.

O uso justo continua valendo, e ele é redigido contra o uso automatizado de volume invulgarmente alto. Uma pessoa trabalhando com um agente o dia todo não é o alvo; uma frota de agentes seria.

## A metade do navegador ainda é o truque mais legal

Servir o Compass como modelo é a novidade. A integração mais antiga continua sendo a que as pessoas subestimam: um plugin pequeno, `@webbrain/dsh-local`, registra o servidor MCP do WebBrain como um conjunto de ferramentas stdio local, então o mesmo harness pode controlar o navegador em que você já está conectado.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Pareie uma vez em **Configurações → Bridge → DeepSeek Harness** com a chave que `npx -y @webbrain/mcp-server@0.1.2 pairing-key` imprime e peça ao harness para chamar `mcp__webbrain__webbrain_connection`. Seis ferramentas aparecem; nenhuma delas é um clique bruto, porque o portão de permissão da extensão e o botão de parada continuam no circuito. O WebBrain executa o trabalho na página com o Compass, o harness lê o resultado, e as duas metades param de pagar duas vezes pela mesma página.

## Cinco hábitos que esticam a cota

1. **Extraia uma vez, raciocine no harness.** Peça `webbrain_extract` com um schema e depois compare e resuma no harness. Refazer uma passada do navegador para cada follow-up é o hábito caro.
2. **Dê nome à aba.** Passe `tab_id` para que uma execução não procure, adivinhe e releia a página errada.
3. **Não fique bloqueado em trabalhos longos.** Comece com `wait: false`, continue trabalhando e consulte `webbrain_status`.
4. **Pare cedo.** `webbrain_abort` é mais barato do que mais cinco cliques confusos.
5. **Responda você mesmo à pergunta.** Quando uma execução retornar `needs_user_input`, repasse-a e responda com `webbrain_respond`; o token mais barato é uma frase humana.

## O que ainda está áspero

O DeepSeek Harness é uma prévia para desenvolvedores e diz isso em letras maiúsculas: as versões quebram compatibilidade, e o próprio documento de segurança dele é franco ao dizer que ainda não foi auditado. O que quebra depois de uma atualização é o cabeamento, não o modelo — fixe a versão do plugin, mantenha a política de aprovação em `ask` e re-verifique `webbrain_connection` antes de confiar em um trabalho agendado.

A extensão também mantém exatamente um socket de ponte de saída: WebBrain Cloud na `17373`, MCP na `17374`, o plugin LM Studio na `17375`. Aponte-a para o harness e os outros dois ficam mudos até você voltar. E uma assinatura Compass está vinculada a um id de dispositivo, então reinstale a extensão ou troque de máquina e você estará reconectando um plano pago.

## Experimente em dez minutos

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Depois peça ao harness algo que precise das duas metades: "leia as issues abertas no meu repositório, reproduza a do botão de exportação e escreva um teste que falha." O harness planeja e programa com o Compass, o WebBrain lê a página com o mesmo plano, e nenhuma metade paga uma segunda conta para fazer isso.

A configuração completa, as opções de modelo, as salvaguardas e uma tabela de solução de problemas estão no guia: [DeepSeek Harness com WebBrain](/docs/deepseek-harness/).

Tags: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
