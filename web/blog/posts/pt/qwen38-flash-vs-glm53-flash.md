---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: o nível multimodal econômico acabou de ser reiniciado
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Testamos o Qwen3.8 Flash e o GLM-5.3 Flash em 400 casos de agente de navegador do WebBrain. Ambos são enormes MoEs multimodais com caminhos ativos pequenos, contexto de um milhão de tokens e preços de tabela quase idênticos. O Qwen vence em visão; o GLM vence em custo durante um desconto temporário de lançamento.
excerpt: >
  O Qwen3.8 Flash atinge 79 aprovações rigorosas de visão e uma mediana de planejador de 2.55 segundos. O GLM-5.3 Flash fica com 76 aprovações de visão, segue a primeira rota canônica com mais frequência e custa metade apenas enquanto sua promoção de lançamento de 50% durar.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark de navegador - Blog do WebBrain
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 testes de agente de navegador
ogDescription: >
  Dois novos MoEs multimodais, 400 casos do WebBrain, zero erros finais. O Qwen vence em qualidade de visão e velocidade de texto; o GLM vence em custo promocional e latência de visão.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: o nível econômico acabou de ser reiniciado
twitterDescription: >
  Qwen: 79/100 de visão e mediana de planejador de 2.55s. GLM: 76/100 de visão e uma vantagem temporária de preço de 50%. Arquitetura, preços e resultados completos do WebBrain.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Dois lançamentos chegando em questão de horas fizeram a antiga lista de multimodais econômicos parecer antiquada.** O Qwen3.8 Flash e o GLM-5.3 Flash não são modelos pequenos. São sistemas esparsos enormes que executam apenas uma pequena fração de seus pesos para cada token, aceitam texto, imagens e vídeo, e expõem janelas de contexto de aproximadamente um milhão de tokens. No OpenRouter, seus preços normais por token são quase idênticos. Enviamos ambos pela suíte de planejador de texto de 100 casos do WebBrain e pela suíte de visão de produção de 100 casos: **400 resultados finais de casos, zero erros**. O Qwen venceu em qualidade de visão e velocidade de texto. O GLM seguiu nossa dica de primeira ação canônica com mais frequência, respondeu a capturas de tela mais rápido e foi mais barato apenas porque seu preço de lançamento está temporariamente cortado pela metade.
---

## O veredito curto

Estes são ambos backends de modelo único confiáveis para um agente de navegador. Nenhum se comporta como um checkpoint de pechincha.

| Modelo | Planejador de texto | Visão de navegador | Melhor razão para escolhê-lo |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 chamadas de ferramenta + 3 respostas de prosa terminal; mediana de 2.55s | **79 aprovações rigorosas**, **94.8%** de rubrica média | Melhor visão geral e planejamento de texto muito mais rápido |
| **GLM-5.3 Flash** | **100 chamadas de ferramenta**; mais primeiras rotas canônicas | 76 aprovações rigorosas, 93.8% de rubrica média; **mediana de 5.49s** | Capturas de tela mais rápidas e preço promocional excepcional |

A palavra importante no preço é **promocional**. Em 27 de agosto de 2026, o [OpenRouter listou o GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) a **$0.075 por milhão de tokens de entrada e $0.25 por milhão de tokens de saída**. Isso é um desconto temporário de 50% programado até 9 de setembro de 2026. Seu preço de tabela pretendido é $0.15/$0.50, quase o mesmo que o [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) a $0.16/$0.47.

Então o GLM não é fundamentalmente um modelo de meio preço ao lado do Qwen. É um modelo de preço semelhante usando atualmente uma etiqueta de lançamento de meio preço.

## Duas maneiras diferentes de tornar um modelo gigante barato

“Flash” antes implicava um checkpoint denso pequeno ou um irmão destilado agressivamente. Estes dois lançamentos tomam uma rota mais interessante: manter um grande pool de capacidade e depois tornar a computação ativa por token muito menor.

| Modelo | Arquitetura de linguagem divulgada | Ativo por token | Camadas | Projeto de contexto longo | Contexto OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | Modelo principal de 125B, mais embeddings n-gram de 51B e um cabeçalho de predição multi-token de 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE esparso de 320B | **18B** | 45 | attention linear + attention esparso + IndexPool | 1,310,720 anunciado; a rota do provedor chega perto de 1M |

Esses totais exigem contexto. “6B ativo” não significa que o Qwen seja um download de 6B, e “18B ativo” não faz do GLM um checkpoint de tamanho de consumo de 18B. Os pesos ainda são grandes. O que se torna pequeno é o **caminho quente**: os parâmetros e o trabalho de attention tocados ao gerar cada token. É isso que torna a inferência hospedada barata e o que torna a implantação local não convencional—descarregar a capacidade fria mantendo o caminho ativo rápido—interessante.

### Qwen: 6B ativo, com a memória movida para fora do caminho quente

A rota de produção `qwen/qwen3.8-flash` baseia-se no lançamento aberto [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), com recursos de produção como um contexto padrão de 1M e ferramentas integradas. A Qwen chama o Flash-Next de uma prévia antecipada da arquitetura por trás do Qwen4.

Suas 48 camadas repetem um padrão 3:1: três camadas Gated DeltaNet seguidas por uma camada Qwen Sparse Attention, com blocos MoE após ambas. O DeltaNet comprime o histórico corrente em um estado de tamanho fixo; o attention esparso recupera periodicamente informações precisas do contexto mais amplo. Apenas 6B dos 125B parâmetros do modelo principal são ativados por token.

A ideia mais estranha é a **tabela de embeddings n-gram adicional de 51B de parâmetros**. A Qwen armazena padrões úteis de frases curtas em uma grande estrutura de busca que é barata de indexar e mais fácil de descarregar do que a computação transformer normal. A capacidade cresce sem forçar cada parâmetro pelo acelerador em cada token. Este não é um modelo pequeno. É um modelo grande projetado para que a maior parte de seu tamanho fique computacionalmente silenciosa.

### GLM: um caminho ativo maior, mas metade das camadas de seu ancestral

O [GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) é o primeiro modelo nativamente multimodal da família GLM-5. Ele tem 320B parâmetros totais, 18B ativos por token e 45 camadas. A Z.ai compara isso com os 355B totais, 32B ativos e 92 camadas do GLM-4.5: capacidade armazenada semelhante, quase metade dos parâmetros ativos e aproximadamente metade da profundidade.

O GLM também mistura attention linear e esparso. O attention linear mantém o estado local de forma barata; o attention esparso busca para trás o contexto global. O IndexPool reduz a própria memória e latência do indexador esparso agrupando suas chaves, enquanto as Manifold-Constrained Hyper-Connections alargam o caminho residual sem pagar a penalidade usual de escalonamento. A [Z.ai relata](https://z.ai/blog/glm-5.3-flash) 3× menos computação de attention e um cache KV médio 4.4× menor que o GLM-5.3 completo.

Ambas as arquiteturas chegam à mesma proposta de produto: manter capacidade total suficiente para codificação moderna, agentes e trabalho visual, mas parar de pagar preços de modelo denso para usá-la.

## Preços do OpenRouter: quase iguais após a liquidação

O OpenRouter precifica por milhão de tokens em 27 de agosto:

| Modelo | Entrada agora | Saída agora | Leitura de cache agora | Entrada normal/de tabela | Saída normal/de tabela |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

A preço de tabela, a entrada do GLM é seis por cento mais barata e a saída é seis por cento mais cara. Para a maioria das cargas de trabalho reais, essa é a mesma faixa de preço. A atual lacuna de dois para um é uma promoção de lançamento, não uma lei arquitetural; decisões de orçamento tomadas a partir da coluna com desconto devem incluir uma data de validade.

Nossas execuções também mostram por que as taxas de tabela não são a conta inteira. Ambas as execuções de texto relataram mais de 2.4M tokens de prompt em cache porque o prompt de sistema e os esquemas de ferramentas do WebBrain se repetem. O Qwen emitiu menos tokens de conclusão de planejador de texto, enquanto as duas execuções de visão emitiram quase exatamente o mesmo número. A mistura exata de carga de trabalho decide qual preço de tabela quase idêntico é mais barato.

## O que executamos

Ambos os IDs de modelo foram servidos pela mesma conta do OpenRouter em 27 de agosto de 2026.

A **execução LLM regular** usou o corpus de primeira ação do Chrome de 100 casos do WebBrain no nível Full: prompts Act/Ask atuais, esquemas de ferramentas nativos compatíveis com OpenAI, temperatura 0.15 e nenhuma substituição de esforço de raciocínio. Ela captura uma resposta e não executa a ferramenta. O `idealFirstToolCall` canônico é uma dica de roteamento determinística, não uma nota de sucesso ponta a ponta completa; um modelo que lê com segurança a árvore de acessibilidade antes de clicar pode perder a dica e ainda concluir a tarefa ao vivo corretamente.

A **execução de visão** usou as 100 capturas de tela do navegador do WebBrain e o contrato exato de visão de produção: o prompt enviado de seis seções, temperatura 0, máximo de 800 tokens, verificações de fatos ponderadas e bloqueio de fatos críticos. Uma aprovação rigorosa exige tanto evidência ponderada suficiente quanto todos os fatos críticos.

Duas solicitações de texto do Qwen e duas solicitações de visão do Qwen atingiram limites de taxa 429 temporários a montante. Todas as quatro tiveram sucesso na retentativa. Cada arquivo de caso final está completo, e nenhuma chave de API foi armazenada nos resultados.

Não incluímos a suíte separada de recuperação multi-turno de 100 casos nesta passada.

## Visão: o Qwen vence por três, o GLM vence o relógio

| Modelo | Aprovações rigorosas | Rubrica média | Mediana | p95 | Tokens de saída | Custo observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 list |

A vantagem de qualidade do Qwen é real, mas estreita: três aprovações rigorosas e pouco menos de um ponto de rubrica. A vantagem de latência do GLM é maior. Ele respondeu a uma captura de tela cerca de três segundos mais cedo na mediana e manteve seu p95 abaixo da mediana do Qwen mais meio segundo.

A curva de dificuldade mostra de onde vem a diferença de três aprovações:

| Faixa de dificuldade | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Fácil | 70% | **80%** |
| Básico | **85%** | 70% |
| Intermediário | 85% | 85% |
| Avançado | 80% | 80% |
| Desafiador | **75%** | 65% |

O Qwen é mais forte na ponta difícil e muito melhor em telas de autenticação: 5/5 aprovações rigorosas contra 2/5 do GLM. O GLM vence em compreensão de fotos 5/5 a 4/5, OCR multilíngue 3/5 a 2/5 e resultados de busca 5/5 a 4/5.

A sobreposição deles é reveladora. Ambos passam em 72 casos. O Qwen sozinho passa sete; o GLM sozinho passa quatro; ambos falham em 17. Os pontos cegos compartilhados são os mesmos que sobreviveram a várias gerações de modelos: **ambos marcam 0/5 em sobreposições modais e 1/5 em validação de formulários**. Mais parâmetros e attention mais novo não corrigem automaticamente um pequeno erro inline associado ao campo errado ou um diálogo cujo bloqueador precisa ser descrito com precisão.

## Planejamento de texto: o Qwen é mais rápido, o GLM segue a dica com mais frequência

| Modelo | Chamadas de ferramenta | Nome ideal ou resposta terminal | Ideal exato | Árvore primeiro | Mediana | p95 | Custo observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 list |
| **Qwen3.8 Flash** | 97 + 3 terminal prose | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

As três respostas de prosa do Qwen foram perguntas de conhecimento em que a ação terminal esperada era `done`; tratá-las como respostas terminais aceitáveis dá a ele 36 resultados ideal-nome-ou-terminal. O GLM emite uma ferramenta estruturada em cada caso e chega a 41 nomes de ferramentas canônicos.

Os baixos totais exatos exigem o mesmo cuidado de todo artigo de primeira ação que publicamos. Muitas faltas são diferenças inofensivas de argumentos, como uma barra final, um limite de leitura explícito ou uma codificação de URL equivalente. Mais importante, ambos os modelos muitas vezes escolhem `get_accessibility_tree` onde a dica determinística espera um clique imediato. O GLM faz isso 48 vezes e o Qwen 54 vezes. Em um loop de navegador ao vivo, ler antes de agir é frequentemente prudente; esta bancada mede a conformidade de despacho, não a conclusão final da tarefa.

A distinção operacional mais clara é a velocidade. A mediana de 2.55 segundos do Qwen é excelente para um modelo multimodal de 6B ativos carregando todo o prompt e conjunto de ferramentas do WebBrain. O GLM é mais que duas vezes mais lento em texto, embora seja substancialmente mais rápido na rota de captura de tela que testamos. Agendamento de provedor, pré-processamento de visão, comportamento de cache e arquitetura do modelo contribuem; “Flash” não é uma classe universal de latência.

## A antiga lista de Qwen econômicos está obsoleta

Cinco dias atrás, nossa [comparação de orçamento de seis modelos Qwen](/blog/qwen-budget-vision-openrouter) terminou com o Qwen3-VL-32B Instruct em 69 aprovações rigorosas e o Qwen3-VL-30B-A3B Instruct em 68. Eram bons resultados. Eles já foram superados por dois modelos de propósito geral que também lidam com planejamento de texto sério, contexto de um milhão de tokens, entrada de imagem e entrada de vídeo.

| Modelo | Aprovações de visão | Rubrica média | Latência média | Custo / 100 casos de visão |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 list |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Ao preço promocional atual do GLM, o modelo mais novo 320B-A18B é **mais barato por token do que toda rota Qwen naquela antiga tabela de orçamento**, ao mesmo tempo que supera sua melhor pontuação de aprovações rigorosas por sete. O Qwen3.8 Flash custa cerca de dois centavos a mais por 100 capturas de tela do que os antigos especialistas instruct, mas compra dez aprovações extras sobre o líder 32B e substitui uma decisão de compra apenas de visão por um generalista multimodal moderno.

Não há mais uma boa razão para recorrer primeiro às rotas Qwen3-VL econômicas arcaicas no OpenRouter. As exceções são estreitas e mensuráveis: o Qwen3-VL-30B-A3B continua sendo o vencedor de latência em 2.2 segundos, e o Qwen3-VL-32B continua sendo a opção absoluta de dois centavos. Se esses últimos milissegundos ou centavos são a restrição vinculante, mantenha-os. Para uma nova implantação geral de agente de navegador, a geração Flash atual oferece uma superfície de capacidade maior e visão materialmente melhor sem sair do nível econômico.

## Qual deles você deve chamar?

- **Melhor padrão hospedado único:** Qwen3.8 Flash. Ele vence na qualidade de visão rigorosa, tem o piso mais forte de casos desafiadores e sua mediana de planejador de texto é menos que a metade da do GLM.
- **Melhor valor durante a promoção de lançamento:** GLM-5.3 Flash. Está um pouco atrás na qualidade de visão, mas é mais rápido em capturas de tela, emite uma ferramenta em cada caso de planejador e atualmente custa metade de sua taxa de tabela pretendida.
- **Melhor escolha após a promoção:** trate-os como quase iguais no preço por token. Escolha o Qwen pela taxa de acerto de visão e latência de texto; escolha o GLM pela latência de captura de tela e conformidade um pouco melhor de primeira rota canônica.
- **Melhor configuração dividida do WebBrain hoje:** o Qwen é o planejador de texto mais rápido; o GLM é a subchamada de visão mais rápida. O WebBrain pode configurar esses papéis separadamente se a latência importar mais do que usar um único ID de modelo em todos os lugares.

A lição maior é arquitetural. A métrica útil de modelo pequeno não é mais o número no nome do modelo. O Qwen carrega bem mais de cem bilhões de parâmetros do modelo principal enquanto ativa seis bilhões. O GLM armazena 320 bilhões enquanto ativa dezoito. Ambos podem ser muito mais capazes do que os checkpoints econômicos de 8B e 30B de ontem sem fazer cada token gerado atravessar o modelo inteiro.

O nível econômico não ficou apenas um pouco melhor. Ficou muito maior, muito mais moderno e—no caso temporário do GLM—até mais barato.

## Resultados brutos

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

A bancada de benchmark, as capturas de tela, as rubricas e os arquivos de resultados ficam em [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) e [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain
