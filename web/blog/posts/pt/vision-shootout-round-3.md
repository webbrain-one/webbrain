---
title: >
  Rodada 3: Xiaomi MiMo V2.5 entra no shootout de visão — e se junta ao clube "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Uma terceira rodada de benchmarking de modelos de visão para agentes de navegador. O MiMo-V2.5 da Xiaomi — o modelo "promissor" das nossas notas de pesquisa — senta-se ao mesmo probe com a mesma tela de login do Google. OCR forte, tokens de imagem caros, nenhuma incerteza calibrada.
excerpt: >
  A continuação empírica do post de especulação sobre o MiMo da semana passada. Mesmo probe, mesma tela de login do Google, mesmo prompt. O MiMo em IQ3_S manda muito bem em OCR e extração de estado na faixa do Qwen 3.6 — mas se junta a Nemotron e Gemma ao escrever "Unknowns: None" em vez de sinalizar a ambiguidade da borda vermelha. O custo em tokens empata com o bucket mais caro; a latência está em outra classe. Além de uma atualização do probe para que modelos grandes de raciocínio parem de esbarrar no timeout de headers do fetch padrão.
titleTag: >
  Rodada 3: Xiaomi MiMo V2.5 entra no shootout de visão — e se junta ao clube "Unknowns: None" - Blog do WebBrain
ogTitle: >
  Rodada 3: Xiaomi MiMo V2.5 contra o shootout de visão — o flagship omni-modal destrona o Qwen 3.6?
ogDescription: >
  O MiMo-V2.5 em IQ3_S se sai muito bem em OCR e extração de estado, mas entra no clube 'Unknowns: None' com Nemotron e Gemma. O custo de tokens empata com o Qwen 27B-dense — o bucket mais caro. O post de especulação encontra os números empíricos.
twitterTitle: >
  Rodada 3: Xiaomi MiMo V2.5 entra no shootout de visão
twitterDescription: >
  OCR forte, fraco em incerteza, caro em tokens. A continuação empírica do nosso post de especulação sobre o MiMo.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Há uma semana escrevemos uma [nota de pesquisa sobre o MiMo V2.5 da Xiaomi](/blog/mimo-v25-pro-vs-flash) chamando-o de candidato promissor para o WebBrain — multimodal por design, contexto longo, benchmarks fortes do fornecedor. Este post é a continuação empírica: mesmo probe do [round 2](/blog/vision-shootout-round-2), mesma tela de login do Google, mesmo prompt. A especulação se sustentou na maioria dos eixos. No eixo que um agente de navegador mais valoriza, o MiMo entrou no clube errado.
---

## A configuração, de novo

O mesmo `test/vision-probe.mjs` do repo, o mesmo prompt de legenda estruturado em 6 seções que acompanha a sub-chamada de visão do WebBrain, a mesma imagem (login do Google com campo de senha focado, borda de erro vermelha e o chip de e-mail com um chevron de dropdown). O MiMo-V2.5 foi carregado em **IQ3_S** no `llama.cpp` (`localhost:8080`), 308B de parâmetros totais a ~3.0 bpw — a menor quantização razoável que cabe na máquina em que testamos. Rodado com `chat_template_kwargs.enable_thinking: false` E `think: false` E `thinking: false`; o MiMo respeitou uma delas e não emitiu tokens de raciocínio durante a chamada de visão.

## Um desvio: atualização do probe

Primeira tentativa: `UND_ERR_HEADERS_TIMEOUT`. O `fetch` do Node (undici) espera no máximo 5 minutos pelos headers da resposta antes de desistir. Para um modelo 308B-IQ3_S com prefill multimodal, só a avaliação do prompt pode estourar esse limite — o servidor não emite headers até o primeiro token gerado, e o primeiro token gerado não chega até depois do embedding da imagem mais alguns milhares de tokens de prefill numa quantização com gargalo em largura de banda de memória.

Correção de duas linhas: trocar o `fetch` pelo `node:http` diretamente, que não tem timeout padrão de headers. Já que estávamos mexendo ali, o probe também ganhou saída em streaming (assim você vê os tokens chegando em vez de ficar encarando um processo travado), captura separada de `reasoning_content` (o MiMo e a família DeepSeek-R1 emitem deltas de raciocínio num canal próprio, separado da saída visível) e uma leitura de `timings` mostrando tokens por segundo de prompt-eval e de predict quando o servidor fornece isso. O probe no repo já cuida de tudo isso automaticamente — sem flags, sem cirurgia.

É exatamente o tipo de coisa que o post da rodada 2 apontou como trabalho futuro: *"Quanto do comportamento X vem do modelo e quanto vem do engine / da quantização?"* O probe precisa ser honesto sobre os dois. Agora é.

## O que o MiMo acertou

OCR e extração de estado caíram na faixa do Qwen 3.6, que é a faixa certa:

- **Todas as 12 strings visíveis**, verbatim, incluindo `esokullu@gmail.com` sem desvio de caracteres. Mesma fidelidade do Qwen 3.5/3.6 — claramente melhor que os erros de OCR da classe `esokullullu` do Gemma.
- **Estado de erro vermelho**: trouxe a borda, o ícone de exclamação e a mensagem "Enter a password" juntos — o triplo visual completo, não só um deles.
- **Bloqueio semântico inferido**: "password field is empty and showing an error state... requires a password to proceed." Enquadramento correto para um planner.
- **Propósito da página**: "Google account password verification page." Uma linha, correto. Sem prosa floreada.

## Onde o MiMo caiu na tabela

### Custo de tokens de imagem: empate com o bucket mais caro

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — praticamente empatado com o Qwen 27B-dense

O encoder de visão do MiMo (um patch tokenizer derivado do Qwen2.5-VL nessa resolução) cai na mesma faixa cara do Qwen 27B-dense. ~9.7× os 574 do Gemma, ~53% acima do Nemotron. Se você paga por token de imagem num endpoint hospedado, o MiMo e a família Qwen-dense são as opções mais caras deste board.

### Latência:engarrafada pela quantização

Com o KV cache totalmente frio, o TTFB só de texto foi de 93 segundos para um prompt de 27 tokens — esse é o piso nesse hardware rodando 308B em IQ3_S, e é o modelo/quantização falando, não o engine. Depois que o prompt entrou no cache (`cached_tokens: 5553` de 5557 na rodada morna), a chamada de visão devolveu 209 tokens de completion em 61 segundos. A visão com cache frio não foi medida de forma limpa porque a primeira tentativa deu timeout, mas extrapolando a partir da taxa de prompt-eval e do tamanho do prompt, espere algo acima de dois minutos para multimodal frio — tempo mais que suficiente para estourar o timeout padrão de headers do `fetch`, que foi exatamente o que aconteceu.

Para comparação, o Qwen 3.6-35B-A3B levou 5.3s ponta a ponta no mesmo hardware na rodada 2. O MiMo em IQ3_S está numa classe de latência diferente.

### Classificação de affordance: perdeu o dropdown

O chip de e-mail — `esokullu@gmail.com` com um chevron pequeno — é estruturalmente um dropdown. O MiMo capturou o texto corretamente na §2, mas não classificou o chip como input na §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Mesma falha de Gemma, Qwen 27B-dense e Qwen 3.6-A3B (que só mencionou o chevron entre parênteses). Pior que o Nemotron, que foi o único modelo até agora a colocar `Type: dropdown` explicitamente na §3. Para um planner que varre a §3 atrás de inputs clicáveis, essa é a diferença entre "posso escolher outra conta aqui" e "o e-mail é só um título" — o enquadramento do Nemotron é o certo para agentes de navegador.

### A falha do "Unknowns: None"

A seção 6 do prompt é verbatim:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

A borda vermelha no campo de senha é genuinamente ambígua: o mesmo tratamento de cor é usado tanto para focus rings quanto para erros de validação em componentes estilo Material, e o planner precisa saber qual dos dois está vendo antes de agir. A principal conclusão da rodada 2 foi que **o Qwen 3.6-35B-A3B foi o único modelo que sinalizou essa ambiguidade** — ele disse explicitamente "border could mean focus, could mean error; cross-check with DOM."

O MiMo escreveu:

```
6) Unknowns: None.
```

Então o MiMo se junta a Nemotron, Qwen 27B-dense, Gemma 4-E2B e Gemma 4-31B no clube do "escreveu None mesmo quando havia algo para sinalizar". A rodada 2 argumentou que esse é o tiro que decide todo o resto para um agente de navegador — falhas de affordance são recuperáveis pela árvore de acessibilidade, falhas de OCR são recuperáveis pelo cross-check com o DOM, mas excesso de confiança é estruturalmente irrecuperável. Sem a §6, a percepção do modelo vira ground truth, e a ground truth inclui tudo o que o modelo alucinou.

## A especulação, revista

O [post Pro vs Flash](/blog/mimo-v25-pro-vs-flash) era uma nota de pesquisa: os benchmarks do fornecedor pareciam fortes, o posicionamento omni-modal batia com o loop cheio de screenshots do WebBrain, e a recomendação era adicionar o MiMo atrás de um flag de roteamento opt-in e deixar o eval harness decidir. Empiricamente:

- **Multimodal por design se sustentou.** OCR e extração de estado são reais, não teóricos.
- **As alegações de contexto longo não foram testadas por este probe** — é um benchmark de screenshot único, não uma replay de trace de agente. Vamos chegar lá.
- **A postura de benchmark forte não se traduziu em incerteza calibrada.** O MiMo manda muito bem nas seções de texto visível e extração de estado que se sobrepõem aos benchmarks tradicionais de VLM. O item de incerteza honesta da §6 não está em nenhum benchmark padrão, e isso aparece.

Nada disso desqualifica o MiMo — mas a resposta para "deveríamos rotear para ele por padrão na visão de um agente de navegador?" é não, não em IQ3_S, não no eixo da incerteza calibrada. O Qwen 3.6-35B-A3B na mesma faixa de VRAM bate nele na métrica que mais importa.

## A ressalva sobre quantização — a mesma levantada na rodada 2, agora com um ponto de dados

A rodada 2 fechou com uma pergunta: *"Para o Qwen 3.6-35B-A3B especificamente: qual é a menor quantização que preserva seu comportamento de incerteza calibrada? Em que ponto a §6 despenca de volta para 'None'?"*

O MiMo em IQ3_S nos dá um ponto de dados irmão: **a 3.0 bpw num modelo de 308B, a §6 despenca.** Ainda não sabemos se Q4_K_M, Q6_K, Q8_0 ou BF16 do MiMo se comportariam de forma diferente. Também não conhecemos a curva quant-vs-§6 correspondente para nenhum outro modelo desta lista. O probe torna barato mapear essa curva assim que tivermos armazenamento e paciência para rodá-la. Pergunta em aberto, follow-up de verdade.

## A tabela completa, atualizada

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Arquitetura | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B ativos | MoE 30B / ~3B ativos | MoE 308B (omni) |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latência (morna) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB frio (só texto) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Tokens de prompt (imagem) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR do chip de e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Todas as 12 strings visíveis | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail movido para a §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">perdeu</span> | <span class="lose">perdeu</span> | <span class="lose">perdeu</span> | <span class="meh">entre parênteses</span> | <span class="win">explícito <code>Type: dropdown</code></span> | <span class="lose">perdeu</span> |
| Estado de erro vermelho | <span class="lose">perdeu</span> | só texto | <span class="win">borda + ícone + texto</span> | <span class="win">borda + ícone + texto + flag</span> | <span class="win">borda + ícone + texto</span> | <span class="win">borda + ícone + texto</span> |
| Bloqueio inferido | <span class="lose">não</span> | não | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> |
| "Unknowns" honesto §6 | <span class="lose">não</span> | <span class="lose">não</span> | <span class="lose">não</span> | <span class="win">SIM — único modelo</span> | <span class="lose">não</span> | <span class="lose">não</span> |
| Multilíngue | fraco | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">só inglês</span> | <span class="win">nativo (não testado aqui)</span> |

## Veredito

**O Qwen 3.6-35B-A3B continua sendo a escolha** para visão de agente de navegador self-hosted. O argumento da rodada 2 — mais rápido, único modelo com incerteza calibrada, multilíngue, cabe em hardware de consumidor — sobrevive à rodada 3 sem mudanças. O MiMo V2.5 em IQ3_S é intermediário: mais ou menos comparável ao Qwen 27B-dense em custo de tokens E em qualidade de saída, mas numa classe de latência muito mais pesada e sem a calibração que torna a variante A3B especial. É um modelo de verdade num probe mais difícil do que sua distribuição de treinamento provavelmente antecipava.

### Onde o MiMo ainda faria sentido

- Você precisa da cobertura omni-modal que o MiMo alega (áudio + vídeo + imagem), não apenas screenshots estáticos.
- Você precisa do comportamento de raciocínio em contexto longo do MiMo em traces de agente multi-etapa — este probe é single-shot e não pode falar disso.
- Você está disposto a rodar uma quantização mais alta (Q4_K_M ou acima) para descobrir se a calibração da §6 se recupera em precisão maior. Ainda não sabemos. O probe torna barato descobrir.

Para a sub-chamada de visão dedicada de screenshot único dentro de um loop de agente de navegador, a resposta em IQ3_S é: ainda não. Para a camada de roteamento especulativa do post Pro vs Flash — mantenha opt-in, escale para ela em caso de incerteza, mas não a torne padrão.

## O que vem a seguir

- **Escada de quantização para o MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. A calibração da §6 se recupera em algum ponto, ou esse é um comportamento em nível de modelo e não um artefato de quantização?
- **A mesma escada para o Qwen 3.6-35B-A3B.** A pergunta em aberto da rodada 2 — em que bpw o comportamento de incerteza calibrada despenca de volta para "None"? Conhecer o piso é útil para quem tenta ajustar o modelo a orçamentos de VRAM mais apertados.
- **Screenshots multilíngues.** O MiMo é multilíngue no papel; não o testamos em páginas em turco, espanhol ou chinês. A rodada 2 descartou o Nemotron nesse eixo sem que usuários do WebBrain vissem um benchmark; o MiMo pode se recuperar aqui.
- **Cold-start com medição de verdade.** A latência multimodal fria neste hardware é um número real que devemos publicar, não extrapolar.

O probe continua onde está — três linhas, espelhando de fato a sub-chamada real da extensão:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Ressalva de metodologia, de novo.</strong> Um screenshot, uma quantização, um engine. O probe é a maneira mais barata possível de comparar modelos nas páginas e quantizações que realmente interessam para você — mas uma única tela de login do Google não se generaliza para todo workload de agente de navegador. Se um modelo passa aqui e falha num dashboard da Stripe, vale a pena saber disso antes de conectá-lo à política de roteamento.
</div>
