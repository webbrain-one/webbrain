---
title: >
  Rodada 2: Nemotron Omni 30B vs Qwen 3.6 — tokens de imagem mais baratos vencem a incerteza calibrada?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Uma segunda rodada de benchmarking de modelos de visão para agentes de navegador. O Nemotron Omni 30B-A3B-Reasoning da NVIDIA e o denso Qwen 3.6-27B entram — e um deles é 17% mais barato por imagem. Medimos o que muda para uma carga de trabalho real de agente de navegador, e o que não muda.
excerpt: >
  Uma segunda rodada de benchmarking de modelos de visão para agentes de navegador. O Nemotron Omni 30B-A3B-Reasoning da NVIDIA é 17% mais barato por imagem e classifica entradas melhor que o Qwen 3.6-35B-A3B — mas perde em incerteza calibrada, e só funciona em inglês. Mais um confronto direto com o denso Qwen 3.6-27B que explica por que MoE é a arquitetura certa para visão auto-hospedada.
titleTag: >
  Rodada 2: Nemotron Omni 30B vs Qwen 3.6 — tokens de imagem mais baratos vencem a incerteza calibrada? - Blog do WebBrain
ogTitle: >
  Rodada 2: Nemotron Omni 30B vs Qwen 3.6 — duelo de visão para agentes de navegador
ogDescription: >
  O Nemotron Omni 30B da NVIDIA é 17% mais barato por imagem e classifica entradas melhor — mas perde no eixo que mais importa para um agente de navegador. Além disso: qual modelo vence para usuários que não falam inglês.
twitterTitle: >
  Rodada 2: duelo de visão Nemotron Omni 30B vs Qwen 3.6
twitterDescription: >
  Tokens de imagem mais baratos vs incerteza calibrada — e uma pegadinha multilíngue que decide o vencedor.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Na semana passada rodamos um [duelo de visão entre quatro modelos](/blog/vision-model-shootout) e o Qwen 3.6 35B-A3B levou a rodada. Dois novos concorrentes apareceram desde então: o **Nemotron Omni 30B-A3B-Reasoning**, da NVIDIA, e o denso **Qwen 3.6-27B** para uma comparação maçã-com-MoE dentro da mesma família de modelos. O Nemotron tem duas vitórias genuínas sobre o Qwen — e um terceiro eixo em que perde feio. Mais uma pegadinha multilíngue que decide a rodada para a maioria dos leitores sem que a gente encoste no benchmark.
---

## A configuração, de novo

O mesmo probe (`test/vision-probe.mjs` no repositório), o mesmo prompt (a legenda estruturada de 6 seções que a sub-chamada de visão do WebBrain usa), a mesma imagem (a tela de login do Google com um campo de senha focado, borda de erro vermelha e um pequeno chip de e-mail com affordance de dropdown). O probe envia exatamente o system prompt, a mensagem de usuário e os parâmetros que a sub-chamada de visão da nossa extensão envia, para qualquer endpoint compatível com OpenAI.

Se você perdeu a rodada 1: testamos Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B e Qwen 3.6-35B-A3B. A principal constatação foi que a variante MoE do Qwen 3.6 venceu o 27B denso em todos os eixos — mesma VRAM, melhor qualidade, menor latência. [Rodada 1 aqui](/blog/vision-model-shootout). Este post adiciona dois modelos por cima.

## Um desvio sobre supressão de raciocínio, e então os números

Primeiro teste no Nemotron: **18.4 segundos**. Para um 30B-A3B com 195 tokens de conclusão, isso está errado. O probe define `chat_template_kwargs.enable_thinking: false` — o portão estilo Qwen — mas o Nemotron usa `think: false` em vez disso, então nosso flag estava sendo ignorado. O modelo raciocinava silenciosamente antes de emitir a legenda estruturada.

Adicionar as duas chaves (`enable_thinking: false` E `think: false` — servidores ignoram kwargs desconhecidos, então empacotar as duas é inofensivo) derrubou o tempo para **12.0 segundos**. Também tentamos `/no_think` como prefixo do system prompt conforme a documentação da NVIDIA; isso praticamente não acrescentou nada por cima do kwarg. O probe no repositório agora envia as três chaves (`enable_thinking`, `think`, `thinking` para a família DeepSeek) para que futuros modelos de raciocínio se comportem sem cirurgia manual.

Com o portão configurado corretamente, a comparação deixou de ser sobre espera e passou a ser sobre qualidade de legenda. Aí ficou interessante.

## As duas coisas que o Nemotron faz melhor

### 1. Ele é 17% mais barato por imagem que o Qwen 3.6-A3B

Mesma captura de tela, contagens de tokens de prompt:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% sobre o Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% sobre o Nemotron)

Família de codificador de visão completamente diferente — o Nemotron-3-Nano tem um orçamento de blocos mais apertado que o Qwen2.5-VL. Não importa se você roda isso localmente numa 5090 (você paga em tempo de avaliação do prompt, não em dinheiro). Importa muito se você aponta o modelo de visão dedicado para um endpoint pago — o Nemotron é 17–53% mais barato que as variantes Qwen para exatamente a mesma entrada.

### 2. Ele de fato classifica o chip de e-mail como dropdown

O chip de e-mail da imagem de teste — `esokullu@gmail.com` com um pequeno chevron ao lado — é visualmente um affordance de dropdown. Clique nele e você ganha um seletor de contas. Não é um título, link, botão, aba ou item de menu, embora seu conteúdo principal seja texto.

O Nemotron classificou corretamente:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

O Qwen 3.6-A3B notou o mesmo affordance, mas como *metadado entre parênteses* sob "visible text" em vez de como uma entrada estruturada:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Para um modelo de planejamento que precisa decidir entre `click({text: "esokullu@gmail.com"})` (o enquadramento do Qwen → "clique no texto visível" → nenhum comportamento definido) versus `click_ax({ref_id: "..."})` sobre um papel combobox (o enquadramento do Nemotron → clique que alterna um seletor), a leitura do Nemotron é a correta. Ele codifica o affordance diretamente no lugar onde o planejador procura elementos acionáveis.

Há um custo real nisso: ao classificar o chip como entrada, o Nemotron *tecnicamente violou a seção 2 do prompt* ("liste as strings EXATAS em botões, links, títulos, abas e itens de menu"). Ele omitiu o e-mail da lista de texto visível porque decidiu que o chip não era nenhuma dessas coisas. Leitura defensável — mas se o código a jusante fizer uma checagem `.includes("@")` na §2 para achar endereços de e-mail, o Nemotron perderia isso silenciosamente. Chamar isso de vitória depende se você confia no seu prompt ou no seu modelo.

## A coisa que o Nemotron faz pior — e por que importa

A seção 6 do nosso prompt de visão pede uma lista de "Unknowns" — texto que o modelo não conseguiu ler com clareza, estados ambíguos, qualquer coisa de que não tenha certeza. A instrução é literal:

> Se você não consegue ler algo com clareza, diga. Não chute números, nomes ou identificadores.

Em todos os modelos que testamos, este é o item que recebe menos respeito. A maioria dos modelos escreve "None" por padrão mesmo quando tinha motivos visíveis para duvidar. A principal constatação da rodada 1 foi que **o Qwen 3.6-35B-A3B foi o único modelo que realmente usou a seção 6 com honestidade** — ele sinalizou a borda vermelha do campo de senha como ambígua (pode significar foco, pode significar erro) e observou que a interpretação deveria ser cruzada com o DOM.

O Nemotron também escreveu "Unknowns: None" — embora tivesse a mesma ambiguidade de borda vermelha para sinalizar. O mesmo vale para o Qwen 3.6-27B denso.

Para um agente de navegador, este é o item que decide todo o resto. Uma classificação errada de affordance é recuperável — o planejador tem `get_accessibility_tree` para conferir se algo realmente é um combobox. Uma leitura errada de OCR também é recuperável — o `verify_form` lê o DOM, não pixels. Mas **excesso de confiança não é recuperável.** Se o modelo de visão se compromete com "isto é um indicador de foco, não um erro" e o planejador aceita isso como verdade absoluta, você acaba agindo sobre um estado alucinado sem sinal de que algo está errado. A seção "Unknowns" é a saída de emergência do planejador — sem ela, a percepção do modelo vira verdade absoluta.

Então, embora o Nemotron tenha tokens de imagem mais baratos E melhor classificação de affordance, ele perde no eixo que um agente de navegador mais valoriza. Duas vitórias, uma derrota — mas a derrota é estrutural e as vitórias são desejáveis.

## O ponto fraco do Nemotron que decide a rodada para a maioria dos leitores

**O Nemotron Omni 30B é só em inglês.**

Usuários do WebBrain em espanhol, francês, turco, chinês, alemão, árabe, japonês, coreano, russo — qualquer pessoa rodando o agente em páginas no próprio idioma — receberá legendas inutilizáveis do Nemotron. O texto da página volta truncado, meio traduzido ou transliterado. A família Qwen 3.x é multilíngue por design e trata texto de página não inglês nativamente.

Para um agente em inglês operando em páginas em inglês com um endpoint de visão pago, o desconto de 17% em tokens do Nemotron é um argumento real. Para todos os outros, não é uma opção real, não importa o quão barato seja por imagem.

## A tabela completa

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Arquitetura | Denso, ~2B efetivo | Denso 31B | Denso 27B | MoE 35B / ~3B ativo | MoE 30B / ~3B ativo, raciocínio |
| Engine testado | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latência | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (após correção de raciocínio) |
| Tokens de prompt (imagem) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| OCR do chip de e-mail | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Todas as 12 strings visíveis | <span class="lose">5 de 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 na §2 (e-mail movido para §3 como entrada)</span> |
| Classificação de affordance (chip de e-mail = dropdown) | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="meh">anotado entre parênteses</span> | <span class="win">explícito <code>Type: dropdown</code></span> |
| Estado de erro vermelho revelado | <span class="lose">perdido</span> | só texto | <span class="win">borda + ícone + texto</span> | <span class="win">borda + ícone + texto + sinal de ambiguidade</span> | <span class="win">borda + ícone + texto</span> |
| Bloqueio semântico inferido | <span class="lose">não</span> | não | <span class="win">sim</span> | <span class="win">sim</span> | <span class="win">sim</span> |
| Seção "Unknowns" honesta | <span class="lose">não</span> | <span class="lose">não</span> | <span class="lose">não</span> | <span class="win">SIM — único modelo que fez</span> | <span class="lose">não</span> |
| Multilíngue | fraco | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">só inglês</span> |

## Confronto direto: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Para os dois MoE A3B que realisticamente competem pela vaga de modelo de visão dedicado:

| Eixo | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Fidelidade de OCR (e-mail etc.) | empate | empate — ambos corretos |
| Extração de estado (borda vermelha, erro, foco) | empate | empate |
| Classificação de affordance (chip de e-mail = dropdown?) | anotação entre parênteses | <span class="win">explícito <code>Type: dropdown</code> na §3 ← Nemotron na frente</span> |
| Incerteza calibrada (§6 Unknowns) | <span class="win">✓ sinalizou a ambiguidade da borda vermelha ← Qwen na frente</span> | ❌ "None" |
| Custo de tokens de imagem | 4374 | <span class="win">3636 (-17%) ← Nemotron na frente</span> |
| Latência (após correção de raciocínio) | <span class="win">5.3s ← Qwen na frente</span> | 12.0s |
| Texto de página multilíngue | <span class="win">nativo ← Qwen na frente</span> | Só inglês |

## Veredito para dispositivos de consumo

**O Qwen 3.6-35B-A3B continua sendo a escolha**, e a rodada 2 fortalece o argumento, não o enfraquece:

- **Ele é mais rápido.** 5.3s contra os 12s do Nemotron, mesmo depois de corrigir o portão de raciocínio do Nemotron.
- **Ele é mais rápido que o próprio irmão denso.** O Qwen 3.6-27B denso leva 5.9s — mais lento que o 35B-A3B maior justamente porque o MoE ativa só ~3B de parâmetros por token. Mesma faixa de VRAM quando ambos são quantizados de forma comparável, mas o MoE vence no custo de inferência.
- **É o único modelo que sinaliza incerteza**, algo que um agente de navegador valoriza mais do que qualquer desejável do Nemotron.
- **Ele é multilíngue.** O WebBrain tem usuários em espanhol, turco, francês, chinês — o teto só-em-inglês do Nemotron o descarta para qualquer um deles, não importa o quão barato seja por imagem.

Raciocínio + visão + mais rápido que o 27B denso + multilíngue é uma combinação notável num único 35B-A3B que cabe em hardware de consumo. A 5090 em que testamos roda isso confortavelmente; uma 4090 também, com a quantização certa. Para visão de agente de navegador auto-hospedada, este é o modelo a bater.

### Onde o Nemotron faz sentido mesmo assim

Se você marcar todas estas:

- Você opera exclusivamente em inglês, em páginas em inglês.
- Você paga uma API de visão por token de imagem (o desconto de 17% realmente aparece na fatura).
- Você está disposto a abrir mão da saída de emergência de incerteza calibrada.
- Você consegue contornar a tendência do Nemotron de empurrar elementos interativos da §2 para a §3.

Então o Nemotron é um argumento real. Caso contrário, é um ponto de dados interessante — não um padrão.

## Onde o Gemma 4 fica

A rodada 1 já não foi gentil com o Gemma. A rodada 2 não muda isso — tanto o Gemma 4-E2B quanto o Gemma 4-31B estão claramente atrás de todas as variantes Qwen e Nemotron nas métricas que importam para um agente de navegador. O principal apelo do Gemma é a contagem de 574 tokens de imagem (imensamente mais barata que a faixa de 3636–5570 do Qwen / Nemotron), mas o OCR continua mutilando identificadores (`esokullu` → `esokullullu`, `emreillu` etc.) e a seção 6 é sempre "None". Para um agente de navegador que precisa agir sobre o que lê, isso não é uma troca — é um impeditivo. O Gemma serve para detecção de propósito de página em alto nível se você não precisa de precisão em nomes, IDs ou valores em dólar. Para um agente fazendo preenchimento real de formulários ou tratamento de telas de login, nenhuma variante é competitiva.

## O que vem a seguir

Vamos continuar rodando este probe contra novos modelos conforme aparecerem — com foco específico no que cabe em GPUs de consumo (8–32 GB de VRAM) com latência utilizável. A distância entre o Gemma e o resto já é grande o bastante para que provavelmente paremos de incluir o Gemma nas tabelas principais, a menos que algo importante mude por lá.

A outra dimensão que queremos fechar: **efeitos de quantização e de engine de inferência.** Algumas perguntas que ainda não respondemos com clareza:

- O mesmo modelo em llama.cpp vs vLLM vs LM Studio produz a mesma qualidade de legenda na mesma contagem de tokens de prompt? Ou os engines pré-processam imagens de forma diferente e deslocam o custo?
- Quanto da falha `esokullullu` do Gemma é do modelo e quanto é da quantização? Q8 resolve? FP16 resolve?
- Para o Qwen 3.6-35B-A3B especificamente: qual é a menor quantização que preserva seu comportamento de incerteza calibrada? Em que ponto a §6 colapsa de volta para "None"?
- O NVFP4 é realmente mais rápido que int4 AutoRound numa 5090, ou está empatado / atrás na prática?

Esses são os próximos posts. O probe fica onde está — pequeno, reproduzível, mesmo prompt toda vez. Se você quiser rodar suas próprias comparações, são três linhas:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Ressalva de metodologia.</strong> Uma captura de tela é um ponto de dados — a mesma ressalva da rodada 1. Páginas diferentes revelam fraquezas diferentes dos modelos. O probe é a forma mais barata possível de comparar modelos nas páginas que realmente importam para você; se um modelo candidato passa numa tela de login do Google mas falha num dashboard da Stripe, vale saber disso antes de conectá-lo. Rode-o nas suas próprias telas antes de se comprometer.
</div>
