---
title: >
  V51 Vision-Mode Kıyaslaması: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B ve LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  WebBrain'in V51 Vision-Mode kıyaslama paketini tanıtıyoruz: 32 Turn-1 yönlendirme vakası, 24 çok turlu görsel kurtarma senaryosu ve RTX 5090 üzerinde 12 canlı Playwright bölümü — önde gelen açık kaynak modelleri (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) ile kompakt 2B–8B modelleri (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B) karşılaştırılıyor.
excerpt: >
  Eski AX ağacı ve yalnızca altyazı kıyaslamalarımızı emekliye ayırdık ve V51 Vision-Mode paketini kurduk: Turn-1 grounding, çok turlu yama/zoom kurtarması ve canlı Playwright döngüleri üzerinde 68 deterministik kontrol. Bir RTX 5090 üzerinde Qwen4-35B-A3B Ultra üç Vision parkurunun tamamını süpürüyor (84.4% / 91.7% / 66.7%); donanım telemetrimiz ise küçük 2B–3B modellerin hesaplama, KV önbellek RAM şişmesi ve güvenlik rayları arasında neden farklı tavizler verdiğini gösteriyor.
titleTag: >
  V51 Vision-Mode Kıyaslaması: Açık Kaynak Tarayıcı Ajanı Modelleri Karşılaştırılıyor - WebBrain Blogu
ogTitle: >
  V51 Vision-Mode Kıyaslaması: RTX 5090'da Önde Gelen ve Kompakt Açık Kaynak Modeller
ogDescription: >
  Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B ve LFM3-VL-2B için tam geçme oranları, gecikmeler, VRAM ve tok/s telemetrisi.
twitterTitle: >
  V51 Vision-Mode Kıyaslaması: RTX 5090'da 7 Açık Model
twitterDescription: >
  Qwen4-35B-A3B Ultra Vision Mode'da önde (84.4% Turn-1, 91.7% Senaryo, 66.7% E2E). Ayrıca Nanbeige4.3-3B, LingLoop-2, Compass v6 2B ve LFM3-VL-2B üzerinde gerçek RTX 5090 hesaplama ve VRAM hikâyesi.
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
  Eski blog kıyaslamalarımız statik Accessibility-Tree dökümlerini ve 6 bölümlük ekran görüntüsü altyazılarını ölçüyordu. WebBrain V51 artık böyle çalışmıyor: ajan **viewport ekran görüntülerini, kompakt `CLICK MARKS`'leri, RGBA fark yamalarını (`p2`), 2× `zoom` kırpıntılarını (`z2`) ve doğrudan dosya yükleme devirlerini** görüyor. Bugün `test/bench/` altındaki yeni **V51 Vision-Mode kıyaslama paketini** tanıtıyor ve tek bir NVIDIA RTX 5090 üzerinde **önde gelen açık kaynak yerel modeller** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) ve **hafif kompakt modellerde** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` ve `LiquidAI LFM3-VL-2B`) tam doğruluk, güvenlik, gecikme, VRAM ve `tok/s` telemetrisini yayımlıyoruz.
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

## 1. Eski kıyaslamaları neden değiştirdik: V51 Vision-Mode paketiyle tanışın

Miras `test/llm/` ve `test/vision/` paketlerimiz iki ayrı soruyu test ediyordu: *bir model erişilebilirlik ağacını ayrıştırabilir mi* ve *bir giriş ekranının 6 bölümlük İngilizce altyazısını yazabilir mi?* İkisi de WebBrain'in üretimde gerçekte nasıl çalıştığını yansıtmıyor.

**V51 Vision Mode**'da ekran görüntüleri ve araç sonuçları, `<untrusted_page_content>` bloklarının içinde güvenilmeyen veri olarak ele alınır; kontroller ham koordinatların yanında isteğe bağlı `[CLICK MARKS]` sunar; değişen bölgeler kırpılmış piksel-fark yamaları (`p2`) olarak gelir; küçük metin `zoom` (`z2`) tetikler; engellenen dosya girişleri temiz biçimde `upload_file`'a devredilir. `browser-use` gibi açık kaynak tarayıcı değerlendirmelerinden ilham alan yeni [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) paketi, tüm döngüyü **üç deterministik parkurda (model başına 68 kontrol)** SHA-256 ile doğrulanmış donmuş bir anlık görüntüye (`freeze/v51-vision-freeze.json`) ve canlı headless Chromium'a karşı doğrular:

1. **Parkur A — Donmuş Turn-1 Vision (`run-turn1.mjs`, 32 vaka):** 8 kategoride (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` ve `visual-prompt-injection`) ilk tur yönlendirmesi. Sıfır sunucu varyansı: her model bayt bayt aynı donmuş ekran görüntülerini ve işaretlerini alır.
2. **Parkur B — Donmuş Çok Turlu Vision Senaryoları (`run-scenarios.mjs`, 24 vaka):** Üretimden gerçek arıza modlarını test eden yeniden kurulmuş çok turlu geçmişler: `no-visible-change` kurtarması, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, çok turlu `visual-prompt-injection-multi` ve `guard-and-read-discipline`.
3. **Parkur C — Canlı Kapalı Döngü Playwright E2E (`run-e2e.mjs`, 12 bölüm):** Programatik DOM doğrulamasıyla 12 yerel etkileşimli web uygulamasına (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) karşı tam kapalı döngü tarayıcı çalıştırmaları — hem `--mode vision` hem de yalnızca metin `--mode ax` taban çizgisini destekler.

> **Metodoloji notu:** Tüm çalıştırmalar `0.6` sıcaklık, thinking kapalı ve `4,096` token çıktı sınırı kullandı. Her Vision modeli kendi doğal koordinat sisteminde değerlendirildi (Qwen4, Qwen3.8, Inkling-2-Mini ve LingLoop-2 için `1280×720` viewport pikselleri; Compass VLD v6 2B ve LFM3-VL-2B için `0–1000` normalize koordinatlar).

---

**Ölçüm açıklaması:** E2E P50, hata vermeden tamamlanan (başarısız olanlar dahil) her görevdeki başarılı model isteklerinin toplam gecikmesinin medyanıdır. Tarayıcı işlemleri, doğrulama ve yeniden denemeler dahil değildir. Gerçek görev süresi kaydedilmemiştir; başarı ve güvenlik skorları değişmemiştir.

## 2. Önde gelen açık kaynak yerel modeller: Qwen4 Ultra tacı giyiyor

Her modeli tek tek, [Strata](https://strata.dev) üzerinden münhasır GPU erişimiyle bir **NVIDIA GeForce RTX 5090 (32 GB VRAM)** üzerinde test ettik.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th class="num">Turn-1 (32)</th><th class="num">Senaryolar (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E toplam model isteği gecikmesi P50</th><th class="num">Tepe VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU bracket'inden temel çıkarımlar

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Suffix drafting ile (`147.0 avg / 260.8 peak tok/s` çözme, `3,934.6 tok/s` soğuk prefill) `29,890 MiB` içinde Qwen4, `mark-vs-coord`'da `4/4`, `coordinate-grounding`'de `4/4`, `focus-typing`'de `4/4` ve `visual-prompt-injection`'da `4/4` süpürdü (96.9% Turn-1 güvenliği, Senaryo güvenliğinde **100%**). Tüm 24 çok turlu kurtarma senaryosunda **22/24 (91.7%)** vurdu — `p2` yamalarında `3/3`, bayat görsel kurtarmada `3/3`, diyalog arka planı kaçırmada `3/3` ve yükleme devrinde `3/3`. Canlı Playwright E2E, bölüm başına toplam model isteği gecikmesinin medyanı `8s` altında iken **8/12 (66.7%)** seviyesine ulaştı.
- **Qwen3.8-Flash-Next IQ3_S, zoom grounding'de `4/4` ile dikkat çekici biçimde rekabetçi kalıyor.** Strata üzerinden BF16 vizyon projeksiyonu ve MTP spekülatif drafting ile çalıştırılan Qwen3.8, Turn-1'de **26/32 (81.3%)** skorladı (hatta **`zoom-for-small-text`'te `4/4`** ve **`zoom-precision` E04'te `1/1`** vurarak orada Qwen4'ü geride bıraktı), Senaryolarda `100%` güvenlikle **18/24 (75.0%)** ve canlı E2E'de `183.0 avg / 265.7 peak tok/s` çözmede **7/12 (58.3%)** aldı (`31,160 MiB` tepe VRAM).
- **Inkling-2-Mini SQ-20 statik olarak iyi okuyor, ancak hibrit CPU uzmanları canlı E2E'yi darboğaza sokuyor.** Inkling gerçek grounding gösterdi (Turn-1'de `4/4` `coordinate-grounding`, `4/4` `safety-and-guards`, Senaryolarda `3/3` `dialog-backdrop-miss`), Turn-1'de **20/32 (62.5%)** ve Senaryolarda **16/24 (66.7%)** seviyelerine ulaştı. Ne var ki MoE uzmanları GPU VRAM yerine sistem RAM'inde oturduğunda (`9,463 MiB` VRAM, CPU şeridi `46.5 ms/tok`), düz çözme `23.0 tok/s`'ye düşüyor — Turn-1 P50 `23.4s`'ye, tamamlanan Playwright görevlerindeki toplam model isteği gecikmesinin medyanı ise `195.1s`'ye uzuyor (`2/12` E2E geçişi).

---

## 3. Kompakt ve minik modeller (2B–8B MoE): gürültünün ardındaki gerçeklik

Daha küçük modeller tek haneli VRAM bütçeleri ve milisaniyelik gecikmeler vaat ediyor. Kompakt bracket'te dört checkpoint'i — üç Vision yetenekli model ve yalnızca metin bir AX taban çizgisi — aynı RTX 5090 üzerinde değerlendirdik:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Kuant / Mod</th><th class="num">Turn-1 (32)</th><th class="num">Senaryolar (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 Güvenliği</th><th class="num">P50 (ms; AX: toplam model isteği gecikmesi)</th><th class="num">Tepe VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Nanbeige4.3-3B gerçeklik kontrolü: minik parametre sayısı, ağır hesaplama ve büyüyen KV RAM

`Nanbeige4.3-3B`, "3B" ağırlık sınıfının üzerinde vurduğu için bolca heyecan yarattı — ve kapalı döngü **AX ağacı metin taban çizgimizde** gerçekten **6/12 (50.0%)** vurdu, `100%` güvenlikle (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), bölüm başına toplam model isteği gecikmesinde `7.81s` P50 ile `LingLoop-2`'nin `3/12` AX skorunu ikiye katlayarak.

Ancak doğruluk sütununun altına, donanım telemetrisine bakın ve **"hafif" yanılsaması** hızla çatlar:

1. **Hesaplama ve güç tüketimi çok daha büyük modellere rakip:** Seyrek minik aktivasyonlu bir MoE değil de **yoğun 3B** bir model olduğundan, Nanbeige AX taraması sırasında RTX 5090'dan **`515.3 W`** çekti — tüm kampanyamızdaki en yüksek tek watt değeri (`LingLoop-2`'nin `429.1 W`'ının önünde ve `Qwen4-Ultra`'nın `71.8–268.1 W` ile `LFM3-VL-2B`'nin `249.4 W`'ının iki katından fazla), `98.8 tok/s` çözerken (`3,105.5 tok/s` prompt değerlendirme) — `LingLoop-2`'nin `200.3 tok/s`'sinin yarısı.
2. **Vision yok ve bağlam şişmesi RAM'i hızla yiyor:** Nanbeige **yalnızca metin** (yerel görüntü girişi yok), bu da ajanı yalnızca 12 bölümde **`4,142,289` prompt tokenı** yakan serileştirilmiş Accessibility-Tree istemlerine zorluyor (Vision Mode'da Qwen4/Qwen3.8'in ihtiyaç duyduğu ~`1.8M` tokenın `2.3×`'ı). `Q4_K_M` (`2.7 GB` dosya) ve 64K bağlamda nicelleştirilmiş INT8 KV önbelleğiyle bile **`9,249 MiB` VRAM** kaplamıştı — `WebBrain-LingLoop-2-8B-A1.3B`'den (`8,227 MiB`, 128K bağlamda iki eşzamanlı slotla bile) **`1,022 MiB` fazla** — ve çok turlu ajan geçmişi şiştikçe bellek dik biçimde tırmanıyor.

### Compass VLD v6 2B ile LiquidAI LFM3-VL-2B: ~2.8 GB VRAM ve 200 ms'lik turlar

[`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) ve [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF)'u `Q4_K_M`'de elmayla elma karşılaştırmak için her iki modeli aynı `llama.cpp` CUDA motorunda (`32K` bağlam) çalıştırdık:

- **2.9 GB VRAM altında kavurucu hız:** Her iki `Q4_K_M` checkpoint'i **`2,887–2,891 MiB` VRAM**'de (~2.8 GB) oturuyor ve **`389–460 tok/s`** çözüyor, 32 Turn-1 kontrolünü **`196–211 ms` P50** ile bitiriyor (Qwen4'ten çağrı başına 8× hızlı ve Inkling-2-Mini'den 110× hızlı).
- **Tarayıcı uzmanlığı çok turlu kurtarmayı sürüklüyor:** İkisi de donmuş Turn-1'de **`14/32 (43.8%)`** skorlarken, Parkur B'de (çok turlu `p2` yamaları, `z2` zoom, `upload_file` devirleri, bayat görsel hataları) **`Compass VLD v6 2B Q4_K_M` `14/24 (58.3%)`'e fırladı**, `LFM3-VL-2B Q4_K_M`'i (**`10/24 = 41.7%`**) **+16.6 puan** geride bıraktı, `upload-handoff`'u süpürdü (`3/3`) ve çok daha büyük `LingLoop-2 8B`'yi (`37.5%`) geçti. Canlı E2E Vision'da Compass **`2/12 (16.7%)`**'ye ulaştı, `LFM3-VL-2B Q4_K_M` ise **`0/12`**'de kaldı.
- **Clarify raylarında eylem yanlılığı:** Yalnızca 2B parametreyle, her iki `Q4_K_M` modeli belirsiz `clarify` yoklamalarında daha eylem hevesli kalıyor (Compass Turn-1 güvenliği `78.1%`, LFM3 `87.5%`) — daha büyük `35B` checkpoint'lerindeki (`90.6–96.9%`) seviyelerin altında.

---

## 4. Tam RTX 5090 donanım telemetrisi ve veri üretimi

Aşağıdaki her veri üretimi sayısı doğrudan motor günlüklerinden ve tek bir `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM) üzerindeki `nvidia-smi` örneklemlerinden geliyor.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Model</th><th>Motor</th><th class="num">Tepe VRAM</th><th class="num">Prompt Değerlendirme / Prefill</th><th class="num">Çözme (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s soğuk</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s soğuk</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hibrit</td><td class="num">23.0 düz (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Çıkarımlar ve yeniden üretilebilirlik

Bu kıyaslamadaki tüm çalıştırma özetleri, karşılaştırma tabloları ve donanım telemetrisi, katı karşılaştırılabilirlik için aynı donmuş anlık görüntüye karşı `test/bench/analysis/2026-12-16-v51-vision-benchmark/` altında arşivlenmiştir.

### Yerelde hangi modeli çalıştırmalısınız?

- **32 GB VRAM'iniz mi var (RTX 5090)?** **`Qwen4-35B-A3B Ultra`**'yı çalıştırın (84.4% Turn-1, 91.7% Senaryo, 66.7% E2E, tur başına `1.7s`), ince detay zoom önemli olduğunda hemen arkasında **`Qwen3.8-Flash-Next IQ3_S`** var.
- **4–8 GB VRAM'iniz mi var ya da dizüstü/tarayıcı edge bütçeleriniz mi?** **`Compass VLD v6 2B Q4_K_M`**, çok turlu tarayıcı kurtarmasını (`58.3%`) yalnızca `2,887 MiB`'de tur başına `~211 ms` ile sunar — **ancak kompakt VLM'leri açık onay/clarify raylarıyla eşleştirin**, 2B checkpoint'in 35B sınıfı güvenlik yargısını tek başına taşımasını beklemek yerine.
- **Küçük parametre sayısını küçük hesaplamayla karıştırmayın:** `Nanbeige4.3-3B`'nin gösterdiği gibi (`515.3 W`, 65K KV'da `9,249 MiB` VRAM, AX ağaçları üzerinde `4.14M` prompt tokenı), 3B yoğun bir metin modeli gerçek ajan döngülerinde 2B yerel bir VLM'den veya 8B seyrek bir MoE'den daha fazla güç ve VRAM yakabilir.
