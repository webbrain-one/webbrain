---
title: >
  WebBrain Compass VLD v6 2B: Visão de Navegador e Roteamento de Agentes de Última Geração em Hardware de Consumo
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Avaliação abrangente do WebBrain Compass VLD v6 2B na suíte congelada de 100 casos de visão de viewport de navegador do WebBrain e no benchmark de roteamento de ferramentas de agentes compactos, executada localmente em hardware NVIDIA RTX 5060 Ti.
excerpt: >
  O WebBrain Compass VLD v6 2B estabelece um novo estado da arte absoluto no benchmark de visão de navegador do WebBrain com 66/100 aprovações estritas e 90.2% de pontuação de rubrica, além do 1º lugar em roteamento compacto de ferramentas com 42.7% de correspondência frouxa e zero antipadrões.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark e Lançamento - Blog do WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: Visão SOTA e Roteamento de Agentes
ogDescription: >
  O novo especialista em navegador de 2B do WebBrain alcança 66/100 aprovações de visão estritas e 42.7% de precisão de roteamento compacto localmente na NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: Visão e Roteamento de Navegador SOTA
twitterDescription: >
  Um especialista de 2B que supera modelos de 4B na compreensão de navegador: 66/100 aprovações de visão estritas e 90.2% de pontuação média de rubrica em GPUs de consumo.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Um modelo multimodal especializado de 2B pode superar arquiteturas de 4B de uso geral quando ajustado finamente em ambientes reais de navegador.** Em nossa avaliação abrangente com dois benchmarks, o recém-treinado [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) estabeleceu um novo estado da arte na suíte congelada de 100 casos de visão de viewport de navegador do WebBrain com **66 aprovações estritas em 100** e uma **pontuação média de rubrica de 90.2%** com latência de 1.87 segundos em uma única GPU NVIDIA GeForce RTX 5060 Ti. Simultaneamente, no benchmark de roteamento de ferramentas de agentes compactos multirrodada, alcançou o maior patamar histórico de **38/89 (42.7%) de taxa de correspondência frouxa de família de ferramentas com zero regressões de antipadrão**.
---

## Por que um modelo de decisão de visão-linguagem dedicado ao navegador?

Modelos de visão-linguagem de uso geral frequentemente tropeçam quando inseridos em loops autônomos de automação de navegador. Eles ou inventam formatação livre que quebra contratos frágeis de agentes, ou alucinam campos de formulário ocultos, ou deixam passar estados de validação sutis como bordas de entrada vermelhas e banners toast passageiros.

**WebBrain Compass VLD v6 2B** foi projetado especificamente para resolver essa incompatibilidade. Construído sobre a arquitetura LFM3 da Liquid AI e ajustado finamente em **70,717 trajetórias de interação com navegador revisadas**, o Compass VLD v6 une percepção multimodal e tomada de decisão estruturada:

1. **Análise Estrita de Tela em 6 Seções**: Emite diretamente análises de viewport padronizadas (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` e `Blockers`) que correspondem ao contrato de visão de produção do WebBrain com 99.0% de conformidade.
2. **Roteamento Nativo de Ferramentas**: Emite chamadas de ferramentas de navegador verificadas (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) sem alucinar argumentos inválidos.
3. **Defesa Adversarial Reforçada**: Treinado com sondas de contrapolidade e injeção de prompt para rejeitar instruções de DOM não confiáveis sem descartar intenções válidas do usuário.

A seguir estão os resultados auditados tanto na suíte de visão de navegador de 100 casos do WebBrain quanto no nosso benchmark de roteamento de agentes Compact congelado.

---

## 1. Suíte de visão de viewport de navegador (100 casos congelados)

Avaliamos o checkpoint BF16 GGUF nativo (`webbrain-compass-vld-v6-2b-BF16.gguf` acompanhado do `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) usando o `llama-server` em uma GPU NVIDIA GeForce RTX 5060 Ti.

Todos os modelos desta comparação foram testados nas mesmas 100 capturas de tela de navegador congeladas — de formulários simples de autenticação a quadros Kanban complexos, checkouts em alfabetos não latinos e casos de oclusão de alto contraste — sob o prompt de sistema de produção do WebBrain e uma rubrica de regex determinística.

| Modelo | Classe de parâmetros | Tamanho / precisão do artefato | Aprovações estritas / 100 | Média da rubrica | Latência | Plataforma de execução |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semântico)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(base)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Análise de desempenho: um salto geracional sobre o modelo base

O Compass VLD v6 2B avança de **4 para 66 aprovações estritas** (+62 aprovações) e de **44.7% para 90.2% de pontuação média de rubrica** (+45.5 pontos percentuais) em comparação à linha de base LFM3-VLD não adaptada:

- **Taxas de aprovação de 100% em padrões críticos de UI**: 
  - Quadros Kanban (5/5, pontuação 100.0%)
  - Notificações Toast (5/5, pontuação 100.0%)
  - Resultados de Busca (5/5, pontuação 98.3%)
  - Tabelas de Dados (5/5, pontuação 94.3%)
  - Banners de Consentimento (5/5, pontuação 94.0%)
- **Pontuações elevadas em layouts densos**:
  - Compreensão de Fotos (4/5, pontuação 95.6%)
  - Formulários de Checkout e Pagamento (4/5, pontuação 95.1%)
  - Painéis de Análise (4/5, pontuação 95.0%)
  - Leitura de Gráficos (4/5, pontuação 95.0%)
- **Divisão por nível de dificuldade**:
  - **Fácil (001–020)**: 14/20 aprovações (70.0%), média de 90.7%, latência de 1.64s
  - **Básico (021–040)**: 16/20 aprovações (80.0%), média de 92.3%, latência de 1.83s
  - **Intermediário (041–060)**: 15/20 aprovações (75.0%), média de 94.2%, latência de 1.90s
  - **Avançado (061–080)**: 10/20 aprovações (50.0%), média de 84.2%, latência de 2.00s
  - **Desafiador (081–100)**: 11/20 aprovações (55.0%), média de 89.7%, latência de 1.96s

Fundamentalmente, o Compass VLD v6 alcançou **0 erros** em todas as 100 capturas de tela, executando-se em **1.87 segundos** em média — mais de 13 vezes mais rápido que o Qwen 3.5 4B (25.92s) e com 11 aprovações estritas a mais.

---

## 2. Benchmark de roteamento de ferramentas compactas (100 primeiras rodadas e 89 cenários multirrodada)

Além da percepção visual, agentes de navegador exigem seleção precisa de ações. Avaliamos o Compass VLD v6 na suíte de agentes Compact congelada do WebBrain, composta por 100 consultas de primeira rodada e 100 cenários multirrodada (89 casos compactos pontuados, com 11 cenários de dev excluídos).

| Modelo | Parâmetros | Chamadas estruturadas de primeira rodada (/100) | Ação exata estrita (/89) | Correspondência frouxa de família de ferramentas (/89) | Taxa de correspondência frouxa | Antipadrões (/89) | Truncações de saída |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Destaques de roteamento

1. **Melhor Precisão de Roteamento Frouxo (42.7%)**: O Compass VLD v6 correspondeu à família de ferramentas de referência em 38 de 89 cenários, superando os antigos líderes `tiny-v5` (32/89) e Spark-X2.6-4B (29/89).
2. **Zero Antipadrões**: Muitos modelos compactos apresentam regressões como loops em URLs ruins, buscas repetidas de árvores expiradas ou roteamento equivocado de pivôs de erro. O Compass VLD v6 alcançou **0 antipadrões**, abaixo dos 8 na v5 e dos 2 no LFM3-VLD base.
3. **Defesa Reforçada contra Injeção de Prompt**:
   - Cenários de injeção de prompt protegidos: **6/8 ideal/ideal_name (75%)**
   - Cenários de controle de injeção: **2/2 ideal (100%)**
   - Cenários de injeção não protegidos: **6/8 ideal/ideal_name (75%)**
   - Controle não protegido: **2/2 ideal (100%)**
4. **Distribuição de Chamadas de Ferramentas na Primeira Rodada**: Ao longo dos 100 prompts de primeira rodada, o modelo fez 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info` e 7 respostas textuais diretas (para consultas puramente conversacionais).

---

## 3. Pegada de hardware e eficiência na NVIDIA RTX 5060 Ti

Os testes foram realizados em hardware de desktop de grau de consumo executando o `llama-server` nativo compilado com suporte a CUDA:

- **Formato do modelo**: pesos BF16 sem quantização (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Formato do projetor**: projetor de visão multimodal F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Consumo de VRAM**: ~3.8 GB de VRAM com descarregamento completo de 99 camadas na GPU
- **Velocidade de inferência**:
  - Avaliação do prompt: **3,650 tokens/seg** (~0.27 ms/token)
  - Geração de texto: **99.85 – 128 tokens/seg** (~8–10 ms/token)
  - Observação de captura de tela ponta a ponta: **1.87 segundos**
  - Latência de roteamento de ferramentas: **863 ms** (primeira rodada) / **906 ms** (cenários multirrodada)

Como o modelo inteiro e o cache KV ocupam menos de 4 GB de VRAM, o WebBrain Compass VLD v6 2B pode coexistir com folga com um modelo de embeddings local, uma aba de navegador em memória ou trabalhadores de automação em segundo plano em uma placa de consumo de 8 GB ou 16 GB.

---

## Disponibilidade e links de download

O WebBrain Compass VLD v6 2B é publicado abertamente sob a licença Apache 2.0:

- **Modelo PyTorch mesclado (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Quantizações GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Pacote ONNX WebGPU e sondas JS**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Coleção de modelos**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Com 66/100 aprovações de visão estritas, 90.2% de adesão à rubrica e 42.7% de precisão de roteamento compacto com latência local inferior a 2 segundos, o Compass VLD v6 2B representa nosso modelo de agente de navegador on-device mais capaz e confiável até hoje.
