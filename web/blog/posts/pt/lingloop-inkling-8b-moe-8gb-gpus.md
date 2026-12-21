---
title: >
  LingLoop: um MoE de 8B inspirado no Inkling que vence um modelo ternário de 27B em tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Colocamos as camadas centrais do Ling-3.0-tiny em loop do jeito que a Thinking Machines faz com o Inkling 2 Mini, treinamos um adaptador de 12.63M de parâmetros com a base congelada e obtivemos o WebBrain-LingLoop-8B-A1.3B. Em nossa execução quantizada pareada, a build Q4_K_M de 5.62 GB marcou 59.38% na média BFCL amostrada, contra 57.50% do Bonsai 2.5 27B ternário de 5.99 GB.
excerpt: >
  O LingLoop pega uma base MoE híbrida congelada de 8B e executa suas 16 camadas centrais duas vezes por meio de um pequeno adaptador treinado de passagem cruzada. O resultado marca 61.25% na nossa média amostrada de tool calling do BFCL — 10.63 pontos acima da base — e, em uma execução quantizada pareada, sua build Q4_K_M de 5.62 GB vence o Bonsai 2.5 27B ternário de 5.99 GB (59.38% vs 57.50%).
titleTag: >
  LingLoop: um MoE de 8B inspirado no Inkling que vence um modelo ternário de 27B em tool calling - Blog do WebBrain
ogTitle: >
  LingLoop: um MoE de 8B inspirado no Inkling para GPUs de 8 GB
ogDescription: >
  Profundidade em loop em uma base MoE congelada de 8B: +10.63 pontos acima da base no BFCL amostrado e uma execução Q4_K_M pareada que supera o Bonsai 2.5 27B ternário de 5.99 GB.
twitterTitle: >
  LingLoop: MoE de 8B em loop, 1.3B ativos, cabe em 8 GB
twitterDescription: >
  Base congelada + adaptador de loop de 12.63M de parâmetros. 61.25% no BFCL amostrado; vence o Bonsai 2.5 27B ternário em uma execução Q4_K_M pareada.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Pegamos o [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), fizemos suas 16 camadas centrais rodarem duas vezes do jeito que o [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) faz com suas camadas do meio, e treinamos um **adaptador de 12.63M de parâmetros** com os pesos da base congelados. O resultado é o [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): cerca de 8B de parâmetros no total, 1.3B ativos por token, aproximadamente 5.3 GB quantizado e **59.38% na nossa média amostrada de tool calling do BFCL em uma execução quantizada pareada** — à frente do Bonsai 2.5 27B ternário de 5.99 GB, que marcou 57.50%. Publicamos todos os detalhes no [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## O que é o LingLoop

O LingLoop é nosso primeiro modelo de profundidade em loop. A ideia vem do Inkling 2 Mini da Thinking Machines, um transformer em loop cujas 12 camadas do meio rodam três vezes por forward pass, que avaliamos antes em nosso harness de planejamento no OpenRouter. O Inkling 2 Mini é grande — 26.4B no total, 5.4B ativos, cerca de 20 GB em precisão mista — então não cabe na classe de GPUs de 8 GB que a WebBrain atende.

O LingLoop aplica a mesma ideia estrutural a uma base pequena e já aberta: o Ling-3.0-tiny, um modelo híbrido mixture-of-experts de 24 camadas com 128 especialistas (8 ativos por token). Os pesos da base permanecem congelados; treinamos apenas um pequeno adaptador de passagem cruzada que permite que a segunda passagem das camadas em loop leia o estado da primeira. Aproximadamente 12.63M de parâmetros treináveis fizeram o trabalho.

Essa escolha de design é o ponto todo. Profundidade em loop costuma ser apresentada como uma mudança de arquitetura — você retreina ou reimplementa o modelo. Aqui é um acessório: o checkpoint da base não muda, o adaptador é pequeno e a segunda passagem roda por camadas virtuais isoladas em vez das físicas, então a primeira passagem é bit a bit a primeira passagem do modelo original.

## Como o loop funciona

As 24 camadas do Ling-3.0-tiny estão organizadas em seis blocos de `[3 KDA + 1 MLA]` — três camadas de atenção KDA mais uma camada MLA cada. O layout do LingLoop é:

- **Prelúdio, camadas 0..3:** roda uma vez
- **Núcleo, camadas 4..19:** roda duas vezes
- **Coda, camadas 20..23:** roda uma vez

A passagem 0 usa os slots físicos `4..19`. A passagem 1 roda as mesmas 16 camadas lógicas de novo, mas por meio de **slots virtuais isolados `24..39`** — conjuntos de pesos separados para o estado recorrente, para que a segunda passagem não sobrescreva a primeira.

Entre as duas passagens, o estado é trocado pelo adaptador treinado:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Os 12.63M de parâmetros adicionados são os leitores de atenção de profundidade e as portas rank-64 com inicialização zero nessa troca. Inicialização zero significa que, no início do treinamento, o adaptador é próximo de uma passagem identidade, o que preserva o comportamento da base congelada enquanto o loop aprende a fazer algo útil com a segunda travessia.

O modelo continua sendo uma máquina de 8B de parâmetros com cerca de 1.3B ativos por token. Uma passagem 2x sobre as camadas centrais custa computação, não capacidade — exatamente a troca que uma build quantizada de 5.3 GB pode pagar em uma GPU de 8 GB.

Rodemos a mesma ideia antes em uma base maior: o [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) faz loop nas camadas 5..14 do Ring-mini-2.0 com 10.5M de parâmetros adicionados. O LingLoop é o irmão menor, aplicado à base híbrida KDA/MLA:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Total / ativos | 16.4B / 1.4B | ~8B / 1.3B |
| Camadas físicas | 20 | 24 |
| Camadas em loop | `5..14` | `4..19` |
| Passagens | 2 | 2 |
| Slots virtuais | `20..29` | `24..39` |
| Parâmetros adicionados | 10.5M | 12.63M |
| Arquitetura GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 pontos acima da base

O benchmark é nossa avaliação amostrada de tool calling do BFCL: 80 casos de Python AST de turno único e 20 casos de simulador multi-turno. Todos os seis modelos abaixo rodaram os mesmos casos. Avaliamos o LingLoop a partir do seu checkpoint safetensors, o Inkling-2-Mini como GGUF IQ4_NL e as demais baselines como GGUF Q4_K_M; a média pondera igualmente as duas suítes.

| Modelo | Média BFCL de duas suítes |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

O modelo em loop vence com folga o MoE Qwen3.6 de 35B ativos e o Inkling 2 Mini, e fica a 6.25 pontos do Qwen3.8 denso de 27B com cerca de um terço dos parâmetros ativos por token.

A divisão é onde está a parte interessante. Contra a base Ling-3.0-tiny:

- Turno único: **73/80 → 74/80** — a base já estava perto do seu teto em tool calls de disparo único, então o loop quase não acrescenta nada aí.
- Multi-turno: **2/20 → 6/20** — o loop triplicou a conclusão multi-turno.

Esse padrão é o argumento a favor da profundidade em loop em configurações de agentes: tool calls de disparo único são um problema resolvido para modelos MoE pequenos, mas o uso multi-turno de ferramentas é onde modelos de classe 8B desmoronam, e uma segunda passagem pelas camadas centrais é um jeito barato de dar ao modelo uma segunda chance de manter o fio de uma conversa de ferramentas em várias etapas.

## Execução pareada de 8 GB: LingLoop Q4_K_M vs Bonsai 2.5 27B

Para tool calling nesse tamanho de pesos, pareamos o LingLoop com a melhor opção ternária quantizada atual: o [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), que cobrimos quando ele foi aberto. As duas builds GGUF rodaram os mesmos casos com prompts, limites de tokens e pontuação pareados. Os tamanhos de arquivo estão em GB decimais.

| Benchmark pareado | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL turno único | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turno | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval estrito | **77/120 (64.17%)** | 73/120 (60.83%) |

O LingLoop leva as margens em turno único e IFEval e empata no multi-turno. Na nossa média amostrada: **59.38% vs 57.50%** — um modelo de 8B com 1.3B de parâmetros ativos superando um modelo ternário de 27B que é 0.37 GB maior, na carga de trabalho de tool calling pela qual um agente de navegador vive ou morre.

Duas ressalvas honestas. O multi-turno ainda é 25% para os dois modelos, o que é baixo em termos absolutos; o loop dobrou isso no LingLoop em relação à base, mas a classe inteira de modelos ainda não é boa em conversas sustentadas de ferramentas. E os dois números vêm do nosso subconjunto amostrado, não da suíte BFCL completa.

## O que o LingLoop não é

Alguns limites que vale declarar de início, porque também os declaramos na ficha do modelo:

- **Só texto.** O LingLoop é um modelo de texto. Se você quer um modelo local que também consiga olhar páginas, esse é outro post.
- **Precisa de uma build específica do llama.cpp.** A arquitetura GGUF é `bailingmoe3_loop`, que ainda não está no llama.cpp padrão. Use uma build com suporte à família `bailingmoe_loop` — nossa validação rodou `test-llama-archs -a loop` com verde em `bailingmoe2_loop`, `bailingmoe3_loop` e `inkling2_loop`.
- **As builds quantizadas são experimentais.** Os checkpoints BF16 e quantizados reproduzem de perto o modelo de passagem única — PPL em um prompt de paridade de 58 tokens foi 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — mas recomendamos avaliação independente antes de construir caminhos de produção sobre eles.

O encaixe em 8 GB é a manchete, porém: a build Q4_K_M roda em uma única GPU de 8 GB com offload completo.

## Primeiros passos

Downloads (tamanhos em GB decimais, da [página do modelo](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Arquivo | Tipo | Tamanho |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Início rápido com uma build do llama.cpp compatível com `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Foi esse caminho de completion que produziu nossa resposta de validação (`391` para 17 × 23). Use `--single-turn` em vez de `--no-conversation` para aplicar o template de chat base do Ling; no caminho de chat o modelo pode emitir uma cadeia de raciocínio curta antes da resposta final.

## Discussão na comunidade e o que estamos observando

A [thread no r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) é onde estão os detalhes e as perguntas. As duas coisas que observamos mais de perto:

1. **Subir a arquitetura em loop para o upstream.** O `bailingmoe3_loop` funciona na nossa build do llama.cpp, mas o modelo não é fácil de rodar até que arquiteturas de MoE em loop cheguem a uma build padrão ou amplamente usada. Cada build do ecossistema que o suporta torna o lançamento real para mais gente.
2. **O multi-turno é a fronteira de verdade.** 25% de multi-turno em uma execução pareada de 8 GB é o melhor número que temos nesse tamanho, mas ainda é ruim em termos absolutos. O loop triplicou isso em relação à base, o que diz que a direção está certa; o tamanho da lacuna restante diz que ainda há muito trabalho no treinamento de agentes para modelos pequenos.

E se a história dos 8 GB se sustentar, o desdobramento óbvio é o RingLoop de 16B para a classe de 12–16 GB — mesmo loop, base maior, já no Hugging Face.

## Resumo

O LingLoop é uma aposta pequena em uma ideia grande: que profundidade em loop é um upgrade barato e aditivo para bases MoE abertas pequenas, e não uma reescrita completa de arquitetura. Um modelo de 8B congelado mais 12.63M de parâmetros treináveis ganhou 10.63 pontos de BFCL amostrado sobre a base, venceu um MoE de 35B ativos e um modelo ternário de 27B em execuções quantizadas pareadas e cabe em uma única GPU de 8 GB.

Ele é só texto, precisa de uma build específica do llama.cpp e sua pontuação multi-turno é baixa em termos absolutos. Mas, com 5.3 GB, hoje é o modelo de tool calling mais forte para o qual podemos apontar uma instalação WebBrain com GPU pequena — e ele é nosso, então podemos continuar melhorando.
