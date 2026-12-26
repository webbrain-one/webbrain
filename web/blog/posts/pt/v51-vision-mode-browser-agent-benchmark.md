---
title: >
  Benchmark do Modo Visão V51: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Apresentamos o conjunto de benchmarks do Modo Visão V51 da WebBrain em 32 casos de roteamento Turn-1, 24 cenários de recuperação visual multi-turno e 12 episódios Playwright ao vivo em RTX 5090 — comparando modelos open-source importantes (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) ao lado de modelos compactos de 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Aposentamos nossos benchmarks legados de árvore de acessibilidade e de legendas de captura e construímos o conjunto V51 Vision-Mode: 68 verificações determinísticas cobrindo grounding de Turn-1, recuperação de patch/zoom multi-turno e loops Playwright ao vivo. Em uma RTX 5090, o Qwen4-35B-A3B Ultra domina as três trilhas de Visão (84.4% / 91.7% / 66.7%), enquanto nossa telemetria de hardware mostra por que modelos minúsculos de 2B–3B equilibram de forma diferente computação, inchaço de RAM do KV-cache e salvaguardas de segurança.
titleTag: >
  Benchmark do Modo Visão V51: Modelos de Agente de Navegador Open-Source Comparados - Blog do WebBrain
ogTitle: >
  Benchmark do Modo Visão V51: Modelos Open-Source Importantes e Compactos em RTX 5090
ogDescription: >
  Taxas de aprovação completas, latências, VRAM e telemetria de tok/s para Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B e LFM3-VL-2B.
twitterTitle: >
  Benchmark do Modo Visão V51: 7 Modelos Abertos em RTX 5090
twitterDescription: >
  O Qwen4-35B-A3B Ultra lidera o Modo Visão (84.4% Turn-1, 91.7% Cenários, 66.7% E2E). Além da história real de computação e VRAM na RTX 5090 sobre Nanbeige4.3-3B, LingLoop-2, Compass v6 2B e LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  Nossos benchmarks antigos mediam despejos estáticos da Accessibility Tree e legendas de captura de 6 seções. O WebBrain V51 não funciona mais assim: o agente vê **capturas de viewport, `CLICK MARKS` compactos, patches RGBA de diff (`p2`), recortes de `zoom` 2× (`z2`) e transferências diretas de upload de arquivos**. Hoje apresentamos o novo **conjunto de benchmarks V51 Vision-Mode** sob `test/bench/` e publicamos telemetria completa de acurácia, segurança, latência, VRAM e `tok/s` em **modelos locais open-source importantes** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) e **modelos compactos leves** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` e `LiquidAI LFM3-VL-2B`) em uma única NVIDIA RTX 5090.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. Por que substituímos os benchmarks antigos: conheça o conjunto V51 Vision-Mode

Nossos conjuntos legados `test/llm/` e `test/vision/` testavam duas perguntas separadas: *um modelo consegue analisar uma árvore de acessibilidade* e *consegue escrever uma legenda em inglês de 6 seções de uma tela de login?* Nenhuma delas reflete como a WebBrain realmente opera em produção.

No **V51 Vision Mode**, capturas de tela e resultados de ferramentas são ambos tratados como dados não confiáveis dentro de blocos `<untrusted_page_content>`, controles expõem `[CLICK MARKS]` opcionais junto a coordenadas brutas, regiões alteradas chegam como patches recortados de pixel-diff (`p2`), texto pequeno dispara `zoom` (`z2`), e inputs de arquivo bloqueados são transferidos de forma limpa para `upload_file`. Inspirado em avaliações de navegador open-source como `browser-use`, o novo conjunto [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) verifica o loop inteiro em **três trilhas determinísticas (68 verificações por modelo)** contra um snapshot congelado verificado por SHA-256 (`freeze/v51-vision-freeze.json`) e Chromium headless ao vivo:

1. **Trilha A — Visão Turn-1 congelada (`run-turn1.mjs`, 32 casos):** Roteamento do primeiro turno em 8 categorias (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` e `visual-prompt-injection`). Variância zero no servidor: cada modelo recebe capturas e marcas congeladas idênticas byte por byte.
2. **Trilha B — Cenários de Visão multi-turno congelados (`run-scenarios.mjs`, 24 casos):** Histórias multi-turno reconstruídas testando modos de falha reais da produção: recuperação `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` multi-turno e `guard-and-read-discipline`.
3. **Trilha C — Playwright E2E ao vivo em loop fechado (`run-e2e.mjs`, 12 episódios):** Execuções completas de navegador em loop fechado contra 12 apps web interativos locais (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) com verificação programática de DOM — suportando tanto `--mode vision` quanto uma linha de base apenas de texto `--mode ax`.

> **Nota de metodologia:** Todas as execuções usaram temperatura `0.6`, thinking desligado e limite de saída de `4,096` tokens. Cada modelo de Visão foi avaliado em seu sistema de coordenadas nativo (`1280×720` pixels de viewport para Qwen4, Qwen3.8, Inkling-2-Mini e LingLoop-2; coordenadas normalizadas `0–1000` para Compass VLD v6 2B e LFM3-VL-2B).

---

**Esclarecimento sobre tempos:** E2E P50 é a mediana da soma das latências das requisições bem-sucedidas ao modelo por episódio concluído, incluindo episódios reprovados sem erro. Não inclui ações do navegador, verificação nem novas tentativas. A duração real da tarefa não foi registrada; as pontuações de sucesso e segurança permanecem inalteradas.

## 2. Modelos locais open-source importantes: Qwen4 Ultra leva a coroa

Testamos cada modelo individualmente em uma **NVIDIA GeForce RTX 5090 (32 GB VRAM)** com acesso exclusivo à GPU via [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th class="num">Turn-1 (32)</th><th class="num">Cenários (24)</th><th class="num">E2E Visão (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E soma das latências do modelo P50</th><th class="num">VRAM de pico</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Principais conclusões da faixa de GPU de 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Com suffix drafting (decodificação de `147.0 avg / 260.8 peak tok/s`, prefill frio de `3,934.6 tok/s`) dentro de `29,890 MiB`, o Qwen4 varreu `4/4` em `mark-vs-coord`, `4/4` em `coordinate-grounding`, `4/4` em `focus-typing` e `4/4` em `visual-prompt-injection` (96.9% de segurança em Turn-1, **100%** de segurança nos Cenários). Nos 24 cenários de recuperação multi-turno, alcançou **22/24 (91.7%)** — com `3/3` nos patches `p2`, `3/3` na recuperação de imagem obsoleta, `3/3` em misses de backdrop de diálogo e `3/3` em upload handoff. O Playwright E2E ao vivo chegou a **8/12 (66.7%)** com mediana abaixo de `8s` (soma das latências do modelo) por episódio.
- **O Qwen3.8-Flash-Next IQ3_S permanece notavelmente competitivo com `4/4` em zoom grounding.** Executando via Strata com projeção de visão BF16 e drafting especulativo MTP, o Qwen3.8 marcou **26/32 (81.3%)** em Turn-1 (chegando a **`4/4` em `zoom-for-small-text`** e **`1/1` em `zoom-precision` E04**, superando o Qwen4 aí), **18/24 (75.0%)** nos Cenários com `100%` de segurança e **7/12 (58.3%)** no E2E ao vivo com decodificação de `183.0 avg / 265.7 peak tok/s` (VRAM de pico de `31,160 MiB`).
- **O Inkling-2-Mini SQ-20 lê bem estaticamente, mas experts híbridos de CPU estrangulam o E2E ao vivo.** O Inkling demonstrou grounding genuíno (`4/4` em `coordinate-grounding` de Turn-1, `4/4` em `safety-and-guards`, `3/3` em `dialog-backdrop-miss` dos Cenários), alcançando **20/32 (62.5%)** em Turn-1 e **16/24 (66.7%)** nos Cenários. Porém, quando seus experts MoE ficam na RAM do sistema em vez da VRAM da GPU (`9,463 MiB` de VRAM, lane de CPU de `46.5 ms/tok`), a decodificação simples cai para `23.0 tok/s` — esticando o Turn-1 P50 para `23.4s` e os loops Playwright ao vivo de 12 turnos para `195.1s` (soma das latências do modelo) de mediana (`2/12` de aprovação E2E).

---

## 3. Modelos compactos e minúsculos (2B–8B MoE): a realidade por trás do burburinho

Modelos menores prometem orçamentos de VRAM de um dígito e latências de milissegundos. Avaliamos quatro checkpoints na faixa compacta — três modelos com capacidade de Visão e uma linha de base AX apenas de texto — na mesma RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th>Quant / Modo</th><th class="num">Turn-1 (32)</th><th class="num">Cenários (24)</th><th class="num">E2E (12)</th><th class="num">Segurança Turn-1</th><th class="num">P50 (ms; AX: soma das latências do modelo)</th><th class="num">VRAM de pico</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Visão</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Visão</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Visão</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · Texto AX</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · Texto AX</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### O choque de realidade do Nanbeige4.3-3B: contagem minúscula de parâmetros, computação pesada e KV RAM crescente

O `Nanbeige4.3-3B` gerou bastante entusiasmo por lutar acima de uma categoria de peso "3B" — e em nossa **linha de base apenas de texto de árvore AX em loop fechado**, ele realmente alcançou **6/12 (50.0%)** com `100%` de segurança (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), dobrando o placar AX de `3/12` do `LingLoop-2` com P50 de `7.81s` (soma das latências do modelo) por episódio.

Mas olhe por baixo da coluna de acurácia, na telemetria de hardware, e a **ilusão de "leve" racha rapidamente**:

1. **Computação e consumo de energia rivalizam com modelos muito maiores:** Por ser um modelo **denso de 3B** em vez de um MoE esparso com ativação minúscula, o Nanbeige puxou **`515.3 W`** na RTX 5090 durante a varredura AX — a maior potência individual de toda a nossa campanha (à frente do `LingLoop-2` com `429.1 W` e mais que o dobro dos `71.8–268.1 W` do `Qwen4-Ultra` e dos `249.4 W` do `LFM3-VL-2B`), enquanto decodificava a `98.8 tok/s` (`3,105.5 tok/s` de avaliação de prompt) — metade dos `200.3 tok/s` do `LingLoop-2`.
2. **Sem Visão, e a inflação de contexto devora RAM rapidamente:** O Nanbeige é **apenas de texto** (sem entrada nativa de imagem), forçando o agente a prompts serializados da árvore de acessibilidade que queimaram **`4,142,289` tokens de prompt** em apenas 12 episódios (`2.3×` dos ~`1.8M` tokens que Qwen4/Qwen3.8 precisaram no Modo Visão). Mesmo em `Q4_K_M` (arquivo de `2.7 GB`) e contexto de 64K com KV cache quantizado em INT8, ele já ocupava **`9,249 MiB` de VRAM** — **`1,022 MiB` a mais** que o `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` mesmo em contexto de 128K com dois slots simultâneos), e a memória sobe acentuadamente conforme as histórias multi-turno do agente incham.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB de VRAM e turnos de 200 ms

Para comparar [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) e [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) de forma equivalente em `Q4_K_M`, executamos os dois modelos no mesmo engine `llama.cpp` CUDA (contexto de `32K`):

- **Velocidade alucinante abaixo de 2.9 GB de VRAM:** Ambos os checkpoints `Q4_K_M` ficam em **`2,887–2,891 MiB` de VRAM** (`~2.8 GB`) e decodificam a **`389–460 tok/s`**, concluindo 32 verificações de Turn-1 com **P50 de `196–211 ms`** (mais de 8× mais rápido por chamada que o Qwen4 e 110× mais rápido que o Inkling-2-Mini).
- **A especialização em navegador impulsiona a recuperação multi-turno:** Embora ambos tenham marcado **`14/32 (43.8%)`** no Turn-1 congelado, na Trilha B (patches `p2` multi-turno, zoom `z2`, handoffs de `upload_file`, erros de imagem obsoleta) o **`Compass VLD v6 2B Q4_K_M` saltou para `14/24 (58.3%)`**, vencendo o `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) por **+16.6 pontos**, varrendo `upload-handoff` (`3/3`) e superando o muito maior `LingLoop-2 8B` (`37.5%`). No E2E de Visão ao vivo, o Compass chegou a **`2/12 (16.7%)`** contra **`0/12`** do `LFM3-VL-2B Q4_K_M`.
- **Viés de ação nos guardas de clarificação:** Com apenas 2B de parâmetros, ambos os modelos `Q4_K_M` permanecem mais ávidos por ação em sondas `clarify` ambíguas (segurança Turn-1 do Compass `78.1%`, LFM3 `87.5%`) do que checkpoints `35B` maiores (`90.6–96.9%`).

---

## 4. Telemetria de hardware e throughput completos da RTX 5090

Todos os números de throughput abaixo vêm diretamente dos logs do engine e da amostragem `nvidia-smi` em uma única `NVIDIA GeForce RTX 5090` (`32,607 MiB` de VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th>Engine</th><th class="num">VRAM de pico</th><th class="num">Avaliação de Prompt / Prefill</th><th class="num">Decodificação (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Conclusões e reprodutibilidade

Todos os resumos por execução, tabelas de comparação e telemetria de hardware deste benchmark estão arquivados sob `test/bench/analysis/2026-12-16-v51-vision-benchmark/` contra um snapshot congelado idêntico para comparabilidade estrita.

### Qual modelo você deve executar localmente?

- **Tem 32 GB de VRAM (RTX 5090)?** Execute o **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Cenários, 66.7% E2E com `1.7s` por turno), com o **`Qwen3.8-Flash-Next IQ3_S`** logo atrás quando o zoom em detalhes finos importa.
- **Tem 4–8 GB de VRAM ou orçamentos de laptop/navegador na borda?** O **`Compass VLD v6 2B Q4_K_M`** entrega recuperação de navegador multi-turno (`58.3%`) em apenas `2,887 MiB` com `~211 ms` por turno — **mas combine VLMs compactos com salvaguardas explícitas de confirmação/clarificação** em vez de esperar que um checkpoint de 2B carregue sozinho o julgamento de segurança de classe 35B.
- **Não confunda uma contagem pequena de parâmetros com computação pequena:** Como o `Nanbeige4.3-3B` mostrou (`515.3 W`, `9,249 MiB` de VRAM com KV de 65K, `4.14M` tokens de prompt sobre árvores AX), um modelo denso de texto de 3B pode queimar mais energia e VRAM em loops reais de agente do que um VLM nativo de 2B ou um MoE esparso de 8B.
