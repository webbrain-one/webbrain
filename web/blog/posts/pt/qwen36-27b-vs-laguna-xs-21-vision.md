---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: qual LLM local é melhor?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B e Laguna XS 2.1 trilham caminhos radicalmente diferentes rumo à IA multimodal local. Comparamos as arquiteturas, os resultados do planejador do WebBrain, as compensações de hardware e o novo checkpoint experimental de visão do Laguna.
excerpt: >
  O Qwen continua sendo o modelo multimodal local mais seguro e pronto para uso, mas a nova ponte de visão MoonViT do Laguna XS 2.1 transforma o MoE de 3B ativos da Poolside em uma concorrente séria — e aproxima muito os modelos de pesos abertos americanos e chineses de um confronto direto.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - Blog do WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: qual modelo local vence?
ogDescription: >
  Multimodalidade nativa densa versus um MoE de 3B ativos com uma nova ponte de visão MoonViT: arquitetura, dados do benchmark do WebBrain e o veredito da implantação local.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  O Qwen ainda é o VLM local mais seguro hoje. A nova ponte de visão do Laguna torna o MoE americano de 3B ativos um desafiante sério.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Até agora, o Qwen 3.6 27B era a resposta fácil.** Ele é denso, nativamente multimodal, quantizável de forma realista para uma RTX 5090, e já foi servido com sucesso em nosso teste local de planejador. O Laguna XS 2.1 foi mais rápido e mais barato na nossa comparação hospedada mais recente, mas o modelo upstream era apenas texto. O novo [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) muda a forma dessa decisão: o Laguna agora é uma concorrente multimodal local de verdade, embora seu pacote de visão ainda seja experimental e ainda não seja uma versão de serving pronta para substituição direta.
---

## A resposta curta

Se você quer um único modelo local comprovado para texto, capturas de tela e vídeo **hoje**, escolha o [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Ele tem integração multimodal nativa, instruções de serving maduras e um caminho NVFP4 prático para uma RTX 5090 de 32GB.

Se você prioriza velocidade, eficiência agêntica e o potencial de um modelo americano de codificação de pesos abertos que agora pode ganhar visão, o [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) é de repente uma concorrente forte. Sua arquitetura MoE é uma grande vantagem: o modelo armazena 33B parâmetros, mas ativa apenas 3B por token, então pode usar muito menos computação por token do que o Qwen denso. Nosso benchmark de texto com o mesmo payload já colocava o Laguna à frente em consenso de pares por ação exata, latência mediana e custo de replay hospedado.

Mas este não é um novo benchmark de visão. Nossa linha medida do Laguna era **não visual**: a rota do OpenRouter testada aceitava apenas texto, e a suíte não enviou imagens a nenhum modelo. O novo checkpoint muda a superfície de capacidade do Laguna, não as pontuações históricas. A inferência de imagem de ponta a ponta e a equivalência NVFP4 do pacote de visão também seguem pendentes.

Por isso, nosso veredito é:

- **Melhor modelo multimodal local pronto para uso:** Qwen 3.6 27B.
- **Melhor arquitetura para potencial bruto de velocidade:** Laguna XS 2.1 Vision.
- **Possível vencedor após serving e validação do agente visual:** genuinamente em aberto.

## Duas arquiteturas muito diferentes

Esses modelos ocupam uma conversa parecida sobre implantação local, mas não gastam computação do mesmo jeito.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Backbone de linguagem | Híbrido de transformer denso | Transformer Mixture-of-Experts |
| Parâmetros totais / ativos | 27B / 27B | 33B / 3B por token |
| Profundidade de linguagem | 64 camadas | 40 camadas |
| Tamanho oculto | 5,120 | 2,048 |
| Mistura de sequência | Três camadas de atenção linear Gated DeltaNet para cada camada de atenção completa | Três camadas de atenção de janela deslizante de 512 tokens para cada camada de atenção global |
| Disposição de especialistas | Nenhuma; todo parâmetro de linguagem faz parte do modelo denso | 256 especialistas roteados mais um especialista compartilhado; oito especialistas roteados selecionados por token |
| Contexto nativo | 262,144 tokens | 262,144 tokens |
| Caminho de visão | Codificador de visão Qwen integrado de 27 camadas e 1,152 dimensões | Torre MoonViT congelada de 27 camadas e 1,152 dimensões do Kimi K2.6 mais um projetor PatchMerger treinado |
| Ponte visão-para-linguagem | Integrada à arquitetura de geração condicional do Qwen liberada | 30,679,808 parâmetros BF16 recém-treinados que mapeiam características visuais mescladas de 4,608 dimensões para o espaço de tokens de 2,048 dimensões do Laguna |
| Superfície de entrada liberada | Texto, imagem e vídeo | Pacote experimental de imagem-texto; integração de serving e validação final de imagem pendentes |
| Formato da licença | Apache 2.0 | Backbone OpenMDW-1.1 mais termos MIT Modificado do Kimi K2.6 para a torre de visão |

O [model card do Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) descreve um modelo de linguagem denso de 27B com 64 camadas. Seu padrão repetido é três camadas Gated DeltaNet seguidas por uma camada de atenção completa com gate. Esse híbrido corta o custo do processamento de sequências longas sem rotear tokens por diferentes especialistas feed-forward. Cada token ainda usa o backbone denso de 27B.

A multimodalidade do Qwen faz parte da arquitetura do modelo liberado. Seu codificador de visão de 27 camadas usa estados ocultos de 1,152 dimensões, patches de 16 pixels, mesclagem espacial 2x2 e uma saída de 5,120 dimensões que corresponde ao backbone de linguagem. Os IDs de tokens de imagem e vídeo, o comportamento do processador e os exemplos de serving já estão conectados ao checkpoint.

O [Laguna XS 2.1 da Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) ataca a eficiência pela outra direção. Ele armazena 33B parâmetros totais, mas ativa apenas 3B por token. Trinta de suas 40 camadas usam uma janela deslizante de 512 tokens; dez usam atenção global. Seus 256 especialistas roteados dão ao modelo muito mais especialização armazenada do que sua computação ativa sugere.

**Esse design MoE é um plus, especialmente para velocidade.** O Qwen precisa executar seu backbone denso de 27B para cada token; o Laguna roteia cada token por um subconjunto pequeno de especialistas e ativa apenas 3B parâmetros. Com um mecanismo de serving que tenha roteamento e kernels MoE eficientes, o Laguna deve precisar de substancialmente menos computação de modelo de linguagem por token gerado e pode oferecer latência menor ou vazão maior. Nossa medição hospedada é consistente com essa vantagem arquitetural: o Laguna alcançou mediana de 1.15 segundo contra 2.23 segundos do Qwen, com um p95 muito mais apertado.

Esses números de latência vieram de rotas de nuvem, não da mesma GPU física. Em nossa visão, a diferença pode ficar ainda maior em uma única RTX 5090 quando o Laguna tiver um runtime local otimizado: o Qwen tem de executar um modelo de linguagem denso de 27B para cada token gerado, enquanto o roteador do Laguna ativa aproximadamente 3B. Um confronto local direto também eliminaria agendamento, batching, rede e diferenças de rota do provedor de nuvem. Essa é uma expectativa arquitetural, não um resultado que já medimos; o pacote Laguna Vision ainda precisa de seu caminho de serving de ponta a ponta na 5090.

O novo checkpoint de visão do WebBrain deixa esse backbone do Laguna congelado. Ele também congela uma torre MoonViT de 27 camadas do [Kimi K2.6 da Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). O único componente recém-treinado é um projetor de 30.68M parâmetros: normalização de camadas, uma mesclagem de patches 2x2 e depois duas transformações lineares com GELU para transformar características do MoonViT em tokens do Laguna. O projetor foi treinado em 100,000 exemplos, com até 512 tokens de imagem mesclados dentro de sequências de treinamento de 2,048 tokens.

Essa distinção importa. O Qwen é uma liberação multimodal integrada. O Laguna Vision é um enxerto modular: um backbone de texto americano eficiente, uma torre de visão chinesa e uma ponte compacta treinada pelo WebBrain entre elas.

## O que o benchmark do WebBrain realmente diz

Nosso [benchmark da fronteira de modelos abertos americano-chinesa](/blog/american-chinese-open-model-frontier-gap-benchmark) enviou os mesmos 100 casos de primeira ação do WebBrain para treze rotas do OpenRouter. A pontuação principal comparava a ação normalizada de cada modelo com todos os doze pares; nenhum modelo de referência único atuou como juiz.

Aqui estão as linhas diretamente comparáveis de Qwen e Laguna:

| Métrica | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Consenso de pares por ação exata | **41.3%** | 38.1% |
| Consenso de pares por nome de ferramenta | 73.5% | **74.3%** |
| Chamadas válidas por esquema / emitidas | **88 / 89** | 83 / 92 |
| Escolhas ideais de nome de ferramenta | 31 | **36** |
| Ações ideais exatas | 5 | **17** |
| Latência mediana | **1.15s** | 2.23s |
| Latência p95 | **2.15s** | 19.36s |
| Custo de replay de 100 chamadas observado | **$0.073** | $0.670 |
| Entradas na rota testada | **Somente texto** | Texto, imagem, vídeo |

Isso é uma decisão dividida.

O Laguna foi mais rápido, mais barato, mais confiável em esquema e três posições acima no consenso de ação exata: sétimo contra nono. O Qwen escolheu a ferramenta ideal do benchmark com mais frequência e produziu mais ações ideais exatas. O Qwen também teve nove chamadas inválidas por esquema, em maioria filtros de acessibilidade malformados, enquanto o Laguna teve um argumento `press_keys` inválido.

A tabela pode até subestimar a vantagem de velocidade local do Laguna. Ela compara duas rotas de nuvem hospedadas de forma independente, então não consegue isolar a arquitetura da infraestrutura do provedor. Em hardware RTX 5090 idêntico com kernels NVFP4 igualmente maduros, esperaríamos que o MoE de 3B ativos do Laguna se afastasse ainda mais do 27B denso do Qwen na velocidade de geração de tokens. A ressalva necessária é igualmente importante: o caminho local do Qwen já funciona, enquanto aquela medição do Laguna não foi executada.

Nosso teste anterior do Laguna com referência congelada ao Sonnet foi mais negativo: 65% de alinhamento com o Sonnet em todos os casos, seis primeiras ações exatas e três nomes de ferramenta malformados. Aquele veredito foi justo para aquela rota e aquele harness, mas nunca foi um resultado de visão. O modelo Laguna upstream era texto-para-texto, o endpoint não expunha entrada de imagem e o teste de primeira ação não media compreensão de capturas de tela. A nova reexecução com treze modelos também permaneceu apenas de texto para o Laguna, mas seu resultado de consenso de pares mostrou que o modelo era mais competitivo do que o enquadramento original de uma única referência sugeria.

Portanto, a leitura justa não é "o Laguna venceu o Qwen." É esta: **o backbone de texto do Laguna já tinha qualidade de planejador e eficiência suficientes para pertencer à conversa, enquanto o Qwen manteve o pacote multimodal mais maduro e mais preciso.** Adicionar um caminho de visão remove o maior ponto negativo estrutural do Laguna.

## Por que o checkpoint de visão muda tudo

Um agente de navegador não pode viver só de texto. Árvores de acessibilidade e texto de página extraído perdem telas de canvas, gráficos, estados de erro visuais, controles selecionados, relações de layout e interfaces com semântica pobre. Uma rota Laguna somente de texto podia ser um planejador eficiente, mas não podia ser o único modelo local do WebBrain.

O [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) muda essa equação de produto. O repositório agora contém:

- o backbone exato fixado do Poolside Laguna XS 2.1 NVFP4;
- uma torre de visão MoonViT congelada de 416.9M parâmetros;
- o projetor PatchMerger final de 30.68M parâmetros treinado em 100,000 exemplos;
- digitais e procedência legível por máquina para os artefatos empacotados.

Em termos arquiteturais, a ponte que faltava agora existe. O Laguna não está mais desqualificado da lista final de modelos locais multimodais simplesmente porque o checkpoint upstream não consegue ver.

Isso **não** significa que o trabalho acabou. O model card deliberadamente ainda não publica um comando de serving. A configuração multimodal, a integração de processador e serving, a equivalência NVFP4, o carregamento em GPU única e a validação final de inferência de imagem continuam em aberto. A receita de serving alvo é atualmente uma configuração Blackwell RTX PRO 6000 96GB, não o caminho de estação de trabalho de 32GB do Qwen já demonstrado. OCR fino, controles pequenos, grounding de GUI e calibração de alucinação também precisam de avaliação mais ampla.

"Muda tudo" significa, portanto, que **o Laguna passou de estruturalmente incompleto a tecnicamente plausível como modelo de navegador completo**. Não significa que um checkpoint de desenvolvimento não validado já derrotou o Qwen.

## Qual deles você deve executar?

| Sua prioridade | Melhor escolha agora | Por quê |
| --- | --- | --- |
| Um modelo multimodal privado em uma RTX 5090 | **Qwen 3.6 27B NVFP4** | Caminho de serving local comprovado, suporte nativo a imagem/vídeo e mediana de 1.76s em nossa execução local anterior de planejador |
| Maior velocidade de token esperada na mesma RTX 5090 | **Laguna XS 2.1 Vision, quando otimizado** | Apenas 3B parâmetros de linguagem ativos por token; provavelmente ampliará a liderança de velocidade na nuvem, mas ainda não medido localmente |
| Menor computação ativa para texto e codificação | **Laguna XS 2.1** | Apenas 3B dos 33B parâmetros ativos por token; quantizações upstream e um caminho documentado de 36GB para Mac |
| Visão experimental de navegador local em hardware Blackwell maior | **Laguna XS 2.1 Vision NVFP4** | Backbone agêntico eficiente mais a visão do MoonViT, se você puder ajudar a concluir e validar a integração de serving |
| Compreensão visual e de vídeo madura | **Qwen 3.6 27B** | A multimodalidade é nativa, documentada e avaliada por benchmark pelo Qwen em tarefas de imagem, espacial, documento, agente visual e vídeo |
| Melhor eficiência de texto hospedado do WebBrain medida | **Laguna XS 2.1** | Consenso de ação exata maior, latências mediana e p95 menores e custo de replay observado menor na execução com o mesmo payload |
| Melhor precisão de ação ideal do WebBrain entre os dois | **Qwen 3.6 27B** | 36 nomes de ferramenta ideais e 17 ideais exatos contra 31 e 5 do Laguna |

A distinção de hardware é importante. Um MoE de 3B ativos não significa que apenas 3B parâmetros precisem ser armazenados. O Laguna ainda carrega um backbone de 33B, e a torre de visão, o projetor, o cache KV, o mecanismo de serving e o comprimento de contexto consomem memória. Mas, uma vez que o pacote está residente, a contagem baixa de parâmetros ativos é uma vantagem real de computação e velocidade. A quantização e o design de runtime consciente de MoE determinam quanto dessa vantagem teórica aparece em uma máquina específica.

## Pesos abertos americanos e chineses estão quase frente a frente

O cenário geopolítico mudou rapidamente. Em nosso benchmark de treze modelos, os modelos chineses de pesos abertos ainda ocupavam as duas primeiras posições e seis das nove primeiras. O Qwen continuou sendo nossa melhor recomendação de RTX 5090 única porque combinava propriedade, multimodalidade e implantação prática melhor do que qualquer outra coisa no conjunto.

O Laguna XS 2.1 reduziu o lado americano da lacuna mesmo antes da visão: um modelo 33B/3B-ativos ficou em sétimo, respondeu em 1.15 segundos na mediana e custou sete centavos pelo replay. Dar a esse backbone um caminho crível para a compreensão visual torna o modelo da Poolside um concorrente real, e não apenas um especialista esperto somente de texto.

Modelos americanos e chineses de pesos abertos estão agora quase frente a frente na conversa sobre agentes locais: o Qwen lidera em maturidade multimodal integrada e prontidão para GPU de consumo; o Laguna desafia em eficiência de computação ativa, latência, custo hospedado e especialização agêntica. Se o pacote de visão do Laguna passar nas portas restantes de serving e qualidade visual, a escolha se reduzirá a carga de trabalho e hardware em vez de uma lacuna categórica de capacidade.

Há também uma complicação útil: o Laguna Vision cruza a fronteira nacional. A Poolside fornece o backbone de linguagem americano, a Moonshot fornece a torre MoonViT chinesa e o WebBrain fornece o projetor e o empacotamento. O progresso de pesos abertos está se tornando competitivo e colaborativo ao mesmo tempo.

## Resumo

**O Qwen 3.6 27B ainda é melhor para a maioria das pessoas hoje.** É o modelo a escolher quando você quer um VLM local testado e integrado em uma GPU de 32GB e não pode gastar tempo concluindo uma pilha de serving.

**O Laguna XS 2.1 agora é uma concorrente genuinamente forte.** Sua arquitetura MoE não é apenas um truque de tamanho: ativar 3B em vez de 27B parâmetros de linguagem lhe dá um caminho real para vencer o Qwen em latência e vazão. Sua linha de planejador com o mesmo payload já era mais rápida e mais barata que a do Qwen, e o novo projetor MoonViT remove o maior motivo pelo qual antes não podíamos recomendá-lo como modelo de navegador completo.

O próximo teste decisivo não é outra reexecução de primeira ação somente de texto. É um benchmark controlado de agente visual de ponta a ponta no pacote NVFP4 concluído: capturas de tela, OCR, gráficos, editores ricos, grounding espacial, validade de chamada de ferramenta, latência e memória em hardware local real. Até lá, o Qwen vence a decisão de implantação — mas o Laguna tornou a disputa real.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain
