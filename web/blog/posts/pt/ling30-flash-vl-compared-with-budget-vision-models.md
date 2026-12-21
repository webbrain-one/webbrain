---
title: Ling 3.0 Flash VL comparado com modelos de visão econômicos
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: O Ling 3.0 Flash VL obtém 65 de 100 capturas de tela do navegador por $0.0054 no OpenRouter, comparado com seis modelos de visão Qwen econômicos usando as mesmas imagens, prompt e rubrica arquivada.
excerpt: O Ling custa menos do que qualquer referência Qwen econômica em nossas execuções salvas, com 65 aprovações estritas e latência média de 3.57 segundos. O raciocínio ainda aparece apesar dos kwargs de desativação, e 22 respostas atingiram o limite de saída.
titleTag: Ling 3.0 Flash VL comparado com modelos de visão econômicos - Blog do WebBrain
ogTitle: Ling 3.0 Flash VL comparado com modelos de visão econômicos
ogDescription: Um teste real de 100 capturas de tela contra seis referências Qwen econômicas. Mesmas entradas e avaliador de produção, resultados de serving datados e evidência bruta do OpenRouter.
twitterTitle: Ling 3.0 Flash VL versus modelos de visão Qwen econômicos
twitterDescription: 65 aprovações estritas, latência média de 3.57 segundos e uma conta de $0.0054 por 100 capturas de tela. Preço forte, com ressalvas de raciocínio e formato de saída.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**O Ling 3.0 Flash VL conclui nosso teste de visão de navegador com 100 capturas de tela com 65 aprovações estritas, uma pontuação média de rubrica de 88.1% e uma conta reportada de apenas $0.0054.** Sua latência média de 3.57 segundos fica entre as duas referências de visão Qwen econômicas mais fortes: 30B-A3B Instruct em 2.23 segundos e 32B Instruct em 4.61 segundos. O Ling é a execução mais barata medida nesta comparação, mas seu orçamento de saída e formato de resposta exigem atenção.

## Desta vez, capturas de tela reais

Nossa [comparação anterior do Ling 3.0, Nex e MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) testou chamadas de planejador somente texto. Aqui o Ling recebe **100 capturas de tela reais de 1280×720** através de `image_url`, sem árvores de acessibilidade ou texto de página extraído. A tarefa é descrever a viewport atual para o agente de planejamento do WebBrain. Não pedimos que ele escolha ferramentas ou execute ações do navegador.

O [cartão do modelo da inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) descreve um modelo nativo de imagem/vídeo com **124B de parâmetros totais, 5.5B ativos por token**, e contexto de até 256K. A [rota do OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) aceita entradas visuais. A contagem pequena de ativos diz respeito à computação por token; isso não faz deste um modelo de 5.5B para carregar localmente.

Comparamos com os seis modelos do nosso [benchmark de visão Qwen econômica](/blog/qwen-budget-vision-openrouter). **Somente o Ling foi testado em 7 de outubro; as respostas do Qwen permanecem suas execuções de 22 de agosto.** Reutilizamos as mesmas imagens, prompt de produção, perguntas e avaliador. O relatório verifica cada hash de imagem, valida os bytes do prompt/avaliador/perguntas/rubrica contra a revisão do Git de agosto e reproduz exatamente **todas as 600 pontuações históricas de casos**.

Cada solicitação usa mensagens de sistema e de usuário separadas, **temperatura 0**, **max_tokens 800**, uso em streaming e os kwargs originais do template de chat `enable_thinking: false`, `think: false` e `thinking: false`. O texto do usuário é fixo; perguntas de foco específicas do caso não são enviadas. Mantemos o roteamento automático do provedor e usamos concorrência dois. Todas as 100 respostas do Ling vieram da **Novita**, sem erros de API nem tentativas. Um preflight separado de uma imagem está arquivado, mas excluído do ranking e da conta de 100 casos.

## Sete modelos, um contrato de captura de tela

O prompt de produção pede seis seções: propósito da página, strings exatas visíveis, estados de entrada, sinais de estado, bloqueadores e incógnitas. O avaliador determinístico original combina verificações de fatos ponderadas com uma pontuação proporcional de estrutura de seções. Uma aprovação estrita atinge o limiar do caso e passa em todas as verificações críticas. **As seis seções completas são medidas separadamente, em vez de funcionar como um portão de aprovação independente rígido.** Estas são aprovações de rubrica, não tarefas de navegador concluídas nem um julgamento humano de inteligência visual geral.

| Modelo | Data da execução | Aprovações estritas / 100 | Rubrica média | Latência média | Tokens de conclusão | Custo reportado / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 ago | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 ago | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 ago | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 out | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 ago | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 ago | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 ago | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

O Ling termina quatro aprovações atrás do 32B Instruct e três atrás do 30B-A3B Instruct, enquanto supera as duas variantes de raciocínio do Qwen em contagem de aprovações estritas e latência média. Contra o 32B, ambos os modelos aprovam 58 telas; o Ling sozinho aprova sete e o Qwen sozinho aprova onze. Contra o 30B-A3B Instruct, as contagens correspondentes são 58, sete e dez. Essas pequenas diferenças vêm de uma execução por modelo e datas de serving diferentes; elas não estabelecem um ranking estatístico estável.

A tabela usa **a soma real de `usage.cost`**, com 100 registros numéricos de custo por modelo. Rever os arquivos históricos produz **$0.07214 para o Qwen3.5-35B-A3B**, em vez dos $0.099 do post antigo, e **$0.50678 para todas as seis execuções do Qwen**. Esta comparação usa essas contas brutas reproduzíveis. Toda latência nesta tabela é uma média, não uma mediana.

## O raciocínio sobrevive aos kwargs de desativação

A conta do Ling cobre **120,800 tokens de prompt** e **51,778 tokens de conclusão**, incluindo **33,885 tokens de raciocínio reportados**. Todas as 100 respostas reportam uso de raciocínio apesar dos kwargs de desativação de thinking da solicitação. Portanto, não podemos chamar isso de uma execução sem raciocínio efetiva. O cartão do modelo documenta `enable_thinking: false` para serving direto, mas enviá-lo por esta rota não eliminou o raciocínio reportado.

A rota retorna **22 respostas com `finish_reason: "length"`**. Isso importa sob um orçamento de 800 tokens: a configuração medida às vezes falha em entregar a descrição final concisa que o planejador espera. Não aumentamos o teto nem alteramos os controles de raciocínio para o Ling, porque isso mudaria o protocolo em relação às execuções salvas do Qwen. Uma execução separada com controle de raciocínio verificado ou um orçamento maior poderia medir outra configuração; estes resultados não preveem sua pontuação.

O caso **046** torna a distinção visível. A captura de tela tem um toast de falha de upload dizendo “Upload failed” e “Network connection lost.” O Ling identifica essas strings dentro de uma resposta longa de análise/rascunho e então atinge o limite antes de produzir a seção de sinais de estado solicitada. Ele pontua **33.3%** e falha nas verificações críticas do toast. Viu a evidência relevante, mas não a entregou na seção verificada pelo avaliador.

Há também uma limitação do avaliador. No **caso 021**, o Ling descreve a página como “Sign-in page” e lista corretamente o título e os controles do Atlas. A verificação de propósito arquivada aceita “sign in” ou “login”, mas não a grafia com hífen, então marca uma falha crítica. Mantemos a rubrica de agosto inalterada para todos os modelos e mostramos este exemplo para que a correspondência literal da pontuação fique clara. Não é uma medida direta de com que frequência o modelo entende uma tela de login.

O parser de seções encontra todas as seis seções numeradas em **98 respostas**; nenhuma saída está vazia. Uma análise numerada pode por si só se assemelhar a essa estrutura, então a cobertura de seções sozinha não estabelece formatação correta. A pontuação usa o `content` final; os novos fluxos brutos preservam a evidência separada de raciocínio. Os campos históricos `reasoningChars: 0` refletem a convenção de campo de fluxo do runner antigo, não prova de que nenhum raciocínio ocorreu.

## Onde os resultados visuais diferem

Taxas de aprovação estrita por dificuldade, com 20 capturas de tela em cada faixa:

| Faixa | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Básico | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermediário | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Avançado | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Desafiador | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

O Ling se mantém forte nas telas avançadas e depois cai para dez aprovações na faixa desafiadora. As categorias revelam forças e fraquezas mais específicas; cada uma tem apenas cinco casos, então um resultado muda a taxa em vinte pontos.

| Categoria | Aprovações do Ling / 5 | Melhor aprovação Qwen individual / 5 |
| --- | ---: | ---: |
| OCR multilíngue | **3** | 2 |
| Calendário | 5 | 5 |
| Leitura de gráficos | 5 | 5 |
| Validação de formulário | 1 | 1 |
| Sobreposições modais | 0 | 1 |
| Faixas de consentimento | 2 | 5 |
| Oclusão e contraste | 2 | 5 |

O OCR multilíngue é a vantagem de categoria mais clara do Ling neste pequeno corpus. Ele iguala os resultados perfeitos de calendário, gráfico, tabela e kanban, mas não resolve as falhas comuns de sobreposição e validação do nível econômico. **Todas as dezoito capturas de tela que falharam para todo modelo Qwen também falham para o Ling.** Suas sete aprovações únicas contra qualquer referência líder do Qwen ocorrem em outros lugares; adicionar o Ling não remove esse conjunto compartilhado de falhas.

## Muito barato, com uma questão de configuração

Todas as respostas do Ling usam as taxas promocionais capturadas de 7 de outubro da Novita: **$0.021/M de entrada, $0.0616/M de saída e $0.0042/M de entrada em cache**, anunciadas como um desconto de 72%. O uso reporta **20,480 tokens de prompt em cache**, ou **17.0%** do total de prompt. A conta observada reflete, portanto, tanto a promoção quanto este estado de cache. Não é uma garantia de preço futuro nem um teste de velocidade sem cache.

Pela conta medida, 1.000 capturas de tela equivalentes custariam cerca de **$0.054**, supondo o mesmo uso de tokens, taxas e condições de cache. Isso é aproximadamente quatro vezes mais barato que a execução salva do 32B Instruct e 4.5 vezes mais barato que o 30B-A3B Instruct. As solicitações bem-sucedidas do Ling têm uma **mediana de 3.46 segundos** e **p95 de 4.88 segundos**, enquanto a tabela completa mantém médias para comparabilidade.

Para este contrato exato de produção, o Qwen3-VL-30B-A3B Instruct mantém a melhor combinação medida de aprovações estritas e latência. O Ling oferece uma conta substancialmente menor com aprovações competitivas, mas precisa de atenção explícita a controle de raciocínio, corte e validação de saída. Seu preço baixo torna esse acompanhamento valioso; a execução atual já estabelece um resultado útil de visão econômica sem afirmar que a configuração de serving é ótima.

## Resultados brutos e reprodução

Os [100 casos brutos do Ling e o resumo](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) incluem texto final, fluxos SSE brutos completos, uso, provedor, motivo de conclusão, latência, metadados do prompt e hashes de imagem. O [preflight separado](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) também está commitado. As capturas de tela permanecem no corpus compartilhado; credenciais e cabeçalhos de autorização estão ausentes.

Os [artefatos de comparação e auditoria](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) contêm todas as sete linhas, diferenças de aprovação por caso, rubricas arquivadas, hashes de fixture/fonte, metadados do endpoint e a verificação de regressão histórica. O avaliador inalterado é aplicado a todas as 700 capturas de tela pontuadas.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Para uma nova execução ao vivo, defina `VISION_PROBE_KEY` no ambiente do processo e escolha uma tag nova para que as respostas commitadas permaneçam intactas:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Tags: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain
