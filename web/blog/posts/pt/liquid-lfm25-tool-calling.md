---
title: >
  Liquid LFM 2.5-8B-A1B em chamadas de ferramentas do navegador: onde o novo MoE on-device se encaixa
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Adicionamos o LFM 2.5-8B-A1B da Liquid AI (MoE de 8.3B total / 1.5B ativos) ao nosso benchmark de tool-calling de agente de navegador. Contra o Claude Sonnet 4.6, ele supera ambos os Qwens pequenos, mas perde para o Gemma 4-E2B. Além disso: um bug de drift do schema de ferramentas que muda como pontuamos tudo, e por que a assimetria de licenciamento (o abismo de receita de US$ 10 milhões da LFM vs. o Apache 2.0 puro do Gemma 4) inclina a decisão de destilação para o Gemma.
excerpt: >
  O recém-lançado LFM 2.5-8B-A1B da Liquid AI (MoE esparso de 8.3B total / 1.5B ativos) entra no nosso benchmark de agente de navegador. Ele supera ambos os Qwens pequenos e fica ao alcance do Gemma 4-E2B contra o Claude Sonnet 4.6 — mas para a vaga de destilação de modelo pequeno, o Apache 2.0 puro ainda vence a licença da LFM com abismo de receita de US$ 10 milhões. Também: um bug de drift do schema de ferramentas que capturamos e o fix de congelamento que enviamos.
titleTag: >
  Liquid LFM 2.5-8B-A1B em chamadas de ferramentas do navegador: um MoE on-device encontra o WebBrain - Blog do WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B em chamadas de ferramentas do navegador: onde ele se encaixa
ogDescription: >
  O MoE on-device de 8B/1.5B ativos da Liquid AI no nosso benchmark de agente de navegador — e o bug de metodologia que ele revelou.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B em chamadas de ferramentas do navegador: onde ele se encaixa
twitterDescription: >
  Um MoE on-device de 8B/1.5B ativos vs. o Sonnet 4.6. Além disso: um bug de drift do schema de ferramentas que muda retroativamente como pontuamos todos os benchmarks futuros.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Adicionamos o **LFM 2.5-8B-A1B** da Liquid AI — o modelo Mixture-of-Experts esparso on-device recém-lançado por eles — ao nosso benchmark de tool-calling de agente de navegador. Contra o Claude Sonnet 4.6, ele supera ambos os Qwens pequenos (0.8B e 2B) e fica ao alcance do Gemma 4-E2B, apesar de ativar apenas 1.5B parâmetros por token. A mesma execução também revelou um bug de metodologia que muda retroativamente como pontuamos todos os benchmarks futuros: quando o schema de ferramentas do WebBrain sofre drift entre execuções, a pontuação "vs Sonnet" fica injusta. Corrigimos isso congelando o schema.
---

## O que é o LFM 2.5-8B-A1B?

A Liquid AI lançou o [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) em 28 de maio de 2026 — dias antes deste benchmark. É um MoE esparso híbrido construído para implantação on-device: **8.3B de parâmetros totais, 1.5B ativos por token** (o "A1B" no nome sinaliza cerca de 1B ativo). A arquitetura combina a espinha dorsal LFM2 da Liquid (24 camadas: 18 blocos "LIV" de convolução curta com porta e 6 blocos de atenção de consulta em grupo) com FFNs MoE esparsos por camada a partir da camada 3 — 32 peritos por camada com roteamento top-4 via gating sigmoid normalizado. A janela de contexto é de 131.072 tokens. Pré-treinamento: 38T de tokens, além de pós-treinamento RL em larga escala que mira explicitamente seguimento de instruções, uso de ferramentas, matemática e raciocínio de conhecimento.

O laboratório nasceu da pesquisa de redes neurais líquidas do MIT e construiu a série LFM em torno de eficiência na borda — celulares, laptops, NPUs — em vez de perseguir precisão em escala de fronteira. A variante 8B-A1B também é explicitamente um modelo de *raciocínio*: produz uma cadeia de pensamento explícita antes da resposta final. Esse detalhe acaba sendo importante para o comportamento do modelo em tarefas de navegador. Os pesos abertos estão no [Hugging Face](https://huggingface.co/LiquidAI). Testamos pelo pacote Ollama `maternion/lfm2.5` em `localhost:11434` — o mesmo harness do resto do nosso benchmark.

O que chamou nossa atenção: a Liquid AI afirma que a linha 2.5 lidera os modelos pequenos pares no IFEval e no IFBench, e destacou o uso de ferramentas como objetivo de treinamento RL de primeira classe. Chamadas de ferramentas no navegador são um teste mais rígido — o modelo tem que escolher a ferramenta certa num schema grande e passar argumentos válidos. Queríamos ver se a alegação de treinamento de uso de ferramentas se sustenta quando o schema são ferramentas reais do WebBrain.

## O bug que capturamos (e o que mudamos)

A primeira execução do LFM 2.5 parecia péssima — 34% de correspondência com o Sonnet, em último lugar entre 14 modelos. Estávamos prestes a escrever isso quando notamos algo suspeito: o prompt de sistema e a lista de ferramentas que o LFM 2.5 viu não eram os mesmos que o Sonnet tinha visto uma semana antes.

O schema de ferramentas do WebBrain fica em `src/chrome/src/agent/tools.js` e evolui entre lançamentos. Entre a execução de baseline de 23 de maio (definida pelo Sonnet) e a execução do LFM de 30 de maio, duas ferramentas foram removidas (`execute_js`, `download_file`) e três adicionadas (`drag_drop`, `hover`, `wait_for_stable`). O prompt de sistema também tinha mudado. Assim, 8 das 100 escolhas do Sonnet eram ferramentas às quais o LFM 2.5 nem tinha acesso. Pontuar "correspondência com o Sonnet" contra um schema diferente é inválido.

Corrigimos isso adicionando um modo de **baseline congelado** ao executor do benchmark: um snapshot do prompt de sistema e do array de ferramentas da execução do Sonnet, reproduzido verbatim para cada comparação. O executor agora aceita `--freeze freeze/baseline-2026-05-23.json` e fixa o schema. Reexecutando o LFM 2.5 sob o baseline congelado:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>O congelamento não é cosmético.</strong> Adicioná-lo elevou o LFM 2.5 de <strong>34% para 40%</strong> de correspondência com o Sonnet. Seis pontos percentuais voltaram só de dar ao modelo a mesma lista de ferramentas e prompt de sistema que a referência viu. Esse é o tamanho do erro de metodologia que estávamos cometendo antes, e ele seria incorporado a qualquer comparação futura também. Todo benchmark que publicarmos daqui em diante usa o baseline congelado.
</div>

## Como o LFM 2.5 se compara

Sob o baseline congelado, o LFM 2.5 fica em 40% de correspondência com o Sonnet, 38% na métrica mais rígida "correspondência quando o Sonnet escolheu uma ferramenta" (que exclui os 8 casos em que o Sonnet não retornou ferramenta) e 83% de taxa de chamadas de ferramenta. Veja onde ele entra no ranking:

| # | Modelo | Correspondência vs Sonnet | Correspondência (só ferramenta) | Taxa de chamada de ferramenta | Classe |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referência</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B denso |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B denso |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-ativo |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-ativo |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B denso |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B efetivo |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B efetivo |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-ativo |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">novo</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-ativo** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B denso |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B denso |

## A comparação certa: por computação ativa / efetiva

O ranking bruto (12º de 14) engana porque a coluna de "parâmetros totais" está fazendo coisas muito diferentes nesses modelos. O LFM 2.5-8B-A1B tem 8.3B de pesos armazenados, mas só 1.5B disparam por token. A série E do Gemma 4 usa MatFormer + Per-Layer Embeddings de modo que "2.3B efetivos" é realmente o custo de runtime apesar de uma pegada armazenada maior. Os modelos pequenos do Qwen 3.5 são densos puros. A comparação honesta é por *parâmetros ativos ou efetivos no momento da inferência*:

| Modelo | Ativo / efetivo | Armazenado | Correspondência vs Sonnet | Taxa de chamada de ferramenta |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B efetivo | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (denso) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B ativo | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (denso) | 0.8B | 0.8B | 37.0% | 90% |

Na faixa de 1–2.5B de parâmetros ativos, o Gemma 4-E2B continua sendo o campeão claro de agente de navegador com 63% — nada nessa classe de peso chega perto. O LFM 2.5 fica em segundo entre eles com 40%, superando ambos os Qwens pequenos por 3–4 pontos com computação ativa comparável. Vale notar: o LFM 2.5 tem a pegada *armazenada* mais alta desse grupo (8.3 GB de pesos em fp16, ou cerca de 4.6 GB em int4), então é pequeno em runtime, mas não pequeno em disco — o trade-off do MoE.

A alegação da Liquid AI de que a linha 2.5 é ajustada para uso de ferramentas é parcialmente sustentada pelos dados. A taxa de chamadas de ferramenta em 83% fica entre os Qwens pequenos "confiantes-em-ferramentas-mas-errados" (89–90%) e os 92% mais comedidos do Sonnet. O modelo aprendeu a *alcançar* ferramentas na taxa certa. Onde ele fica aquém é na *seleção* de ferramenta — escolher a ferramenta certa para uma tarefa de manipulação de DOM dada. Suspeitamos que parte disso vem do treinamento de raciocínio puro: um modelo CoT-first queima tokens deliberando antes de agir, o que pode parecer "sem chamada de ferramenta" num benchmark one-shot mesmo quando a decisão subjacente teria sido certa numa segunda rodada.

## Onde o LFM 2.5 discorda do Sonnet

Olhando a quebra por tarefa, a divergência é sistemática, não aleatória. O LFM 2.5 tem um viés claro de preferência de ferramenta em comparação ao Sonnet:

- **Usa pouco o `get_accessibility_tree`:** 18 escolhas vs. 32 do Sonnet. A árvore de acessibilidade é a ferramenta canônica de "olhar a estrutura da página antes de agir", e o Sonnet recorre a ela mais do que a qualquer outra.
- **Usa pouco o `navigate`:** 14 vs. 23 do Sonnet. O LFM 2.5 às vezes vai para `new_tab` ou `research_url` onde o Sonnet simplesmente navega na aba atual.
- **Usa demais o `read_page` e o `research_url`:** 13 + 9 vs. 5 + 0 do Sonnet. O Sonnet nunca escolhe `research_url` nesses 100 casos. O LFM 2.5 recorre a ferramentas de leitura de conteúdo como resposta padrão.
- **Retorna sem-ferramenta com mais frequência:** 17 casos em que o LFM 2.5 emitiu só texto, vs. 8 do Sonnet. Treze deles coincidem com casos em que o Sonnet escolheu uma ferramenta real.

Isso soa menos como "o modelo não consegue raciocinar sobre ações de navegador" e mais como "o modelo tem uma teoria diferente do que fazer primeiro." Seu instinto é ler o conteúdo antes de agir sobre ele; o instinto do Sonnet é inspecionar a estrutura da página primeiro. Ambas são estratégias coerentes. São apenas diferentes.

## Onde o LFM 2.5 se encaixa para o WebBrain

Com 1.5B de parâmetros ativos por token, o LFM 2.5-8B-A1B ocupa um nicho útil para inferência on-device: custo de runtime comparável ao Gemma 4-E2B (2.3B efetivos), pesos abertos, projetado desde o primeiro dia para laptops e NPUs, e ajustado para uso de ferramentas. Já [escrevemos antes](/blog/llm-tool-calling-benchmark) sobre querer levar inferência no navegador às próximas versões do WebBrain via WebGPU, e o problema de seleção de modelo para esse caminho é fundamentalmente diferente da pergunta "melhor modelo numa GPU parruda". Você quer algo cuja *computação por token* se mantenha baixa, caiba nos orçamentos de memória disponíveis do navegador e degrade graciosamente quando a máquina do usuário está sob carga. Sob essa lente, um MoE que ativa só 1.5B por vez é exatamente a arquitetura que você quer — você paga um custo único de carregamento de pesos e depois roda barato.

Para roteamento puro de ferramentas em tarefas de navegador hoje, o Gemma 4-E2B ainda é a escolha de modelo pequeno com 63%. O LFM 2.5 é o vice-líder na sua classe de computação com 40%, e o modelo é novíssimo — esta é a primeira medição do WebBrain que temos sobre ele. O foco da Liquid AI em implantação on-device também significa que a história da inferência (quantização, caminhos de NPU móvel, latência determinística) é levada mais a sério por eles do que por laboratórios que miram serving em escala de nuvem. Isso importa para o nosso caso de uso.

Duas coisas concretas que tentaremos a seguir: (1) ajustar o prompt de sistema do WebBrain para empurrar a seleção de ferramentas para inspecionar-primeiro em vez de ler-primeiro — essa mudança sozinha pode recuperar vários pontos sem retreinar nada; (2) reexecutar com um loop de agente multi-turno em vez de pontuação single-shot, já que um modelo de raciocínio CoT provavelmente é subvalorizado pela avaliação de "primeira chamada de ferramenta".

## Bottom line: ainda Gemma 4-E2B para destilação

Para quem escolhe um modelo pequeno para *construir sobre ele* — destilar, fazer fine-tune, embutir numa extensão ou app — a decisão agora não é apertada. O Gemma 4-E2B é a melhor escolha, e não apenas pela lacuna de 23 pontos em chamadas de ferramentas do navegador (63% vs. 40% contra o Sonnet).

O licenciamento também importa. O Gemma 4 vem sob [Apache 2.0 puro](https://ai.google.dev/gemma/terms) — uma mudança real em relação às gerações anteriores do Gemma, que traziam uma licença restritiva customizada. Sem limiares de receita, sem ressalvas de uso, sem obrigação de voltar e renegociar. Você pode fazer fine-tune do Gemma 4, redistribuir o derivado comercialmente e até competir com os próprios produtos do Google sem pedir a ninguém.

O LFM 2.5 vem sob a [LFM Open License v1.0](https://www.liquid.ai/lfm-license), derivada da Apache-2.0 mas que acrescenta uma cláusula consequente: o uso comercial é gratuito *somente enquanto sua receita anual ficar abaixo de US$ 10 milhões*. Ultrapasse o limiar e a concessão comercial se encerra — você tem que contatar `sales@liquid.ai` para uma licença paga. Isso faz todo sentido do lado da Liquid. Eles não têm o orçamento de pesquisa-como-perda-líder do Google, e o piso de US$ 10 milhões é calibrado para deixar entusiastas, pesquisadores e startups pré-receita usarem os modelos gratuitamente enquanto monetizam a cauda empresarial. É um modelo de negócio razoável para um laboratório jovem.

Mas se você é uma startup ou um projeto de código aberto decidindo em qual modelo destilar para o seu próprio alvo de hardware, esse abismo de US$ 10 milhões é um problema do eu-futuro que vale pensar. Se o seu projeto der certo e cruzar o limiar daqui a três anos, você estará na posição de renegociar no meio do voo ou reescrever sua stack sobre uma base diferente. O Gemma 4 não tem nenhum desse risco — a licença com que você começa é a licença que você mantém.

Então: o LFM 2.5 é uma arquitetura on-device interessante de um laboratório que vale acompanhar, e retestaremos a linha conforme ela evoluir. Para a vaga de modelo pequeno do WebBrain hoje, ficamos com o Gemma 4-E2B.

## Reprodutibilidade

O baseline congelado (prompt de sistema + array de ferramentas da execução do Sonnet de 23 de maio, 41 ferramentas, hash de sistema `5c4fac1387025050`) e o patch do executor estão no repositório. Para reproduzir este resultado do LFM 2.5 contra sua própria instância do Ollama:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Você deve ver um banner como:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Se você não vir esse banner, a execução está no schema vivo (com drift) e os números não são comparáveis.

Todos os dados e o explorador interativo:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — planilhas e a matriz HTML por tarefa
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — o snapshot no qual o executor fixa

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI
