---
title: >
  Comparação de Modelos de Visão Minúsculos II: WebBrain, Gemma 4 e Modelos Qwen 3.5 Maiores Entram na Disputa
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  O WebBrain VL 2 450M se junta ao nosso benchmark de visão de navegador com 100 casos ao lado do Qwen 3.5 2B e 4B e do Gemma 4 E4B, com as linhas de base anteriores de Qwen e LFM mantidas para contexto.
excerpt: >
  Um fine-tune de 450M específico de navegador alcança a mesma faixa de aprovações estritas do Qwen 3.5 2B e do Gemma 4 E4B continuando pequeno o suficiente para WebGPU. Ele se tornará o modelo de visão local padrão do WebBrain.
titleTag: >
  Comparação de Modelos de Visão Minúsculos II: WebBrain vs Qwen 3.5 e Gemma 4 - Blog do WebBrain
ogTitle: >
  Comparação de Modelos de Visão Minúsculos II: WebBrain se junta a Qwen e Gemma
ogDescription: >
  O WebBrain VL 2 450M alcança 44 aprovações estritas em um benchmark de navegador de 100 casos, perto do Qwen 3.5 2B e do Gemma 4 E4B com muito menos parâmetros.
twitterTitle: >
  WebBrain VL 2 450M entra na disputa da visão minúscula
twitterDescription: >
  44/100 aprovações estritas na suíte de visão de navegador do WebBrain: semelhante ao Qwen 3.5 2B e ao Gemma 4 E4B com cerca de um quarto a um nono dos parâmetros.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Um modelo de 450M treinado para uma tarefa estreita pode competir com modelos de visão de uso geral muito maiores nessa tarefa.** O WebBrain VL 2 450M passou em 44 dos nossos 100 casos de visão de navegador na sua configuração ONNX/WebGPU implantada. O Qwen 3.5 2B passou 39 e o Gemma 4 E4B passou 41. As pontuações médias de rubrica deles continuam mais altas, então isso não é a alegação de que 450M supera amplamente qualquer um dos modelos. É evidência de que um fine-tune específico de tarefa pode levar um modelo genuinamente minúsculo à mesma faixa útil de observação de navegador.
---

## A tabela expandida

Nossa [primeira comparação de visão minúscula](/blog/tiny-vision-models-qwen38-reference/) estabeleceu a linha de base: os modelos LFM2.5-VL prontos eram compactos, mas fracos sob o contrato exato de captura de tela do WebBrain, enquanto o Qwen 3.5 0.8B foi inesperadamente capaz para o seu tamanho.

Esta sequência adiciona quatro linhas: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, e **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Cada modelo viu as mesmas 100 capturas de tela, o mesmo prompt de produção de seis seções e a mesma rubrica determinística.

![Resultados de aprovação estrita para webbrain-vl-2, três tamanhos do Qwen 3.5, gemma4-e4b e lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Um benchmark, um prompt de produção e 100 capturas de tela de navegador reservadas. Uma aprovação estrita exige o contrato completo de observação de seis seções.*

| Modelo | Classe de parâmetros | Aprovações estritas | Rubrica média | Erros | Leitura |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | O modelo mais forte desta tabela de modelos pequenos |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, ONNX implantado | **453M** | **44/100** | 76.2% | 0 | Melhor eficiência de aprovação estrita; pronto para WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Melhor cobertura parcial, três aprovações completas a menos |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Faixa geral de observação de navegador semelhante |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Linha de base sub-1B pronta e forte |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Evidência parcial com mais frequência do que respostas completas |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | O ponto de partida pronto |

O [código-fonte do benchmark, as capturas de tela, os fatos esperados, o código de pontuação e os arquivos de resultado commitados estão completos no GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Deixamos intencionalmente o LFM2.5-VL-3B fora desta comparação. A execução dele não seguiu de forma confiável o contrato de saída de seis seções numeradas, então incluí-lo em um ranking de modelos compactos mediria principalmente falha de formatação em vez de compreensão visual útil. Discutimos esse resultado separadamente na história do fine-tuning.

## Aprovação estrita e rubrica média medem coisas diferentes

Uma aprovação estrita é uma resposta completa sob o contrato de produção do WebBrain. O modelo precisa devolver seis seções numeradas cobrindo o propósito da página, o texto visível exato, os campos de entrada, os sinais de estado, os bloqueios e as incógnitas. Precisa recuperar os fatos ponderados daquele caso sem contradição crítica ou palpite confiante.

A pontuação média da rubrica dá crédito parcial. Um modelo pode ler corretamente o título de uma página, dois controles e uma mensagem de erro e ainda falhar o caso porque não percebeu o modal que bloqueia todo o viewport. Essa resposta contribui para a pontuação média, mas não para a contagem de aprovações estritas.

É por isso que as três linhas do meio exigem linguagem cuidadosa:

- O WebBrain V2 tem **mais aprovações completas** do que o Gemma E4B e o Qwen 2B.
- O Gemma e o Qwen têm **pontuações médias de rubrica mais altas**, o que significa que recuperam mais da evidência esperada nos 100 casos.
- A conclusão justa é que os três ocupam uma faixa de desempenho em tarefa semelhante—não que o modelo de 450M seja universalmente melhor.

## O que o fine-tuning comprou

O WebBrain V2 usa a mesma fundação LFM2.5-VL-450M de 452,847,616 parâmetros da linha de base de uma aprovação. Apenas 4,128,768 parâmetros de LoRA—cerca de 0.91% do modelo—eram treináveis. O checkpoint mesclado não se torna um modelo de vários bilhões de parâmetros após o treinamento; continua sendo um modelo de 453M cujo comportamento foi redirecionado para capturas de tela de navegador e para o contrato de resposta do WebBrain.

O pacote implantado usa embeddings FP16 e pesos do codificador de visão com um decodificador mesclado Q4 simétrico. Seu pacote completo para navegador tem cerca de **0.81 GB**. Para efeito de escala, os artefatos locais usados na nova comparação tinham aproximadamente 1.75 GB para Qwen 2B MLX 4-bit, 3.06 GB para Qwen 4B MLX 4-bit e 6.86 GB para Gemma E4B MLX 4-bit. Essas contagens de bytes não são perfeitamente intercambiáveis—o WebBrain usa ONNX enquanto as outras linhas usam MLX—mas descrevem a diferença prática de download e armazenamento.

Em contagem nominal de parâmetros, o WebBrain V2 tem aproximadamente **um quarto dos parâmetros do Qwen 2B** e **um nono dos do Gemma E4B**. Esse é o resultado de eficiência que vale celebrar.

![Gráfico de dispersão de desempenho versus parâmetros para webbrain-vl-2, Qwen 3.5, gemma4-e4b e lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Com parâmetros no eixo X e aprovações estritas no eixo Y, o WebBrain V2 é o claro outlier de eficiência no canto superior esquerdo. O rótulo E4B do Gemma denota sua classe efetiva de 4B.*

## O Qwen 4B ainda lidera esta tabela

O Qwen 3.5 4B é a linha mais forte entre os modelos reunidos aqui: 55 aprovações estritas e uma pontuação média de rubrica de 83.4%. Sua vantagem persiste nos casos mais difíceis, e ele é mais confiável em OCR multilíngue do que as linhas menores.

Se a sua implantação puder hospedá-lo confortavelmente, o Qwen 4B é a escolha de uso geral de qualidade mais alta neste grupo. O resultado do WebBrain atende a uma restrição diferente: quanta visão específica de navegador cabe em um sidecar local amigável a extensões que roda por WebGPU.

## Por que o WebBrain V2 se torna o padrão

O WebBrain normalmente lê o navegador por fontes estruturadas primeiro: texto da página, estado do DOM, informações de acessibilidade, URLs e resultados de ferramentas. A visão é chamada quando os pixels contêm informação que essas fontes perderam—gráficos, conteúdo de canvas, estados selecionados, overlays, rótulos de baixo contraste ou uma captura de tela após uma mudança de estado significativa.

Essa arquitetura recompensa um especialista compacto. O modelo não precisa substituir o planejador nem resolver todos os problemas multimodais. Precisa transformar um viewport de navegador em evidência confiável com frequência suficiente para desbloquear o agente principal, mantendo as capturas de tela locais e o download razoável.

Para esse papel, o V2 é uma melhoria substancial sobre o fallback bruto de 450M:

- 44 aprovações estritas em vez de uma na tabela comparável de implantação/pronto;
- nenhuma API ou custo de token por imagem após o download;
- uma verificação de fumaça real de Transformers.js/WebGPU, não apenas inferência ONNX no servidor;
- um checkpoint de pesos abertos, dataset público, artefatos de avaliação e manifestos de lançamento.

Portanto, estamos tornando **o WebBrain VL 2 450M o modelo de visão local padrão no WebBrain**, substituindo o comportamento pronto do LFM2.5-VL-450M nessa vaga de fallback. Como sempre, o agente deve corroborar alegações visuais de alto impacto antes de clicar, enviar, pagar ou alterar o estado da conta.

## O poder do fine-tuning

O WebBrain VL 2 450M é um modelo de visão minúsculo de pesos abertos focado em tarefas de navegador e executável em WebGPU. Neste teste, ele teve desempenho semelhante ao do Qwen 3.5 2B e do Gemma 4 E4B usando muito menos parâmetros—cerca de um quarto a um nono da quantidade.

Isso não reduz todo problema de visão a 450M de parâmetros. Mostra que um contrato de produção estreito, um benchmark reservado, dados direcionados e um fine-tuning disciplinado podem levar um modelo pequeno muito além do que seu checkpoint bruto sugere.

O poder do fine-tuning, na verdade.

Tags: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI
