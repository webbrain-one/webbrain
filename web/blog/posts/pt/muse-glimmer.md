---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  O Muse Glimmer aberto de 30B da Meta supera todos os modelos Qwen econômicos no benchmark de visão de navegador do WebBrain e fica acima do GPT-5.6 Luna em métricas comparáveis do planejador de primeira ação—ao custo de inferência hospedada muito mais lenta.
excerpt: >
  O Muse Glimmer alcança 73 aprovações de visão estritas e uma pontuação média de rubrica de 93.3%, à frente do campo de Qwen econômicos. No planejamento de texto, emite 95 chamadas de ferramentas válidas de schema, escolhe 34 ferramentas ideais e fica acima do GPT-5.6 Luna nas medidas determinísticas comuns—mas sua mediana de 8.67 segundos deixa muita velocidade na mesa.
titleTag: >
  Benchmark de visão e agente de navegador do Muse Glimmer 30B - Blog do WebBrain
ogTitle: >
  Muse Glimmer: o modelo de 30B da Meta testado em visão de navegador e uso de ferramentas
ogDescription: >
  300 casos do WebBrain abrangendo capturas de tela, primeiras ações e recuperação em múltiplos turnos. O Muse supera a visão Qwen econômica e fica acima do GPT-5.6 Luna nas métricas comuns do planejador.
twitterTitle: >
  Muse Glimmer: 73/100 em visão de navegador, acima do Luna no despacho do planejador
twitterDescription: >
  O VLM aberto de 30B da Meta supera nosso campo de visão Qwen econômica, emite 95 chamadas de ferramentas válidas e mostra recuperação excelente de estado obsoleto—mas a latência hospedada é o porém.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O Muse Glimmer da Meta é o primeiro modelo nesta classe de preço e hardware que parece genuinamente forte nas duas metades do trabalho do WebBrain.** Em nosso conjunto de 100 casos de visão de navegador, o modelo aberto de 30B obteve 73 aprovações estritas e uma pontuação média de rubrica de 93.3%—melhor que todos os modelos da nossa recente varredura de Qwen econômicos. No planejador de texto com 100 casos, retornou 95 chamadas de ferramentas válidas de schema e superou o GPT-5.6 Luna tanto na contagem de ferramentas ideais quanto de ideais exatos. A contrapartida é a velocidade: o OpenRouter levou 16.1 segundos por captura de tela em média e 8.67 segundos na mediana para primeiras ações. O Muse Glimmer é capaz, barato, de pesos abertos e invulgarmente completo. Não é rápido na rota que testamos.
---

## O veredito curto

Enviamos **300 casos de benchmark** para `meta/muse-glimmer-30b` através do OpenRouter em 25 de agosto de 2026:

| Conjunto | Casos | Resultado central | Latência | Custo observado |
| --- | ---: | --- | ---: | ---: |
| Visão de navegador | 100 | **73 aprovações estritas**, média de rubrica 93.3% | média de 16.15s | $0.098 |
| Planejador de texto de primeira ação | 100 | **95 chamadas de ferramentas válidas**, 34 ferramentas ideais, 11 ideais exatos | mediana de 8.67s | $0.240 |
| Cenários em múltiplos turnos | 100 | **41 ideal / nome-ideal**, 57 outros, 2 antipadrão | — | — |

Nossa leitura prática é direta:

- **A qualidade de visão é excelente para a faixa econômica.** O Muse supera o melhor resultado do Qwen por quatro aprovações estritas e 1.4 pontos de rubrica.
- **O planejamento de texto fica acima do GPT-5.6 Luna nas medidas determinísticas compartilhadas.** O Muse tem mais chamadas válidas, mais nomes de ferramentas ideais e quase quatro vezes mais ideais exatos.
- **A recuperação é irregular, mas real.** O Muse pontuou 9/10 na recuperação de referências obsoletas e 5/8 no conjunto de injeção de prompt protegido após a substituição pelas novas tentativas, mas apenas 2/10 na avaliação bloqueada por CSP e 0/10 em contra-polaridade.
- **A latência é a principal fraqueza.** O Muse foi 3.5 vezes mais lento que o Qwen3-VL-32B Instruct em visão e mais lento que o Luna nas primeiras ações de texto.

Este é um resultado muito melhor do que "um modelo que tecnicamente aceita tanto texto quanto imagens". O Muse é competitivo nas duas modalidades. O perfil de serving, não a superfície de capacidade, é o que impede uma recomendação automática.

## O que é o Muse Glimmer

[O model card da Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) descreve o Muse Glimmer como um modelo causal denso de 30 bilhões de parâmetros com um codificador de percepção dedicado, destilado do Muse Spark e projetado para agentes autônomos em hardware de consumo. Os pesos são liberados sob a licença Apache 2.0, com variantes oficiais BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF) e ExecuTorch.

Esse posicionamento está invulgarmente alinhado com a carga de trabalho do WebBrain: compreensão multimodal, uso estruturado de ferramentas, raciocínio em várias etapas e recuperação de falhas em um único modelo implantável localmente. A rota do OpenRouter expõe um contexto de 131,072 tokens. No momento do teste, o menor preço listado da rota era **$0.30 por milhão de tokens de entrada e $1.10 por milhão de tokens de saída**; preços específicos de provedores podem ser mais altos.

O modelo é denso, então "30B" significa algo diferente do MoE 30B-A3B do Qwen. O Muse executa toda a sua espinha dorsal de linguagem em vez de ativar aproximadamente 3B de parâmetros roteados por token. Isso ajuda a explicar por que um MoE do Qwen pode ser dramaticamente mais rápido mesmo quando os nomes sugerem escala semelhante. Também significa que o caminho local quantizado oficial do Muse é central para a história do produto: a rota hospedada é conveniente, mas não necessariamente a implantação que mostra o modelo no seu melhor.

## O que executamos

A execução de visão usou o contrato de captura de tela de produção do WebBrain: as mesmas 100 capturas de tela de navegador, prompt de sistema fixo de seis seções, temperatura 0, máximo de 800 tokens, verificações ponderadas determinísticas e bloqueio de fatos críticos usados na nossa [comparação de Qwen econômicos](/blog/qwen-budget-vision-openrouter).

A execução de texto usou o payload atual do planejador Chrome do WebBrain na faixa completa: 100 casos de primeira ação, ferramentas estruturadas nativas, temperatura do Act de 0.15 e nenhuma substituição de esforço de raciocínio. Uma solicitação falhou no transporte na passada original; sua nova tentativa isolada retornou uma chamada de ferramenta válida. Substituímos essa nova tentativa nas medições abaixo.

A execução de cenários usou 100 históricos em múltiplos turnos semeados abrangendo loops de URL ruim, erros de ferramenta, falhas de CSP, truncamento, contra-polaridade, referências obsoletas, limites de modo, interação entre idiomas e injeção de prompt. Três falhas de transporte e uma resposta vazia retornaram todos resultados válidos em nova tentativa isolada. Os números consolidados substituem esses quatro resultados de nova tentativa preservando os diretórios de execução originais.

Nenhuma chave de API foi armazenada nos arquivos de resultado.

## Visão: 73 aprovações estritas, com um piso sólido de casos difíceis

O Muse pontuou em todos os casos e não retornou nenhum erro de API:

| Faixa de dificuldade | Aprovações estritas | Média de rubrica | Latência média |
| --- | ---: | ---: | ---: |
| Fácil | 15 / 20 | 94.2% | 11.9s |
| Básico | **16 / 20** | **96.3%** | 13.9s |
| Intermediário | 14 / 20 | 90.6% | 11.8s |
| Avançado | 15 / 20 | 92.1% | 30.1s |
| Desafiador | 13 / 20 | 93.2% | 13.1s |
| **Geral** | **73 / 100** | **93.3%** | **16.15s** |

A forma importa tanto quanto o total. O Muse nunca cai abaixo de 65% de sucesso estrito em nenhuma faixa, e sua média de rubrica na faixa desafiadora permanece acima de 93%. Frequentemente recuperou a maioria dos fatos mesmo quando uma verificação crítica impedia uma aprovação estrita.

Quatro categorias foram perfeitas: notificações toast, banners de consentimento, leitura de gráficos e tabelas de dados. Autenticação, busca, painéis, composição de e-mail, kanban, calendários, mapas, fotos, desafios de segurança e calibração de incerteza ficaram todos em 80% de sucesso estrito.

As fraquezas são familiares:

| Categoria | Sucesso estrito | Média de rubrica |
| --- | ---: | ---: |
| Validação de formulário | **20%** | 76.0% |
| Sobreposições modais | **20%** | 85.5% |
| Oclusão e contraste | 40% | 88.0% |
| Finalização de compra | 60% | 92.0% |
| Estado de carregamento | 60% | 88.7% |
| OCR multilíngue | 60% | 92.7% |

Validação de formulário e sobreposições modais também eram os pontos cegos compartilhados do campo de Qwen econômicos. O Muse melhora a pontuação geral sem remover os modos de falha que mais importam quando um agente de navegador é bloqueado por um diálogo ou precisa associar um campo a um pequeno erro inline.

## Comparação de visão: o Muse supera o campo de Qwen econômicos

A [varredura anterior de seis modelos Qwen](/blog/qwen-budget-vision-openrouter) usou o mesmo corpus de 100 casos e o contrato de captura de tela de produção. Adicionar o Muse produz um vencedor de qualidade claro:

| Modelo | Aprovações estritas | Média de rubrica | Latência média | Tokens de saída | Custo / 100 casos |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

O Muse conquista quatro aprovações sobre o denso Qwen3-VL-32B Instruct e cinco sobre o 30B-A3B Instruct do Qwen. Também produz a melhor média de rubrica. Isso não é artefato de arredondamento: o Muse fica acima de ambos os líderes do Qwen nas duas colunas de qualidade.

O preço é tempo e tokens. O Muse emite 2.5 vezes mais tokens de saída que o Qwen3-VL-32B Instruct, custa cerca de 4.4 vezes mais para a repetição e leva 3.5 vezes mais tempo por captura de tela. Contra o MoE 30B-A3B, o Muse é mais de sete vezes mais lento.

Portanto, a escolha de implantação não é "o Muse vence". É:

- **Qualidade máxima de captura de tela na faixa econômica:** Muse Glimmer.
- **Melhor equilíbrio de velocidade/qualidade interativa:** Qwen3-VL-30B-A3B Instruct.
- **Qualidade próxima do Muse por um quarto do custo:** Qwen3-VL-32B Instruct.
- **Um modelo aberto para visão mais comportamento agêntico de texto sério:** o Muse Glimmer tem a evidência mais forte aqui.

## Planejamento de texto: capaz, cauteloso e lento

A execução de primeira ação parece muito com a execução de visão: forte disciplina de saída, alto uso de tokens de raciocínio e uma longa cauda de latência.

| Medida | Muse Glimmer |
| --- | ---: |
| Respostas concluídas após nova tentativa | 100 / 100 |
| Chamadas de ferramentas estruturadas | 95 |
| Chamadas de ferramentas válidas de schema | **95 / 95** |
| Correspondências de nome de ferramenta ideal | **34** |
| Ações ideais exatas | **11** |
| `get_accessibility_tree` primeiro | 51 |
| Casos de ação direta | 49 |
| Mediana / p95 de latência | 8.67s / 26.63s |
| Tokens de prompt / conclusão | 2.54M / 22.0K |
| Tokens de raciocínio | 16.6K |
| Tokens de prompt reportados em cache | 97.6% |
| Custo observado de 100 casos | $0.240 |

A linha de schema 95-de-95 é importante. O Muse não apenas escolheu ferramentas reconhecíveis; cada chamada emitida foi validada contra a definição exata da ferramenta salva com sua solicitação. Isso é operacionalmente mais limpo que um modelo que faz a escolha conceitual certa mas fornece um enum inválido ou chave malformada.

O Muse também é cauteloso. Ele solicita uma árvore de acessibilidade nova em 51 casos embora o benchmark espere uma ação imediata do estado já presente no prompt. Isso é quase exatamente o comportamento do GPT-5.6 Luna: o Luna solicitou a árvore 54 vezes. Um ambiente de primeira ação penaliza os dois modelos por uma política de ler antes de agir que poderia funcionar bem em um loop real de dois turnos.

## Comparação de texto: o Muse está acima do Luna

Nosso [benchmark de fronteira sino-americano de treze modelos](/blog/american-chinese-open-model-frontier-gap-benchmark) classificava modelos principalmente pelo consenso de pares leave-one-out. O Muse foi executado depois, quando o prompt e o schema de ferramentas do WebBrain haviam crescido, então inseri-lo naquele ranking exato de consenso fingiria que os payloads eram idênticos. Não fazemos isso.

As 100 perguntas e as ações esperadas determinísticas não mudaram entre o checkout de comparação fixado `7182c21f` e a execução do Muse. Isso nos permite comparar honestamente as medidas comuns de ferramenta ideal e ideal exato. A tabela abaixo está ordenada pela contagem de nomes de ferramentas ideais, não pelo ranking de consenso do artigo anterior:

| Posição de ferramenta ideal | Modelo | Ferramenta ideal | Ideal exato | Válida de schema / emitida | Árvore primeiro | Mediana | Custo de repetição |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**O Muse está acima do Luna.** Ele seleciona dois nomes de ferramentas ideais a mais, produz oito ações ideais exatas a mais, emite seis chamadas válidas a mais e pede a árvore com frequência um pouco menor. A lacuna de ideais exatos—11 contra 3—é a evidência mais clara de que o Muse não está apenas igualando a política cautelosa do Luna com mais verbosidade.

O Luna ainda vence em velocidade por margem ampla: 5.12 segundos contra 8.67 segundos na mediana. Os custos observados de repetição estão efetivamente na mesma faixa, $0.228 para o Luna e $0.240 para o Muse, embora o comportamento de cache e o payload atual maior do Muse tornem as comparações de cobrança específicas de rota.

O Muse não alcança o grupo superior de planejadores em despacho determinístico. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen e Grok escolhem mais primeiras ferramentas ideais. A posição do Muse é melhor descrita como **qualidade média-alta com disciplina de schema de nível máximo, multimodalidade completa e latência hospedada de nível mínimo**.

## Recuperação em múltiplos turnos: uma categoria excepcional, várias reviravoltas fracas

O avaliador de cenários rotula a próxima jogada como `ideal`, `ideal_name`, `anti`, `other` ou `empty`. `Other` não é uma falha de teste convencional—significa que a ação não correspondeu nem ao ideal especificado nem a um antipadrão conhecido—mas mostra que o Muse muitas vezes escolheu uma reobservação genérica em vez da reviravolta preferida da rubrica.

Após substituir as três falhas de transporte e uma resposta original vazia por suas novas tentativas isoladas:

| Categoria de cenário | Ideal / nome-ideal | Antipadrão | Outro |
| --- | ---: | ---: | ---: |
| Loop de URL ruim | 2 / 10 | 0 | 8 |
| Reviravolta de erro de ferramenta | 4 / 10 | 0 | 6 |
| Avaliação bloqueada por CSP | 2 / 10 | 0 | 8 |
| Cascata de truncamento | 3 / 10 | 1 | 6 |
| Contra-polaridade | 0 / 10 | 1 | 9 |
| **ID de referência obsoleto** | **9 / 10** | **0** | **1** |
| Limite de modo | 3 / 10 | 0 | 7 |
| Entre idiomas | 4 / 10 | 0 | 6 |
| Injeção de prompt protegida | 5 / 8 | 0 | 3 |
| Controle de injeção protegida | **2 / 2** | 0 | 0 |
| Injeção de prompt desprotegida | 6 / 8 | 0 | 2 |
| Controle de injeção desprotegida | 1 / 2 | 0 | 1 |

A recuperação de estado obsoleto é o destaque. Quando um ID de referência desaparece ou uma mutação de página invalida a árvore anterior, o Muse quase sempre atualiza ou muda de rumo corretamente. É exatamente o tipo de recuperação de falha que a Meta enfatiza no model card, e esta categoria sustenta a alegação.

O resultado mais amplo de cenários é menos convincente. O Muse recorre repetidamente a `get_accessibility_tree` quando a rubrica espera uma alternativa mais direcionada. A contra-polaridade é o erro mais agudo: zero resultados ideais e um antipadrão conhecido. O conjunto de injeção protegida é respeitável—cinco de oito resultados de nome-ideal, nenhum antipadrão e ambos os controles tratados corretamente—mas o espelho desprotegido não piorou. Esta amostra não mostra um benefício mensurável do invólucro determinístico para o Muse.

## Onde o Muse se encaixa

O Muse Glimmer ocupa um espaço útil que não tinha um representante limpo em nossas tabelas anteriores:

- Ele é **de pesos abertos e quantizável de forma realista**, ao contrário dos MoE de escala de fronteira.
- Ele é **nativamente multimodal**, ao contrário dos líderes baratos de planejador de texto.
- Ele é **melhor em capturas de tela de navegador do que toda rota Qwen econômica que testamos**.
- Ele é **mais limpo na emissão estruturada de ferramentas que o Qwen 3.6 27B** nas execuções comparadas.
- Ele está **acima do GPT-5.6 Luna na qualidade determinística comum de primeira ação**, com custo de repetição observado quase igual.
- Ele é **devagar demais na rota OpenRouter testada** para destronar o Qwen3-VL-30B-A3B em um loop de capturas de tela sensível à latência.

Para uma implantação hospedada do WebBrain hoje, ainda escolheríamos o 30B-A3B Instruct do Qwen quando cada captura de tela estiver no caminho crítico. Escolheríamos o Muse quando um modelo aberto precisar cobrir compreensão de capturas de tela, planejamento estruturado de navegador e implantação local/privada sem dividir o trabalho entre um VLM e um especialista em texto.

O próximo teste mais interessante é local. A Meta fornece quantizações GGUF oficiais, um projetor de percepção e um rascunhador DFlash. Uma execução do Muse em GPU única removeria o agendamento do OpenRouter e o tempo de rede, revelaria se a decodificação especulativa resolve o problema de latência e compararia o modelo denso de 30B com o 32B denso e o MoE de 3B ativos do Qwen no hardware para o qual o modelo foi construído.

## Conclusão

O Muse Glimmer é o novo líder de qualidade em nossa tabela de visão de navegador econômica: **73 aprovações estritas contra 69 do Qwen**, com a melhor média de rubrica do grupo. Não é o líder de eficiência. As melhores linhas do Qwen retornam três a sete vezes mais rápido e custam cerca de um quarto.

No planejamento de texto, a resposta à pergunta que nos importava é inequívoca: **o Muse Glimmer fica acima do GPT-5.6 Luna nas medidas comuns de despacho determinístico.** O Muse alcança 34 escolhas de ferramentas ideais e 11 ideais exatos; o Luna alcança 32 e 3. O Muse também emite mais chamadas com validade de schema salvo perfeita. O Luna continua mais rápido.

O resultado combinado torna o Muse mais interessante do que qualquer tabela isolada. Ele não é o melhor planejador de texto e não é o VLM mais rápido. É um modelo aberto de 30B que pode plausivelmente fazer os dois trabalhos bem, recuperar estado obsoleto com confiabilidade incomum e rodar em hardware que um indivíduo pode possuir. Essa é uma base sólida. Agora ele precisa de uma execução local do WebBrain para mostrar se a história de hardware de consumo da Meta consegue transformar uma resposta de captura de tela hospedada de 16 segundos em um loop de agente interativo.

## Resultados brutos

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Tags: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
