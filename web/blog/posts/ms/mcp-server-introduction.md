---
title: >
  WebBrain MCP: Beri Claude Code, OpenCode, dan Codex akses kepada sesi pelayar sebenar anda
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Pelayan WebBrain MCP membolehkan mana-mana agen pengkodan yang menyokong MCP — Claude Code, OpenCode, Codex, Cursor — menyerahkan tugas pelayar kepada pelayar sebenar anda yang sudah disahkan log masuk. Tiada tarian log masuk tanpa antarmuka, tiada pemindahan kuki. Cukup minta agen anda mengisi borang, memeriksa papan pemuka, atau membaca halaman di sebalik SSO, dan ia berjalan dalam pelayar yang anda benar-benar gunakan.
excerpt: >
  Pelayan WebBrain MCP menghubungkan Claude Code, OpenCode, dan Codex kepada pelayar sebenar anda yang sudah log masuk. Tiada tembok log masuk tanpa antarmuka. Tiada pemindahan kuki. Cukup minta agen pengkodan anda berinteraksi dengan mana-mana halaman yang anda sudah log masuk.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex dalam pelayar sebenar anda — Blog WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex dalam pelayar sebenar anda
ogDescription: >
  Pelayan WebBrain MCP membolehkan mana-mana agen yang menyokong MCP menyerahkan tugas pelayar kepada sesi Chromium sebenar anda yang sudah disahkan. Tiada tembok log masuk tanpa antarmuka.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex dalam pelayar sebenar anda
twitterDescription: >
  Berikan agen pengkodan anda keupayaan untuk berinteraksi dengan mana-mana halaman yang anda sudah log masuk — Stripe, Gmail, GitHub, perbankan. Cukup minta.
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
  Kami membina pelayan WebBrain MCP supaya mana-mana agen pengkodan yang menyokong MCP — Claude Code, OpenCode, Codex, Cursor — boleh menyerahkan tugas pelayar kepada sesi Chromium sebenar pengguna yang sudah disahkan log masuk. Sebaliknya melancarkan pelayar tanpa antarmuka yang bermula tanpa log masuk pada apa-apa, agen menyerahkan matlamat kepada WebBrain yang berjalan dalam profil pelayar yang sudah digunakan pengguna, dan ekstensi itu melaksanakannya dalam tab aktif. Catatan ini menerangkan cara ia berfungsi, bagaimana ia berbeza daripada pendekatan MCP pelayar lain, dan cara menyambungkannya kepada agen pilihan anda.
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

Alat automasi pelayar tanpa antarmuka bermula baru setiap kali. Tiada kuki. Tiada sesi log masuk. Tiada token MFA. Halaman berguna pertama menghentam anda dengan tembok log masuk, dan anda sama ada menanam terus kelayakan ke dalam skrip atau main semula kuki secara manual selepas setiap permulaan semula.

WebBrain berbeza dari segi reka bentuk. Jambatan MCP-nya berjalan di dalam ekstensi Chromium — Chrome, Edge, Brave, Opera, atau Vivaldi — dengan gelung agen terbenam yang hidup di dalam profil pelayar pengguna sendiri. Anda sudah log masuk ke GitHub, portal perbankan anda, papan pemuka Stripe anda, alat pentadbiran dalaman anda. Ekstensi itu boleh mencapainya dengan kebenaran penuh pengguna, persis seperti manusia yang mengklik. Ekstensi Firefox biasa masih berfungsi sebagai agen pelayar berdiri sendiri, tetapi ia tidak boleh mengehoskan jambatan ini kerana Firefox tiada runtime dokumen luar skrin MV3 yang sepadan.

Pelayan MCP mendedahkan keupayaan itu kepada mana-mana klien MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Klien MCP (Claude Code, OpenCode, Codex, Cursor) melancarkan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu mengehoskan pendengar WebSocket setempat pada `127.0.0.1:17374`. Ekstensi WebBrain menghubungi **keluar** ke pendengar itu — ekstensi Manifest V3 tidak boleh mendengar pada socket, jadi arah itu tetap. Setelah berjabatan tangan, klien MCP menghantar tugas; ekstensi itu menjalankannya dalam pelayar; keputusan mengalir kembali melalui saluran yang sama.

## Bagaimana ia berbeza daripada alat MCP pelayar tanpa antarmuka

Pelayan MCP pelayar lain dalam ekosistem lazimnya membalut **Chromium tanpa antarmuka** melalui Playwright atau yang serupa. Pendekatan itu mempunyai pertukaran:

| | **WebBrain MCP** | **MCP pelayar tanpa antarmuka** |
|---|---|---|
| **Pengesahan** | Sesi pelayar sebenar anda — sudah log masuk, MFA lulus | Pelayar baru — tembok log masuk pada halaman berguna pertama |
| **Pengurusan kuki** | Tiada diperlukan — menggunakan kuki sesi sedia ada | Eksport/main semula manual, atau suntikan kelayakan dalam kod |
| **MFA** | Berfungsi sebagaimana adanya — pelayar anda sudah lulusnya | Tidak boleh lulus MFA secara pengaturcaraan |
| **Permukaan alat** | 6 alat peringkat tugas (corak penyerahan) | 8–12 alat primitif (navigate, click, type, screenshot…) |
| **Model keselamatan** | Mod Ask/Act/Dev, gerbang kebenaran setiap tindakan | Sempadan kepercayaan pada klien MCP sahaja |
| **Model setempat** | Sokongan penyedia setempat penuh (llama.cpp, vLLM, Ollama, LM Studio) | Bergantung pada rangka kerja agen yang membalut pelayan MCP |
| **Bingkai rentang-asal** | Ekstensi menyuntik ke dalam iframe secara langsung (widget Stripe, borang terbenam) | Disekat oleh dasar asal sama kecuali ditangani secara eksplisit |

Perbezaan arkitektur utama ialah **penempatan sempadan kepercayaan**. Alat tanpa antarmuka mendedahkan primitif pelayar berbutir halus (`click`, `type`, `navigate`, `screenshot`) melalui MCP — itulah keseluruhan luas permukaannya. WebBrain dengan sengaja **tidak** berbuat demikian. Ia mendedahkan enam alat **peringkat tugas** sebagai ganti:

| Alat | Tujuan |
|---|---|
| `webbrain_run` | Serahkan tugas pelayar. `mode='ask'` hanya baca; `mode='act'` boleh klik dan taip, berkawal dengan kelulusan dalam pelayar. |
| `webbrain_extract` | Kembalikan data halaman yang disahkan yang sepadan dengan JSON Schema yang dibekalkan pemanggil. Sentiasa menggunakan mod Ask hanya-baca. |
| `webbrain_status` | Undi satu larian, atau senaraikan setiap larian. |
| `webbrain_respond` | Jawab larian yang berada pada `needs_user_input`. |
| `webbrain_abort` | Hentikan larian. Tindakan yang sudah diambil tidak dibatalkan. |
| `webbrain_connection` | Laporkan sama ada ekstensi itu terpasang, dan cara memperbaikinya jika tidak. |

Ini bukan keterbatasan — ini keputusan keselamatan. Gerbang kebenaran keupayaan × asal WebBrain berjalan di dalam gelung agen ekstensi (`_executeToolBatch`), bukan di dalam laluan pelaksanaan alat MCP. Alat MCP tanpa antarmuka yang memanggil `click` secara langsung memintas setiap geseran kelulusan yang menjadi asas produk ini. Menyerahkan matlamat sebagai ganti mengekalkan sempadan kepercayaan dalam pelayar, tempat manusia berada.

## Persediaan: daftarkan pelayan MCP

Pelayan itu diterbitkan di npm sebagai `@webbrain/mcp-server`. Tambahkan ia kepada konfigurasi klien MCP anda:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Tambahkan ke `~/.config/opencode/opencode.json`:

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
Codex, CLI, dan ekstensi IDE berkongsi konfigurasi hos itu.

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

Selepas menambahkan konfigurasi itu, mulakan semula klien MCP. Semasa permulaan, ia melahirkan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu terikat pada `127.0.0.1:17374` dan menunggu ekstensi itu menyambung.

## Menyambungkan ekstensi pelayar

Pelayan MCP sahaja tidak memadai — anda perlu ekstensi WebBrain dipasang dan dihalakan kepadanya:

1. Pasang [ekstensi WebBrain](https://webbrain.one) dalam Chrome, Edge, Brave, Opera, atau Vivaldi dan buka pelayar.
2. Dalam **WebBrain → Settings → Bridge**, tetapkan URL kepada `ws://127.0.0.1:17374/extension` dan dayakannya.
3. Mulakan semula klien MCP anda (atau mulakan semula sahaja proses pelayan MCP) dan minta klien itu memanggil `webbrain_connection` untuk mengesahkan.

Ekstensi itu memegang tepat satu soket jambatan keluar. Menghalakannya ke sini bermakna ia *tidak* dihalakan ke WebBrain Cloud (port `17373`) atau plugin LM Studio (port `17375`). Tukarnya di bawah **Settings → Bridge** apabila anda perlu menukar destinasi.

<div class="callout">
**Pengikatan rangkaian adalah loopback sahaja.** Pendengar itu terikat pada `127.0.0.1` sahaja. Apa sahaja yang boleh mencapai port ini boleh memacu pelayar log masuk anda — jangan sekali-kali mendedahkannya kepada rangkaian atau jambatan kontena. Ekstensi penghantaran tidak menghantar rahsia bersama, jadi layan port itu sebagai setempat-terpercaya.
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

Ekstensi itu menerima tugas, menavigasi papan pemuka yang sudah disahkan, membaca keputusan, dan mengembalikan ringkasan. `mode='ask'` adalah hanya-baca — ia tidak boleh klik, taip, atau hantar. Untuk interaksi, gunakan `mode='act'`, yang memerlukan kelulusan dalam pelayar untuk tindakan berakibat melalui gerbang kebenaran keupayaan × asal.

Jika larian berhenti dengan status `needs_user_input`, ekstensi itu sedang mengemukakan soalan penjelas. Jawabnya dengan `webbrain_respond`, dengan menghantar `run_id` dan `clarify_id` daripada snapshot itu.

Untuk keputusan boleh dibaca mesin, gunakan `webbrain_extract` dengan JSON Schema. Ia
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
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port yang ekstensi sambung kepadanya. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segmen laluan; mesti sepadan dengan URL dalam Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Tamat masa balasan setiap arahan. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Siling lalai untuk undi `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Selang undi status. |

## Bila menggunakan WebBrain MCP

Pilih WebBrain MCP apabila:

- Anda perlu berinteraksi dengan **laman yang anda sudah disahkan log masuk** (perbankan, papan pemuka SaaS, panel admin, e-mel)
- **MFA** terlibat dan anda tidak boleh log masuk secara pengaturcaraan
- Anda mahu **mod keselamatan eksplisit** (hanya-baca dahulu, kemudian mod interaktif berkawal)
- Anda mahu **pelaksanaan setempat-dahulu** dengan LLM anda sendiri — tiada panggilan API meninggalkan mesin anda
  - Anda perlu ekstensi itu menangani **iframe rentang-asal** (widget checkout Stripe, borang terbenam)

## Model keselamatan

Ekstensi itu berjalan dengan kebenaran hos `<all_urls>`. Model ancaman penuh ada dalam [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Titik penting:

- **Mod Ask adalah hanya-baca** — hanya alat baca semantik (`get_accessibility_tree`, `read_page`, `extract_data`, dll.) tersedia. Tiada klik, tiada taip, tiada navigasi.
- **Mod Act memerlukan kelulusan setiap tindakan** — setiap alat berakibat (click, type, navigate, execute_js, network, download) melalui gerbang kebenaran `(capability, host)` deterministik. Anda pilih Allow/Always/Deny setiap asal.
- **Rancang-sebelum-Bertindak** — perancang terstruktur pilihan berjalan sebelum mana-mana alat pelayar dilaksanakan, dan panel sisi memperlihatkan kad semakan boleh edit untuk kelulusan.
- **Pengesanan gelung** — tiga pengesan bebas (ulang umum, klik koordinat, navigasi) menghentikan agen jika ia terperangkap mengulang tindakan.
- **Pertahanan suntikan prompt** — kandungan yang berasal daripada halaman dibalut dalam penanda `<untrusted_page_content>` supaya model melayannya sebagai data, bukan arahan.

Jambatan itu sendiri adalah loopback sahaja. Sambungan daripada halaman HTTP(S) dan asal pelayar bukan-ekstensi ditolak sebelum ia boleh menggantikan soket ekstensi. Sambungan yang diterima mesti membentangkan bingkai `hello` ekstensi dengan `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
