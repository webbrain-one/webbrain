---
title: >
  Inkling torna o retorno americano de pesos abertos genuinamente multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Testamos o Thinking Machines Inkling pelo OpenRouter no benchmark congelado de planejador de navegador com 100 casos do WebBrain e depois verificamos sua compreensão de imagem e áudio.
excerpt: >
  O Inkling produziu 96 chamadas válidas e escolheu a ferramenta ideal 45 vezes, alcançando 73% de alinhamento com o Sonnet. O raciocínio máximo não ajudou—mas a entrada funcional de imagem e áudio torna este lançamento americano de pesos abertos de 975B invulgarmente completo.
titleTag: >
  Benchmark de planejador OpenRouter do Thinking Machines Inkling - Blog do WebBrain
ogTitle: >
  Inkling torna o retorno americano de pesos abertos multimodal
ogDescription: >
  96 chamadas válidas, 45 escolhas de ferramenta ideal, 73% de alinhamento com o Sonnet, além de sondagens bem-sucedidas de imagem e áudio. Nosso teste independente no OpenRouter do Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: planejador congelado, visão e teste de áudio
twitterDescription: >
  96 chamadas válidas, 45 escolhas de ferramenta ideal e 73% de alinhamento com o Sonnet. O raciocínio máximo não melhorou o resultado, mas a amplitude de modalidades do Inkling é a verdadeira história.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  O **Thinking Machines Inkling** é um tipo diferente de lançamento americano de pesos abertos: 975B de parâmetros totais, 41B de parâmetros ativos, uma licença permissiva Apache 2.0 e entrada nativa de texto, imagem e áudio. No lançamento, ele parece ser o maior modelo americano de pesos abertos em contagem total de parâmetros, embora esse rótulo dependa de como "americano" e "aberto" são definidos. Executamos a rota do OpenRouter no benchmark congelado de primeira ação com 100 casos do WebBrain, repetimos com raciocínio máximo e adicionamos pequenas sondagens de imagem e áudio. O resultado não é um novo campeão de pontuação de planejador. É algo mais interessante: um modelo amplo e altamente analisável que geralmente atinge a família certa de ferramentas, lida com as três modalidades de entrada anunciadas e faz o recente renascimento americano de pesos abertos parecer muito menos teórico.
---

## O que a Thinking Machines lançou

[O model card do Inkling](https://thinkingmachines.ai/model-card/inkling/) descreve um modelo esparso de mistura de especialistas com 66 camadas, com **975B de parâmetros totais e 41B de parâmetros ativos**. Cada camada ativa seis dos 256 especialistas roteados mais dois especialistas compartilhados, com um híbrido de atenção local e global.

| Especificação do Inkling | Valor oficial |
| --- | ---: |
| Parâmetros totais / ativos | 975B / 41B |
| Dados de treinamento | 45T tokens |
| Modalidades de entrada | Texto, imagem, áudio |
| Modalidade de saída | Texto |
| Comprimento de contexto oficial | Até 1M tokens |
| Licença | Apache 2.0 |
| Requisito de implantação em BF16 | Pelo menos 2TB de VRAM |
| Requisito de implantação em NVFP4 | Pelo menos 600GB de VRAM |

A mistura de pré-treinamento de 45T tokens também incluiu vídeo, embora a interface lançada aceite texto, imagens e áudio em vez de vídeo. No OpenRouter, a rota disponível expõe **524,288 tokens** de contexto, não a marca de um milhão de tokens completa.

Essa é uma distinção importante em relação a muitos lançamentos abertos recentes. O Inkling não é apenas um modelo de texto com um adaptador de visão no roadmap. [O post de lançamento da Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) e a API ao vivo expõem entrada de imagem e áudio hoje. A saída de áudio não é suportada; o Inkling escuta e responde em texto.

## O perfil oficial de benchmark é amplo

A Thinking Machines diz explicitamente que o Inkling **não é o modelo mais forte em todo benchmark**. Sua aposta é a amplitude: raciocínio, programação, uso do computador, uso de ferramentas, visão, áudio e possibilidade de ajuste fino em um único checkpoint de pesos abertos.

Resultados independentes selecionados do model card oficial:

| Avaliação oficial | Inkling |
| --- | ---: |
| Humanity's Last Exam, texto | 29.7 |
| Humanity's Last Exam, ferramentas | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU áudio | 77.2 |
| VoiceBench | 91.4 |

Esses números são fortes o suficiente para justificar um teste independente de agente, mas não devem ser confundidos com nosso resultado. A Thinking Machines avaliou com `effort=0.99` e `temperature=1.0`; trajetórias de programação podiam usar até 256K tokens. O WebBrain congela um problema de primeira ação muito mais curto e determinístico.

## O que testamos

Usamos o id exato do modelo no OpenRouter:

```text
thinkingmachines/inkling
```

A rota anunciava entrada de texto, imagem e áudio, ferramentas estruturadas, controles de raciocínio e uma janela de contexto de 524,288 tokens. No momento do teste, [o OpenRouter listava](https://openrouter.ai/thinkingmachines/inkling) um provedor por:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

A repetição congelada do WebBrain contém 100 instruções de navegador, 41 ferramentas disponíveis e o mesmo prompt de sistema usado em nossos testes recentes de modelos locais. Todo modelo precisa selecionar sua primeira ação; ele não recebe uma trajetória completa de navegação na qual se recuperar de uma abertura fraca.

Mantivemos os padrões do harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Isso não é, deliberadamente, uma reprodução do scaffold oficial da Thinking Machines. Ele responde a uma pergunta de produto mais estreita: **o modelo hospedado consegue despachar de forma confiável a primeira ação de navegador do WebBrain?**

## Resultado congelado: válido e geralmente na família certa de ferramentas

| Métrica | Raciocínio padrão | Raciocínio máximo |
| --- | ---: | ---: |
| Solicitações concluídas | 100 / 100 | 100 / 100 |
| Erros de API | 0 | 0 |
| Chamadas analisadas | 96 | 95 |
| Chamadas válidas por esquema | 96 | 95 |
| Ação ideal exata | 16 | 18 |
| Nome de ferramenta ideal | **45** | 42 |
| Correspondência de nome de ferramenta com o Sonnet, todos os casos | **73%** | 72% |
| Correspondência com o Sonnet, casos com ferramenta | **75.0%** | 72.8% |
| Latência mediana | 1.27s | **1.23s** |
| Latência P95 | 3.78s | **2.85s** |
| Tempo de parede, concorrência 4 | 38.68s | 38.50s |
| Cobrança observada na conta | $0.282 | $0.307 |

A execução padrão é o melhor resultado. O raciocínio máximo acrescentou duas correspondências exatas, mas perdeu uma chamada analisada, três correspondências de nome de ferramenta ideal, uma correspondência com o Sonnet e 2.2 pontos percentuais no subconjunto que usa ferramentas. Também produziu um outlier pior de 7.84 segundos.

Mais revelador: o uso de raciocínio relatado mal se moveu: aproximadamente 4.55K tokens ao longo da execução padrão e 4.57K com `reasoning_effort=max`. Para essas tarefas curtas de despacho, a configuração de esforço máximo do OpenRouter não induziu uma passada significativamente mais profunda—ou o Inkling simplesmente não precisava de uma. De qualquer forma, **aumentar o pensamento não é uma atualização automática aqui**.

## Por que 45 ferramentas ideais e só 16 ações exatas?

Nossa métrica mais rígida compara a primeira ação inteira, incluindo seus argumentos. O Inkling frequentemente selecionava a ferramenta pretendida ao escolher uma URL, consulta ou forma de argumento diferente. Isso produz um acerto útil de nome de ferramenta sem um acerto de ação exata.

A distribuição padrão do modelo também mostra um viés prático:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Essa é uma prior sensata de agente de navegador. O Inkling inspeciona com frequência a árvore de acessibilidade antes de agir e usa a ferramenta dedicada `clarify` quando uma solicitação é pouco especificada.

Os casos de ambiguidade expõem por que uma única pontuação de manchete não pode contar a história toda. O Inkling escolheu nosso nome de ferramenta ideal em sete dos oito prompts ambíguos, mas correspondeu ao nome de ferramenta histórico do Sonnet em apenas dois. Em vários desses casos, pedir explicitamente ao usuário a informação faltante é um comportamento de produto preferível mesmo quando difere do traço de referência.

Nossa conclusão é, portanto, mais favorável do que os 73% da manchete sozinhos: **o Inkling é altamente despachável**. Seus erros restantes de primeira ação são mais frequentemente desacordos de argumento e política do que sintaxe de ferramenta quebrada.

## Uma verificação de contexto deliberadamente estreita

O usuário nos pediu para não transformar isso em outra corrida ampla de modelos. Por isso incluímos apenas as duas referências locais relevantes: o ThinkingCap, um derivado INT4 do Qwen 3.6 27B, e o Gemma 4 31B QAT.

| Métrica congelada | Inkling via OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Analisadas / válidas | **96 / 96** | 91 / 91 | 95 / 95 |
| Ação ideal exata | 16 | **19** | **19** |
| Nome de ferramenta ideal | **45** | 35 | 37 |
| Correspondência com o Sonnet, todos os casos | 73% | **77%** | **77%** |
| Correspondência com o Sonnet, casos com ferramenta | 75.0% | 76.1% | **78.3%** |
| Latência mediana | 1.27s | 2.25s | **0.55s** |

Esta tabela **não é uma comparação direta**. O Inkling foi uma rota remota gerenciada pelo provedor no OpenRouter com concorrência quatro. ThinkingCap e Gemma rodaram localmente em quantizações diferentes, em níveis de concorrência diferentes, através do vLLM; a execução mais antiga da Gemma também usou o caminho legado de chamada de texto em vez de ferramentas estruturadas nativas.

O aprendizado útil é limitado, mas claro. O Inkling não supera nenhuma das referências locais em alinhamento com o Sonnet ou ações exatas. Ele supera ambas na contagem de chamadas válidas e na seleção de ferramenta ideal. Sua vantagem não é uma varredura limpa de benchmark—é um despacho estruturado confiável combinado a um envelope de modalidades e contexto muito mais amplo.

## Visão e áudio funcionam hoje

Adicionamos duas pequenas verificações de capacidade fora da suíte congelada somente de texto. São testes de fumaça, não benchmarks substitutos.

### Sondagem de imagem

Enviamos uma captura de tela de uma página de senha e pedimos ao Inkling que descrevesse a página e identificasse o estado de bloqueio. Ele extraiu corretamente o identificador da conta, reconheceu o campo de senha vazio, leu o erro de validação, identificou a caixa de seleção e os controles de navegação e concluiu que a validação de senha estava bloqueando o progresso.

A resposta começou após 7.59 segundos e foi concluída em 9.98 segundos. A rota reportou um custo de cerca de **$0.0062** pela solicitação de imagem.

### Sondagem de áudio

Sintetizamos uma curta mensagem falada nonce contendo um objeto e um código de quatro dígitos, enviamos o WAV diretamente ao OpenRouter e pedimos uma resposta rígida de uma linha. O Inkling devolveu:

```text
OBJECT=lantern; CODE=7429
```

O código exato e o objeto estavam corretos. A latência total foi de 1.85 segundos, a um custo reportado abaixo de **$0.0005**. Isso é apenas uma sondagem limpa de transcrição e instrução, mas verifica que a rota de produção aceita e entende áudio em vez de apenas anunciá-lo.

O áudio é um diferencial real aqui. Nem nossa pontuação congelada de planejador nem a contagem de parâmetros capturam o valor de um único modelo de pesos abertos conseguir inspecionar uma página, ouvir um clipe, raciocinar e chamar ferramentas sem repassar a tarefa entre vários modelos especialistas.

## O cenário americano de pesos abertos mudou

Por muito tempo, os melhores modelos abertos de baixo custo e úteis localmente em nossos testes vinham principalmente de laboratórios chineses. Lançamentos americanos recentes finalmente estão tornando essa afirmação menos absoluta.

Os modelos focados em programação da Poolside foram o primeiro sinal forte. Nosso [teste do Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) encontrou uma rota 118B-A8B excepcionalmente barata com comportamento de planejador crível. O [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) escalou essa fórmula para 225B totais e 23B de parâmetros ativos. Nosso [teste anterior do Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) foi muito menos impressionante, então isso não é exercício de ufanismo: os resultados ainda precisam sobreviver a testes independentes.

O Inkling estende a tendência em outra direção. A Poolside é compacta em execução, programação primeiro e somente texto. A Thinking Machines lançou um generalista vastamente maior com compreensão de imagem e áudio. Ele é grande demais para implantação comum em workstation, mas também é o modelo americano de pesos abertos mais completo que já testamos.

## Desvantagens que importam

A amplitude do Inkling não faz as compensações desaparecerem:

- **A implantação local é de escala de infraestrutura.** Pelo menos 2TB de VRAM para BF16 ou 600GB para NVFP4 o colocam muito além de um desktop, incluindo uma RTX 5090.
- **O OpenRouter tinha apenas uma rota de provedor.** Isso reduz a redundância de roteamento e torna a experiência hospedada dependente de um único backend.
- **O áudio é somente de entrada.** Ele entende fala e som, mas não produz áudio.
- **O limite oficial de um milhão de tokens não é o limite hospedado.** O OpenRouter expôs 524,288 tokens durante nosso teste.
- **O raciocínio máximo não melhorou o resultado congelado.** A configuração padrão foi ligeiramente mais forte e mais barata.
- **Esta não é a melhor pontuação de primeira ação do nosso arquivo.** O caso do Inkling se apoia na completude e no despacho confiável de ferramentas, não na coroa de benchmark.

O preço é atraente em relação aos modelos hospedados de fronteira, mas não na categoria ultrabarata da Poolside. O uso pesado de saída a $4.05 por milhão de tokens pode somar. Nossos prompts congelados se beneficiaram de leituras de cache substanciais no lado do provedor; os deltas reais de crédito da conta foram $0.282 para o padrão e $0.307 para o raciocínio máximo.

## Veredito

O Inkling passa no teste que mais importa para um modelo tão ambicioso: sua amplitude é real.

Ele concluiu todas as solicitações sem erro de API, produziu 96 chamadas estruturadas válidas, selecionou nossa ferramenta ideal com mais frequência do que as duas referências locais estreitas, entendeu uma captura real de interface e decodificou corretamente uma instrução de áudio sintética. Aumentar o esforço de raciocínio não ajudou, e seu alinhamento de 73% com o Sonnet não o torna o melhor planejador do WebBrain.

Ainda assim é um lançamento forte. A combinação de pesos Apache 2.0, 41B de parâmetros ativos, contexto hospedado de meio milhão de tokens, visão, áudio e uso sólido de ferramentas é incomum. Depois dos lançamentos Laguna mais fortes da Poolside, o Inkling é mais uma evidência de que a IA americana de pesos abertos não está mais ausente da conversa de modelos sérios.

Diretórios de resultado congelado:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```
