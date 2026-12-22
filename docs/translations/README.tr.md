<p align="center">
<img src="../../assets/logo-mark.png" alt="WebBrain logosu" width="92">
</p>

<h1 align="center">WebBrain</h1>

<p align="center">
Sayfalarla sohbet etmenizi, görevleri otomatikleştirmenizi ve seçtiğiniz bir LLM ile çok adımlı iş akışlarını çalıştırmanızı sağlayan, açık kaynaklı bir yapay zeka tarayıcı aracısı.
</p>

<p align="center">
<a href="https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb"><img src="https://img.shields.io/badge/Chrome-Install-4285F4?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white" alt="WebBrain'i Chrome Web Mağazası'ndan yükleyin"></a>
<a href="https://addons.mozilla.org/firefox/addon/webbrain/"><img src="https://img.shields.io/badge/Firefox-Install-FF7139?style=for-the-badge&amp;logo=firefoxbrowser&amp;logoColor=white" alt="WebBrain'i Firefox Tarayıcı Eklentileri'nden yükleyin"></a>
<a href="https://microsoftedge.microsoft.com/addons/detail/dfbioajafcijomhljabppcelecgdgfeo"><img src="https://img.shields.io/badge/Edge-Install-0A84FF?style=for-the-badge&amp;logo=microsoftedge&amp;logoColor=white" alt="WebBrain'i Microsoft Edge Eklentileri'nden yükleyin"></a>
</p>

<p align="center">
<a href="../../README.md">İngilizce</a> ·
<a href="README.hi.md">Hindçe</a> ·
<a href="README.zh-CN.md">Çince</a> ·
<a href="README.fr.md">Fransızca</a> ·
<a href="README.ja.md">Japonca</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="../">Belgeler</a> ·
<a href="https://webbrain.one">Web Sitesi</a> ·
<a href="https://discord.gg/cgC325ssfw">Discord</a> ·
<a href="../../LICENSE">GPL-3.0-or-later</a>
</p>

![WebBrain bir sayfayı okuyor, bir formu dolduruyor ve bir dosya getiriyor](../../assets/webbrain-demo.gif)

WebBrain, sekmelerinizin yanındaki panelde bir yapay zekâ ajanı sunan tarayıcı uzantısıdır.
Üzerinde bulunduğunuz sayfa hakkında ona sorular sorun ya da bir görev verip
sayfa içinde tıklama, yazma ve gezinme işlemlerini gerçekleştirmesine izin verin.
Araç, seçtiğiniz model üzerinde çalışır: yerel bir `llama.cpp` veya `Ollama` sunucusu,
üst düzey bir bulut API'si ya da hiçbir kurulum gerektirmeyen, yönetilen varsayılan seçenek.

## Kurulum

[Chrome Web Mağazası](https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb),
[Firefox Eklentileri](https://addons.mozilla.org/firefox/addon/webbrain/) veya
[Edge Eklentileri](https://microsoftedge.microsoft.com/addons/detail/dfbioajafcijomhljabppcelecgdgfeo)
üzerinden yükleyin.

<details>
<summary><b>Veya kaynak koddan yükleyin</b></summary>

```bash
git clone https://github.com/webbrain-one/webbrain.git
```

**Chrome** — `chrome://extensions/` adresini açın, **Geliştirici modu**nu (sağ üstte)
etkinleştirin, **Paketlenmemiş öğe yükle**'ye tıklayın ve `webbrain/src/chrome`
klasörünü seçin. Çalışma dizinindeki gereksiz dosyaları dahil etmeyen yalıtılmış
bir kopyası için, önce `npm run build:chrome` komutunu çalıştırın ve bunun yerine
`webbrain/build/chrome` klasörünü yükleyin.

**Firefox** — `about:debugging#/runtime/this-firefox` adresini açın, **Geçici
Eklenti Yükle**'ye tıklayın ve `src/firefox/manifest.json` dosyasını (veya
`npm run build:firefox` işleminden sonra `build/firefox/manifest.json` dosyasını)
seçin. Geçici eklentiler Firefox yeniden başlatıldığında kaldırılır; kalıcı
kurulum için [addons.mozilla.org](https://addons.mozilla.org) üzerinden
imzalama işlemi gereklidir.

</details>

## Kullanım

Yan paneli açmak için WebBrain simgesine tıklayın ve ardından şuna benzer komutlar yazın:

- "Bu sayfayı özetle"
- "Fiyatlandırmayla ilgili tüm bağlantıları bul"
- "Arama kutusuna 'AI agents' yaz ve Ara'ya tıkla"
- "github.com'a git ve popüler depoları bul"

Üç farklı mod, aracının (agent) yapabileceklerini belirler:

| Mod     | Yapabilecekleri                                                        |
| ------- | ---------------------------------------------------------------------- |
| **Ask** | Salt okunur. Sayfayı okur, soruları yanıtlar, URL'leri getirir. |
| **Act** | Tıklar, yazar, gezinir, yükler, indirir, formları doldurur. |
| **Dev** | Sayfa kaynağı, stiller, konsol, ağ ve geri alınabilir sayfa düzenlemeleri ekler. |

WebBrain her mesaj için modu seçer: mesajınız tarayıcıda bir işlem istemedikçe Ask modunda kalır. Modu kendiniz seçmek için mesajınıza `/ask`, `/act` veya `/dev` ile başlayın.

## Bir model seçin

**WebBrain Companion**, yerel modeller ve desteklenen abonelikler için ayrı
masaüstü uygulamamızdır. [Windows, macOS veya Linux için indirin](https://github.com/webbrain-one/webbrain/releases/tag/systray-v0.4.0),
ardından Ayarlar → Modeller → LLM bölümündeki **WebBrain Companion** kartını seçin.
Varsayılan yerel adres `http://127.0.0.1:8327/v1`; aynı bilgisayardaki
eklenti için API anahtarı gerekmez. **Load Models** ile model seçip bağlantıyı
test edin. Ayrıntılar için [kurulum kılavuzuna](../providers-and-models.md#webbrain-companion)
bakın.

**WebBrain Compass 1.0** varsayılan modeldir; herhangi bir API anahtarı veya yerel kurulum gerektirmez.

**Yerel modeller** de API anahtarı gerektirmez. WebBrain'i OpenAI uyumlu herhangi bir
sunucuya yönlendirmeniz yeterlidir:

```bash
llama-server -m your-model.gguf --port 8080          # llama.cpp
ollama serve                                          # Ollama  → :11434/v1
vllm serve your-model --port 8000                     # vLLM    → :8000/v1
python -m sglang.launch_server --model-path your-model --port 30000
```

LM Studio (`:1234/v1`), Osaurus (`:1337/v1`), Jan (`:1337/v1`), LocalAI (`:8080/v1`) ve GPT4All
(`:4891/v1`) aynı şekilde çalışır. Genel **Yerel OpenAI uyumlu Proxy** kartı
diğer uyumlu ağ geçitleri için kullanılabilir. **Unsloth Studio (Yerel)**,
kullanıcı tarafından yapılandırılan Studio portu ve `sk-unsloth-` API anahtarı ile OpenAI uyumlu yolu kullanır; bkz.
[Unsloth Studio kurulumu](../providers-and-models.md#unsloth-studio).
**Osaurus (Yerel)**; model keşfi, akış (streaming) ve araç çağrıları (tool calls) özellikleri aracılığıyla Mac üzerindeki Osaurus sunucusuna bağlanır; bkz.
[Osaurus kurulumu](../providers-and-models.md#osaurus).
Yüklü modelin bağlam penceresini seçilen seviyenin sistem istemi ve araç şemaları,
sayfa ve konuşma geçmişi ile istenen çıktı için boyutlandırın. **16k bir varsayılan
ayar değeridir, yeterli olacağı garanti edilen bir alt sınır değildir; Compact
seviyesinin 8k'ya sığacağı da garanti edilmez.** Mid ve Full, geçmiş birikmeden
bile 16k'yı aşabilir; sıkıştırma sabit istem ve şemaları küçültemez. Boyut
tahmini modelin gerçek tokenizer hesabı değildir; bkz.
[bağlam rehberi](../providers-and-models.md#local-providers).
WebBrain; llama.cpp, Ollama ve LM Studio için ilgili pencereyi otomatik olarak algılar
ve alan doldukça konuşma içeriğini otomatik olarak sıkıştırır. Ollama,
llama.cpp, LM Studio ve LocalAI için, ekran görüntüleri eklenmeden önce
sunucuya özgü meta verileri de okur; Ayarlar bölümü Otomatik, Zorunlu Açık ve Kapalı
seçenekleri sunar. İsteğe bağlı Model alanı boş bırakıldığında,
yüklü modelin durumu her kullanıcı etkileşiminde yeniden kontrol edilir;
böylece sunucu tarafındaki anlık model değişimi (hot swap) geçerli olur. Ayrıca
`ollama launch webbrain --model <model>` şeklinde bir önizleme başlatma
imkanı da mevcuttur. Ayrıntılar:
[sağlayıcılar ve modeller](../providers-and-models.md#local-providers).

**Bulut API'leri** — OpenAI, Anthropic Claude, Google Gemini, Azure OpenAI, AWS
Bedrock, Mistral, DeepSeek, xAI Grok, MiniMax, Kimi, Qwen, z.ai GLM, Groq,
Together, Cloudflare, Nvidia NIM, Hugging Face, Fireworks, OpenRouter ve daha fazlası.
Ayarlar; test edilmiş LFM2.5 2.6B ön ayarını kullanan, uç nokta (endpoint) gerektirmeyen
yerel WebGPU seçeneği ve deneysel özel Hugging Face ONNX deposu seçeneği dahil olmak üzere
Chromium'da **121 yerleşik sağlayıcı kartı** (Firefox'ta 120) ile gelir;
[tam kataloğa](../providers-and-models.md#extended-provider-catalog) bakınız.

Yerel veya kendi sağladığınız (BYO) bir sağlayıcı için, sağlayıcı bazlı
**Araştırma amacıyla sorguları paylaş** anahtarı varsayılan olarak kapalıdır.
Bu özellik etkinleştirildiğinde, mevcut temizlenmiş istem/yanıt paylaşımına ek olarak,
ilgili sağlayıcının model denemelerine (başarısız olanlar dahil) dair
sınırlandırılmış ve içerik barındırmayan bir tanılama zaman çizelgesi paylaşılır.
Zaman çizelgesi; araç adlarını, sonuçları, hata kodlarını ve süreleri içerir;
ancak araç argümanlarını, sayfa içeriğini veya ekran görüntülerini içermez.
Normal bir üretim (generation) paylaşımı gerçekleşmeden önce bir işlem başarısız olursa,
sınırlandırılmış model isteği ve süreci durduran nihai hata bilgisi
tanılama kaydına dahil edilir. İkinci bir paylaşım anahtarına gerek yoktur; mevcut anahtarın kapatılması, kuyruğa alınmış tanılama verilerini de temizler.

## Özellikler

- **Her türlü sayfayı okur** — Kırılgan seçiciler (selectors) yerine erişilebilirlik ağacı (accessibility tree) aracılığıyla metin, bağlantı, form, tablo, PDF ve etkileşimli öğeleri okur.
- **İşlem yapar** — Tıklama, yazma, kaydırma, gezinme, yükleme, indirme ve form doğrulama gibi işlemleri gerçekleştirir; kritik eylemlerden önce site bazlı izin istemleri sunar.
- **Görsel mod** ("Tesla" modu) — Görsel destekli bir modelle Act çalıştırmaları sayfayı ekran görüntüleriyle görür ve koordinatlarla tıklar, yazar ve kaydırır. Her işlemden sonra yalnızca ekranın değişen bölümü gönderilir; retina ekranlar ve tarayıcı yakınlaştırması desteklenir ([ayrıntılar](../vision-mode.md)).
- **Eylemden önce planlama** — Herhangi bir araç çalıştırılmadan önce, yapılandırılmış bir plan oluşturulabilir, onay için görüntülenebilir ve onaylanan plan çalışma alanına (scratchpad) sabitlenebilir.
- **Çok adımlı ajan** — 195 adıma kadar yapılandırılabilen (varsayılan 130) otonom araç kullanım döngüsü; sınıra ulaşıldığında "Devam Et" butonu sunar.
- **Kaydedilmiş iş akışları** — Başarılı bir çalıştırma işlemini; yeniden çalıştırabileceğiniz, dışa aktarabileceğiniz ve paylaşabileceğiniz, yeniden kullanılabilir ve parametrelerden bağımsız bir iş akışına dönüştürün.
- **Zamanlanmış görevler ve izlemeler** — İleri bir zaman için `/schedule` komutu; sayfayı düzenli kontrol edip belirli bir koşul sağlandığında işlem yapmak için `/watch` komutu.
- **Yetenekler** — Yalnızca ilgili olduğunda yüklenen güvenilir talimatlar ve araçlar.
- **Akıllı bağlam yönetimi** — Token duyarlı otomatik sıkıştırma, araç sonucu sınırları ve acil durum taşma (overflow) kurtarma mekanizması.
- **Sekme bazlı görüşmeler** — Her sekme kendi geçmişini tutar; belirtilen tercihler için isteğe bağlı yerel kullanıcı belleği.
- **İsteğe bağlı cihazlar arası geri çağırma** — Yerel bellek varsayılan olarak kalırken, salt okunur sorgulamalar için MemCode'u OAuth ile bağlayın ([kurulum ve gizlilik](../memcode-recall.md)).
- **Okuma odaklı yan panel** — Akış halindeki "Ask" (Soru) yanıtları, yanıtlar uzadıkça sorunuzu görünür kılan kayan kontroller, kopyalama butonları, sayfa inceleme başlığı ve işlem sırasında çalışan durdurma butonu.
- **Varsayılan olarak deterministik** — Tarayıcı kontrol kararları için `0.15`, "Ask" (Soru) için `0.3`, görsel ekran görüntüsü açıklamaları için `0` sıcaklık (temperature) değeri.

## Ajan araçları

WebBrain, **katman** (tier) ile **mod** (mode) kavramlarını birbirinden ayırır. Seviye (`compact`, `mid`, `full`), bir modelin kaç araca erişebileceğini belirleyen
ve sağlayıcı bazında ayarlanan bir parametredir; `Compact` küçük yerel modeller için uygundur,
`Full` ise üzerine gelme (hover), sürükle-bırak, çerçeveler (frames) ve shadow DOM özelliklerini etkinleştirir.
Mod (`ask`, `act`, `dev`) ise kullanıcının hangi işlemlere izin verdiğini kontrol eder.

Seviyeye göre araç matrisinin tamamı, WebMCP notları ve Dev-modu tanılamaları
[agent tools](../agent-tools.md) dosyasında yer almaktadır.

## Eğik çizgi (Slash) komutları

Tam komut imzalarını ve bayrakları (flags) görmek için panele `/help` yazın. En yararlı olanlar şunlardır:

| Komut                                                                                  | İşlevi                                                                      |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `/ask` · `/act` · `/dev` · `/plan`                                                     | Gönderimden önce modu değiştirir                                            |
| `/schedule [prompt]`                                                                   | Zamanlanmış bir görev oluşturur                                             |
| `/watch [--keep] [--secs <30-120>] [--long \| --short] <condition and action> [/beep]` | Mevcut sayfayı izler ve bir koşul sağlandığında işlem yapar                   |
| `/workflow` · `/workflow --save <name>`                                                | Kaydedilmiş iş akışlarını yönetir veya son başarılı çalıştırmayı derler                   |
| `/teach --start <name>` · `/teach --end`                                               | Gösterdiğiniz eylemlerden yeniden kullanılabilir bir iş akışı öğrenin                    |
| `/memory --add <text>`                                                                 | Bir kullanıcı tercihini kaydedin                                                      |
| `/screenshot [--full-page]`                                                            | Sekmeyi veya kaydırılabilir sayfanın tamamını yakalayın                                |
| `/record [--transcribe]`                                                               | Mevcut sekmeyi kaydedin; isteğe bağlı olarak dökümünü (transkript) saklayın                      |
| `/export [--traces \| --config]`                                                       | Sohbeti, araç zincirini veya Ayarlar anlık görüntüsünü indirin               |
| `/compact` · `/reset` · `/verbose`                                                     | Bağlamı sıkıştırın, sohbeti temizleyin, araç ayrıntılarını açıp kapatın                 |
| `/allow-api`                                                                           | Arayüz (UI) hata verdiğinde `fetch_url` işleminin durumu değiştirmesine izin veren, sohbet bazlı geçersiz kılma |

`/watch` komutu ilk kontrolü hemen yapar, ardından her 60 saniyede bir tekrar kontrol eder
(`--secs` parametresi 30–120 arası değerleri kabul eder). "Yeni bir commit (işleme) göründüğünde" gibi göreceli koşullar,
ilk kontrolde bir temel durum (baseline) oluşturur; `--keep` izleme işlemini sürdürür ve
aynı kararlı olay anahtarı için tekrarlanan uyarıları bastırır.

`/dangerously-skip-permissions` ve çalıştırma-yakalama (run-capture)
sonekleri dahil olmak üzere tam referans: [slash komutları](../slash-commands.md).

## Klavye Kısayolları

Chrome yan panel kısayolları, WebBrain yan paneli odaklanmış durumdayken çalışır.

| Kısayol                         | İşlevi                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `Ctrl+/` veya `Cmd+/`           | Giriş alanına odaklan                                                        |
| `Ctrl+Shift+A` veya `Cmd+Shift+A` | Mesajı `/ask` ile başlat                                                         |
| `Ctrl+Shift+X` veya `Cmd+Shift+X` | Mesajı `/act` ile başlat                                                       |
| `Ctrl+Shift+D` veya `Cmd+Shift+D` | Mesajı `/dev` ile başlat                                                  |
| `Escape`                        | Yalnızca slash komutu otomatik tamamlama listesini kapatmıyorsa, aktif çalıştırmayı durdur |
| `Escape` (iki kez)              | WebBrain veya tarayıcı sayfalarındaki aktif kaydı durdur                     |

## Dokümantasyon

| | |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [Mimari](../architecture.md)                                                                                           | Sistem genel bakışı, işlem akışı, alt sistemler          |
| [Ajan araçları](../agent-tools.md)                                                                                     | Katmanlar, modlar ve tam araç matrisi                    |
| [Eğik çizgi komutları](../slash-commands.md)                                                                           | Tüm komutlar ve parametreler                             |
| [Sağlayıcılar ve modeller](../providers-and-models.md)                                                                  | Tüm sağlayıcı kartları, yerel kurulum, katmanlar         |
| [Yetenekler](../skills.md)                                                                                             | Dahili yetenekler, içe aktarma, yetenek araçları         |
| [Güvenlik modeli](../security-model.md)                                                                                | İzinler, kimlik bilgileri, güven sınırları               |
| [Cloud Bridge onayı](../cloud-bridge-browser-approval.md)                                                               | Tarayıcı kaydı ve arka uçlar için onay süreci            |
| [Prompt enjeksiyonuna karşı savunma](../prompt-injection-defense.md)                                                    | Savunma katmanları ve bilinen açıklar                    |
| [Gizlilik ve veri akışı](../privacy-and-data-flow.md)                                                                   | Tarayıcıdan çıkan ve çıkmayan veriler                    |
| [Erişilebilirlik ağacı ve referanslar](../accessibility-tree-and-refs.md)                                               | Sayfaların okunma ve hedeflenme biçimi                   |
| [Site bağdaştırıcıları](../site-adapters.md)| Site bazlı rehberlik ve sürümlü iş akışı sözleşmeleri       |
| [Dışa aktarma ve iş akışı formatları](../export-and-workflow-formats.md)                                                       | `webbrain-config/1`, `webbrain-workflow/1`               |
| [Araç ekleme](../adding-a-tool.md) · [Yerelleştirme](../localization.md) · [Test senaryoları](../test-scenarios.md) | Katkıda bulunanlar için rehberler                                       |
| [Topluluk](../community.md)                                                                                           | Discord sunucusu rehberi: kanallar, roller, kurallar, sorun tırmandırma |

Ayrıca [中文](../zh-CN/) ve [Français](../fr/) dillerinde de mevcuttur.

## Topluluk

WebBrain ile ilgili her konuda —yardım, yerel ve bulut model kurulumları, site
adaptörleri, paylaşımlar ve katkıda bulunanların koordinasyonu—
[WebBrain Discord](https://discord.gg/cgC325ssfw) sunucusunda sohbet edin.
Sunucu yapısı için [topluluk](../community.md) sayfasına; kanal, rol ve
karşılama ekranı yapılandırması içinse [discord-setup](../discord-setup.md)
sayfasına bakın. Hata bildirimleri ve özellik istekleri Discord'da değil,
[GitHub issues](https://github.com/webbrain-one/webbrain/issues) kısmında
yapılmalıdır.

## Depo yapısı

```
src/chrome/     Manifest V3 derlemesi — service worker, chrome.scripting, sidePanel
src/firefox/    Manifest V2 derlemesi — background page, executeScript, sidebar_action
docs/           Tasarım ve referans belgeleri (en, zh-CN, fr)
integrations/mcp-server/     MCP sunucusu — Claude Code, Codex ve Cursor'dan tarayıcı görevlerini devralma
integrations/lmstudio-plugin/  Bağımsız LM Studio eklentisi olarak web araçları + tarayıcı görevlerini devralma
web/            Tanıtım sitesi ve dokümantasyon sitesi
test/           Node test paketi, LLM senaryo kıyaslamaları, güvenlik veri setleri
```

Ajan kodunun neredeyse tamamı her iki derleme arasında ortaktır.
Farklılaştıkları noktalar için [mimari](../architecture.md#chrome-vs-firefox-key-differences)
bölümüne bakın.

## Tarayıcı eşdeğerliği

Firefox derlemesi ajanın kendisinde Chrome ile aynıdır; farklar tarayıcı
taşıma katmanındadır (CDP yok). Güvenilir (trusted) girdi, isteğe bağlı
[Firefox BiDi companion](../../src/firefox-companion/README.md) ile sağlanır. Güncel
ve tam karşılaştırma: **[Firefox eşdeğerliği](../firefox-parity.md)**.

## Katkıda bulunma

[CONTRIBUTING.md](../CONTRIBUTING.md) dosyasına bakın. Bir araç eklemek için [adding a tool](../adding-a-tool.md) bölümündeki kontrol listesini izleyin. Bir sağlayıcı (provider) eklemek için `BaseLLMProvider` sınıfından türetme yapın, `chat()` (ve isteğe bağlı olarak `chatStream()`) metodunu uygulayın ve bunu `providers/manager.js` içinde kaydedin; bu değişiklikleri hem `src/chrome/` hem de `src/firefox/` dizinlerine yansıtmayı unutmayın. Tüm sağlayıcılar `{ content, toolCalls, usage }` yapısına göre normalleştirilir; ayrıntılar için [providers and models](../providers-and-models.md#adding-a-provider) bölümüne bakabilirsiniz.

Yakın zamandaki değişiklikler [CHANGELOG.md](../../CHANGELOG.md) dosyasında yer almaktadır.

## MCP sunucusu

DeepSeek Harness masaüstü uygulamasında **Plugins → Installed → Add plugin** yolunu izleyin. **Package name or address** alanına `@webbrain/dsh-local@0.1.0` yazın, **Install** düğmesine, kurulum bitince de **Enable now** düğmesine tıklayın. CLI kullanıyorsanız eklentiyi `web` profiline şu komutla kurabilirsiniz.

```bash
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

WebBrain uzantısında **Ayarlar → Köprü → DeepSeek Harness** seçeneğine tıklayın. Ekrandaki adımlarla tarayıcıyı eşleştirin ve Harness sohbetinde `mcp__webbrain__webbrain_connection` aracını çağırmasını isteyin. [DeepSeek Harness kurulum rehberi](https://www.webbrain.one/docs/tr/mcp/#deepseek-harness)

Bir kodlama aracısının *sizin* tarayıcınızı kullanmasını sağlayın. Claude Code, Codex, Cursor ve OpenClaw; halihazırda oturum açmış olduğunuz (çerezlerin mevcut olduğu ve SSO işlemlerinin tamamlandığı) bir oturumda çalışan WebBrain'e görev devredebilir. Başsız (headless) bir çerçeve (framework) oturum kapalı şekilde başlar ve ilk giriş engelinde takılır; bu sistemde ise böyle bir sorun yaşanmaz.

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

Claude Code, bir MCP oturumu başlattığında sunucuyu otomatik olarak çalıştırır.
Bunun yerine sunucuyu kendiniz başlatmak isterseniz, aşağıdaki komutu çalıştırın ve ilgili terminali
açık bırakın (durdurmak için `Ctrl+C` tuşlarına basın):

```bash
npx -y @webbrain/mcp-server
```

**WebBrain → Ayarlar → Köprü** bölümünde **Claude Code**, **Cursor**, **OpenCode** veya **DeepSeek Harness** seçeneğine tıklayarak o istemcinin kurulum adımlarını görebilirsiniz. Diğer yerel istemciler için **MCP**’yi seçin. Bu seçeneklerin tümü `ws://127.0.0.1:17374/extension` adresini kullanır. İstemci sunucuyu başlattıktan sonra `npx -y @webbrain/mcp-server@0.1.2 pairing-key` komutunun gösterdiği anahtarı **Eşleştirme anahtarı** alanına yapıştırıp **Kaydet & bağlantıyı sına** düğmesine tıklayın. Sunucu, anahtarı göndermeden yeni bir sınama üzerinde HMAC ile anahtara sahip olduğunu kanıtlayan bağlantılara güvenir. LM Studio eklentisi de `~/.webbrain/bridge-key` dosyasını kullanır. Sunucuyu yükseltmeden önce uzantıyı güncelleyin; Pairing key alanı olmayan sürümler eşleşemez.
Chromium tabanlı tarayıcılarda köprü, uzantının ekran dışı belgesi (off-screen document) üzerinden çalışır.
Firefox ise bunu arka plan sayfasında barındırır ve yapılandırma yine aynı
**Settings → Bridge** sekmesi altından yapılır (gerçek bir Firefox kurulumunda
MCP sunucusu ile henüz doğrulanmamıştır). Komut göndermeden önce her bir tarayıcıyı
onaylaması gereken bir arka uç (backend), [Cloud Bridge tarayıcı onayı](../cloud-bridge-browser-approval.md)
bölümünde açıklanan "opt-in" (kullanıcı onaylı) token el sıkışma yöntemini kullanabilir.

Ayarlar kısmında **Connection error: WebSocket error** (Bağlantı hatası: WebSocket hatası)
uyarısı alıyorsanız, yapılandırılan URL'yi dinleyen bir süreç (listener) yok demektir.
MCP sunucusunu başlatın, URL'nin `17374` numaralı portu kullandığından emin olun
ve sunucu sürecini çalışır durumda bırakın. Dinleyici kontrolü ve diğer köprü portları
hakkında bilgi için [`mcp-server` sorun giderme kılavuzuna](../../integrations/mcp-server/README.md#troubleshooting) bakın.

```
webbrain_run(task: "Stripe panosunu aç ve geçen haftaki başarısız
ödemeleri tutarları ve müşteri e-postalarıyla birlikte listele", mode: "ask")
```

Çağıran tarafın düz metin bir özet yerine öngörülebilir ve yapılandırılmış bir çıktıya
ihtiyaç duyduğu durumlarda, JSON Şeması (JSON Schema) ile birlikte `webbrain_extract` kullanın. Sunucu görev düzeyinde altı araç sunar: çalıştırma (run), yapılandırılmış veri çıkarma (structured extraction), durum (status), açıklama talebine yanıt (clarification response), iptal (abort) ve bağlantı tanılaması (connection diagnostics).

`mode='ask'` modu salt okunurdur. `mode='act'` modu ise tıklama ve yazma işlemlerini gerçekleştirebilir; ancak bu işlemler, bir insanın karşılaştığı tarayıcı içi onay istemlerine tabidir. Sunucu, yaklaşık 50 adet düşük seviyeli tarayıcı ilkel komutu (primitive) yerine görev devretme (delegation) yeteneği sunar; WebBrain'in izin denetim mekanizması (permission gate) ajan döngüsü içinde yer aldığından, bir soket üzerinden doğrudan ilkel komut erişimi sağlamak bu denetim mekanizmasının altında kalır ve onu devre dışı bırakırdı. Ayrıntılar [`integrations/mcp-server/`](../../integrations/mcp-server/) dizinindedir.

Eksiksiz istemci kurulumu, araç argümanları, çalıştırma yaşam döngüsü, yapılandırılmış çıktı örnekleri, güvenlik sınırları ve sorun giderme kılavuzu [`web/docs/mcp/`](../../web/docs/mcp/) adresinde yer almaktadır.

> Uzantı, aynı anda **tek bir** köprü soketi (bridge socket) tutar: WebBrain Cloud (17373),
> MCP sunucusu (17374) veya LM Studio eklentisi (17375). Hedefi **Ayarlar → Köprü**
> bölümünden seçebilirsiniz. Başka bir MCP istemcisini başlatmadan önce 17374 portunu kullanan istemciyi kapatın.

## LM Studio eklentisi

[`webbrain/web-tools`](https://lmstudio.ai/webbrain/web-tools) adresinde bulunan bağımsız bir
[LM Studio](https://lmstudio.ai) eklentisi:

```bash
lms clone webbrain/web-tools
```

`fetch_url` ve `research_url` saf Node HTTP kullanır; tarayıcı gerektirmezler ancak çerez, oturum veya JavaScript desteği de sunmazlar. Bir Chromium tarayıcısında uzantı yüklüyken, `browser_task` işlemi gerçek ve oturum açılmış tarayıcınıza bir görev devri ekler; böylece standart HTTP'nin erişemediği, kimlik doğrulaması gerektiren ve istemci tarafında oluşturulan (client-rendered) sayfalara ulaşılabilir. Uzantı bağlı olmadığında işlem yapılabilir bir mesajla geri bildirim verilir ve HTTP araçları Firefox üzerinde çalışmaya devam eder.

Kaynak: [`integrations/lmstudio-plugin/`](../../integrations/lmstudio-plugin/).

## Sponsorlar

<p align="center">
  <a href="https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor" target="_blank" title="Web kazıma ve yapay zeka ajanlarına güç veren etik kaynaklı konut proxy altyapısı">
    <img src="../../assets/sponsors/byteful.png" alt="Byteful" width="224">
  </a>
  <a href="https://www.swiftproxy.net/?ref=webbrain" target="_blank">
    <img src="../../assets/sponsors/swiftproxy.png" alt="Swiftproxy" width="224">
  </a>
</p>

<a href="https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor" target="_blank">Byteful</a>; etik konut, mobil, ISP ve veri merkezi proxy'lerinin yanı sıra web kazıma ve yapay zeka otomasyon araçları sunar. <b>WEBBRAIN10</b> kodunu kullanın: konut proxy'lerinde %10 indirim.

<p align="center"><sub><i>Ürününüzün burada yer almasını ister misiniz? Sponsorluk fırsatları için <a href="mailto:esokullu@gmail.com">esokullu@gmail.com</a> adresine e-posta gönderin.</i></sub></p>

## Katkıda Bulunanlar

<a href="https://github.com/webbrain-one/webbrain/graphs/contributors">
<img src="https://contrib.rocks/image?repo=webbrain-one/webbrain" />
</a>

## Atıf

```bibtex
@software{webbrain2026,
author = {Sokullu, Emre},
title = {WebBrain: Web sayfalarıyla sohbet etmeye olanak tanıyan açık kaynaklı yapay zeka tarayıcı aracısı},
year = {2026},
publisher = {GitHub},
url = {https://github.com/webbrain-one/webbrain}
}
```

## Lisans

WebBrain, [GPL-3.0-or-later](../../LICENSE) lisansı altındadır;
çünkü dağıtılan tarayıcı uzantısı, GPL lisanslı Xapian/libzim WebAssembly çalışma zamanını
bünyesinde barındırır ve entegre eder.

[Emre Sokullu](https://emresokullu.com) ve [açık kaynak katkıcıları](https://github.com/webbrain-one/webbrain/graphs/contributors) tarafından ❤️ ile geliştirilmiştir.
