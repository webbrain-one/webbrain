---
title: >
  DiffusionGemma atinge mediana de 0.35s no bench do planejador local do WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code e VibeThinker-3B no harness congelado de primeira chamada de ferramenta do agente de navegador do WebBrain.
excerpt: >
  Gemma 4 12B Coder, North Mini Code e DiffusionGemma concluíram o bench congelado legado de chamadas de ferramenta por caminhos de serving diferentes. DiffusionGemma foi a surpresa de velocidade sob o vLLM e também passou na sonda de visão, mas sua geração em estilo difusão ainda precisa de mais trabalho de confiabilidade específico do WebBrain. VibeThinker confirmou o próprio aviso da model card: não é um modelo de chamadas de ferramenta de agente de navegador.
titleTag: >
  DiffusionGemma atinge mediana de 0.35s no bench do planejador local do WebBrain - Blog do WebBrain
ogTitle: >
  DiffusionGemma atinge mediana de 0.35s no bench do planejador local do WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code e DiffusionGemma concluíram a execução congelada do planejador local do WebBrain; DiffusionGemma é rápido, mas ainda não confiável o suficiente para o WebBrain, e VibeThinker não é um modelo de agente com chamadas de ferramenta.
twitterTitle: >
  DiffusionGemma atinge mediana de 0.35s no bench do planejador local do WebBrain
twitterDescription: >
  Uma passada prática de serving local sobre quatro novos candidatos a planejador de agente de navegador para o WebBrain.
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  Trouxemos quatro novos candidatos locais para o bench do WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** e **VibeThinker-3B**. O resultado prático: Gemma e North concluíram a execução legada congelada de primeira chamada de ferramenta em Q4, DiffusionGemma não pôde usar o caminho normal do servidor llama.cpp, mas concluiu o harness via vLLM em velocidade muito alta, e VibeThinker confirmou a própria ressalva: não foi treinado para chamadas de ferramenta ou agentes autônomos. DiffusionGemma é promissor, mas ainda não é algo que eu colocaria no caminho padrão do WebBrain.
---

## O que executamos

Não foi uma execução de leaderboard. Foi um teste de realidade do serving local: esses modelos podem ficar atrás do WebBrain como planejador de navegador para a primeira ação?

Para as execuções comparáveis, usamos o harness congelado de primeira chamada de ferramenta:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

Isso significa:

- 100 prompts de agente de navegador de turno único.
- O prompt de sistema do WebBrain de 23 de maio com Claude Sonnet 4.6 e o schema de 41 ferramentas, congelados.
- Compatibilidade de chamada de texto legada: nenhum campo `tools` nativo da OpenAI é enviado.
- Uma requisição ativa por vez.
- GGUFs `Q4_K_M` onde um caminho GGUF existe e pode rodar.

Os números rígidos abaixo pontuam apenas a primeira ação do modelo. **Exato** significa que o nome da ferramenta e os argumentos correspondem à primeira chamada esperada. **Nome** significa que o nome da ferramenta corresponde, mas os argumentos diferem. **Chamadas analisadas** mede a confiabilidade do formato, não a correção.

## Resultados

| Modelo | Caminho de serving | Chamadas analisadas | Exato | Nome | Mediana | p95 | VRAM observado | Status |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | Execução de texto limpa |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | Execução limpa com contorno do parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB reservados | Muito rápido; a sonda de visão funciona |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB reservados | Pontuado, mas não recomendado |

Duas ressalvas de VRAM:

- Os números do llama.cpp são leituras observadas no desktop em uma RTX 5090, não medições isoladas de laboratório. Elas incluem contexto de 32k, offload completo para GPU, flash attention onde disponível, KV q4 e um slot.
- Os números do vLLM não são as necessidades mínimas de memória do modelo. O endpoint do DiffusionGemma reservou quase toda a RTX 5090, e o servidor do VibeThinker foi configurado com contexto de 64k e 8 sequências concorrentes.

## Gemma 4 12B Coder

Modelo: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

Arquivo local:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma foi a execução mais limpa do llama.cpp neste lote.

| Métrica | Valor |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 94/100 |
| Correspondência exata da primeira chamada | 9/100 |
| Correspondência do nome da ferramenta | 26/100 |
| Latência média | 2.34s |
| Latência mediana | 1.91s |
| Latência p95 | 2.81s |
| Caso mais lento | 40.5s |
| VRAM observado | ~8.8-9.0 GB |

A parte boa é a confiabilidade do formato. Sob o caminho legado congelado, Gemma emitiu chamadas analisáveis em 94 casos sem erros de transporte. Também foi rápido: a maioria das requisições ficou em torno de dois segundos.

A fraqueza é a seleção da primeira ação. Ele chamou `get_accessibility_tree` 57 vezes em 100. Isso costuma ser um comportamento seguro em uma sessão real de navegador, mas este benchmark pede a primeira ação esperada. Quando o usuário pede explicitamente para ir a algum lugar, pesquisar algo ou abrir uma página conhecida, "inspecionar a aba em branco atual" geralmente é conservador demais.

Também executamos `test/vision-probe.mjs` contra o mesmo servidor. A sonda falhou com:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Portanto, este GGUF específico é apenas um candidato a planejador de texto na configuração atual.

## North Mini Code

Modelo: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 de [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

Arquivo local:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North carregou com sucesso no build atual do llama.cpp preparado em staging:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

Mas o primeiro smoke test esbarrou em um problema da camada de serving. Com o template nativo, North gerou uma ação sensata:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

O endpoint OpenAI do llama.cpp rejeitou-a antes de retornar uma resposta normal:

```text
The model produced output that does not match the expected peg-native format
```

Para a execução comparável, reiniciamos o servidor com `--skip-chat-parsing` e adicionamos um extrator restrito de ações brutas para JSON no estilo North/Cohere no runner. O prompt permaneceu o mesmo prompt legado congelado, e nenhuma ferramenta estruturada da OpenAI foi enviada.

| Métrica | Valor |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 93/100 |
| Correspondência exata da primeira chamada | 9/100 |
| Correspondência do nome da ferramenta | 24/100 |
| Latência média | 3.30s |
| Latência mediana | 3.19s |
| Latência p95 | 4.02s |
| Caso mais lento | 5.16s |
| VRAM observado | ~19.5 GB |

North foi mais lento e muito mais pesado que Gemma, mas mais estável do que a primeira falha de template sugeria. Como Gemma, ele preferiu fortemente `get_accessibility_tree`: 59 das suas 93 chamadas analisadas usaram essa ferramenta. Teve 7 respostas sem ferramenta.

A sonda de visão falhou do mesmo jeito que Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

Portanto, North também é apenas texto nesta execução local.

## DiffusionGemma

Modelo: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint vLLM baseado em `nvidia/diffusiongemma-26B-A4B-it-NVFP4`. Também testamos o GGUF Q4 de [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) para compatibilidade com llama.cpp local.

Arquivo local:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma foi a surpresa principal.

A expectativa inicial era simples: se o modelo conseguir preservar aproximadamente a mesma qualidade de ação do Gemma 4 26B-A4B rodando muito mais rápido, isso muda o tradeoff do agente local. Foi mais ou menos isso o que aconteceu. Ele não superou a execução antiga do Gemma 26B em qualidade rígida de ação, mas chegou perto o suficiente para ser interessante e foi dramaticamente mais rápido depois que o servidor vLLM aqueceu.

| Métrica | Valor |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 79/100 |
| Correspondência exata da primeira chamada | 10/100 |
| Correspondência do nome da ferramenta | 26/100 |
| Latência média | 0.38s |
| Latência mediana | 0.35s |
| Latência p95 | 0.65s |
| Caso mais lento | 0.88s |
| VRAM observado | ~32.0 GB reservados pelo vLLM |

O primeiro smoke de um caso levou 8.8s e escolheu `about:extensions` em vez do esperado `about:addons` do Firefox. Depois desse warmup, a execução completa de 100 casos terminou em 37.8s de tempo de parede, com a maioria dos casos entre 200ms e 650ms. Essa é a parte chamativa: ele se comporta como um grande modelo local, mas o caminho vLLM aquecido pareceu mais próximo de um roteador leve.

A qualidade foi mais mista. Comparado com a execução salva anterior do Gemma 4 26B-A4B, DiffusionGemma teve:

- pontuação exata um pouco melhor que a de Gemma 4 12B Coder e North Mini Code,
- a mesma pontuação de nome de ferramenta de 26% que Gemma 4 12B Coder,
- analisabilidade menor que a de Gemma 26B, com 21 respostas sem ferramenta,
- latência muito melhor que a de qualquer outra execução local de classe grande nesta tabela.

A ressalva é importante: DiffusionGemma ainda não parece confiável o suficiente para o planejador padrão do WebBrain. No uso interativo, às vezes ele se comporta como se uma ação já tivesse acontecido quando ela na verdade ainda não foi tomada. Nossa hipótese de trabalho é que o caminho de geração por difusão faz parte desse modo de falha: ele é menos determinístico passo a passo que um planejador autorregressivo normal, e a automação de navegador pune rapidamente esse tipo de desvio de estado. A velocidade é real; a calibração do estado da ação ainda precisa de trabalho.

A outra surpresa é a visão. Diferente dos GGUFs Q4 do Gemma 4 12B Coder e do North, o endpoint vLLM do DiffusionGemma aceitou a captura de tela do `vision-probe.mjs` e produziu uma legenda estruturada útil da página de erro de senha do Google. Ele identificou corretamente o propósito da página, o texto visível, o campo de senha em foco e o estado de erro "Enter a password". Isso o torna mais que uma curiosidade de planejador de texto.

Ainda há uma divisão de serving a considerar. O `llama-server` e o `llama-cli` padrão não carregaram o GGUF Q4 nos três builds que verificamos:

- o build `G:\llama` existente da época de abril,
- `G:\llama-b9286`,
- o build oficial Windows CUDA `b9714` preparado em staging.

Todos falharam com o mesmo erro de arquitetura:

```text
unknown model architecture: 'diffusion-gemma'
```

Isso é esperado no momento. DiffusionGemma não é um modelo autorregressivo normal, e as notas do GGUF apontam para o PR do llama.cpp do DiffusionGemma e para o runner dedicado `llama-diffusion-cli`. A discussão no Hugging Face do GGUF da Unsloth também observa que esse caminho é apenas CLI por enquanto, sem suporte a `llama-server` ainda.

Então compilamos o branch do PR localmente:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

Comando de smoke:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

Funcionou. Ele produziu uma resposta coerente de uma frase e atingiu o pico de cerca de 21.3 GB de memória total da 5090 na execução de smoke. O CLI reportou cerca de 1.3s de tempo total de geração para o canvas de 256 tokens, usando parada antecipada limitada por entropia.

Mas a pontuação do WebBrain acima vem do vLLM, não do caminho CLI do GGUF. Para usuários de llama.cpp local, ainda não é drop-in. Para usuários de vLLM com VRAM suficiente, ele se torna de repente um dos candidatos mais interessantes do lote.

## VibeThinker

Modelo: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

Testamos VibeThinker de duas maneiras.

Primeiro, baixamos um GGUF `Q4_K_M` e o executamos pelo llama.cpp. Esses números foram descartados. A execução Q4 mostrou respostas repetitivas, respostas sem fim, latência alta e comportamento fraco de chamada de ferramenta. Para um modelo 3B, essa quantização pode simplesmente ser com perdas demais para este caso de uso.

Depois, reexecutamos o modelo BF16 pelo vLLM na porta 8000. Isso deu um ponto de dados mais limpo:

| Métrica | Valor |
| --- | ---: |
| Casos concluídos | 100/100 |
| Erros de transporte | 0 |
| Chamadas analisadas | 84/100 |
| Correspondência exata da primeira chamada | 2/100 |
| Correspondência do nome da ferramenta | 19/100 |
| Latência média | 6.20s |
| Latência mediana | 4.97s |
| Latência p95 | 15.13s |
| Caso mais lento | 24.4s |
| VRAM observado | ~26.8 GB reservados pelo vLLM |

Essa execução mais limpa ainda corrobora o aviso upstream. A model card do VibeThinker diz que ele não foi treinado com dados de chamadas de ferramenta ou programação baseada em agentes e não o recomenda para chamada de funções, orquestração de API ou agentes de codificação autônomos. Em vez disso, recomenda tarefas no estilo de programação competitiva.

Isso apareceu aqui. VibeThinker emitiu chamadas na maior parte do tempo, mas o roteamento da primeira ação foi fraco, respostas sem ferramenta foram comuns, e o modelo frequentemente escolheu comportamento genérico de leitura/inspeção onde o harness esperava uma ação concreta de navegador.

Portanto, a interpretação justa é estreita: VibeThinker pode ainda ser interessante para prompts de raciocínio ou programação competitiva, mas estes resultados do planejador do WebBrain não devem ser usados como evidência a favor ou contra o seu caso de uso pretendido.

## O que eu continuaria testando

Os candidatos locais práticos deste lote são DiffusionGemma no vLLM, Gemma 4 12B Coder e North Mini Code.

Gemma é mais leve e mais rápido na faixa do llama.cpp. North é mais pesado, um pouco mais lento e precisou de um contorno do parser, mas uma vez que as ações brutas foram permitidas, ele concluiu a execução completa de forma limpa. Ambos têm a mesma pontuação de correspondência exata, e ambos abusam de `get_accessibility_tree`.

Isso sugere que o próximo experimento útil é do lado do prompt, não do lado do modelo:

- tornar mais fortes as instruções de navegação direta,
- desencorajar a inspeção quando a aba atual é obviamente irrelevante,
- manter o caminho do parser legado congelado para comparação equivalente,
- reexecutar Gemma e North depois da mudança de prompt.

DiffusionGemma é a trilha de velocidade. É o modelo mais incomum do lote, e a execução no vLLM mostrou por que as pessoas estão animadas com ele: comportamento de modelo grande com latência de roteamento aquecida de subsegundo. A questão restante é se mudanças de prompt podem reduzir sua taxa de sem-ferramenta sem perder essa velocidade.

VibeThinker deve ficar fora da tabela de planejadores de agente de navegador a menos que surja uma variante treinada em ferramentas.

## Comparação com execuções anteriores do planejador

Para contexto, aqui está a mesma comparação rígida de primeira ferramenta ao longo das execuções salvas que já testamos. Não é a mesma lente de pontuação do post do benchmark de maio, que comparava modelos com consenso e Sonnet. Esta tabela reexecuta cada resultado salvo contra a primeira chamada ideal atual em `expected/NNN.json`: exato é nome mais argumentos, nome é apenas o nome da ferramenta.

| Modelo | Chamadas analisadas | Exato | Nome | Latência mediana |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

A comparação mais útil é por classe.

### Denso intermediário: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder é o mais próximo em espírito do Qwen 3.5 9B: planejadores locais densos de tamanho intermediário que devem caber confortavelmente abaixo do escalão de modelos gigantes.

| Modelo | Chamadas analisadas | Exato | Nome | Latência mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma vence em analisabilidade, mas Qwen 3.5 9B ainda é o melhor roteador de primeira ação neste replay rígido salvo. A fraqueza de Gemma não é o formato. É a escolha de ação: chamadas demais de `get_accessibility_tree` seguras, porém genéricas, onde Qwen com mais frequência escolhe diretamente a ferramenta esperada.

### Classe mini: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

A comparação de modelos pequenos é onde VibeThinker precisa provar que consegue transferir raciocínio para o uso de ferramentas de agente de navegador. Contra as execuções anteriores da classe mini, ele não consegue.

| Modelo | Chamadas analisadas | Exato | Nome | Latência mediana |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

Isso deixa a conclusão sobre VibeThinker mais clara. Mesmo com BF16/vLLM em vez da execução ruim do GGUF Q4, ele fica muito atrás tanto de Gemma 4 E4B quanto de Qwen 3.5 4B por margem ampla em correspondência exata e só-nome. Isso está alinhado com o aviso da model card: VibeThinker pode ser um modelo de programação competitiva/raciocínio, mas não é um modelo de planejador de agente de navegador.

### Classe MoE grande: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North pertence ao escalão local grande, onde a questão é se um modelo mais pesado oferece roteamento melhor que os candidatos MoE grandes antigos.

| Modelo | Chamadas analisadas | Exato | Nome | Latência mediana |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North é promissor operacionalmente porque carregou, coube e produziu ações analisáveis depois do contorno `--skip-chat-parsing`. Mas ele não supera os modelos locais grandes antigos em qualidade da primeira ação. Qwen 3.6 35B-A3B permanece a referência de seleção de ação do escalão grande. Gemma 4 26B-A4B ainda tem qualidade de roteamento rígido melhor que DiffusionGemma neste replay salvo, mas DiffusionGemma é o outlier de velocidade: mediana de 0.35s contra 1.4s do Gemma 26B e 10.3s do Qwen 35B.

Essa latência do Qwen não deve ser lida como a palavra final sobre o modelo. Em cerca de dez segundos ele é muito mais lento que a execução de aproximadamente um segundo do Gemma 4 26B e que o caminho vLLM aquecido de subsegundo do DiffusionGemma, mas ainda acho que há espaço para melhorar o Qwen 3.6 35B-A3B com uma configuração melhor do vLLM. O sinal de qualidade é forte o suficiente para que a stack de serving mereça mais ajuste antes de tratarmos a lacuna de latência como permanente.

Os novos modelos não superaram os líderes anteriores em precisão rígida da primeira ação. O sinal mais forte deles é operacional: DiffusionGemma é genuinamente rápido pelo vLLM e com capacidade de visão, Gemma 4 12B Coder é leve e analisável, e North Mini Code é pesado, mas também analisável uma vez que seu formato nativo de ação é permitido. Os três precisam de trabalho de prompt antes de poderem desafiar as execuções antigas de Qwen, MiniMax, Sonnet ou Nemotron em seleção de ação.
