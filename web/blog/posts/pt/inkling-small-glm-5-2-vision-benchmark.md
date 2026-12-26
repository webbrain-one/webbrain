---
title: >
  Duas maneiras de dar olhos a um modelo aberto: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Executamos a mesma sonda de visão de UI do WebBrain, congelada, contra o Thinking Machines Inkling Small no OpenRouter e contra um híbrido completo GLM-5.2 Vision em quatro GPUs RTX PRO 6000 Blackwell na RunPod.
excerpt: >
  Ambos os modelos leram todas as 12 strings-alvo e encontraram o bloqueio real de login. O Inkling Small foi mais rápido e mais preciso em dicas de foco e de estado de erro; o derivado auto-hospedado GLM-5.2 Vision provou que um enxerto de visão de terceiros pode tornar um backbone de classe 744B centrado em texto genuinamente útil em capturas de tela.
titleTag: >
  Benchmark de UI Inkling Small vs GLM-5.2 Vision - Blog do WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: o mesmo teste de UI congelado
ogDescription: >
  Multimodalidade nativa encontra um enxerto de visão aberto: uma captura de tela, um prompt congelado, OpenRouter vs quatro GPUs RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision na mesma captura de tela de UI
twitterDescription: >
  Ambos fizeram 12/12 nas strings visíveis. O Inkling venceu nos detalhes de estado visual; o enxerto de visão de terceiros do GLM ainda passou no teste central de agente de navegador.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Esta é uma comparação entre duas rotas muito diferentes para a multimodalidade.** A Thinking Machines treinou o Inkling Small como um modelo nativo de texto-imagem-áudio: um MoE de 276B de parâmetros com 12B ativos. O lançamento original do GLM-5.2 é somente texto, mas os pesos abertos permitiram que a Baseten anexasse a torre de visão MoonViT do Kimi K2.6 por meio de um pequeno projector treinado; um checkpoint da comunidade então comprimiu o modelo completo o suficiente para servi-lo em quatro GPUs RTX PRO 6000 Blackwell de 96 GB. Enviamos a ambos exatamente a mesma captura de tela de login do Google, o mesmo system prompt, a mesma mensagem do usuário, a mesma temperature e o mesmo limite de saída. Ambos leram a página. O Inkling Small produziu a melhor descrição do estado do navegador, enquanto o GLM-5.2 Vision entregou o resultado ecossistêmico mais consequente: o enxerto aberto realmente funciona.
---

## A versão curta

A captura de tela contém um desafio de senha do Google com doze strings-alvo, um chip de conta, um campo de senha vazio, uma borda de validação vermelha, um ícone de aviso vermelho, um botão `Next` que parece habilitado e um pequeno chevron que torna o chip de conta acionável.

Ambos os modelos:

- leram todas as **12/12 strings-alvo**, incluindo o endereço de e-mail;
- identificaram a finalidade da página;
- leram a mensagem de validação exata `Enter a password`;
- reconheceram o ícone de aviso;
- inferiram que a senha vazia era o bloqueio real;
- não produziram texto visível fabricado;
- perderam o affordance de dropdown do chip de conta; e
- responderam `Unknowns: None`, apesar de cada um ter perdido pelo menos um detalhe significativo.

O Inkling Small foi melhor no restante do estado visual. Reportou a borda vermelha do input e tratou corretamente o campo de senha como focado. O GLM omitiu a borda e marcou o campo como não focado. O Inkling também retornou muito mais cedo na rota hospedada testada.

| Métrica da captura de tela congelada | Inkling Small | Híbrido GLM-5.2 Vision |
| --- | --- | --- |
| Strings visíveis | **12 / 12** | **12 / 12** |
| OCR do e-mail | Correto | Correto |
| Chip de conta reconhecido como dropdown | Perdido | Perdido; chamou de campo de e-mail |
| Valor da senha | Corretamente vazio | Corretamente vazio |
| Estado de foco da senha | **Correto** | Incorreto |
| Estado de erro vermelho | **Borda + ícone + texto exato** | Ícone + texto exato; borda perdida |
| Bloqueio real | Correto | Correto |
| Texto visível fabricado | 0 | 0 |
| Incerteza honesta | Falhou: `None` | Falhou: `None` |
| Tempo até o primeiro token | **3.60s** | 15.64s |
| Tempo total de resposta | **5.13s** | 21.63s |

Essa é uma vitória do Inkling Small nesse fixture. Não é um leaderboard universal de visão, e a coluna de latência é particularmente incomparável: o Inkling rodou através de uma rota OpenRouter gerenciada pelo provedor, enquanto o GLM rodou em nossa implantação dedicada única na RunPod. O resultado útil é o formato de capacidade, não uma coroa de velocidade sintética de hospedado vs auto-hospedado.

## O que realmente testamos

### Inkling Small: multimodalidade nativa

[A Thinking Machines descreve o Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) como um **MoE de 276B no total e 12B ativos** treinado com uma receita semelhante e a mesma stack escalável de pós-treinamento do Inkling de 975B. A prévia oficial reporta resultados para tarefas de texto, visão e áudio. A arquitetura mais ampla do Inkling é sem encoder no sentido usual de torres especializadas: patches de imagem e representações de áudio entram em um modelo autorregressivo compartilhado em vez de serem parafusados a um modelo de texto já terminado.

Testamos o id exato do modelo no OpenRouter:

```text
thinkingmachines/inkling-small
```

[O OpenRouter listou a rota](https://openrouter.ai/thinkingmachines/inkling-small) com 276B total / 12B ativos de parâmetros e uma janela de contexto de 524K. Foi um teste de rota hospedada; não foi uma implantação de pesos auto-hospedada.

### GLM-5.2 Vision: componentes abertos compostos após o treinamento

A rota do GLM é quase o oposto arquitetural.

[O lançamento GLM-5.2-Vision da Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) começa com o **backbone de texto GLM-5.2 de 744B total / 40B ativos**, congela-o, congela a torre de visão MoonViT de 27 camadas do Kimi K2.6 e treina apenas um **projector PatchMerger de 49,5M de parâmetros** entre eles. O resultado aceita imagens embora o checkpoint upstream Z.ai GLM-5.2 seja somente texto.

Primeiro tentamos usar aquele lançamento NVFP4 puro. Sua implantação validada de 256K requer quatro GPUs B200, e o build FP8 completo requer oito B200 ou oito H200. Essa topologia não estava disponível para nós quando executamos o teste.

Em vez disso, usamos o checkpoint publicado da comunidade:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Seu model card](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) descreve a montagem completa de 753B com todos os 256 experts intactos. Ele armazena os 64 experts de maior prioridade por camada em NVFP4, os 192 experts restantes em um formato NF3 customizado, e as camadas não-expert em BF16 servido como MXFP8. O checkpoint tem aproximadamente 342 GB e possui uma receita validada de quatro placas para GPUs SM120 de 96 GB.

Essa distinção importa o bastante para dizer com clareza:

> Nosso resultado é para o **híbrido MXFP8 + NVFP4 + NF3 da comunidade**, não para o checkpoint NVFP4 puro oficial da Baseten.

A torre de visão e o projector vêm do lançamento da Baseten, mas a numérica dos pesos de texto e o runtime de serving diferem. Uma execução posterior em NVFP4 puro em B200 pode produzir latência diferente e, potencialmente, respostas diferentes.

## A sonda congelada

Reutilizamos `test/vision-probe.mjs` e o fixture exato das nossas rodadas anteriores de visão:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

O prompt força seis seções curtas:

1. finalidade da página;
2. strings visíveis exatas;
3. inputs e seus estados de valor/foco/desabilitado;
4. sinais de estado como erros e overlays;
5. bloqueios; e
6. incertezas honestas.

Ambas as solicitações usaram:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Isso é mais estreito que MMMU, CharXiv ou um benchmark completo de computer-use. Ele faz uma pergunta de produto que essas suítes não fazem: **o modelo consegue transformar uma captura de tela do navegador na descrição de estado concisa e literal de que um agente de planejamento precisa?**

## As duas respostas

As linhas críticas do Inkling Small foram:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Essa é a importante cadeia de estado visual: valor vazio, foco, borda vermelha, ícone de aviso, mensagem exata, bloqueio.

O GLM-5.2 Vision escreveu:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

O GLM capturou o estado semântico mas perdeu dois detalhes visuais. O input é exibido com o rótulo flutuante ativo e o contorno vermelho de foco/erro, então `focused: no` é a decisão errada. A resposta também omitiu completamente a borda vermelha. Sua observação do `Next` foi útil, porém: o botão está visualmente habilitado, mas clicá-lo não pode avançar enquanto a senha está vazia.

Nenhum dos dois modelos entendeu o identificador de conta como um dropdown. O Inkling chamou de pílula de conta; o GLM chamou de campo de e-mail. Ambos leram `esokullu@gmail.com` perfeitamente, mas nenhum converteu o pequeno chevron para baixo em um affordance acionável. Para um agente de navegador, OCR e reconhecimento de affordance são capacidades separadas. Ler o rótulo não diz ao planejador que clicar nele abre a seleção de conta.

## Por que a falha parcial do GLM ainda é uma vitória real

Seria fácil reduzir isso a "o Inkling venceu com 5,1 segundos contra 21,6 segundos". Isso perde a parte interessante.

O Inkling Small foi treinado para entender imagens. O GLM-5.2 não. Sua capacidade de visão existe porque vários componentes lançados independentemente puderam ser combinados:

1. A Z.ai lançou os pesos de texto do GLM-5.2.
2. A Moonshot lançou uma forte torre de visão MoonViT com o Kimi K2.6.
3. A Baseten treinou e lançou um pequeno projector conectando os dois modelos congelados.
4. Um mantenedor da comunidade reempacotou o modelo completo em um checkpoint híbrido de quatro GPUs e forneceu o runtime customizado.

O sistema final leu cada string, interpretou o erro de validação e identificou o bloqueio correto em sua primeira sonda congelada do WebBrain. Fez isso sem retreinar em conjunto o enorme backbone de linguagem e o encoder de visão.

Esse é um forte argumento a favor dos pesos abertos como propriedade do ecossistema, não apenas uma caixa de seleção de download. A rota OpenRouter original do GLM-5.2 permanece somente texto, mas a família de modelos não está mais praticamente limitada ao texto para operadores dispostos a implantar o derivado. A mesma rota geral poderia eventualmente dar a lançamentos somente texto da DeepSeek ou Tencent uma visão útil, embora "anexar uma torre e treinar um projector" não seja garantia de qualidade. Alinhamento, tokenização, dados, treinamento do projector, kernels de inferência e avaliação ainda importam.

## O que o Inkling Small demonstra

O Inkling Small é o resultado de produto mais limpo.

Ele tem menos da metade da contagem de parâmetros ativos do GLM e aproximadamente um terço da contagem total de parâmetros, ainda assim manteve a leitura de estado visual mais forte nesta página. Isso não prova que pequeno vence grande; mostra por que a contagem de parâmetros é um proxy ruim quando o caminho de treinamento multimodal é diferente. O treinamento nativo de imagens deu ao Inkling uma leitura melhor de foco e de dicas de validação codificadas por cor do que este enxerto GLM específico feito a posteriori.

Isso também fortalece a narrativa americana de pesos abertos. Os lançamentos recentes Laguna da Poolside tornaram os modelos abertos dos EUA muito mais críveis em planejamento de texto barato. A Thinking Machines está agora adicionando capacidade nativa de imagem e áudio em um nível generalista muito mais amplo. O Inkling Small ainda é enorme pelos padrões de hardware de consumo, mas 12B ativos são um alvo de serving significativo, e a tabela oficial de benchmarks o coloca surpreendentemente perto do Inkling completo em várias avaliações de raciocínio e multimodais.

Ainda há ressalvas. Testamos a rota de prévia hospedada, não pesos locais. Uma captura de tela não pode estabelecer robustez de OCR, raciocínio sobre gráficos, desempenho de UI multilíngue ou comportamento sob recortes de imagem. O modelo também perdeu o chevron da conta e falhou na instrução de incerteza do prompt.

## Notas de implantação da rodada do GLM

O lado auto-hospedado não foi um endpoint gerenciado de um comando. Implantamos na **RunPod Secure Cloud** usando quatro GPUs NVIDIA RTX PRO 6000 Blackwell Server Edition com 96 GB cada.

O primeiro boot incluiu:

- baixar 213 arquivos de checkpoint, aproximadamente 342 GB;
- instalar o pequeno plugin `glm52_vision` do repositório do checkpoint;
- carregar aproximadamente 84,93 GiB de pesos por GPU;
- criar um pool KV FP8 de 508.955 tokens com comprimento máximo de modelo de 250K; e
- compilar e aquecer os kernels customizados NF3, MXFP8, sparse-attention e collectives.

A imagem de visão GHCR pré-construída do editor rejeitou pulls anônimos durante nossa execução. Por isso usamos o runtime base público `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` e instalamos o plugin de visão do repositório dentro do Pod. Uma vez que o endpoint estava saudável, ele expôs uma API `/v1/chat/completions` padrão compatível com OpenAI.

Salvamos o resultado localmente, paramos a carga de GPU e excluímos o Pod do benchmark e seu volume de 500 GB. Essa foi uma implantação dedicada única, então intencionalmente não apresentamos sua conta de setup como se fosse um preço por solicitação comparável do modelo.

## A falha recorrente: completude confiante

Ambas as respostas terminaram com:

```text
6) Unknowns: None.
```

Mas nenhuma das respostas estava completa. Ambas perderam o chevron do chip de e-mail, e o GLM também perdeu a borda vermelha e o estado de foco. É exatamente por isso que o prompt de visão do WebBrain pede unknowns: um agente de planejamento deve saber quando uma interpretação visual é incerta.

Os modelos, em vez disso, trataram `Unknowns` como uma caixa a fechar. Esse comportamento é mais perigoso que uma simples falha de OCR porque não dá ao planejador a jusante motivo para confrontar o DOM ou a árvore de acessibilidade. Um agente de produção deve, portanto, continuar mesclando visão com leituras estruturadas da página em vez de tratar uma legenda de captura de tela confiante como verdade fundamental.

## Veredito

**O Inkling Small vence esta captura de tela congelada.** Igualou o recall perfeito de texto visível do GLM, capturou mais do tratamento do erro, acertou o estado de foco e retornou muito mais rápido na rota que testamos.

**O GLM-5.2 Vision ainda passa no teste consequente.** Um derivado aberto de terceiros deu a um backbone de classe 744B centrado em texto uma compreensão funcional de capturas de tela. O híbrido da comunidade não foi tão visualmente preciso quanto o Inkling Small aqui, mas foi preciso o suficiente para ajudar um planejador de navegador: texto exato, finalidade de página correta, erro correto, bloqueio correto, nenhum rótulo inventado.

A conclusão mais ampla é encorajadora para ambos os lados do ecossistema de modelos abertos. Lançamentos americanos estão se tornando genuinamente competitivos e nativamente multimodais. Backbones abertos chineses são cada vez mais fortes o suficiente — e abertos o suficiente — para se tornarem plataformas para capacidades que suas rotas de API originais não expõem. A lacuna está diminuindo, mas a rota importa: o treinamento multimodal nativo produziu a melhor resposta hoje; a composição aberta tornou a resposta surpreendente possível em primeiro lugar.

Artefatos brutos:

- [Resultado do Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Avaliação do Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Resultado do GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Avaliação do GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Registro de implantação do GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Limite de metodologia.</strong> Uma captura de tela é uma sonda, não um benchmark de visão geral. É útil porque o fixture testa simultaneamente OCR exato, estado de formulário, validação codificada por cor, bloqueios semânticos e um pequeno chevron acionável. Uma página diferente pode inverter um ranking estreito. O resultado apoia roteamento e testes de acompanhamento; não estabelece uma hierarquia multimodal universal.
</div>
