---
title: >
  Modelos de Visão Compactos Comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  O Qwen 3.8 27B estabeleceu uma referência forte de 74/100 no benchmark de visão de navegador com 100 casos do WebBrain. Comparamos com o Qwen 3.5 0.8B e com os VLMs locais de 450M e 1.6B da Liquid AI — e explicamos por que uma pontuação fraca em benchmark ainda pode descrever um fallback útil.
excerpt: >
  O Qwen 3.8 27B é claramente melhor. A surpresa é que o Qwen 3.5 0.8B e os modelos minúsculos LFM2.5-VL ainda conseguem recuperar estado de navegador útil, especialmente quando a visão é um fallback local e não o agente inteiro.
titleTag: >
  Modelos de Visão Compactos Comparados: LFM 2.5 VL vs Qwen 3.5 0.8B - Blog do WebBrain
ogTitle: >
  Modelos de Visão Compactos Comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Um benchmark de visão rigoroso de 100 casos do WebBrain coloca o Qwen 3.8 27B muito à frente e mostra onde modelos locais com menos de 2B ainda podem conquistar um lugar em um agente de navegador.
twitterTitle: >
  Modelos de Visão Compactos Comparados: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  O Qwen 3.8 27B marcou 74/100. O Qwen 3.5 0.8B marcou 20. Os modelos minúsculos LFM2.5-VL marcaram menos — mas visão de fallback é um problema de produto diferente.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Modelos de visão pequenos não são substitutos de uma API de fronteira nem de um modelo local forte como o Qwen 3.8 27B.** Nosso novo benchmark de 100 casos deixa isso óbvio. Ele também mostra algo mais útil: um modelo minúsculo ainda pode ser bom o suficiente quando a visão é um fallback local ocasional, não o cérebro responsável por toda a sessão do navegador.
---

## O resultado de relance

Construímos uma nova suíte de 100 casos em torno da chamada exata de descrição de captura de tela que o WebBrain usa para `inspect_viewport`, ferramentas de captura de tela e roteamento automático de capturas. O [benchmark completo — imagens, rubricas, validação e executor — está disponível no GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Os casos progridem de controles grandes e óbvios a tabelas densas, gráficos, OCR multilíngue, sobreposições, sinais conflitantes, oclusão e texto deliberadamente ilegível.

O [Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) é a referência principal. É o resultado contra o qual comparamos os modelos pequenos, não uma alegação de que toda implantação de 27B ou toda API produzirá o mesmo número.

| Modelo | Parâmetros | Aprovados | Pontuação média da rubrica | Leitura |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Forte referência local |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Candidato minúsculo inesperadamente capaz |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Melhor cobertura parcial, taxa de aprovação estrita menor |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Fallback muito pequeno, não substitui um VLM geral |

Deliberadamente não comparamos latência aqui. O Qwen 3.8 27B rodou como NVFP4 via vLLM em uma GPU remota; o Qwen 3.5 0.8B rodou via LM Studio; as linhas do LFM usaram MLX. São máquinas, quantizações e stacks de inferência diferentes. A comparação de qualidade ainda é útil porque cada linha recebeu as mesmas 100 imagens, o mesmo prompt de produção e o mesmo avaliador determinístico. Os números de velocidade não constituiriam uma comparação controlada de modelos.

## O que significa "passar"

Este não é um ranking geral de legendação de imagens. Ele testa um contrato estreito, mas importante, de agente de navegador.

Para cada viewport de 1280×720, o modelo deve retornar seis seções estruturadas: propósito da página, texto visível exato, campos de entrada, sinais de estado, bloqueadores e incógnitas. O avaliador verifica fatos ponderados e marca erros críticos. Uma resposta fluente não passa se deixa escapar o modal bloqueante, altera um rótulo exato de botão, associa um status à linha errada da tabela ou deduz com confiança um texto intencionalmente ilegível.

Esse rigor explica por que a pontuação média da rubrica importa ao lado da taxa de aprovação binária. O LFM2.5-VL-450M passou em apenas um caso, mas sua média de 21,6% mostra que ainda extraiu pedaços de evidência útil. O LFM2.5-VL-1.6B teve média ligeiramente superior à do Qwen 3.5 0.8B, mas o Qwen cruzou o limiar de sucesso completo com mais frequência. Os fatos úteis do Qwen estavam mais concentrados em respostas completas; o LFM de 1.6B espalhou mais crédito parcial pela suíte.

## O Qwen 3.8 27B é a referência clara

O Qwen 3.8 27B passou em 74 casos e manteve 93,2% de pontuação média na rubrica. Mais importante: continuou útil conforme a suíte ficava mais difícil: 85% nos casos fáceis, 80% tanto nos básicos quanto nos intermediários, 70% nos avançados e 55% no último quinto desafiador.

Ele varreu várias categorias relevantes para navegadores: dashboards, gráficos, tabelas de dados, quadros kanban, notificações toast, banners de consentimento, fotos comuns e conteúdo de baixo contraste ou ocluído. Essa abrangência é o que um modelo de visão local primário deve ter. Ele não apenas lê textos grandes; preserva relações e estado entre diferentes tipos de interface.

Se você consegue rodar o Qwen 3.8 27B localmente, ele é a escolha óbvia entre esses quatro. Uma API de visão de fronteira forte também é uma escolha razoável quando o hardware local, o tempo de configuração ou o armazenamento de modelos importam mais do que manter as capturas no dispositivo.

## O Qwen 3.5 0.8B é a surpresa

O resultado interessante entre os modelos pequenos é o Qwen 3.5 0.8B. Vinte aprovações em 100 estão longe da referência de 27B, mas é notável para um modelo abaixo de um bilhão de parâmetros.

Sua capacidade não estava distribuída por igual. Ele passou em todos os cinco casos de tabelas de dados, quatro dos cinco casos de compreensão de fotos e três dos cinco casos de mapas e viagens. Foi bem menos confiável em autenticação, checkout, modais, consentimento, e-mail, kanban, OCR multilíngue e calibração de incerteza.

Esse perfil o torna um candidato a roteamento direcionado, não a um backend de visão universal. Se o WebBrain já sabe que a tarefa atual é extração de linhas, uma foto simples ou um mapa, o modelo de 0.8B pode produzir evidência surpreendentemente boa. Se a tarefa depende de um erro transitório, de um bloqueador ou de texto pequeno e exato da interface, o benchmark diz para não confiar nele sozinho.

Ainda não empacotamos o Qwen 3.5 0.8B no caminho WebGPU do WebBrain. Serví-lo via LM Studio ou vLLM é simples, mas integrar toda a sua pilha multimodal ao runtime do navegador é um problema de engenharia diferente. O resultado é forte o suficiente para que achemos que vale a pena explorar.

## Os resultados do LFM são uma linha de base, não um teto

Os números brutos do LFM2.5-VL são modestos. O modelo de 1.6B passou em 12 casos; o de 450M passou em um. O LFM maior foi mais útil em fotos, tabelas, quadros kanban e mapas. O checkpoint de 450M frequentemente recuperava algum texto visível ou o estado geral da página, mas falhava no contrato completo, especialmente em rótulos exatos, bloqueadores e incerteza.

Devemos ser francos quanto a isso. O LFM2.5-VL-450M não chega perto do Qwen 3.8 27B, e esta execução não justifica tratá-lo como substituto geral de um VLM de fronteira.

Também não é o fim da história do LFM. A Liquid AI recomenda explicitamente o fine-tuning por caso de uso para os checkpoints de 450M e 1.6B e publica caminhos de ajuste supervisionado. Testamos os modelos prontos de prateleira. Ainda não fizemos fine-tuning deles no formato de captura de tela do WebBrain, nos estados de controle, na disciplina de rótulos exatos, na detecção de bloqueadores ou no comportamento de "não chutar".

Isso torna esses resultados um retrato "antes" útil. Um conjunto de treinamento específico do WebBrain poderia mirar diretamente as falhas que este benchmark expõe. Fine-tuning não é garantia, e qualquer melhoria teria de sobreviver ao mesmo conjunto de teste reservado, mas a família LFM é invulgarmente prática para esse experimento porque os checkpoints são pequenos e explicitamente destinados à adaptação.

## Por que o WebBrain ainda inclui o fallback de 450M

O WebBrain não pede ao modelo de visão que execute o agente inteiro. O planejador principal continua escolhendo ferramentas, raciocinando sobre o histórico e decidindo o que fazer em seguida. Grande parte do estado do navegador muitas vezes pode ser recuperada da URL, do texto da página, do DOM, da árvore de acessibilidade e dos resultados das ferramentas. A visão entra quando essas fontes estão incompletas: canvas, gráficos, estados selecionados, bloqueadores visuais, semântica quebrada ou uma captura após uma mudança de estado importante.

Isso significa que o modelo de visão local é usado com relativa raridade. Seu trabalho é acrescentar evidência visual quando o caminho comum de leitura do navegador não é suficiente.

Para esse papel, o LFM2.5-VL-450M tem três vantagens de produto mesmo quando sua pontuação estrita no benchmark é fraca:

- **Ele é pequeno o suficiente para um fallback no navegador.** O pacote ONNX do WebBrain tem cerca de 770 MB e roda via WebGPU em sistemas Chromium compatíveis.
- **As capturas de tela podem ficar no dispositivo.** A observação visual vira contexto de texto para o planejador escolhido em vez de exigir um envio remoto de imagem.
- **Ele compartilha a família com a pilha de texto offline do WebBrain.** O [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) usa o LFM2.5 2.6B para geração de texto local e pode aumentá-lo com recuperação offline de índices do Wikipedia e de documentos instalados. O sidecar de visão de 450M dá a essa pilha local resiliente um conjunto compacto de olhos.

Num cenário offline ou de rede degradada, a comparação nem sempre é "450M versus a melhor API". Pode ser "450M versus nenhum modelo de visão". O benchmark nos diz para manter suas alegações estreitas e suas saídas corroboradas; não nos diz que o fallback não tem valor.

## Uma stack dividida e prática

Nossa arquitetura preferida continua modular:

1. Use o **Qwen 3.8 27B localmente** se você tem o hardware e quer uma referência multimodal privada forte.
2. Use uma **API de visão de fronteira** se preferir qualidade gerenciada e aceitar o caminho de dados de imagem do provedor.
3. Ou combine um planejador barato somente texto — como o [Laguna S 2.1 via OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark) — com o fallback local LFM2.5-VL-450M do WebBrain.

A terceira opção é fácil de subestimar. Um agente de navegador não precisa comprar uma chamada com capacidade de imagem para cada turno de planejamento quando só uma minoria dos estados exige inspeção de pixels. Um modelo de texto barato pode tocar o loop principal; o sidecar local pode preencher a lacuna visual apenas quando necessário.

O WebBrain também está trabalhando em caminhos de visão maiores e específicos de modelo. Checkpoints experimentais do [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) e do [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) estão disponíveis em nossa página do Hugging Face. Esses projetos visam tornar modelos fortes primeiro de texto nativamente úteis em capturas de tela em vez de depender para sempre de um legendador minúsculo separado.

A opção atual Bonsai 27B é separada desta comparação. É um caminho beta somente texto para a pilha local do WebBrain, portanto não substitui o fallback de visão e não pertence a esta tabela de visão.

## Conclusão

Modelos pequenos não substituem APIs de fronteira nem um novo modelo local como o Qwen 3.8 27B. Não é para isso que existem.

O Qwen 3.8 27B é a escolha clara de qualidade nesta execução. O Qwen 3.5 0.8B é o modelo pequeno mais surpreendente e merece mais trabalho, especialmente se conseguirmos tornar prática sua integração com navegador/WebGPU. O LFM2.5-VL-1.6B é um bom alvo de adaptação. O LFM2.5-VL-450M tem hoje uma taxa de sucesso estrito ruim, mas continua pequeno, privado, disponível offline e capaz de recuperar evidência visual parcial quando as ferramentas comuns de leitura de página do WebBrain não bastam.

É isso que "funciona" significa aqui. Não que um modelo de 450M vire um modelo de 27B, nem que uma legenda afortunada o torne confiável. Significa que o sistema pode reservar a visão cara ou pesada para os casos que precisam dela, manter um fallback compacto no dispositivo, corroborar suas observações com evidência nativa do navegador e melhorar o checkpoint pequeno por meio de fine-tuning específico para a tarefa ao longo do tempo.

Tags: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode
