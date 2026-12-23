---
title: >
  Rodada 4: o Qwen 3.5-9B-int4 luta acima do seu peso — quando 9B int4 vence 308B IQ3_S em affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Rodada 4 do shootout de modelos de visão para agentes de navegador. Um modelo Qwen 3.5 9B int4 classifica explicitamente o dropdown do chip de e-mail — algo que o MiMo IQ3_S de 308B e o Qwen 3.6-A3B, maior, perderam. Tokens de imagem mais baratos depois do Gemma. A pegadinha: ele perde a pista visual da borda vermelha e entra no clube do 'Unknowns: None'.
excerpt: >
  Um Qwen 3.5 9B int4 no vLLM classifica explicitamente o dropdown do chip de e-mail — algo que o MiMo V2.5 de 308B em IQ3_S e o Qwen 3.6-35B-A3B, maior, perderam. Tokens de imagem mais baratos depois do Gemma. A pegadinha: ele perde a pista visual da borda vermelha e entra no clube do "Unknowns: None". De repente, a opção mais interessante para ≤8 GB de VRAM. Mais uma tabela de política de roteamento atualizada por faixa de VRAM.
titleTag: >
  Rodada 4: o Qwen 3.5-9B-int4 luta acima do seu peso — quando 9B int4 vence 308B IQ3_S em affordance - Blog do WebBrain
ogTitle: >
  Rodada 4: o Qwen 3.5-9B-int4 luta acima do seu peso — affordance não escala com o tamanho
ogDescription: >
  Um modelo 9B int4 classifica o dropdown explicitamente enquanto o 308B IQ3_S o perde. O que pequeno + antigo + int4 realmente compra numa tela de navegador.
twitterTitle: >
  Rodada 4: o Qwen 3.5-9B-int4 luta acima do seu peso
twitterDescription: >
  9B int4 vence 308B IQ3_S na classificação de affordance. A lente tamanho vs. capacidade para visão de agentes de navegador.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Mesmo probe, mesma tela, mesmo prompt da [rodada 3](/blog/vision-shootout-round-3). Desta vez: `Intel/Qwen3.5-9B-int4-AutoRound` no vLLM. Geração mais antiga que a vencedora da rodada 1, quatro vezes menor e quantizado agressivamente para int4 — e ainda assim classifica explicitamente o dropdown do chip de e-mail que MiMo V2.5 em IQ3_S (308B de parâmetros!) e até o Qwen 3.6-35B-A3B perderam. A decisão de affordance não escala com o tamanho. A extração de pistas visuais, escala.
---

## A configuração, de novo

Mesmo `test/vision-probe.mjs`, mesma captura de tela do login do Google em `test/fixtures/google-signin-password-error.jpg`, mesmo prompt de legenda estruturada em 6 seções. Desta vez apontado para o vLLM em `localhost:8000` servindo `Intel/Qwen3.5-9B-int4-AutoRound` — a quantização int4 da Intel para o Qwen 3.5-9B-VL denso via AutoRound. Enquadramento importante para o que vem a seguir:

- **Mais antigo.** O grande vencedor da Rodada 1 foi o Qwen 3.6-35B-A3B. Este é a geração anterior, 3.5 e não 3.6.
- **Menor.** 9B denso vs. 35B-A3B (~3B ativos). Cerca de 4× menos parâmetros.
- **Precisão menor.** int4 AutoRound — bem mais agressivo que as variantes GGUF Q4_K_M / FP16 dos modelos maiores.
- **Motor diferente.** vLLM vs. llama.cpp.

Por qualquer prior de "tamanho + atualidade + precisão = capacidade", ele deveria parar no fim da tabela ao lado do Gemma 4-E2B. Não é o que acontece.

## A surpresa: ele classificou o dropdown

O chip de e-mail `esokullu@gmail.com` com o pequeno chevron é estruturalmente um dropdown — clique nele e você obtém um seletor de contas. Entre os oito modelos que testamos até agora, apenas três captaram isso e o colocaram na §3 como um input estruturado em que o planejador pode agir:

- Nemotron Omni 30B-A3B (rodada 2)
- Qwen 3.6-35B-A3B (rodada 1, mas apenas como anotação entre parênteses sob a §2 — não uma entrada real na §3)
- **Qwen 3.5-9B-int4 (nesta rodada)**

A entrada da §3 do Qwen 3.5-9B-int4, literalmente:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

O mesmo enquadramento estrutural que o Nemotron usou. E este é um modelo 9B int4. Aquilo que o MiMo de 308B em IQ3_S perdeu. Aquilo que o Qwen 3.6 35B-A3B só sinalizou entre parênteses.

Melhor palpite do porquê: a decisão de affordance parece depender da família do codificador de visão e da granularidade de tiles que ele impõe, não da contagem de parâmetros da cabeça LLM. O Qwen 3.5-9B-VL e o Qwen 3.6 compartilham linhagem aí; o que quer que no codificador veja "chevron ao lado de texto → combobox" sobrevive à quantização int4 no modelo menor. Enquanto isso, o codificador do MiMo produz 5557 tokens de prompt para a mesma imagem e ainda assim não coloca o chip na §3 — o codificador faz mais trabalho e produz uma leitura estrutural pior. A capacidade não está onde você esperaria a partir da contagem de parâmetros sozinha.

## O mais que ele acertou

- **Todas as 12 strings visíveis**, literalmente, incluindo `esokullu@gmail.com`.
- **Propósito da página**: "Tela de inserção de senha da conta Google." Conciso, correto.
- **Bloqueador semântico inferido**: "o campo de senha está vazio e marcado como obrigatório." Enquadramento correto para um planejador.

## Onde ele escorregou: a pista visual da borda vermelha

É aqui que o custo de pequeno + int4 aparece. A §4 do Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Nenhuma menção à borda vermelha no campo de senha. Nenhuma menção ao pequeno ícone de exclamação vermelho. O texto da mensagem de erro foi capturado, mas o tratamento visual que torna o erro visível num relance — o anel de borda colorido ao redor do input — foi totalmente perdido.

Compare com a entrada do **Qwen 3.5-27B** na rodada 1, que obteve borda + ícone + texto. Mesma família de modelos, três vezes os parâmetros, e as pistas visuais voltam. Este é um ponto de dados limpo: **a extração de estado visual escala com tamanho e quant**, mesmo quando a classificação de affordance não escala. O 9B-int4 lê a estrutura corretamente, mas perde o que as cores significam.

Para um agente de navegador isso é recuperável — a verificação cruzada com o DOM confirma o estado de validação — mas é uma lacuna real. Se você dependesse da sub-chamada de visão para sinalizar "este formulário tem um erro" sem passar pela árvore de acessibilidade, o modelo menor não teria te avisado.

## O resultado da §6 que você provavelmente já imagina

Seção 6 do prompt:

> Se você não consegue ler algo com clareza, diga isso. Não chute números, nomes ou identificadores.

O Qwen 3.5-9B-int4 escreveu:

```
6) Unknowns:
- None.
```

Entrou no clube. Já estamos em cinco modelos no balde "escreveu None mesmo havendo algo a sinalizar" (a ambiguidade da borda vermelha está bem ali para ser apontada — ela é usada tanto para foco quanto para erro em inputs estilo Material, e o planejador precisa saber qual). Entre **sete variantes de modelo de cinco famílias em três motores em três níveis de quantização**, apenas o Qwen 3.6-35B-A3B faz a §6 com honestidade. Isso não é mais uma excentricidade — é o achado central da série de shootouts.

## Os números

- **Tokens de imagem: 3379** — os mais baratos depois dos 574 do Gemma. Vence os 3636 do Nemotron, bem abaixo dos 4374 do Qwen 3.6-A3B, ~40% abaixo dos 5557 do MiMo IQ3_S.
- **Latência: 10.3s ponta a ponta** para 252 tokens de conclusão, dos quais ~8 segundos são avaliação do prompt / TTFT e ~2.3 segundos são decodificação a ~110 tok/s. Mais lento que os 5.3s do Qwen 3.6-A3B na rodada 2, mas em uma faixa de VRAM diferente.
- **VRAM: ~6 GB** em int4 — de longe o modelo mais amigável ao consumidor na tabela. Cabe em hardware que nenhum dos outros concorrentes fortes consegue tocar.
- **Headers: 615 ms.** O tratamento de requisições do vLLM é visivelmente mais ágil que o do llama.cpp em modelos pequenos — irrelevante para a latência total, mas agradável para uso interativo.

## A tabela completa, atualizada

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arquitetura | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B ativos | MoE 30B / ~3B ativos | MoE 308B (omni) | Dense 9B |
| Motor | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latência | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Tokens de prompt (imagem) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR do chip de e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Todas as 12 strings visíveis | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail movido para a §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="meh">entre parênteses</span> | <span class="win">explícito</span> | <span class="lose">perdido</span> | <span class="win">explícito</span> |
| Estado de erro vermelho | <span class="lose">perdido</span> | só texto | <span class="win">borda + ícone + texto</span> | <span class="win">borda + ícone + texto + flag</span> | <span class="win">borda + ícone + texto</span> | <span class="win">borda + ícone + texto</span> | <span class="meh">só texto</span> |
| Bloqueador inferido | <span class="lose">não</span> | não | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> |
| "Unknowns" honestos na §6 | <span class="lose">não</span> | <span class="lose">não</span> | <span class="lose">não</span> | <span class="win">SIM — único modelo</span> | <span class="lose">não</span> | <span class="lose">não</span> | <span class="lose">não</span> |
| Multilíngue | fraco | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">só inglês</span> | <span class="win">nativo (não testado)</span> | <span class="win">nativo (não testado)</span> |
| Faixa de VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## O que esta rodada fecha sobre tamanho, quant e capacidade

Quatro rodadas depois, os eixos de capacidade começam a se separar com clareza:

- **A classificação de affordance (chip = dropdown) é dirigida pelo codificador, não pelo tamanho.** Três das oito variantes de modelo a obtiveram. Elas abrangem 9B–308B de parâmetros, três famílias, três motores, três quants. O fator comum não é tamanho — parece mais uma propriedade de como o tokenizer / codificador de visão trata subcomponentes pequenos de UI como um chevron-com-texto.
- **A extração de estado visual (borda vermelha, anéis de foco, ícones de erro) escala com tamanho e quant.** O 9B-int4 lê a estrutura do formulário corretamente, mas perde as pistas coloridas; a mesma família com 27B as recupera. Isso importa para detecção de erros em nível de superfície — embora seja recuperável pelo DOM.
- **A fidelidade de OCR escala grosseiramente.** Acima de ~9B, todo modelo agora lê o e-mail corretamente. Abaixo disso, o Gemma 4-E2B deturpa identificadores. Há um joelho em algum lugar por volta de 7-9B; abaixo dele, não dá para confiar no modelo em nomes, IDs ou valores.
- **A incerteza calibrada (§6) é um comportamento de nível de modelo, não um artefato de tamanho ou quant.** Oito variantes testadas, exatamente uma faz isso. Até que se prove o contrário, isso é intrínseco à mistura de pós-treinamento do Qwen 3.6-A3B — não algo que você ganha de graça por ficar maior.

## Veredito para operadores com orçamento de VRAM

**Se você tem ≤8 GB de VRAM** e precisa de uma sub-chamada de visão auto-hospedada para um agente de navegador, o Qwen 3.5-9B-int4 no vLLM é de repente a opção mais interessante desta lista. Ele acerta o que mais importa para navegar formulários de navegador — encontrar o dropdown, fazer OCR das strings, identificar o bloqueador — sacrificando o que menos importa: a exibição precisa das pistas visuais, que é recuperável pelo DOM. **Ele não substitui o Qwen 3.6-35B-A3B** para usuários com folga de VRAM — a calibração da §6 é a diferença, e é a diferença mais importante da tabela para a confiabilidade do agente de navegador — mas numa GPU de 6-8 GB, este é um modelo muito mais capaz do que suas especificações sugerem.

Para uma política de roteamento, o formato aproximado agora é:

- **≥22 GB de VRAM**: Qwen 3.6-35B-A3B. Vence na calibração da §6, rápido, multilíngue.
- **~16 GB**: Qwen 3.6-27B denso. Troca a §6 por menos parâmetros; ainda obtém as pistas visuais.
- **~6-8 GB**: Qwen 3.5-9B-int4 no vLLM. Surpreendentemente competente em estrutura / OCR / bloqueador; perde as pistas coloridas.
- **Hospedado, só inglês, pagando por token**: o Nemotron Omni 30B é o mais barato com affordance forte. A [Rodada 2](/blog/vision-shootout-round-2) cobre as compensações.
- **Cobertura especulativa / omni-modal necessária**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) atrás de um feature flag, mas não como padrão — veja a [rodada 3](/blog/vision-shootout-round-3).

## O que vem a seguir

- **Escada de quantização para o Qwen 3.5-9B.** int4 AutoRound vs. Q4_K_M GGUF vs. Q6_K vs. Q8_0 vs. FP16. A perda da borda vermelha se recupera em precisão maior, ou é uma lacuna de capacidade 9B-vs-27B? Este é o experimento controlado mais limpo que podemos rodar neste board.
- **Capturas de tela multilíngues.** O Qwen 3.5 é multilíngue no papel; nenhum teste neste board usa UI não inglesa ainda.
- Os desdobramentos já prometidos na [rodada 3](/blog/vision-shootout-round-3) continuam de pé: escada de quant do MiMo, limiar de colapso da §6 do Qwen 3.6-A3B, medição de cold-start.

O probe está inalterado desde a rodada 3 (e inalterado desde as rodadas 1-2 em tudo que afeta o comportamento do modelo — mesmo prompt, mesma temperatura, mesmo máximo de tokens). Três linhas:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Ressalva de metodologia, de novo.</strong> Ainda uma captura de tela, ainda um fixture, agora oito variantes de modelo. A razão pela qual a mesma tela de login do Google continua fazendo um trabalho útil conforme adicionamos modelos é que ela expõe todos os eixos de que nos importamos: identificadores de OCR, affordances estruturadas, pistas de estado visual, ambiguidade. Páginas diferentes exporão fraquezas diferentes; se um modelo passa aqui e falha num dashboard da Stripe, vale a pena saber disso antes de integrá-lo.
</div>
