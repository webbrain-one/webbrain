---
title: >
  13 LLMs, 100 tarefas de navegador, duas linhas de base: qual modelo realmente escolhe a ferramenta certa?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Fizemos um benchmark de 13 LLMs locais e de API em 100 tarefas reais de chamada de ferramentas de agentes de navegador, comparando com votação por consenso e com o Claude Sonnet 4.6. O vencedor depende da pergunta que você faz.
excerpt: >
  Fizemos um benchmark de 13 modelos locais e de API em 100 tarefas reais de chamada de ferramentas de agentes de navegador, comparando com votação por consenso e com o Claude Sonnet 4.6. O vencedor do consenso (Qwen 3.6-35B-A3B com 94%) não é o vencedor da correspondência com o Sonnet (Qwen 3.6-27B com 77%) — e essa diferença diz algo útil sobre o que significa "correto" para chamada de ferramentas.
titleTag: >
  13 LLMs, 100 Tarefas de Navegador, Duas Linhas de Base: Qual Modelo Realmente Escolhe a Ferramenta Certa? - Blog do WebBrain
ogTitle: >
  13 LLMs, 100 Tarefas de Navegador: Qual Modelo Escolhe a Ferramenta Certa?
ogDescription: >
  Benchmark de 13 modelos em tarefas reais de agentes de navegador contra votação por consenso e Claude Sonnet 4.6. O vencedor do consenso não é o vencedor da correspondência com o Sonnet.
twitterTitle: >
  13 LLMs, 100 Tarefas de Navegador: Qual Modelo Escolhe a Ferramenta Certa?
twitterDescription: >
  Vencedor do consenso ≠ vencedor da correspondência com o Sonnet. Dados completos e explorador interativo incluídos.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Nossos posts anteriores no blog focaram em visão — qual modelo lê melhor uma captura de tela. Este é sobre a outra metade de um agente de navegador: **uso de ferramentas e raciocínio**. Executamos 13 modelos em 100 prompts reais do WebBrain e os avaliamos de duas formas: contra o consenso por maioria de votos e contra o Claude Sonnet 4.6. O vencedor do consenso não é o vencedor da correspondência com o Sonnet — e essa diferença diz algo útil sobre o que significa "correto" para chamada de ferramentas.
---

## A configuração

O WebBrain roteia a automação do navegador por chamadas de ferramentas — `click`, `type`, `scroll`, `navigate` e assim por diante. O LLM planejador vê uma descrição da página e um prompt do usuário e então escolhe uma ferramenta e seus argumentos. Coletamos 100 prompts representativos de sessões reais e os executamos em 13 modelos, a maioria em auto-hospedagem em hardware local via llama.cpp e vLLM, além de um modelo de API (MiniMax M2.7 via OpenRouter).

Cada modelo recebeu o mesmo prompt de sistema, o mesmo contexto de página e a mesma instrução de usuário. Registramos a primeira escolha de ferramenta, a latência, a contagem de tokens e o custo.

## Duas formas de avaliar

Não há ground truth rotulado à mão para esses 100 prompts. Em vez disso, usamos dois sinais de referência:

- **Votação por consenso** — para cada prompt, considere a ferramenta escolhida pela maioria dos 13 modelos. Depois, avalie cada modelo pela frequência com que concordou com a maioria.
- **Correspondência com o Sonnet 4.6** — use o Claude Sonnet 4.6 (via API) como uma referência forte. Avalie cada modelo pela frequência com que sua escolha correspondeu à escolha do Sonnet.

Nenhum dos dois é perfeito. O consenso recompensa popularidade, não correção — se a maioria dos modelos comete o mesmo erro, o consenso está errado. O Sonnet é um modelo forte, mas não infalível, e pode ter preferências estilísticas que diferem de alternativas igualmente válidas. Usar as duas linhas de base revela modelos que são *robustos* (concordam com a multidão) versus modelos que estão *alinhados com uma referência forte* (acompanham o julgamento do Sonnet).

## Resultados: ranking de consenso

| # | Modelo | Concordância | Taxa de chamada de ferramenta | Taxa de ferramenta válida |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Os dois modelos Qwen 3.6 são excelentes aqui.** O MoE 35B-A3B domina o consenso com 94%, e o denso 27B vem logo atrás com 87%. A arquitetura MoE importa para a implantação: 35B no total, mas apenas 3B ativos significa que roda em hardware modesto enquanto recorre a um conjunto de parâmetros muito maior. A quantização int4 do Intel Gemma 4 também entra na primeira divisão. Abaixo disso, a maioria dos modelos se agrupa na faixa de 78–86%. Os modelos sub-4B (0.8B e 2B) desmoronam — ainda *fazem* chamadas de ferramentas em taxas altas, mas escolhem a ferramenta errada quase metade das vezes.

## Resultados: correspondência com o Sonnet 4.6

| # | Modelo | Correspondência (todas) | Correspondência (só ferramenta) | Taxa de chamada de ferramenta |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referência</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Aqui o ranking se embaralha. **Qwen 3.6-27B** (o modelo denso, não o MoE) fica em primeiro com 77% de correspondência, empatado com o MiniMax — tornando o 27B o mais preciso dos dois modelos Qwen quando medido contra uma referência de fronteira. O campeão do consenso, Qwen 3.6-35B-A3B, cai para 6º lugar com 70%.

## A diferença interessante

O mesmo modelo pode ficar em 1º no consenso e em 6º na correspondência com o Sonnet. O que está acontecendo?

O Qwen 3.6-35B-A3B é o modelo com o qual os outros mais concordam — ele ancora o consenso. Mas o Sonnet 4.6 frequentemente faz escolhas *diferentes* que o MoE 35B não segue. O 27B denso acompanha o Sonnet mais de perto, possivelmente porque o Sonnet também é um modelo denso e ambos compartilham padrões de raciocínio semelhantes em casos ambíguos.

<div class="callout">
<strong>O que isso significa na prática:</strong> se você está construindo um agente de navegador em auto-hospedagem e quer o modelo que faz as escolhas mais seguras e previsíveis, o Qwen 3.6-35B-A3B é a sua melhor aposta — é aquele com o qual todos os outros concordam. Se você quer o modelo cujo julgamento mais se assemelha ao de um modelo de API de fronteira, o Qwen 3.6-27B denso é mais próximo do raciocínio do Sonnet. As duas são estratégias válidas. Escolha com base em se você valoriza a segurança do consenso ou o alinhamento com a fronteira.
</div>

## Outras constatações

### Os modelos Qwen sub-4B não estão prontos para chamada de ferramentas

Qwen 3.5-0.8B e 3.5-2B mantêm taxas de chamada de ferramenta acima de 82% — eles *tentam* chamar ferramentas. Mas escolhem a errada em 43–53% das vezes. Uma taxa alta de chamadas com baixa precisão é pior do que se recusar a chamar, porque o agente age com confiança na ação errada.

### Gemma 4 é extremamente rápido

Os modelos Gemma 4 são os campeões de latência em todos os cenários. Os tempos de resposta medianos ficam em torno de 450–630 ms no llama.cpp — os mais rápidos de todo o teste. Os modelos Qwen são notavelmente mais lentos, com o 27B denso em ~10,3 segundos sendo de longe o mais lento. Não aplicamos nenhuma otimização de inferência (decodificação especulativa, batching contínuo, ajuste de quantização) aos modelos Qwen, então há margem para fechar essa diferença. Mas, direto da caixa, se você precisa de roteamento de ferramentas em menos de um segundo, o Gemma 4 é a resposta.

### MiniMax M2.7: forte, mas com contrapartidas

O MiniMax M2.7 empata em primeiro na correspondência com o Sonnet com 77% e pontua bem no consenso. É um modelo de chamada de ferramentas genuinamente bom. Mas não tem capacidade de visão, e é um modelo muito maior em parâmetros — você não consegue auto-hospedá-lo em hardware de consumidor. Para um agente de navegador que precisa tanto de roteamento de ferramentas *quanto* de compreensão de capturas de tela, o MiniMax só pode preencher um desses papéis. Custou $0,16 pela execução completa com 100 prompts via OpenRouter, o que é barato para uma API, mas infinitamente mais do que os $0 dos modelos em auto-hospedagem.

### Nemotron Omni 30B é sólido

O Nemotron Omni 30B-A3B da NVIDIA não lidera nenhum ranking aqui, mas é uma escolha confiável de nível intermediário com 53% de consenso e 66% de correspondência com o Sonnet. Sua taxa de chamada de ferramenta mais baixa (76%) significa que é mais conservador no roteamento — às vezes recusa a escolher uma ferramenta em vez de errar o palpite. Para casos de uso em que falsos positivos são caros, essa cautela tem valor.

### Qwen 3.5-4B: a maior surpresa do benchmark

Este é o resultado que realmente nos surpreendeu. Com apenas 4B de parâmetros, o Qwen 3.5-4B atinge 86% de concordância no consenso e 73% de correspondência com o Sonnet — competitivo com modelos 7× maiores que ele. Supera o Qwen 9B nas duas métricas. Vence todas as variantes do Gemma 4 no consenso. Chega até a superar o MiniMax na correspondência com o Sonnet. Para a quantidade de VRAM que usa (≤8 GB), a qualidade da chamada de ferramentas é notável. Se você está construindo um agente de navegador em hardware limitado, este modelo minúsculo merece consideração séria.

### Sub-2B: Gemma 4-E2B é o melhor dos pequenos

Na menor categoria de peso (menos de 2B de parâmetros), o Gemma 4-E2B supera com clareza tanto o Qwen 3.5-0.8B quanto o 3.5-2B. Ele atinge 82% de concordância no consenso, enquanto os dois modelos sub-2B da Qwen alcançam apenas 43–49%. O E2B também tem a latência mais rápida de todo o benchmark. Não é preciso o suficiente para confiar sem supervisão, mas se você precisa de um modelo minúsculo para pré-filtragem ou roteamento especulativo em hardware extremamente limitado, o Gemma 4-E2B é a única opção sub-2B que vale considerar.

## Explore os dados brutos

Todos os dados do benchmark são abertos. O repositório contém tanto planilhas quanto um explorador HTML interativo que permite detalhar as diferenças por tarefa:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Arquivos incluídos:

- `llm_browser_agent_vs_consensus.xlsx` — benchmark de consenso completo com detalhamento por tarefa
- `llm_browser_agent_vs_sonnet.xlsx` — comparação com o Sonnet 4.6 com detalhamento por tarefa
- `llm_browser_agent_vs_sonnet_simple.html` — ranking interativo e matriz por tarefa (abra localmente em um navegador)

## O que estamos fazendo com isso

O WebBrain já usa o Qwen 3.6-35B-A3B como planejador padrão para implantações em auto-hospedagem. Este benchmark confirma essa escolha para roteamento seguro por consenso. Também estamos explorando uma abordagem híbrida: usar o MoE para roteamento rápido em prompts bem definidos e recorrer ao 27B denso (ou a uma chamada de API ao Sonnet) nos casos ambíguos em que o julgamento de fronteira importa mais do que a velocidade.

Os dados por tarefa também revelaram categorias específicas de prompts em que todos os modelos locais divergem do Sonnet — são candidatos a prompts de sistema aprimorados ou exemplos few-shot no pipeline de chamada de ferramentas.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent
