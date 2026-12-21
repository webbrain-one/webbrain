---
title: >
  Quatro modelos de visão, uma captura de tela: qual deles realmente vale a pena rodar localmente para um agente de navegador?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Fizemos o benchmark de Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B e Qwen3.6-35B-A3B na mesma captura de tela do navegador usando o prompt exato da sub-chamada de visão do WebBrain. Veja como os números se apresentam e por que um modelo mudou nossa recomendação padrão.
excerpt: >
  Passamos a mesma página de login do Google pelo Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B e Qwen3.6-35B-A3B usando exatamente o system prompt que acompanha a sub-chamada de visão do WebBrain. A variação em precisão de OCR, latência e custo de tokens é maior do que você imagina — e um modelo mudou silenciosamente nossa opinião sobre qual arquitetura escolher.
titleTag: >
  Quatro modelos de visão, uma captura de tela: qual deles realmente vale a pena rodar localmente para um agente de navegador? - Blog do WebBrain
ogTitle: >
  Quatro modelos de visão, uma captura de tela — benchmark do WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B na mesma captura de tela do navegador, mesmo prompt. OCR, latência e custo de tokens — o que realmente importa para um agente de navegador.
twitterTitle: >
  Quatro modelos de visão, uma captura de tela — benchmark do WebBrain
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B no prompt de visão de um agente de navegador.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Passamos a mesma página de login do Google por quatro modelos de visão de pesos abertos usando exatamente o system prompt que acompanha a sub-chamada de visão do WebBrain. A variação em precisão de OCR, latência e custo de tokens é maior do que você imagina — e um modelo mudou silenciosamente nossa opinião sobre qual arquitetura escolher.
---

## Por que isso importa (e o que estamos de fato medindo)

O WebBrain roda inteiramente dentro do seu navegador e suporta uma configuração de visão de *provedor dividido*: seu planejador rápido (GPT-4o-mini, Sonnet, um Qwen local, o que for) cuida das chamadas de ferramentas, e um modelo de visão separado lê capturas de tela em texto estruturado conciso que é reinjetado no contexto do planejador. Isso é mais barato, tem menor latência e — importante — permite rodar a visão localmente no seu próprio hardware mantendo o planejador em um modelo de nuvem mais inteligente.

Mas só funciona se o modelo de visão realmente conseguir *enxergar* a página. Para um agente de navegador, isso significa três coisas, em ordem de importância:

1. **OCR verbatim** — ele consegue citar o texto de botões/links exatamente? Porque `click({text: "Next"})` só dispara se a legenda disser "Next", e não "next step" ou "continue button".
2. **Sinais de estado** — ele consegue perceber bordas vermelhas, botões desabilitados, texto de erro, modais, CAPTCHAs?
3. **Incerteza calibrada** — se ele não consegue ler algo com clareza, ele diz isso, ou alucina?

O system prompt da nossa sub-chamada de visão pede uma legenda estruturada em 6 seções que cobre exatamente essas preocupações. Criamos um pequeno probe de CLI (`test/vision-probe.mjs` no repositório) que envia o mesmo prompt + a mesma imagem + os mesmos parâmetros que a extensão usa, para que você possa comparar modelos de forma justa nas suas próprias capturas de tela.

<div class="callout">
<strong>A imagem de teste.</strong> A tela de digitação de senha do Google para uma conta Gmail real, com o campo de senha deixado vazio — então a página mostra a borda vermelha de erro, um ícone, a mensagem <em>"Enter a password"</em> e o link "Try another way". É uma tela realista e densa em informação: 12 strings visíveis distintas, um input focado, uma checkbox, um estado de erro e um pequeno chip de e-mail com um affordance de dropdown. É fácil gerar uma legenda para ela; difícil é gerar uma que não pule nada nem alucine.
</div>

## Os quatro concorrentes

- **Gemma 4-E2B-It** — o modelo de 2B parâmetros efetivos do Google, a menor opção de visão plausível.
- **Gemma 4-31B-It** — mesma família, 31B parâmetros densos, quantização de alto throughput.
- **Qwen3.5-27B** — multimodal denso de 27B da Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B no total, ~3B ativados por token.

Todos os quatro servidos localmente via llama.cpp, mesmo endpoint, mesma família de quantização. Exatamente o mesmo prompt, mesma temperatura (0), mesmo max_tokens (800), mesmo `chat_template_kwargs.enable_thinking: false`.

## Resultados

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latência | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Tokens de completion | 187 | 183 | 262 | 311 |
| Tokens de prompt (imagem) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR do chip de e-mail | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">correto</span> | <span class="win">correto</span> |
| Todas as 12 strings visíveis | <span class="lose">5 de 12</span> | <span class="win">12 de 12</span> | <span class="win">12 de 12</span> | <span class="win">12 de 12</span> |
| Estado de erro vermelho sinalizado | <span class="lose">não</span> | só texto | texto + ícone | <span class="win">borda + ícone + texto</span> |
| Inferiu um bloqueador semântico | não | não | sim (1) | <span class="win">sim (2)</span> |
| Seção Unknowns honesta | não | não | não | <span class="win">sim</span> |

## O que os números significam

### O Gemma 4-E2B não é um modelo de visão para este trabalho

Ele é rápido — 1.5 segundos — e barato — 574 tokens de prompt por imagem — mas alucina o e-mail (`emreillu@gmail.com` em vez de `esokullu@gmail.com`), inventa um botão "I agree" que não existe, perde a maior parte do texto visível e chama o login de página inteira de "modal dialog". Essas não são falhas de OCR; são falhas que envenenam o planejador. Um agente de navegador alimentado com essa legenda raciocinaria sobre uma tela que não existe.

### O Gemma 4-31B é utilizável, mas tem uma fraqueza estreita

Todas as 12 strings enumeradas, campo e erro identificados corretamente, nenhum rótulo fabricado. Mas ele continua lendo mal o chip de e-mail — uma vez como `ecookullu@gmail.com`, outra como `esokullullu@gmail.com`. Erros diferentes, mesma questão estrutural: a fonte pequena do chip mais a bolha do avatar adjacente mais a seta do dropdown parecem confundir a passada de OCR, e o modelo não sinaliza a incerteza na seção 6. Para a maioria das tarefas de ação (clicar botões, digitar em campos) isso é aceitável, porque o `verify_form` baseado em DOM é a verdade de referência de qualquer forma. Mas se o planejador alguma vez reler essa legenda para você (*"Entre você como ecookullu@gmail.com"*) ou usá-la para conferir um campo que acabou de digitar, você tem um problema de corrupção silenciosa. Preço de entrada: apenas 574 tokens de imagem e menos de 5 segundos.

### O Qwen3.5-27B é sólido, mas é ofuscado pelo próprio sucessor

E-mail correto, 12 de 12 strings, decomposição correta do erro, e ainda inferiu que o botão *Next* provavelmente falharia ao enviar. A contrapartida: 4374 tokens de imagem (7.6× a taxa do Gemma por causa da resolução de tiles do codificador de visão do Qwen) e 7.9 segundos de latência. Boa qualidade, mas já já você verá por que provavelmente vai preferir o A3B.

### O Qwen3.6-35B-A3B é o vencedor silencioso

Este é o modelo que mudou nossa opinião. A arquitetura MoE (35B parâmetros totais, ~3B ativados por token) entrega:

- **Mais rápido que o 27B denso** — 5.3s vs 7.9s — porque o forward pass só toca nos experts ativos.
- **Qualidade de legenda melhor que a do 27B denso**, não pior. É o *único* modelo neste shootout que: notou o affordance da seta de dropdown no chip de e-mail, descreveu a ambiguidade da borda vermelha entre "o campo está focado" e "o campo está em erro" em vez de se comprometer com uma única leitura, e usou de fato a seção 6 (*Unknowns*) como nosso prompt pede — para sinalizar coisas que não consegue verificar só por pixels — em vez de confabular e afirmar "None".
- **Mesmo custo de tokens de prompt do 27B denso** (4374 tokens de imagem), porque a codificação de visão acontece antes da pilha de linguagem.

Esse terceiro ponto importa mais do que parece. "Incerteza honesta" é o item do nosso prompt de visão que foi menos respeitado em todos os modelos que testamos. Receber uma legenda que diz *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* é exatamente o que o planejador quer — agora ele pode decidir reler o DOM em vez de agir com base em uma percepção errada. Todos os outros modelos ignoraram a seção 6 ou escreveram "None" mesmo quando tinham motivos visíveis para estar inseguros.

## A lição do MoE para visão local

Se você vinha escolhendo modelos de visão pela contagem de parâmetros densos — "27B é menor que 35B, então será mais barato de rodar" — este shootout é um lembrete de que o MoE inverte essa heurística. Para aproximadamente o mesmo VRAM (quantizações de 4 bits da mesma família ficam na faixa de 18–22 GB para ambos), a variante A3B supera o 27B denso em *todos* os eixos: latência, qualidade de legenda e incerteza calibrada. Você paga por 35B de parâmetros no carregamento e recebe latência equivalente a ~3B por token na inferência.

Capturas de tela do agente de navegador disparam com frequência — uma após cada chamada de ferramenta que altera o estado no modo `state_change` do WebBrain — então a latência por imagem se acumula rápido. Cinco segundos por auto-screenshot contra oito são uma diferença de UX significativa ao longo de uma tarefa de 10 passos.

## O que isso muda no WebBrain

Nada no código, mas algo na configuração recomendada. Se você está configurando o modelo de visão dedicado em **Settings → Models → Vision**:

- **Se você tem o VRAM (~20 GB para uma quantização decente):** o Qwen3.6-35B-A3B é a nova recomendação padrão.
- **Se você está limitado em VRAM ou é sensível à latência:** o Gemma 4-31B com 574 tokens de prompt por imagem é atraente, mas provavelmente você vai querer apertar a redação da seção 6 do prompt — elevando-a de *"say so"* para um "se qualquer texto for um nome de usuário, e-mail, valor em dólares, data ou ID e você estiver nem que um pouco inseguro quanto a um único caractere, liste-o em Unknowns verbatim e deixe-o fora da seção 2" — para que o modo de falha dele em OCR de identificadores se sinalize sozinho em vez de confabular.
- **Não use o Qwen3.5-27B a menos que não consiga rodar o A3B.** Mesmo custo, qualidade pior, mais lento.
- **O Gemma 4-E2B não é uma opção séria** para este trabalho. Use-o para decodificação especulativa, não para compreensão de página.

## Reproduzindo isto

O probe é `test/vision-probe.mjs` no repositório. Ele envia o mesmo system prompt, texto de usuário e parâmetros que a extensão usa, para qualquer endpoint compatível com OpenAI:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Aponte-o para suas próprias capturas de tela. Se a legenda parafraseia o texto dos botões, inventa rótulos ou escreve "Unknowns: None" para uma imagem cheia de tipografia pequena, você acabou de reproduzir exatamente com o que o planejador estaria trabalhando. Esse é o teste.

<div class="callout">
<strong>Ressalva.</strong> Uma captura de tela é um único ponto de dados. A fraqueza de OCR do e-mail no Gemma pode ser específica dos glifos lidos (o chip tem tipo pequeno quase itálico e uma bolha de avatar apertando-o). Outras fraquezas aparecerão em outras telas. A metodologia — mesmo prompt, mesmos parâmetros, mesma imagem — é o que se transfere. Rode-a contra as páginas que *você* realmente quer que o agente manipule antes de se comprometer com um modelo.
</div>
