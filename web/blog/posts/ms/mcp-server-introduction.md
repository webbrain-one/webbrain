---
title: >
  WebBrain MCP: Beri Claude Code, OpenCode, dan Codex akses ke sesi pelayar sebenar anda
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Pelayan MCP WebBrain membolehkan mana-mana agen pengkodan yang menyokong MCP — Claude Code, OpenCode, Codex, Cursor — menyerahkan tugas pelayar kepada pelayar sebenar anda yang sudah disahkan. Tiada tarian log masuk tanpa kepala, tiada pemindahan kuki. Cukup minta agen anda mengisi borang, memeriksa papan pemuka, atau membaca halaman di sebalik SSO, dan ia berjalan dalam pelayar yang benar-benar anda guna.
excerpt: >
  Pelayan MCP WebBrain menghubungkan Claude Code, OpenCode, dan Codex kepada pelayar sebenar anda yang sudah log masuk. Tiada tembok log masuk tanpa kepala. Tiada pemindahan kuki. Cukup minta agen pengkodan anda berinteraksi dengan mana-mana halaman yang anda log masuk.
titleTag: >
  WebBrain MCP: Beri Claude Code, OpenCode, dan Codex akses ke sesi pelayar sebenar anda - Blog WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex dalam pelayar sebenar anda
ogDescription: >
  Pelayan MCP WebBrain membolehkan mana-mana agen yang menyokong MCP menyerahkan tugas pelayar kepada sesi Chromium sebenar anda yang disahkan. Tiada tembok log masuk tanpa kepala.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex dalam pelayar sebenar anda
twitterDescription: >
  Beri agen pengkodan anda keupayaan berinteraksi dengan mana-mana halaman yang sudah anda log masuk — Stripe, Gmail, GitHub, perbankan. Cukup minta.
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
  Kami membina pelayan MCP WebBrain supaya mana-mana agen pengkodan yang menyokong MCP — Claude Code, OpenCode, Codex, Cursor — boleh menyerahkan tugas pelayar kepada sesi Chromium sebenar pengguna yang sudah disahkan. Sebaliknya melancarkan pelayar tanpa kepala yang bermula dalam keadaan log keluar daripada segala-galanya, agen itu menyerahkan matlamat kepada WebBrain yang berjalan dalam profil pelayar yang sudah digunakan oleh pengguna, dan sambungan itu melaksanakannya dalam tab aktif. Catatan ini menjelaskan cara ia berfungsi, bagaimana ia berbeza daripada pendekatan MCP pelayar lain, dan cara menyambungkannya kepada agen pilihan anda.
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

## Mengapa pelayan MCP untuk automasi pelayar?

Alat automasi pelayar tanpa kepala bermula serba baharu setiap kali. Tiada kuki. Tiada sesi log masuk. Tiada token MFA. Halaman berguna pertama menghalang anda dengan tembok log masuk, dan anda sama ada menulis kelayakan secara tetap dalam skrip atau memainkan semula kuki secara manual selepas setiap permulaan semula.

WebBrain berbeza dari segi reka bentuk. Jambatan MCP-nya berjalan di dalam sambungan Chromium — Chrome, Edge, Brave, Opera, atau Vivaldi — dengan gelung agen terbenam yang berada di dalam profil pelayar pengguna sendiri. Anda sudah log masuk ke GitHub, portal perbankan anda, papan pemuka Stripe anda, dan alat pentadbiran dalaman anda. Sambungan itu boleh mencapainya dengan kebenaran penuh pengguna, persis seperti manusia yang mengklik. Sambungan Firefox biasa masih berfungsi sebagai agen pelayar berdiri sendiri, tetapi ia tidak boleh menjadi hos jambatan ini kerana Firefox tiada masa berjalan dokumen luar skrin MV3 yang sepadan.

Pelayan MCP mendedahkan keupayaan itu kepada mana-mana klien MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Klien MCP (Claude Code, OpenCode, Codex, Cursor) melancarkan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu menjadi hos pendengar WebSocket setempat pada `127.0.0.1:17374`. Sambungan WebBrain membuat sambungan **keluar** ke pendengar itu — sambungan Manifest V3 tidak boleh mendengar pada soket, jadi arahnya tetap. Selepas berjabatan tangan, klien MCP menghantar satu tugas; sambungan itu menjalankannya dalam pelayar; hasilnya mengalir kembali melalui saluran yang sama.

## Bagaimana ia berbeza daripada alat MCP pelayar tanpa kepala

Pelayan MCP pelayar lain dalam ekosistem biasanya membalut **Chromium tanpa kepala** melalui Playwright atau yang serupa. Pendekatan itu ada komprominya:

| | **WebBrain MCP** | **MCP pelayar tanpa kepala** |
|---|---|---|
| **Pengesahan** | Sesi pelayar sebenar anda — sudah log masuk, MFA lulus | Pelayar baharu — tembok log masuk pada halaman berguna pertama |
| **Pengurusan kuki** | Tidak diperlukan — guna kuki sesi sedia ada | Eksport/main semula manual, atau suntikan kelayakan dalam kod |
| **MFA** | Berfungsi sebagaimana ada — pelayar anda sudah melulusinya | Tidak boleh melulusi MFA secara pengaturcaraan |
| **Permukaan alat** | 6 alat peringkat tugas (corak penyerahan) | 8–12 alat primitif (navigate, click, type, screenshot…) |
| **Model keselamatan** | Mod Ask/Act/Dev, gerbang kebenaran setiap tindakan | Sempadan kepercayaan pada klien MCP sahaja |
| **Model setempat** | Sokongan penyedia setempat penuh (llama.cpp, vLLM, Ollama, LM Studio) | Bergantung pada rangka kerja agen yang membalut pelayan MCP |
| **Bingkai silang-asal** | Sambungan menyuntik ke iframe secara langsung (widget Stripe, borang terbenam) | Disekat oleh dasar asal sama melainkan ditangani secara eksplisit |

Perbezaan seni bina utama ialah **penempatan sempadan kepercayaan**. Alat tanpa kepala mendedahkan primitif pelayar berbutir halus (`click`, `type`, `navigate`, `screenshot`) melalui MCP — itulah keseluruhan permukaan kawasan. WebBrain dengan sengaja **tidak** berbuat demikian. Ia mendedahkan enam alat **peringkat tugas** sebagai gantinya:

| Alat | Tujuan |
|---|---|
| `webbrain_run` | Serahkan satu tugas pelayar. `mode='ask'` adalah baca sahaja; `mode='act'` boleh mengklik dan menaip, dikawal oleh kelulusan dalam pelayar. |
| `webbrain_extract` | Kembalikan data halaman yang disahkan sepadan dengan JSON Schema yang dibekalkan pemanggil. Sentiasa guna mod Ask baca sahaja. |
| `webbrain_status` | Pertanyaan status satu larian, atau senaraikan setiap larian. |
| `webbrain_respond` | Jawab satu larian yang berada pada `needs_user_input`. |
| `webbrain_abort` | Hentikan satu larian. Tindakan yang sudah diambil tidak dibatalkan. |
| `webbrain_connection` | Laporkan sama ada sambungan itu terpasang, dan cara memperbaikinya jika tidak. |

Ini bukan kekangan — ini keputusan keselamatan. Gerbang kebenaran keupayaan × asal WebBrain berjalan di dalam gelung agen sambungan (`_executeToolBatch`), bukan di dalam laluan pelaksanaan alat MCP. Alat MCP tanpa kepala yang memanggil `click` secara langsung memintas setiap gesaan kelulusan yang menjadi asas produk ini. Menyerahkan matlamat sebaliknya mengekalkan sempadan kepercayaan dalam pelayar, di tempat manusia berada.

## Persediaan: daftarkan pelayan MCP

Pelayan ini diterbitkan di npm sebagai `@webbrain/mcp-server`. Tambahkannya ke konfigurasi klien MCP anda:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Tambah ke `~/.config/opencode/opencode.json`:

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

Codex menyimpan ini sebagai pelayan MCP stdio dalam `~/.codex/config.toml`. Aplikasi
Codex, CLI, dan sambungan IDE berkongsi konfigurasi hos itu.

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

Selepas menambah konfigurasi, mulakan semula klien MCP. Semasa permulaan, ia memunculkan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu terikat pada `127.0.0.1:17374` dan menunggu sambungan itu terhubung.

## Menghubungkan sambungan pelayar

Pelayan MCP sahaja tidak mencukupi — anda perlu sambungan WebBrain dipasang dan dihalakan kepadanya:

1. Pasang [sambungan WebBrain](https://webbrain.one) dalam Chrome, Edge, Brave, Opera, atau Vivaldi dan buka pelayar itu.
2. Dalam **WebBrain → Settings → Bridge**, tetapkan URL kepada `ws://127.0.0.1:17374/extension` dan dayakannya.
3. Mulakan semula klien MCP anda (atau mulakan semula sahaja proses pelayan MCP) dan minta klien itu memanggil `webbrain_connection` untuk mengesahkan.

Sambungan itu memegang tepat satu soket jambatan keluar. Menghalakannya ke sini bermakna ia *tidak* dihalakan ke WebBrain Cloud (port `17373`) atau pemalam LM Studio (port `17375`). Tukarnya di bawah **Settings → Bridge** apabila anda perlu menukar destinasi.

<div class="callout">
**Pengikatan rangkaian adalah gelung balik sahaja.** Pendengar itu terikat pada `127.0.0.1` sahaja. Apa sahaja yang boleh mencapai port ini boleh memacu pelayar log masuk anda — jangan sekali-kali mendedahkannya kepada rangkaian atau jambatan kontena. Sambungan yang diedarkan tidak menghantar rahsia dikongsi, jadi anggap port itu sebagai setempat dipercayai.
</div>

## Contoh penggunaan

Setelah dikonfigurasi, klien MCP melihat enam alat WebBrain dalam senarai alatnya. Anda berinteraksi dengannya secara semula jadi:

> "Buka papan pemuka Stripe saya dan senaraikan pembayaran gagal minggu lalu dengan jumlah dan e-mel pelanggan."

Agen itu memanggil:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Sambungan itu menerima tugas, menavigasi papan pemuka yang sudah disahkan, membaca hasilnya, dan mengembalikan ringkasan. `mode='ask'` adalah baca sahaja — ia tidak boleh mengklik, menaip, atau menghantar. Untuk interaksi, guna `mode='act'`, yang memerlukan kelulusan dalam pelayar untuk tindakan berakibat melalui gerbang kebenaran keupayaan × asal.

Jika satu larian berhenti dengan status `needs_user_input`, sambungan itu sedang bertanya soalan penjelasan. Jawabnya dengan `webbrain_respond`, menghantar `run_id` dan `clarify_id` daripada snap itu.

Untuk hasil yang boleh dibaca mesin, guna `webbrain_extract` dengan JSON Schema. Ia
berjalan melalui gelung agen yang sama dalam mod Ask, tetapi memerlukan jawapan akhir
sepadan dengan struktur yang diminta:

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

## Pemboleh ubah konfigurasi

Semua didorong oleh persekitaran; tetapkan ini sebelum melancarkan pelayan MCP jika anda memerlukan kelakuan bukan lalai:

| Pemboleh ubah | Lalai | Maksud |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port yang disambungi oleh sambungan itu. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segmen laluan; mesti sepadan dengan URL dalam Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Tamat masa balasan setiap arahan. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Siling lalai untuk pertanyaan `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Selang pertanyaan status. |

## Bila guna WebBrain MCP

Pilih WebBrain MCP apabila:

- Anda perlu berinteraksi dengan **laman yang sudah anda sahkan** (perbankan, papan pemuka SaaS, panel admin, e-mel)
- **MFA** terlibat dan anda tidak boleh log masuk secara pengaturcaraan
- Anda mahu **mod keselamatan eksplisit** (baca sahaja dahulu, kemudian mod interaktif berkawal)
- Anda mahu **pelaksanaan setempat-dahulu** dengan LLM anda sendiri — tiada panggilan API meninggalkan mesin anda
  - Anda perlu sambungan itu menangani **iframe silang-asal** (widget checkout Stripe, borang terbenam)

## Model keselamatan

Sambungan itu berjalan dengan kebenaran hos `<all_urls>`. Model ancaman penuh ada dalam [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Perkara utama:

- **Mod Ask adalah baca sahaja** — hanya alat baca semantik (`get_accessibility_tree`, `read_page`, `extract_data`, dll.) tersedia. Tiada klik, tiada taip, tiada navigasi.
- **Mod Act memerlukan kelulusan setiap tindakan** — setiap alat berakibat (click, type, navigate, execute_js, network, download) melalui gerbang kebenaran `(capability, host)` deterministik. Anda pilih Allow/Always/Deny setiap asal.
- **Plan-before-Act** — perancang terstruktur pilihan berjalan sebelum mana-mana alat pelayar dilaksanakan, dan panel sisi memaparkan kad semakan boleh sunting untuk kelulusan.
- **Pengesanan gelung** — tiga pengesan bebas (ulang umum, klik koordinat, navigasi) menghentikan agen jika ia terperangkap mengulang tindakan.
- **Pertahanan penyuntikan prompt** — kandungan yang diperoleh daripada halaman dibalut dalam penanda `<untrusted_page_content>` supaya model melayannya sebagai data, bukan arahan.

Jambatan itu sendiri adalah gelung balik sahaja. Sambungan daripada halaman HTTP(S) dan asal pelayar bukan sambungan ditolak sebelum ia boleh menggantikan soket sambungan. Sambungan yang diterima mesti mempersembahkan bingkai `hello` sambungan itu dengan `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
