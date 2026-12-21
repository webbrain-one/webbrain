---
title: >
  GLM-5.2 ainda não é a nova referência de planner do WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Executamos z-ai/glm-5.2 nas suítes de planner de first tool de browser-agent frozen, full, mid e compact do WebBrain na NVIDIA. Ele deveria ser um candidato de modelo aberto de fronteira mais forte que a antiga referência Sonnet, mas este resultado estreito de planner é mais cauteloso.
excerpt: >
  GLM-5.2 concluiu quatro suítes de planner do WebBrain com 100 casos cada, com zero erros de transporte após execuções retomadas. A linha frozen fica em 69% de alinhamento com o Sonnet, 21 primeiras chamadas exatas e 36 correspondências de nome de ferramenta ideais.
titleTag: >
  GLM-5.2 ainda não é a nova referência de planner do WebBrain - Blog do WebBrain
ogTitle: >
  GLM-5.2 ainda não é a nova referência de planner do WebBrain
ogDescription: >
  z-ai/glm-5.2 concluiu as suítes de planner frozen, full, mid e compact do WebBrain na NVIDIA, mas seus resultados de first tool ainda não o tornam um novo ponto de referência do WebBrain.
twitterTitle: >
  Benchmark de planner do WebBrain com GLM-5.2
twitterDescription: >
  GLM-5.2 via NVIDIA: resultados de planner de first tool do WebBrain em frozen/full/mid/compact, com 69% de alinhamento Sonnet no frozen e sem alegações de velocidade de serving.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` é o tipo de candidato de modelo aberto de fronteira que deveria chamar a atenção do WebBrain. Executamos o modelo no conjunto de planner frozen do WebBrain e nos níveis de prompt Full, Mid e Compact atuais usando o endpoint de chat-completions compatível com OpenAI da NVIDIA. A expectativa anterior era alta: essa classe de modelo deveria ser melhor que a antiga referência Sonnet em muitos contextos gerais. No entanto, no harness de planner de first tool de browser-agent do WebBrain, o resultado é útil, mas não define referência.
---

## Por que esta execução importa

[A referência da API da NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) lista `z-ai/glm-5.2` como um Large Language Model disponível por meio de sua API de chat-completions. Isso o tornou um alvo fácil para uma checagem de planner do WebBrain: mesmo runner, mesma lente de pontuação de first tool, mas um modelo que deveria pertencer mais perto da fronteira do que o snapshot antigo do Sonnet que temos usado como linha de referência estável.

Essa última frase é importante. Nós **não** lemos "Sonnet match" como uma pontuação universal de inteligência. Nestes posts, ela significa algo mais estreito: o modelo escolheu o mesmo nome de primeira ferramenta que a linha salva do Claude Sonnet 4.6 de 23 de maio de 2026? Essa linha do Sonnet é útil porque nos dá um traço de comportamento fixo e real de um agente de navegador. Ela não é sagrada.

A pergunta aqui foi simples: o GLM-5.2 pode se tornar um ponto de referência de planner melhor para o WebBrain, ou ao menos deslocar com clareza o baseline antigo em forma de Sonnet?

Não a partir desta execução.

## O que executamos

A execução frozen usou o mesmo baseline do WebBrain de 23 de maio de 2026 usado pelos posts recentes de planner: o prompt de sistema e o schema de 41 ferramentas do Claude Sonnet 4.6, com system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Depois executamos os níveis de prompt WebBrain Act atuais com os schemas de ferramentas atuais:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Esta foi uma execução nativa de OpenAI structured-tools. Nenhum fallback de chat-template foi usado, e os payloads de requisição não foram salvos.

Uma nota operacional: usamos o free tier da NVIDIA, então o conjunto completo demorou muito e precisou de passadas retomadas. Eu não usaria esta execução para fazer alegações de desempenho de serving.

Arquivos de resultado no repositório:

| Suíte | Diretório de resultados |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Resultados

A parte mais saudável do resultado é a confiabilidade: as quatro suítes incluídas terminaram com 100/100 casos, e cada primeira chamada de ferramenta analisada usou um nome de ferramenta válido para o schema daquela suíte.

A leitura da qualidade de planner é mais mista. A linha frozen é a comparação maçã com maçã mais limpa contra o traço antigo do Sonnet, e fica em 69/100 de alinhamento de nomes com o Sonnet. Isso é respeitável, mas não suficiente para tornar o GLM-5.2 a nova âncora deste benchmark. Os níveis atuais Full, Mid e Compact todos permanecem aproximadamente na mesma faixa, o que é útil porque sugere que o resultado não é apenas um artefato do prompt frozen.

As pontuações exata e de nome ideal também são cautelosas. O GLM-5.2 pode escolher ferramentas de navegador razoáveis, mas não pousa de forma consistente na primeira ação canônica do WebBrain nesses casos frozen.

## Leitura

Minha leitura é: o GLM-5.2 continua sendo um modelo importante a manter na matriz do WebBrain, mas este resultado não substitui a antiga referência do Sonnet. Ele deveria ser mais forte que aquele snapshot antigo do Sonnet em termos amplos de capacidade de modelo; este harness está simplesmente fazendo uma pergunta diferente e mais estreita.

A melhor próxima comparação provavelmente não é outra linha antiga do Sonnet. É o próximo lote de fronteira: ChatGPT 5.6 Sol, Claude Fable 5 e outros sistemas de nível superior novos à medida que se tornem práticos de executar pela mesma suíte. Também podemos reexecutar o GLM-5.2 fora do free tier, onde as restrições operacionais são mais limpas.

Por enquanto, a conclusão conservadora é:

> O GLM-5.2 é um candidato sério de planner do WebBrain, mas ainda não é o novo ponto de referência de planner do WebBrain.
