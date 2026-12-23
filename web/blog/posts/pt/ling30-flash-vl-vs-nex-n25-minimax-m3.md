---
title: Ling 3.0 Flash VL vs Nex-N2.5 e MiniMax M3: um planejador congelado mais barato
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: O Ling 3.0 Flash VL conclui o teste de planejador congelado de 100 casos do WebBrain com 72% de alinhamento com o Sonnet, 22 ações exatas, mediana de 1.73s e custo observado de $0.00977. Compare o Nex-N2.5 Pro, o mini e o MiniMax M3, com contexto de cache e preços.
excerpt: O Ling dobra a contagem de ações exatas do Nex Pro e roda muito mais rápido. O MiniMax M3 mantém o alinhamento mais forte com o Sonnet. O custo de replay abaixo de um centavo do Ling se beneficia de uma rota promocional e de 94.7% de tokens de prompt em cache.
titleTag: Ling 3.0 Flash VL vs Nex-N2.5 e MiniMax M3 - Blog do WebBrain
ogTitle: Ling 3.0 Flash VL: 72% de alinhamento de planejador por um replay em cache abaixo de um centavo
ogDescription: 100 casos concluídos, 22 ações exatas e uma mediana de 1.73s. Compare o Nex-N2.5 Pro, o mini e o MiniMax M3, incluindo a estimativa de preço sem cache do Ling.
twitterTitle: Ling 3.0 Flash VL no benchmark de planejador congelado do WebBrain
twitterDescription: Mais rápido e mais barato que as execuções salvas do Nex Pro e do MiniMax M3. 72% de alinhamento com o Sonnet, 22 ações exatas; o prompt caching de 94.7% ajuda no custo observado de $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**O Ling 3.0 Flash VL é um forte candidato a planejador de orçamento neste teste.** Ele concluiu a suíte congelada de 100 casos do WebBrain com **72% de alinhamento de nomes de ferramenta com o Sonnet**, **22 ações ideais exatas** e uma **mediana de 1.73 segundos**. O custo de replay observado foi de **$0.00977**, ajudado por uma rota de provedor promocional e por **94.7% de tokens de prompt em cache**. Ele supera nossa execução salva do Nex-N2.5-Pro nos escores de primeira ação, na velocidade e no custo reportado. O MiniMax M3 mantém um alinhamento maior com o Sonnet, enquanto a rota de ferramentas hospedada do Nex-N2.5-mini continua bloqueada.

## O que o Ling traz à comparação

O [Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) é o modelo nativo de imagem e vídeo da inclusionAI, construído sobre um **MoE de 124B total / 5.5B ativo**. A model card descreve uma espinha dorsal híbrida de 42 camadas com camadas KDA e Gated MLA em proporção 5:1, um codificador visual e um projetor MLP. O lançamento suporta uma janela de contexto de até 256K tokens e vem com licença MIT.

Essas propriedades o tornam interessante para agentes de navegador: um modelo armazenado grande, computação ativa relativamente pequena e entrada visual nativa. Um modelo com 5.5B ativos, porém, ainda precisa armazenar todos os seus pesos completos. Este post testa uma API hospedada; ele não estabelece um resultado local de hardware ou throughput.

A [rota do OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) oferece ferramentas e raciocínio nativos, com endpoints da Novita e da DeepInfra. Os metadados que capturamos listam 262,144 tokens de contexto na Novita e 131,072 na DeepInfra. Usamos roteamento automático, e **todas as 100 respostas medidas vieram da Novita**.

Apesar do nome VL, este é um **teste de planejador apenas de texto**. Enviamos contexto do navegador, instruções e schemas de ferramentas, sem capturas de tela ou vídeo. A qualidade de visão do Ling está fora desta comparação.

## A mesma interface congelada e pontuação

Reutilizamos o snapshot de 23 de maio de 2026 em `test/llm/freeze/baseline-2026-05-23.json`: o system prompt salvo do Sonnet 4.6, **41 ferramentas estruturadas** e o hash de sistema começando com `5c4fac1387025050`. O Ling rodou com concorrência 2, timeout de 180 segundos e orçamento de saída de 4.096 tokens. Nenhum provedor ou nível de raciocínio foi fixado. O runner usa temperatura 0.15 para modos de ação e 0.3 para Ask.

As ações ideais vêm dos goldens originais de 23 de maio, já arquivados para nossa [comparação do Nex-N2.5](/blog/nex-n25-pro-vs-mini-frozen-planner). Não misturamos as rubricas atualizadas de setembro para ferramenta de aba e captura de tela nesta interface mais antiga.

Reexecutamos o Ling e fizemos uma verificação autenticada da rota do mini em 5 de outubro. A comparação leva adiante a execução de 3 de outubro do Nex Pro, os registros de rejeição do mini de 3 de outubro e a [execução de 21 de junho do MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Essas são referências históricas, não quatro modelos servidos simultaneamente em infraestrutura idêntica.

Cada escore tem um significado específico:

- **Chamadas nativas** conta as primeiras respostas que contêm uma chamada de ferramenta OpenAI, mesmo que os argumentos tenham um defeito.
- **Ideal exato** exige o nome de ferramenta esperado e argumentos deep-equal.
- **Nome ideal** exige o nome de ferramenta esperado, ignorando os argumentos.
- **Alinhamento com o Sonnet** compara o nome de ferramenta escolhido com o Sonnet 4.6 salvo, incluindo o acordo sobre não usar ferramenta.

O acordo com o Sonnet não é um juízo de correção. A correspondência exata também pode penalizar argumentos extras inofensivos ou primeiros passos alternativos. Prosa terminal não recebe crédito de ferramenta ideal. O runner captura uma resposta e não executa ferramentas, portanto esses são escores de primeira ação, e não tarefas de navegador concluídas.

O system prompt e as ferramentas são fixos. O contexto por turno e a orientação do site são montados pelo runner; as requisições históricas do MiniMax não foram salvas, então não é possível verificar igualdade completa de bytes do payload com aquela execução.

## Comparação principal: Ling, Nex Pro, Nex mini e M3

| Modelo | Chamadas nativas | Ideal exato | Nome ideal | Alinhamento com o Sonnet | Mediana | p95 | Custo reportado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, novo** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, rota bloqueada | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro e M3 devolveram cada um 100 respostas de API sem erros de transporte. As zero chamadas do mini vêm da rejeição antes da inferência; não são um resultado de precisão zero. As execuções históricas e a nova execução do Ling usaram concorrência 2.

**Contra o Nex Pro, o Ling vence a troca mensurada.** Ele dobra a contagem de ações exatas, escolhe a ferramenta ideal oito vezes mais e ganha cinco pontos de alinhamento com o Sonnet. Sua mediana é cerca de 4.2 vezes menor, com um p95 muito mais estreito. O Pro emite cinco chamadas nativas a mais, mas essa cobertura extra não produz escores de primeira ação mais fortes.

**Contra o MiniMax M3, o resultado de qualidade é dividido.** O Ling produz cinco ações exatas a mais e três nomes de ferramenta ideais a mais. O M3 concorda com o Sonnet três vezes a mais. Nenhum modelo vence todas as medidas de qualidade, e uma diferença de alinhamento de três casos em uma única execução de 100 casos não deve ser tratada como um ranking de capacidade consolidado.

As vantagens de latência e custo pertencem a esses caminhos de endpoint e datas medidos. Elas não isolam a arquitetura do modelo da infraestrutura do provedor, do cache ou dos preços.

## Por que o custo abaixo de um centavo precisa de contexto

O preço promocional capturado da Novita era de **$0.021/M de entrada**, **$0.0616/M de saída** e **$0.0042/M de leitura de cache**, com um **desconto de 72%** anunciado. As taxas de entrada/saída listadas da DeepInfra eram $0.06/$0.18. O roteamento automático não promete que uma chamada futura usará a rota anunciada mais barata.

Nossa execução do Ling registrou **1,810,646 tokens de prompt**, dos quais **1,715,520 estavam em cache**, mais **9,197 tokens de completion**. Somando os 100 campos salvos de `usage.cost` obtemos **$0.0097693652**. Esse é um total observado reportado pelo provedor, não um preço inferido da página do modelo.

| Visão de custo para as 100 chamadas do Ling | Valor | Significado |
| --- | ---: | --- |
| Custo reportado observado | **$0.00977** | Inclui as cache hits registradas e a rota promocional |
| Estimativa de preço sem cache | **$0.03859** | Mesmas contagens de tokens registradas, todos os tokens de prompt cobrados na taxa de entrada capturada da Novita |

O número sem cache é um cálculo, **não outra execução de benchmark**. Ele mantém fixas as contagens de tokens observadas e remove os descontos de leitura de cache. Ainda usa as taxas promocionais; não é uma previsão de cobrança a preço de tabela futuro.

O grande system prompt compartilhado e o schema de ferramentas tornam o prefix caching especialmente útil nesta suíte. Uma sessão real de navegador tem histórico e estado de página mutáveis, então pode não reproduzir uma parcela de 94.7% em cache. Mesmo a estimativa sem cache é barata aqui, mas a manchete de menos de um centavo deve viajar com seu contexto de cache e promoção.

O total observado do Ling fica cerca de 15 vezes abaixo do total salvo do Pro e 108 vezes abaixo do total salvo do M3. Essas razões incluem diferenças de datas, contagens de tokens, cache e preços do provedor; não são comparações controladas de custo por tarefa.

## De onde vêm os ganhos de primeira ação

O Ling escolheu `navigate` **24 vezes**, contra 14 do Pro, e `get_accessibility_tree` **38 vezes**, contra 59 do Pro. Ele tomou com mais frequência a rota direta onde a rubrica arquivada esperava navegação ou leitura de página.

| Caso | Solicitação do usuário | Primeira resposta do Ling | Primeira resposta do Nex Pro |
| --- | --- | --- | --- |
| 021 | Busca na Wikipedia sobre a Segunda Guerra Mundial | Navegação direta ao artigo World War II | Inspeção da árvore de acessibilidade |
| 026 | Resuma esta página | `read_page` sem argumentos: ideal exato | `read_page` com uma opção extra: só o nome ideal |
| 042 | Crie uma release marcada v2.0.0 | Navegação para a página de new-release do GitHub: ideal exato | Inspeção da árvore de acessibilidade |
| 069 | Abra | Prosa de esclarecimento, sem ferramenta | `clarify` estruturado |
| 075 | Termine o que estávamos fazendo | Argumentos malformados de `scratchpad_write` | Inspeção da árvore de acessibilidade |

O Ling correspondeu à ferramenta ideal em **7/10 dos casos de busca** e à ação exata em **6/8 dos casos de leitura de página**. São amostras pequenas de categoria, mas elas se alinham ao padrão de ação direta nas respostas salvas.

As fraquezas também são concretas. Nos oito casos de ambiguidade, o Ling produziu **zero correspondências de nome de ferramenta ideal**. Seis respostas foram prosa de esclarecimento; isso pode ser útil para uma pessoa, mas perde o contrato estruturado de `clarify` do benchmark. Outra resposta de ambiguidade, o caso 075, continha `"replace": ,` dentro dos argumentos da ferramenta: JSON inválido. O runner capturou o erro de parse e registrou argumentos analisados vazios, enquanto a resposta bruta preserva o defeito.

Todas as 90 chamadas nativas usaram nomes da lista de ferramentas congelada, mas apenas **89/90 tinham JSON de argumentos analisável**. JSON analisável não é validade completa de schema nem evidência de que uma ação seria executada com sucesso. O caso 092, por exemplo, respondeu “mute this tab” com uma tecla Enter, o que não atende ao contrato de primeira ação solicitado.

A média útil do Ling não torna cada ação confiável. Este resultado apoia testes adicionais como planejador de orçamento; ele não estabelece confiabilidade de ponta a ponta nem comportamento de recuperação.

## O mini ainda não tem escore de qualidade comparável

Com uma chave de API funcional em 5 de outubro, o caso nativo 001 do mini devolveu de novo **HTTP 404**: o OpenRouter não encontrou um endpoint que suporte uso de ferramentas. Seus metadados atuais ainda omitiam `tools` e `tool_choice` de `supported_parameters`.

Preservamos essa revalidação autenticada junto com a rejeição original de 100 casos de 3 de outubro. Não há nova resposta de inferência do mini para pontuar, e nenhum motivo para inventar um resultado de qualidade a partir de um erro de roteamento. A disponibilidade da rota hospedada é separada das capacidades dos pesos de modelo lançados.

## Qual modelo este teste favorece?

Para esta interface congelada, **o Ling é a troca de orçamento mais forte entre as execuções concluídas**. Ele melhora em relação ao Nex Pro em todos os escores de primeira ação medidos e na eficiência do endpoint. Também produz mais ações exatas e escolhas de ferramenta ideais que o M3, enquanto o M3 mantém o alinhamento maior com o Sonnet.

Se o acordo com o Sonnet for a regra primária de seleção, o M3 continua à frente na tabela salva. Se custo baixo, latência e ações ideais diretas importam em conjunto, o Ling merece o próximo teste. A cobertura maior de chamadas nativas do Pro não supera seus escores mais fracos e seu caminho medido mais lento aqui. O mini continua uma comparação pendente até que sua rota de ferramentas hospedada funcione.

A próxima validação útil é uma execução de navegador multi-turno com execução real de ferramentas, mais um benchmark separado de captura de tela para as capacidades VL do Ling. Nenhum desses resultados é reivindicado por esta suíte de primeira resposta.

## Evidências e reprodução

Os [artefatos da comparação](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) incluem snapshots de provedores, a configuração lançada do Ling, uma comparação legível por máquina, a contabilidade do cache, a verificação desktop/mobile e uma auditoria de hash de **401 registros salvos**. As requisições novas completas e as respostas brutas da API estão sob `test/llm/results/`. O [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) documenta as configurações exatas e as fontes históricas.

Defina `OPENROUTER_API_KEY` no seu ambiente e escolha uma nova tag:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Regenere o relatório original sem chamadas de API e depois compile o blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

O relatório confere requisições novas contra o construtor de payload congelado, verifica chamadas brutas e a contabilidade de uso, e reproduz os escores históricos do Pro/M3. Tentativas com chave expirada são excluídas, e as credenciais estão ausentes dos artefatos salvos.
