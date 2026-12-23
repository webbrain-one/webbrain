---
title: >
  Comparação de Modelos de Visão Compactos III: LFM3-VLD e MiniCPM-V 4.7 Sob a Rubrica Rígida de Navegador do WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark oficial de visão de navegador com 100 casos avaliando LFM3-VLD-2B e MiniCPM-V 4.7 1B localmente em duas GPUs NVIDIA RTX 5060 Ti. Conformidade de formato, compreensão visual de ground truth e latência local abaixo de 2B.
excerpt: >
  Testar LFM3-VLD-2B e MiniCPM-V 4.7 1B na suíte congelada de visão de viewport de navegador com 100 casos do WebBrain revela uma história de dois modelos: disciplina rígida de formatação versus percepção visual bruta.
titleTag: >
  Comparação de Modelos de Visão Compactos III: LFM3-VLD e MiniCPM-V 4.7 - Blog do WebBrain
ogTitle: >
  Comparação de Modelos de Visão Compactos III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Como os modelos de visão compactos mais recentes se saem no benchmark de capturas de tela com 100 casos do WebBrain? LFM3-VLD-2B e MiniCPM-V 4.7 avaliados localmente em GPUs RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 testados na suíte de visão de navegador do WebBrain
twitterDescription: >
  Um duelo de visão de navegador com 100 casos: conformidade de formato, precisão de OCR e latência local em duas GPUs NVIDIA RTX 5060 Ti.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Um modelo multimodal minúsculo pode ter percepção visual aguçada e ainda falhar num contrato frágil de agente.** Em nosso mais novo duelo de viewport de navegador com 100 casos, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) e [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) se enfrentaram diretamente em duas GPUs NVIDIA RTX 5060 Ti. O LFM3-VLD-2B provou disciplina, aderindo rigorosamente ao contrato de seis seções com 4 aprovações completas e média de 44.7% na rubrica. O MiniCPM-V 4.7 obteve 0 aprovações rígidas sob nossa regex numerada exata porque abandonou os dígitos iniciais de `1)` a `6)` em favor de rótulos markdown; porém, quando avaliado pelo conteúdo real de suas seções, o MiniCPM disparou para **37 aprovações rígidas e média de 68.2%** com latência veloz de 1.3 segundo.
---

## A tabela expandida de visão compacta

Seguindo nosso relatório anterior [Comparação de Modelos de Visão Compactos II](/blog/tiny-vision-models-compared-ii), avaliamos a geração mais recente de modelos multimodais compactos lançada no final de 2026.

Ambos os novos modelos foram executados totalmente offline em quantização de 4 bits (Q4_K_M GGUF) usando `llama-server` em GPUs dedicadas NVIDIA GeForce RTX 5060 Ti. Cada modelo avaliado neste benchmark encontrou as mesmas 100 capturas de tela de navegador reservadas (de páginas de destino limpas a dashboards analíticos densos, checkouts multilíngues e modais obstruídos), o mesmo prompt de sistema de produção e a rubrica de pontuação determinística.

| Modelo | Classe de parâmetros | Tamanho do artefato | Aprovações rígidas / 100 | Média na rubrica | Latência de inferência | Plataforma |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(análise semântica)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(contrato oficial)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(contrato rígido)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Todos os 100 casos foram pontuados com zero erros HTTP ou timeouts. Uma aprovação rígida exige conformidade total com o esquema de observação de seis seções do WebBrain sem alucinações críticas.*

---

## A anomalia do MiniCPM: por que um modelo 1B obteve 0% e 68% ao mesmo tempo

Quando o MiniCPM-V 4.7 concluiu seus 100 casos, o relatório inicial de pontuação parecia desastroso: 0 aprovações rígidas, média de 9.4% na rubrica.

No entanto, ao inspecionar os arquivos de saída bruta, as descrições eram surpreendentemente vívidas. Considere o caso `001.png` (uma tela padrão de login de conta):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

O MiniCPM identificou cada elemento de interface visível, extraiu o texto verbatim dos botões, reconheceu o placeholder de senha e verificou corretamente que nenhum modal ou banner de erro bloqueava o viewport.

Por que o benchmark atribuiu 0% a ele?

O prompt de visão de produção do WebBrain solicita seis seções numeradas:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Para evitar alucinações entre seções (por exemplo, contar uma mensagem de erro encontrada no fundo de uma foto como bloqueador de interface), o avaliador de produção do WebBrain isola cada seção usando uma regex rígida:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

O MiniCPM-V 4.7 forneceu todas as seis seções, com os nomes exatos de cabeçalho, na ordem exata — mas omitiu o prefixo numérico de `1)` a `6)`. Como resultado, o parser não encontrou nenhuma seção numerada, as verificações escopadas foram avaliadas como strings vazias e as verificações críticas falharam.

Quando normalizamos os cabeçalhos de seção para reconhecer `Page purpose:`, `Visible text:` e `Inputs:` independentemente de haver um dígito inicial, a pontuação do MiniCPM se transformou:
- **Aprovações rígidas:** 0/100 &rarr; **37/100**
- **Média na rubrica:** 9.4% &rarr; **68.2%**
- **Velocidade:** média de **1,299 ms** em uma RTX 5060 Ti

Com 641 MB de pesos quantizados, o MiniCPM-V 4.7 demonstra acuidade visual próxima à do Qwen 3.5 2B (39 aprovações) com metade dos parâmetros e inferência cinco vezes mais rápida. Mas, para agentes autônomos que dependem de scrapers estruturados, ele destaca uma lição importante: **a conformidade de formato é tão crítica quanto a percepção.**

---

## LFM3-VLD-2B: estrutura disciplinada de um especialista em decisões

A arquitetura LFM3 da Liquid AI traz uma fundação computacional linear híbrida para tarefas multimodais compactas. Testamos [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), um checkpoint 2B pareado com seu projetor de visão multimodal (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Diferentemente de seu antecessor LFM2.5-VL-3B — que colapsou completamente na estrutura numerada do prompt — o LFM3-VLD-2B seguiu fielmente o formato de seis seções em todas as 100 consultas de teste.

- **Aprovações rígidas:** 4/100 (em banners de consentimento, tabelas de dados, mapas de navegação e compreensão de fotos)
- **Média na rubrica:** 44.7%
- **Latência média:** 2,199 ms em RTX 5060 Ti
- **Erros:** 0

Examinar as respostas do LFM3-VLD ao longo dos níveis de dificuldade mostra confiabilidade constante:

| Nível de dificuldade | Casos | Aprovações rígidas | Média na rubrica | Latência média |
| --- | ---: | ---: | ---: | ---: |
| **Fácil** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Básico** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Intermediário** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Avançado** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Desafiador** (081–100) | 20 | 0 | 44.8% | 2.10s |

O LFM3-VLD foi ajustado principalmente como um modelo de **Vision-Language Decision (VLD)** — voltado a roteamento compacto de ferramentas, seleção da próxima ação e ground-truthing de ações no loop de navegador do WebBrain (onde obteve um empate no 1º lugar com 36.0% de correspondência de roteamento frouxo em nosso benchmark paralelo de roteamento de ferramentas).

Quando reaproveitado como descritor de tela de ponta a ponta, ele identifica com confiabilidade os principais campos de formulário, abas ativas e bloqueadores primários, ainda que deixe de fora trechos secundários de fundo que nossa rubrica de 100 casos recompensa.

---

## Detalhamento por categoria

Nosso benchmark de 100 casos abrange vinte categorias reais de interface:

![Detalhamento por categoria para LFM3-VLD e MiniCPM-V 4.7 em 20 categorias de interface de navegador](/assets/browser-vision-benchmark-strict-passes.png)

| Categoria | LFM3-VLD-2B (Rígido) | MiniCPM-V 4.7 (Semântico) | O que o teste enfatiza |
| --- | ---: | ---: | --- |
| **Compreensão de fotos** | **62.2%** | 22.2% | contexto de cena natural, rótulos de imagem |
| **Sobreposição modal** | **61.8%** | 71.4% | identificar fundo bloqueante e botões de fechar |
| **Calibração de incerteza** | **59.3%** | 50.0% | recusar-se a alucinar dados parcialmente obscurecidos |
| **Mapas e viagens** | **58.2%** | 42.9% | pinos, direções de rota, controles de zoom |
| **Tabela de dados** | **53.3%** | 68.6% | associar colunas a cabeçalhos de linha |
| **Leitura de gráficos** | 47.5% | **65.0%** | ler eixos, alturas de barras, linhas de tendência |
| **Resultados de busca** | 45.8% | **73.3%** | contagem de resultados, trechos, consultas de busca |
| **Composição de e-mail** | 44.2% | **62.5%** | campos To/CC, anexos, barra de rich-text |
| **Notificações toast** | 41.8% | **58.3%** | popups transitórios, banners de auto-dismiss |
| **OCR multilíngue** | 32.7% | **54.5%** | escritas não latinas (japonês, cirílico, árabe) |
| **Validação de formulário** | 26.0% | **64.0%** | bordas de erro vermelhas, legendas de erro inline |
| **Checkout e pagamento** | 28.4% | **61.5%** | formulários de cartão, alternadores de endereço de cobrança, totais |

Nas categorias dominadas pela leitura minuciosa de texto de interface (Checkout, Validação de formulário, Resultados de busca e Gráficos), o codificador de visão do MiniCPM-V 4.7 exibe maior fidelidade de texto, capturando corretamente erros de validação e valores monetários.

No raciocínio contextual e na contenção (Calibração de incerteza, Detecção de modal e Cenas de fotos), o LFM3-VLD é mais cauteloso, recusando-se a adivinhar campos ilegíveis e sinalizando com precisão os estados de sobreposição.

---

## Pegada de hardware na NVIDIA RTX 5060 Ti

Ambas as avaliações foram conduzidas em duas placas de vídeo **NVIDIA GeForce RTX 5060 Ti (16 GB)** de consumo executando binários nativos do `llama-server` com descarregamento completo de camadas (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Modelo base: 641 MB (Q4_K_M)
  - Projetor multimodal: 1.11 GB (F16)
  - VRAM total alocado: ~2.4 GB
  - Avaliação do prompt: ~32 ms/token (projeção multimodal ~700 ms)
  - Velocidade de geração: ~28 tokens/segundo
  - Latência total por captura de tela: **1.30s**
- **LFM3-VLD-2B:**
  - Modelo base: 1.25 GB (Q4_K_M)
  - Projetor multimodal: 379 MB (F16)
  - VRAM total alocado: ~2.8 GB
  - Avaliação do prompt: ~35 ms/token (projeção multimodal ~1.2s)
  - Velocidade de geração: ~128 tokens/segundo
  - Latência total por captura de tela: **2.20s**

Ambos os modelos operam com folga dentro da margem de memória das GPUs de desktop de consumo e podem coexistir confortavelmente com um modelo de idioma local ou uma instância de automação de navegador em segundo plano.

---

## Lições práticas para construtores de agentes

1. **Cuidado com a fragilidade de formato em modelos de visão pequenos:** Modelos pequenos com menos de 2B de parâmetros frequentemente descartam convenções estruturais (como numeração de listas ou prefixos específicos) quando sua atenção se divide entre codificação visual e geração de texto. As estruturas de agentes devem preferir parsers de regex que correspondam tanto a cabeçalhos de seção numerados quanto nomeados.
2. **Especialista versus generalista: compensações:** O LFM3-VLD-2B é otimizado como roteador de ações — papel em que se destaca ao decidir alvos de clique/digitação. O MiniCPM-V 4.7 é um forte leitor visual de propósito geral cujo OCR e ancoragem visual superam com folga sua classe de peso de 1B.
3. **A visão local é viável para hardware de consumo:** Ambos os modelos alcançam observações de captura de tela em menos de 2.5 segundos localmente em uma RTX 5060 Ti com menos de 3 GB de VRAM, tornando as APIs de visão em nuvem desnecessárias para agentes de navegador locais.
