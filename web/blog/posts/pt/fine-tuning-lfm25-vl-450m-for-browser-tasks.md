---
title: >
  De 16K a 50K screenshots de navegador: fine-tuning do LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Como a WebBrain transformou o modelo de visão e linguagem de 450M da Liquid AI em uma especialista de navegador usando um primeiro conjunto de dados revisado com 16,646 exemplos, um segundo conjunto direcionado com 50,000 exemplos, LoRA e um teste reservado de 100 casos.
excerpt: >
  O modelo bruto de 450M começou perto de zero no contrato de navegador rígido da WebBrain. Duas rodadas de dados o levaram a 44/100 no pacote WebGPU implantado—acima de uma execução de LFM 3B e na mesma faixa de modelos Qwen e Gemma muito maiores.
titleTag: >
  Fine-Tuning do LFM2.5-VL-450M para Tarefas de Navegador - Blog do WebBrain
ogTitle: >
  De 16K a 50K screenshots: construindo o WebBrain VL 2 450M
ogDescription: >
  Um relato reproduzível dos dados, do treinamento LoRA, da validação, da exportação ONNX e do benchmark de navegador por trás do modelo de visão WebGPU de 450M da WebBrain.
twitterTitle: >
  A história do fine-tuning por trás do WebBrain VL 2 450M
twitterDescription: >
  Modelo base: quase zero aprovações rígidas. Primeiro conjunto de dados: 30/100. Conjunto de 50K: 36/100 em PyTorch e 44/100 no pacote WebGPU implantado.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O primeiro resultado do benchmark foi ruim o suficiente para ser útil.** O LFM2.5-VL-450M pronto para uso conseguia recuperar fragmentos do estado do navegador, mas quase nunca satisfazia o contrato exato de seis seções de screenshot da WebBrain. Mantivemos o modelo pequeno e mudamos os dados. Uma primeira rodada de treinamento planejada em torno de uma meta de 20K produziu 16,646 exemplos aceitos. Uma segunda rodada expandiu o corpus para exatamente 50,000 screenshots e mirou as falhas restantes. O resultado implantado agora aprova 44 dos mesmos 100 casos reservados—e roda dentro do navegador via WebGPU.
---

## Por que começar com o LFM2.5-VL-450M?

A maneira óbvia de melhorar a qualidade de visão é usar um modelo maior. Para o fallback local da WebBrain, essa resposta é incompleta. O modelo precisa ser baixado dentro de uma extensão, caber junto da carga de trabalho principal do navegador, manter os screenshots no dispositivo e rodar em implementações WebGPU de consumo.

O [LFM2.5-VL-450M da Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) nos deu um ponto de partida útil: um checkpoint multimodal genuinamente pequeno, uma arquitetura que podia ser exportada para inferência no navegador e uma família de modelos projetada para ser adaptada. O checkpoint bruto ainda não era bom no nosso contrato de resposta específico. Esse foi o experimento.

A meta foi deliberadamente estreita. Dado um viewport de navegador de 1280×720, produzir seis seções para um agente de automação de navegador:

1. propósito da página e tarefa atual;
2. texto visível exato;
3. controles e campos acionáveis;
4. sinais de estado, seleção, carregamento ou validação;
5. bloqueadores como modais, camadas de consentimento e desafios de segurança;
6. incógnitas, texto ilegível e incerteza.

O objetivo não era ensinar toda a visão computacional a um modelo de 450M. Era torná-lo muito melhor nessa única chamada de produção.

## O portão de avaliação inalterado

Congelamos um conjunto de 100 casos antes de selecionar o checkpoint final. Ele abrange telas de autenticação, resultados de busca, checkout, validação, modais, mensagens toast, estados de carregamento, banners de consentimento, painéis, gráficos, tabelas, e-mail, kanban, calendários, mapas, fotos, OCR multilíngue, oclusão, desafios de segurança e calibração de incerteza.

[O conjunto é público no GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). As imagens de treinamento e validação foram verificadas quanto a sobreposição exata e sobreposição perceptual com esses 100 casos. O benchmark foi executado somente após a seleção do checkpoint; não foi usado como perda de treinamento ou oráculo de parada antecipada.

Essa separação importa. Sem ela, “44/100” poderia simplesmente significar que o modelo decorou nosso teste de release.

## Rodada um: uma meta de 20K, 16,646 exemplos aceitos

O primeiro corpus foi planejado como um conjunto de dados de GUI de navegador de aproximadamente 20K. Verificações de licenciamento, deduplicação, validação estrutural e revisão de rótulos deixaram **16,646 linhas aceitas**:

| Fonte | Linhas aceitas | Papel |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Layouts e textos amplos de páginas web |
| Farama Foundation MiniWoB++ | 4,592 | Tarefas e controles compactos de navegador |
| docling-project/ScreenParse | 2,493 | Análise de tela e estrutura de GUI |
| **Total** | **16,646** | Primeiro corpus de treinamento congelado |

Cada screenshot foi pareado com o system prompt de produção da WebBrain e uma resposta de professor de seis seções. A resposta importava tanto quanto a imagem: um modelo pode reconhecer uma tela de login e ainda assim falhar na WebBrain se inventa rótulos, omite bloqueadores ou ignora as seções obrigatórias.

Esse primeiro fine-tune LoRA levou o resultado da linhagem de release de **0/100 aprovações rígidas e 4.17% de rubrica média** para **30/100 e 70.06%** sob o mesmo caminho de avaliação PyTorch/Transformers. Não estava pronto para produção, mas provou que a base pequena tinha capacidade substancial específica da tarefa.

## Rodada dois: manter as linhas úteis, mirar as falhas

O corpus de 50K não jogou fora a primeira rodada. Ele reteve os 16,646 exemplos revisados e adicionou **33,354 screenshots de GUI de navegador direcionados**, produzindo exatamente 50,000 linhas únicas:

| Componente | Linhas |
| --- | ---: |
| Corpus revisado da primeira rodada | 16,646 |
| Corpus sintético direcionado de GUI de navegador | 33,354 |
| **Total** | **50,000** |

“Sintético” aqui não significa que um gerador de imagens pintou websites aproximados. Geramos interfaces de navegador HTML/CSS controladas e as renderizamos como screenshots em um navegador real. Isso nos deu conhecimento exato dos rótulos, estados, bloqueadores, controles desabilitados, sobreposições, contraste e strings multilíngues presentes em cada cena.

A mistura direcionada se concentrou nos modos de falha expostos pela primeira rodada: 8,000 exemplos de OCR multilíngue, 4,500 formulários, 3,500 estados de modal e consentimento, 3,500 tabelas, 2,500 cenas de autenticação, 2,500 estados de carregamento, 2,500 painéis, 2,500 calendários, 1,500 exemplos de oclusão e contraste, além de observações gerais de navegador.

Os rótulos de professor foram gerados principalmente por `qwen/qwen3.6-35b-a3b`, com 366 rótulos aceitos de uma variante Q4 local. Filtros estruturais e de grounding rejeitaram saídas malformadas, mas rótulos de professor ainda podem conter erros de OCR ou alucinações; o dataset card diz isso explicitamente.

A divisão final contém **46,879 linhas de treinamento e 3,121 linhas de validação**, agrupadas por tarefa/site e deduplicadas pela identidade da imagem.

[O conjunto de dados de 50K está publicado no Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), com procedência em nível de linha, metadados de divisão, identificadores de professor e verificações de vazamento documentados em seu dataset card.

## Treinando menos de um por cento do modelo

A segunda rodada usou fine-tuning supervisionado LoRA em uma RTX 4090 com 24 GB de VRAM:

| Configuração | Valor |
| --- | --- |
| Checkpoint base | LiquidAI/LFM2.5-VL-450M |
| Parâmetros totais | 452,847,616 |
| Parâmetros LoRA treináveis | 4,128,768, cerca de 0.91% |
| Configuração LoRA | rank 16, alpha 32, dropout 0.05 |
| Tamanho efetivo de batch | 16 |
| Precisão | BF16 |
| Duração do treinamento | um epoch, 2,929 passos |
| VRAM de pico | 23,272 MiB |

A perda de validação continuou melhorando até o fim. O avaliador determinístico pós-treinamento mediu 0.326301 no passo 2,500 e 0.324976 no passo 2,929, então selecionamos o checkpoint final em vez de parar antecipadamente.

Somente o adapter é pequeno. Depois de mesclado, o modelo publicado permanece na mesma classe de 453M de parâmetros que sua base; adicionar mais exemplos de treinamento altera os pesos, não o número de parâmetros.

## O que mudou ao longo das duas rodadas

A comparação de linhagem mais limpa usa o mesmo avaliador PyTorch/Transformers:

| Checkpoint | Exemplos de treinamento | Aprovações rígidas | Rubrica média | Erros |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M pronto para uso | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

A primeira rodada de dados produziu o ganho dramático. A segunda produziu uma melhora menor, porém real, no mesmo conjunto reservado: seis aprovações completas adicionais e 4.93 pontos de rubrica média. Essa é uma curva de fine-tuning conhecida. Depois que um modelo pequeno aprende a tarefa ampla e a gramática de saída, mais dados melhoram principalmente casos extremos difíceis, em vez de recriar o primeiro salto.

O [benchmark de modelos minúsculos](/blog/tiny-vision-models-qwen38-reference/) anterior relatou o checkpoint bruto de 450M em 1/100 e 21.6% via MLX. Essa é uma pilha de inferência e decodificação diferente da linha de PyTorch da linhagem de release acima, por isso não subtraímos um número do outro. As duas medições contam a mesma história prática: o modelo sem fine-tuning estava muito abaixo dos checkpoints específicos de navegador.

## O resultado implantado em WebGPU

O sucesso no treinamento não basta se a exportação para o navegador desmorona. Mesclamos o adapter, exportamos o modelo para ONNX, mantivemos os embeddings e o codificador de visão em FP16 para preservar o detalhe de textos pequenos e de GUI, e quantizamos o decoder mesclado para Q4 simétrico.

O pacote implantado passou em um teste de fumaça real de Transformers.js/WebGPU e produziu este resultado do portão de release:

| Implantação | Aprovações rígidas | Rubrica média | Conclusão de seis seções | Erros |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Resultados de aprovação rígida para webbrain-vl-2, três tamanhos de Qwen 3.5, gemma4-e4b e lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*A linha do WebGPU implantado é mostrada junto dos mesmos resultados de benchmark de modelos compactos usados na nossa comparação ampliada.*

A quantização normalmente não promete qualidade superior. A geração autorregressiva pode mudar conforme o formato numérico, os kernels do runtime e o comportamento de decodificação, e nesse conjunto essas mudanças acabaram cruzando mais limites rígidos. Publicamos as duas linhas em vez de fingir que um runtime é uma propriedade universal do checkpoint.

[O modelo mesclado](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) e [o pacote ONNX pronto para WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) estão disponíveis no Hugging Face.

## Uma especialista de 450M contra modelos muito maiores

O modelo de 450M com fine-tuning fez algo que o tamanho bruto não previa. Seu resultado implantado de 44/100 fica na mesma faixa de aprovações rígidas que Qwen 3.5 2B com 39/100 e Gemma 4 E4B com 41/100. Qwen e Gemma mantêm pontuações médias de rubrica mais altas, então a afirmação correta é paridade específica da tarefa, não superioridade universal.

![Gráfico de dispersão de desempenho versus parâmetros para webbrain-vl-2, Qwen 3.5, gemma4-e4b e lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Com parâmetros no eixo X e aprovações rígidas no eixo Y, o modelo de 450M específico de navegador fica isolado no canto superior esquerdo. Gemma E4B é mostrado na sua classe efetiva de 4B.*

O resultado contra o LFM2.5-VL-3B é mais dramático. A execução de 3B em MLX obteve 0/100 aprovações rígidas e 7.76% de média porque ignorou repetidamente o contrato numerado obrigatório de seis seções. O WebBrain V2 seguiu esse contrato com muito mais confiabilidade e obteve 44/100 apesar de ter aproximadamente um sétimo dos parâmetros.

Isso **não** prova que 450M é um modelo de visão geralmente mais forte que LFM 3B. Prova algo mais útil para engenharia de produto: sob o prompt de observação de navegador e o avaliador exatos da WebBrain, a especialista menor é muito mais eficaz que o checkpoint maior pronto para uso.

Parabéns à Liquid AI. Um fine-tune só pode expor a capacidade e a adaptabilidade que existem na fundação. O LFM2.5-VL-450M nos deu o suficiente de ambas para construir uma especialista de navegador útil sem transformar a extensão em um eletrodoméstico de inferência de vários gigabytes.

## Uma pilha WebBrain muito menos cara

A WebBrain pode separar planejamento e visão em vez de pagar uma API multimodal a cada turno:

1. Executar o loop principal de texto e ferramentas por meio de um planejador hospedado barato como [Poolside Laguna S 2.1 no OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Rotear a minoria das chamadas que realmente precisam de pixels para o WebBrain VL 2 450M localmente via WebGPU.
3. Continuar corroborando observações de alto impacto com DOM, acessibilidade e estado nativo do navegador.

A economia é atraente. Nossa reprodução salva de 100 casos do planejador Laguna S de raciocínio alto reportou **$0.0227**, enquanto uma reprodução separada de 100 casos do planejador GPT-5.6 Luna Pro reportou **$0.228**—cerca de dez vezes mais. Essas execuções usaram revisões de benchmark diferentes e não devem ser tratadas como uma comparação de cobrança controlada, mas mostram a escala da faixa econômica disponível. Os preços e o comportamento de cache do OpenRouter também podem mudar.

O lado local de visão não adiciona nenhuma cobrança remota de token de imagem após o download do modelo. Isso torna plausível executar a WebBrain com uma API barata somente de texto e um fallback local privado de screenshots com um custo observado de planejador cerca de uma ordem de magnitude menor que uma rota hospedada já econômica como Luna, sem abrir mão totalmente da recuperação visual.

Se você consegue executar um modelo multimodal local forte ou prefere uma API de visão de fronteira, essas continuam sendo ótimas opções. O ponto é que elas não são mais a única maneira coerente de dar olhos a um agente de navegador.

## O que o experimento nos ensinou

Mais parâmetros são um prior poderoso de propósito geral. Dados melhores são um prior poderoso específico do produto.

O modelo de 450M pronto para uso não era bom o suficiente para o contrato de screenshots da WebBrain. Os primeiros 16,646 exemplos aceitos lhe ensinaram a tarefa. O corpus de 50K ampliou estados difíceis de navegador e melhorou novamente o resultado reservado. A exportação ONNX preservou—e nessa execução de release melhorou levemente—o comportamento no runtime que os usuários realmente executarão.

Esse é o poder do fine-tuning: não tornar 450M universalmente igual a 4B, mas tornar 450M invulgarmente bom no trabalho exato que o seu sistema precisa.

Tags: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation
