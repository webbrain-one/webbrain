---
title: >
  WebBrain MCP: Claude Code, OpenCode ve Codex'e gerçek tarayıcı oturumunuza erişim verin
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  WebBrain MCP sunucusu, MCP yetenekli herhangi bir kodlama ajanının — Claude Code, OpenCode, Codex, Cursor — tarayıcı görevlerini zaten kimliği doğrulanmış gerçek tarayıcınıza devretmesini sağlar. Headless login çıkmazları yok, çerez aktarımları yok. Ajanınızdan bir form doldurmasını, bir paneli kontrol etmesini veya SSO arkasındaki bir sayfayı okumasını isteyin; görev sizin gerçekte kullandığınız tarayıcıda çalışır.
excerpt: >
  WebBrain MCP sunucusu Claude Code, OpenCode ve Codex'i gerçek, zaten oturum açmış tarayıcınıza köprüler. Headless login duvarları yok. Çerez aktarımı yok. Kodlama ajanınızdan oturum açtığınız herhangi bir sayfayla etkileşime geçmesini isteyin.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex gerçek tarayıcınızda - WebBrain Blogu
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex gerçek tarayıcınızda
ogDescription: >
  WebBrain MCP sunucusu, MCP yetenekli herhangi bir ajanın tarayıcı görevlerini gerçek, kimliği doğrulanmış Chromium oturumunuza devretmesini sağlar. Headless login duvarları yok.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex gerçek tarayıcınızda
twitterDescription: >
  Kodlama ajanınıza zaten oturum açtığınız herhangi bir sayfayla — Stripe, Gmail, GitHub, bankacılık — etkileşim kurma yeteneği verin. Yeter ki sorun.
keywords:
  - WebBrain
  - MCP
  - Model Context Protocol
  - Claude Code
  - OpenCode
  - Codex
  - Cursor
  - browser agent
  - automation
  - authentication
  - headless browser
  - local LLM
  - Chrome extension
tags:
  - MCP
  - Claude Code
  - OpenCode
html: true
lede: >
  WebBrain MCP sunucusunu, MCP yetenekli herhangi bir kodlama ajanının — Claude Code, OpenCode, Codex, Cursor — tarayıcı görevlerini kullanıcının gerçek, zaten kimliği doğrulanmış Chromium oturumuna devredebilmesi için inşa ettik. Her şeye oturum açılmamış halde başlayan bir headless tarayıcı yükseltmek yerine, ajan bir hedefi kullanıcının zaten kullandığı tarayıcı profilinde çalışan WebBrain'e teslim eder ve eklenti bunu etkin sekmede gerçekleştirir. Bu gönderi bunun nasıl çalıştığını, diğer tarayıcı MCP yaklaşımlarından nasıl farklı olduğunu ve onu seçtiğiniz ajana nasıl bağlayacağınızı açıklıyor.
---

```
┌──────────┐  stdio  ┌─────────────────┐  ws://127.0.0.1:17374  ┌──────────────┐
│ Claude   │ ──────▶ │  webbrain-mcp   │ ────────────────────▶ │  Extension   │
│ Code     │  (MCP)  │     server      │    (loopback-only)     │  (authenticated)│
│ OpenCode │         └─────────────────┘                        │  browser      │
│ Codex    │                                                  └──────────────┘
└──────────┘                                                         │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  Your tabs     │
                                                            │  (signed in,   │
                                                            │   MFA passed)  │
                                                            └────────────────┘
```

## Tarayıcı otomasyonu için neden bir MCP sunucusu?

Bir headless tarayıcı otomasyon aracı her seferinde sıfırdan başlar. Çerez yok. Oturum açılmış oturum yok. MFA jetonu yok. İlk işe yarar sayfa sizi bir login duvarıyla karşılar ve ya kimlik bilgilerini bir betiğe gömer ya da her yeniden başlatmadan sonra çerezleri elle tekrar oynatırsınız.

WebBrain tasarım gereği farklı. MCP köprüsü, Chromium eklentisinin — Chrome, Edge, Brave, Opera veya Vivaldi — içinde, gömülü bir ajan döngüsü kullanıcının kendi tarayıcı profilinin içinde yaşayarak çalışır. GitHub'a, bankacılık portalınıza, Stripe panelinize ve dahili yönetim araçlarınıza zaten oturum açmışsınızdır. Eklenti onlara kullanıcının tam izinleriyle, tıpkı bir insan tıklıyormuşçasına ulaşabilir. Normal Firefox eklentisi bağımsız bir tarayıcı ajanı olarak çalışmaya devam eder, ancak bu köprüye ev sahipliği yapamaz çünkü Firefox'ta eşleşen bir MV3 offscreen-belge çalışma zamanı yoktur.

MCP sunucusu bu yeteneği herhangi bir MCP istemcisine açar:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

MCP istemcisi (Claude Code, OpenCode, Codex, Cursor) `npx -y @webbrain/mcp-server` öğesini bir alt süreç olarak başlatır. Bu süreç, `127.0.0.1:17374` üzerinde yerel bir WebSocket dinleyicisi barındırır. WebBrain eklentisi bu dinleyiciye **dışarı doğru** çevirir — Manifest V3 eklentileri soketler üzerinde dinleyemez, bu yüzden yön sabittir. El sıkışma tamamlandığında MCP istemcisi bir görev gönderir; eklenti onu tarayıcıda çalıştırır; sonuç aynı kanaldan geri akar.

## Headless tarayıcı MCP araçlarından farkı

Ekosistemdeki diğer tarayıcı MCP sunucuları genellikle Playwright veya benzeri aracılığıyla bir **headless Chromium** sarar. Bu yaklaşımın ödünleşimleri vardır:

| | **WebBrain MCP** | **Headless tarayıcı MCP** |
|---|---|---|
| **Kimlik doğrulama** | Gerçek tarayıcı oturumunuz — zaten oturum açmış, MFA geçmiş | Sıfır tarayıcı — ilk işe yarar sayfada login duvarları |
| **Çerez yönetimi** | Gerek yok — mevcut oturum çerezlerini kullanır | Elle dışa aktarma/tekrar oynatma veya koda kimlik bilgisi enjeksiyonu |
| **MFA** | Olduğu gibi çalışır — tarayıcınız zaten geçti | MFA programatik olarak geçilemez |
| **Araç yüzeyi** | 6 görev düzeyi araç (devretme deseni) | 8–12 ilkel araç (navigate, click, type, screenshot…) |
| **Güvenlik modeli** | Ask/Act/Dev modları, eylem başına izin kapısı | Güven sınırı yalnızca MCP istemcisinde |
| **Yerel modeller** | Tam yerel sağlayıcı desteği (llama.cpp, vLLM, Ollama, LM Studio) | MCP sunucusunu saran ajan çerçevesine bağlı |
| **Cross-origin frame'ler** | Eklenti iframe'lere doğrudan enjekte olur (Stripe widget'ları, gömülü formlar) | Açıkça ele alınmadıkça same-origin ilkesi tarafından engellenir |

Mimari farkın özü **güven sınırının konumlandırılmasıdır**. Headless araçlar, MCP üzerinden ince taneli tarayıcı primitifleri (`click`, `type`, `navigate`, `screenshot`) sunar — tüm yüzey alanı budur. WebBrain bunu bilinçli olarak **yapmaz**. Bunun yerine altı **görev düzeyi** araç sunar:

| Araç | Amaç |
|---|---|
| `webbrain_run` | Bir tarayıcı görevi devredin. `mode='ask'` salt okunur; `mode='act'` tıklayabilir ve yazabilir, tarayıcı içi onayla kapılanır. |
| `webbrain_extract` | Çağıranın sağladığı bir JSON Schema ile eşleşen kimliği doğrulanmış sayfa verilerini döndürür. Her zaman salt okunur Ask modunu kullanır. |
| `webbrain_status` | Bir çalışmayı yoklayın, veya tüm çalışmaları listeleyin. |
| `webbrain_respond` | `needs_user_input` durumunda bekleyen bir çalışmayı yanıtlayın. |
| `webbrain_abort` | Bir çalışmayı durdurun. Zaten yapılan eylemler geri alınmaz. |
| `webbrain_connection` | Eklentinin bağlı olup olmadığını bildirin, bağlı değilse nasıl düzeltileceğini anlatın. |

Bu bir kısıtlama değil — bir güvenlik kararı. WebBrain'in capability × origin izin kapısı, eklentinin ajan döngüsünün (`_executeToolBatch`) içinde çalışır, MCP araç yürütme yolunun içinde değil. `click`'i doğrudan çağıran bir headless MCP aracı, ürünün üzerine inşa edildiği her onay istemini atlar. Bunun yerine bir hedef devretmek, güven sınırını insanın olduğu yerde, tarayıcıda tutar.

## Kurulum: MCP sunucusunu kaydedin

Sunucu npm'de `@webbrain/mcp-server` olarak yayınlandı. Onu MCP istemcinizin yapılandırmasına ekleyin:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

`~/.config/opencode/opencode.json` dosyasına ekleyin:

```json
{
  "mcp": {
    "webbrain": {
      "type": "local",
      "command": ["npx", "-y", "@webbrain/mcp-server"]
    }
  }
}
```

### Codex

```bash
codex mcp add webbrain -- npx -y @webbrain/mcp-server
```

Codex bunu `~/.codex/config.toml` içinde bir stdio MCP sunucusu olarak saklar. Codex
uygulaması, CLI'ı ve IDE eklentisi bu ana makine yapılandırmasını paylaşır.

### Cursor

```json
{
  "mcpServers": {
    "webbrain": {
      "command": "npx",
      "args": ["-y", "@webbrain/mcp-server"]
    }
  }
}
```

Yapılandırmayı ekledikten sonra MCP istemcisini yeniden başlatın. Açılışta `npx -y @webbrain/mcp-server` öğesini bir alt süreç olarak türetir. Bu süreç `127.0.0.1:17374` adresine bağlanır ve eklentinin bağlanmasını bekler.

## Tarayıcı eklentisini bağlama

Yalnızca MCP sunucusu yeterli değil — WebBrain eklentisinin kurulu ve ona yönlendirilmiş olması gerekir:

1. Chrome, Edge, Brave, Opera veya Vivaldi'ye [WebBrain extension](https://webbrain.one) eklentisini kurun ve tarayıcıyı açın.
2. **WebBrain → Settings → Bridge** içinde URL'yi `ws://127.0.0.1:17374/extension` olarak ayarlayın ve etkinleştirin.
3. MCP istemcinizi yeniden başlatın (veya yalnızca MCP sunucusu sürecini yeniden başlatın) ve doğrulamak için istemciden `webbrain_connection` çağırmasını isteyin.

Eklenti tam olarak bir giden köprü soketi tutar. Buraya yönlendirmek, onun WebBrain Cloud (port `17373`) veya LM Studio eklentisi (port `17375`) yönünde *olmadığı* anlamına gelir. Hedefleri değiştirmeniz gerektiğinde **Settings → Bridge** altından değiştirin.

<div class="callout">
**Ağ bağlama yalnızca loopback'tir.** Dinleyici yalnızca `127.0.0.1` adresine bağlanır. Bu porta ulaşabilen herhangi bir şey, oturum açmış tarayıcınızı sürebilir — onu asla bir ağa veya konteyner köprüsüne açmayın. Dağıtılan eklenti paylaşılan bir sır göndermez, bu yüzden portu trusted-local olarak ele alın.
</div>

## Örnek kullanım

Yapılandırıldıktan sonra MCP istemci, araç listesinde altı WebBrain aracını görür. Onlarla doğal biçimde etkileşirsiniz:

> "Stripe panelimi aç ve geçen hafta başarısız olan ödemeleri tutarları ve müşteri e-postalarıyle listele."

Ajan şunu çağırır:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Eklenti görevi alır, zaten kimliği doğrulanmış panelde gezinir, sonuçları okur ve bir özet döndürür. `mode='ask'` salt okunurdur — tıklayamaz, yazamaz veya gönderemez. Etkileşim için `mode='act'` kullanın; bu, capability × origin izin kapısı üzerinden sonuç doğuran eylemler için tarayıcı içi onay gerektirir.

Bir çalışma `needs_user_input` durumuyla durursa, eklenti netleştirici bir soru soruyordur. Anlık görüntüdeki `run_id` ve `clarify_id` değerlerini geçirerek `webbrain_respond` ile yanıtlayın.

Makine tarafından okunabilir bir sonuç için `webbrain_extract` öğesini bir JSON Schema ile kullanın. Ask
modunda aynı ajan döngüsü üzerinden çalışır, ancak yanıtın istenen yapıyla
eşleşmesini zorunlu kılar:

```
webbrain_extract(
  task: "extract each overdue invoice with customer, amount, and due date",
  output_schema: {
    type: "object",
    properties: {
      invoices: {
        type: "array",
        items: {
          type: "object",
          properties: {
            customer: { type: "string" },
            amount: { type: "number" },
            due_date: { type: "string" }
          },
          required: ["customer", "amount", "due_date"]
        }
      }
    },
    required: ["invoices"]
  }
)
```

## Yapılandırma değişkenleri

Hepsi ortam değişkenleriyle yönetilir; varsayılan dışı bir davranış gerekirse MCP sunucusunu başlatmadan önce bunları ayarlayın:

| Değişken | Varsayılan | Anlamı |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Eklentinin bağlandığı port. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Yol bölümü; Settings içindeki URL ile eşleşmelidir. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Komut başına yanıt zaman aşımı. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | `webbrain_run` yoklaması için varsayılan üst sınır. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Durum yoklama aralığı. |

## WebBrain MCP ne zaman kullanılır

Şu durumlarda WebBrain MCP'yi seçin:

- Zaten kimliği doğruladığınız **sitelerle etkileşime girmeniz gerekiyorsa** (bankacılık, SaaS panelleri, yönetim panelleri, e-posta)
- **MFA** işin içindeyse ve programatik olarak giriş yapamıyorsanız
- **Açık güvenlik modları** istiyorsanız (önce salt okunur, sonra onay kapılı etkileşimli mod)
- Kendi LLM'lerinizle **yerel-öncelikli yürütme** istiyorsanız — hiçbir API çağrısı makinenizden çıkmaz
  - Eklentinin **cross-origin iframe'leri** (Stripe ödeme widget'ları, gömülü formlar) ele alması gerekiyorsa

## Güvenlik modeli

Eklenti `<all_urls>` ana makine izinleriyle çalışır. Tam tehdit modeli [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md) içinde. Önemli noktalar:

- **Ask modu salt okunurdur** — yalnızca anlamsal okuma araçları (`get_accessibility_tree`, `read_page`, `extract_data`, vb.) kullanılabilir. Tıklama yok, yazma yok, gezinme yok.
- **Act modu eylem başına onay gerektirir** — her sonuç doğuran araç (click, type, navigate, execute_js, network, download) deterministik bir `(capability, host)` izin kapısından geçer. Kaynak başına Allow/Always/Deny seçersiniz.
- **Plan-before-Act** — herhangi bir tarayıcı aracı yürütülmeden önce isteğe bağlı yapılandırılmış bir planlayıcı çalışır ve yan panel onay için düzenlenebilir bir inceleme kartı gösterir.
- **Döngü tespiti** — üç bağımsız dedektör (genel tekrar, koordinat tıklama, gezinme) ajan tekrar eden eylemlerde sıkışırsa onu durdurur.
- **Prompt enjeksiyonuna karşı savunma** — sayfadan türetilen içerik `<untrusted_page_content>` işaretçileriyle sarılır, böylece model onu talimat değil veri olarak ele alır.

Köprünün kendisi yalnızca loopback'tir. HTTP(S) sayfalarından ve eklenti olmayan tarayıcı kaynaklarından gelen bağlantılar, eklenti soketinin yerini alamadan reddedilir. Kabul edilen bağlantılar, `client: "webbrain-extension"` içeren eklentinin `hello` çerçevesini sunmalıdır.

Etiketler: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
