---
title: >
  Loyal 6GB: um modelo ternário 27B em 6,16 GB para planners locais
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  A Loyal AI lançou o Loyal 6GB em 16 de dezembro de 2026: um modelo ternário de 26,90B construído sobre o Qwen3.8-27B que cabe em um único GGUF de 6,16 GB. Contexto completo de 262K, thinking e tool calls — com benchmarks do fabricante que superam tanto o modelo base de 16 bits quanto o Ternary Bonsai 2.5.
excerpt: >
  O Loyal 6GB compacta um modelo 27B baseado no Qwen3.8 em um único arquivo de 6,16 GB com pesos ternários, mantendo a janela de contexto completa de 262K além de thinking e tool calls. As pontuações divulgadas pelo fabricante lideram sobre o Ternary Bonsai 2.5 em seguimento de instruções e tool calling. O porém: exige um build corrigido do llama.cpp e ainda não existem benchmarks independentes.
titleTag: >
  Loyal 6GB: um modelo ternário 27B em 6,16 GB - Blog do WebBrain
ogTitle: >
  Loyal 6GB: um modelo ternário 27B em 6,16 GB para planners locais
ogDescription: >
  O primeiro checkpoint da Loyal AI ternariza o Qwen3.8-27B em um GGUF de 6,16 GB com o contexto completo de 262K, thinking e tool calls intactos. Benchmarks do fabricante superam o Bonsai 2.5; verificação independente ainda pendente.
twitterTitle: >
  Loyal 6GB: modelo ternário 27B em 6,16 GB
twitterDescription: >
  A Loyal AI ternarizou o Qwen3.8-27B em um GGUF de 6,16 GB — contexto 262K, thinking, tool calls. Pontuações próprias superam o Bonsai 2.5; ainda sem benchmarks independentes.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

A Loyal AI lançou o [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) no Hugging Face em 16 de dezembro de 2026, e ele vem subindo nas paradas de tendência desde então — cerca de 265.000 downloads e 650 curtidas em cinco dias. A versão curta: um modelo de 26,90B parâmetros construído sobre o Qwen3.8-27B, com quase todo peso armazenado como `-1`, `0` ou `+1`, compactado em um único GGUF de 6,16 GB — 8,7 vezes menor que o mesmo modelo em 16 bits (53,8 GB). Ele mantém a janela de contexto completa de 262K, pensa antes de responder e chama ferramentas, e seus benchmarks relatados pelo fabricante superam tanto o modelo base de 16 bits quanto o Ternary Bonsai 2.5 27B da Prism ML em seguimento de instruções e tool calling. Para quem executa um planner local em uma GPU de 16 GB, este é o mais novo concorrente no nicho ternário de 27B que temos acompanhado.

## O que é o Loyal 6GB

O Loyal 6GB é o primeiro checkpoint da [Loyal AI](https://loyal.ai/) (visão geral do modelo em loyal.ai/6gb), e o card deixa explícito que é um trabalho em andamento: "This is the first checkpoint of Loyal 6GB. We are still training it." O posicionamento é de IA local para assistente pessoal — seguir instruções, chamar as ferramentas certas, concluir uma tarefa — com o argumento de privacidade dito de forma direta: o que você pergunta fica na sua máquina.

Três capacidades importam para trabalho com agentes, todas presentes neste único checkpoint:

- **Contexto completo de 262.144 tokens** — a compressão ternária não encurta a janela de contexto.
- **Thinking ativado por padrão** — a saída de raciocínio pode ser desativada por requisição com `chat_template_kwargs: {"enable_thinking": false}`.
- **Tool calls** — chamada de funções compatível com OpenAI via llama-server, com presence penalty recomendada de 1,5 para conversas com uso intenso de ferramentas.

## Arquitetura: Qwen3.8-27B ternário

O [model card](https://huggingface.co/LoyalAI/loyal-6gb) descreve o modelo como um Transformer denso da classe 27B construído sobre o [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), usando "atenção linear híbrida e completa". O esquema ternário restringe os pesos do decodificador a `{-1, 0, +1}`; a tabela de arquivos do card traz o layout exato:

| Componente | Formato | Tamanho |
| --- | --- | --- |
| Pesos do decodificador | ternário (TQ1_0) | 5,13 GB |
| Camada de saída | Q3_K | 0,55 GB |
| Embeddings de tokens | Q2_K | 0,42 GB |
| **Arquivo total** | `loyal-6gb.gguf` | **6,16 GB** (6.163.839.520 bytes) |

O modelo inteiro — pesos, tokenizador e template de chat — está em um único arquivo GGUF com SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (publicado em `SHA256SUMS`). Como os pesos ocupam 6,16 GB por si sós, uma placa de 16 GB mantém cerca de 9 GB de folga para KV cache — o suficiente para rodar contextos longos sem dividir o modelo. O card observa que também é possível rodá-lo apenas na CPU com `--gpu-layers 0`.

## Runtime: é necessário um llama.cpp com patch

Esta é a principal ressalva para adoção. Os pesos ternários são armazenados em uma **base rotacionada**, então o arquivo não roda no llama.cpp padrão. Você precisa compilar o llama.cpp no commit fixado `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` e aplicar `runtime/llama-cpp-explicit-post.patch` do repositório do modelo, e então servir com:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Isso fornece uma API compatível com OpenAI em `http://127.0.0.1:8080/v1`. A receita de amostragem vem direto do card; o presence penalty desencoraja o modelo de alterar nomes ou códigos que precisa repetir exatamente, e pode ser reduzido em direção a 0 quando isso acontecer.

## Benchmarks: relatados pelo fabricante, e fortes

Todos os números abaixo são da própria Loyal AI, retirados do model card, ao lado dos dois pontos de referência: Qwen3.8-27B em 16 bits completos e Ternary Bonsai 2.5 27B da Prism ML (o outro ternário 27B construído sobre a mesma base):

| Capacidade | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Seguimento de instruções | IFEval | 91,3 | 90,8 | **91,8** |
| Seguimento de instruções (novas regras) | IFBench | 71,0 | 71,0 | **75,9** |
| Resolução de problemas do usuário | τ²-bench | 80,6 | 82,0 | **82,4** |
| Tool calling | BFCL v3 | 71,2 | 72,6 | **76,2** |
| Ferramentas e memória | BFCL v4 | 70,8 | 67,2 | **75,0** |
| Conclusão de tarefas | τ³-bench | 72,8 | 73,9 | **84,2** |

O Loyal 6GB lidera todas as seis linhas nesses números autorrelatados, incluindo um salto de 10,3 pontos sobre o Bonsai 2.5 em conclusão de tarefas no τ³-bench. O detalhamento do BFCL v4: non-live AST 84,4, live 78,2, detecção de irrelevância 77,9, memória 69,3 e multi-turn 53,0 — a pontuação multi-turn é a célula mais fraca e um bom ponto para testar antes de confiar nele em sessões agênticas longas.

## Benchmarks independentes: nenhum ainda

O modelo tem cinco dias de idade, portanto **ainda não existem benchmarks de terceiros** — cada pontuação acima foi relatada pelo fabricante. Vamos rodá-lo em nosso harness congelado de browser-planner quando o runtime com patch for verificado de ponta a ponta, e atualizar este post com resultados comparáveis contra o Bonsai 2.5 27B (que já medimos em nossa comparação de GPUs de 16 GB) e nossos builds LingLoop.

## OpenRouter: não listado

Verificado na API de modelos do OpenRouter em 21 de dezembro de 2026: o Loyal 6GB **não está listado no OpenRouter**. Este é um lançamento local-first — o download é o produto, e o arquivo de 6,16 GB foi feito para ficar na sua própria máquina ao lado dos seus outros aplicativos.

## Contexto do WebBrain: o nicho ternário 27B ganha um terceiro nome

Nossa cobertura tem acompanhado esse nicho de perto: o Ternary Bonsai 2/2.5 27B da Prism ML (~6 GB, mesma base Qwen3.8-27B) se tornou nossa primeira recomendação de planner para GPUs de 16 GB na [comparação LFM 2.5 / Gemma 4 / Qwen 3.5](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), e o [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) abriu o código da receita de ternarização. O Loyal 6GB é o terceiro concorrente sério no mesmo modelo base, com duas diferenças que importam para o WebBrain:

1. **Ele afirma ter números de tool-calling melhores que o Bonsai 2.5** (BFCL v3/v4, τ-bench) — se execuções independentes confirmarem mesmo metade dessa margem, ele supera no papel o atual principal candidato a planner.
2. **O runtime é o atrito.** O Bonsai roda no runtime da Prism ML; o Loyal exige um commit fixado do llama.cpp mais um patch. O marketplace de modelos offline do WebBrain teria de distribuir esse build customizado antes que este modelo seja um candidato pronto para uso — até lá, é um modelo para "observar e avaliar", não uma recomendação.

Pelo lado positivo: 6,16 GB de pesos deixam uma folga confortável para KV cache tanto na RTX 5060 Ti 16 GB quanto na RTX 4060 Ti 16 GB, thinking e tool calls já vêm integrados em vez de ajustados depois, e a licença Apache 2.0 mantém a cadeia de licenciamento limpa (o base Qwen3.8-27B também é Apache 2.0).

O laboratório não está desacelerando: o [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), um fine-tune do Qwen4-35B-A3B sob Apache 2.0, chegou um dia depois do Loyal 6GB e já está em alta. Vale a pena acompanhar — mas é o Loyal 6GB que muda a conversa sobre planners para GPUs de 16 GB.

## Ressalvas

- **Primeiro checkpoint, ainda em treinamento** — o card diz isso explicitamente; espere que os números mudem.
- **Apenas benchmarks do fabricante** — nada independente ainda; trate a tabela como uma afirmação do fornecedor até medirmos.
- **Exige llama.cpp com patch** — ainda sem suporte em runtimes padrão; isso bloqueia o uso imediato na maioria das stacks locais.
- **Tool calling multi-turn (53,0 no BFCL v4)** é o ponto mais fraco nos próprios números do card.