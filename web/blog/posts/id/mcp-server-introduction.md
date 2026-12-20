---
title: >
  WebBrain MCP: Beri Claude Code, OpenCode, dan Codex akses ke sesi browser asli Anda
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Server WebBrain MCP memungkinkan agen coding apa pun yang mendukung MCP — Claude Code, OpenCode, Codex, Cursor — mendelegasikan tugas browser ke browser Anda yang asli dan sudah terautentikasi. Tanpa tarian login headless, tanpa transfer cookie. Cukup minta agen Anda mengisi formulir, memeriksa dasbor, atau membaca halaman di balik SSO, dan itu berjalan di browser yang benar-benar Anda pakai.
excerpt: >
  Server WebBrain MCP menjembatani Claude Code, OpenCode, dan Codex ke browser Anda yang asli dan sudah masuk. Tidak ada tembok login headless. Tidak ada transfer cookie. Cukup minta agen coding Anda berinteraksi dengan halaman mana pun yang sudah Anda masuki.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex di browser asli Anda - Blog WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex di browser asli Anda
ogDescription: >
  Server WebBrain MCP memungkinkan agen mana pun yang mendukung MCP mendelegasikan tugas browser ke sesi Chromium Anda yang asli dan terautentikasi. Tidak ada tembok login headless.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex di browser asli Anda
twitterDescription: >
  Beri agen coding Anda kemampuan berinteraksi dengan halaman mana pun yang sudah Anda masuki — Stripe, Gmail, GitHub, perbankan. Cukup minta.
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
  Kami membangun server WebBrain MCP agar agen coding mana pun yang mendukung MCP — Claude Code, OpenCode, Codex, Cursor — dapat mendelegasikan tugas browser ke sesi Chromium pengguna yang asli dan sudah terautentikasi. Alih-alih menjalankan browser headless yang mulai dalam keadaan keluar dari segalanya, agen menyerahkan sebuah tujuan ke WebBrain yang berjalan di profil browser yang sudah dipakai pengguna, dan ekstensi melaksanakannya di tab aktif. Tulisan ini menjelaskan cara kerjanya, bedanya dengan pendekatan browser MCP lain, dan cara memasangnya ke agen pilihan Anda.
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

## Mengapa server MCP untuk otomasi browser?

Alat otomasi browser headless memulai dari nol setiap kali. Tanpa cookie. Tanpa sesi yang sudah masuk. Tanpa token MFA. Halaman pertama yang berguna langsung menabrak tembok login, dan Anda hanya bisa men-hardcode kredensial ke dalam skrip atau memutar ulang cookie secara manual setiap kali restart.

WebBrain berbeda sejak perancangannya. Jembatan MCP-nya berjalan di dalam ekstensi Chromium — Chrome, Edge, Brave, Opera, atau Vivaldi — dengan loop agen tertanam yang hidup di dalam profil browser pengguna sendiri. Anda sudah masuk ke GitHub, portal perbankan, dasbor Stripe, dan alat admin internal Anda. Ekstensi dapat menjangkaunya dengan izin penuh pengguna, persis seperti jika manusia yang mengklik. Ekstensi Firefox biasa tetap bekerja sebagai agen browser mandiri, tetapi tidak dapat menampung jembatan ini karena Firefox tidak punya runtime dokumen offscreen MV3 yang setara.

Server MCP membuka kapabilitas itu ke klien MCP mana pun:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Klien MCP (Claude Code, OpenCode, Codex, Cursor) menjalankan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu meng-host listener WebSocket lokal di `127.0.0.1:17374`. Ekstensi WebBrain menghubungi listener itu **keluar** — ekstensi Manifest V3 tidak bisa mendengarkan socket, sehingga arahnya tetap. Setelah handshake, klien MCP mengirim tugas; ekstensi menjalankannya di browser; hasilnya mengalir kembali melalui kanal yang sama.

## Bedanya dengan alat browser MCP headless

Server-server browser MCP lain di ekosistem umumnya membungkus **Chromium headless** melalui Playwright atau sejenisnya. Pendekatan itu punya konsekuensi:

| | **WebBrain MCP** | **Browser MCP headless** |
|---|---|---|
| **Autentikasi** | Sesi browser asli Anda — sudah masuk, MFA terlewati | Browser baru — tembok login di halaman pertama yang berguna |
| **Manajemen cookie** | Tidak perlu — memakai cookie sesi yang sudah ada | Ekspor/putar ulang manual, atau injeksi kredensial di kode |
| **MFA** | Berjalan apa adanya — browser Anda sudah melewatinya | Tidak bisa melewati MFA secara programatik |
| **Permukaan alat** | 6 alat setingkat tugas (pola delegasi) | 8–12 alat primitif (navigate, click, type, screenshot…) |
| **Model keamanan** | Mode Ask/Act/Dev, gerbang izin per aksi | Batas kepercayaan hanya di klien MCP |
| **Model lokal** | Dukungan penuh penyedia lokal (llama.cpp, vLLM, Ollama, LM Studio) | Tergantung kerangka agen yang membungkus server MCP |
| **Frame lintas origin** | Ekstensi menyuntik ke iframe secara langsung (widget Stripe, formulir tertanam) | Terblokir kebijakan same-origin kecuali ditangani secara eksplisit |

Perbedaan arsitektur kuncinya adalah **penempatan batas kepercayaan**. Alat headless mengekspos primitif browser yang granular (`click`, `type`, `navigate`, `screenshot`) melalui MCP — itulah seluruh permukaannya. WebBrain dengan sengaja **tidak** melakukannya. Ia mengekspos enam alat **setingkat tugas**:

| Alat | Fungsi |
|---|---|
| `webbrain_run` | Mendelegasikan tugas browser. `mode='ask'` hanya-baca; `mode='act'` bisa mengklik dan mengetik, digerbangi oleh persetujuan di dalam browser. |
| `webbrain_extract` | Mengembalikan data halaman terautentikasi yang cocok dengan JSON Schema dari pemanggil. Selalu memakai mode Ask hanya-baca. |
| `webbrain_status` | Polling sebuah run, atau menampilkan daftar semua run. |
| `webbrain_respond` | Menjawab run yang berhenti di `needs_user_input`. |
| `webbrain_abort` | Menghentikan run. Aksi yang sudah dilakukan tidak dibatalkan. |
| `webbrain_connection` | Melaporkan apakah ekstensi terhubung, dan cara memperbaikinya jika tidak. |

Ini bukan keterbatasan — ini keputusan keamanan. Gerbang izin kapabilitas × origin WebBrain berjalan di dalam loop agen ekstensi (`_executeToolBatch`), bukan di dalam jalur eksekusi alat MCP. Alat MCP headless yang memanggil `click` langsung melewati setiap prompt persetujuan yang menjadi fondasi produk ini. Mendelegasikan sebuah tujuan menjaga batas kepercayaan tetap di browser, tempat manusia berada.

## Setup: daftarkan server MCP

Server ini dipublikasikan di npm sebagai `@webbrain/mcp-server`. Tambahkan ke konfigurasi klien MCP Anda:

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

Codex menyimpan ini sebagai server MCP stdio di `~/.codex/config.toml`. Aplikasi
Codex, CLI, dan ekstensi IDE berbagi konfigurasi host tersebut.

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

Setelah menambah konfigurasi, restart klien MCP. Saat start, ia menjalankan `npx -y @webbrain/mcp-server` sebagai proses anak. Proses itu bind ke `127.0.0.1:17374` dan menunggu ekstensi terhubung.

## Menyambungkan ekstensi browser

Server MCP saja tidak cukup — Anda perlu ekstensi WebBrain terpasang dan diarahkan ke sana:

1. Pasang [ekstensi WebBrain](https://webbrain.one) di Chrome, Edge, Brave, Opera, atau Vivaldi dan buka browsernya.
2. Di **WebBrain → Settings → Bridge**, set URL ke `ws://127.0.0.1:17374/extension` dan aktifkan.
3. Restart klien MCP (atau cukup restart proses server MCP) dan minta klien memanggil `webbrain_connection` untuk memverifikasi.

Ekstensi memegang tepat satu soket jembatan keluar. Mengarahkannya ke sini berarti ia *tidak* diarahkan ke WebBrain Cloud (port `17373`) atau plugin LM Studio (port `17375`). Pindahkan di **Settings → Bridge** saat perlu mengubah tujuan.

<div class="callout">
**Binding jaringan hanya loopback.** Listener hanya bind ke `127.0.0.1`. Apa pun yang bisa menjangkau port ini bisa mengendalikan browser Anda yang sudah masuk — jangan pernah mengeksposnya ke jaringan atau jembatan container. Ekstensi bawaan tidak mengirim rahasia bersama, jadi perlakukan port ini sebagai terpercaya-lokal.
</div>

## Contoh penggunaan

Setelah dikonfigurasi, klien MCP melihat enam alat WebBrain di daftar alatnya. Anda berinteraksi secara alami:

> "Buka dasbor Stripe saya dan daftar pembayaran yang gagal minggu lalu beserta jumlahnya dan email pelanggan."

Agen memanggil:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Ekstensi menerima tugas, menavigasi dasbor yang sudah terautentikasi, membaca hasilnya, dan mengembalikan ringkasan. `mode='ask'` hanya-baca — tidak bisa mengklik, mengetik, atau mengirim. Untuk interaksi, gunakan `mode='act'`, yang membutuhkan persetujuan di dalam browser untuk aksi berdampak melalui gerbang izin kapabilitas × origin.

Jika sebuah run berhenti dengan status `needs_user_input`, ekstensi sedang mengajukan pertanyaan klarifikasi. Jawab dengan `webbrain_respond`, kirimkan `run_id` dan `clarify_id` dari snapshot.

Untuk hasil yang dapat dibaca mesin, gunakan `webbrain_extract` dengan JSON Schema. Ia
berjalan melalui loop agen yang sama dalam mode Ask, tetapi mensyaratkan jawaban akhir cocok dengan struktur yang diminta:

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

## Variabel konfigurasi

Semuanya lewat environment; set ini sebelum menjalankan server MCP jika Anda butuh perilaku non-default:

| Variabel | Default | Arti |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port yang dihubungi ekstensi. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segmen path; harus cocok dengan URL di Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Timeout balasan per perintah. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Batas default untuk polling `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Interval polling status. |

## Kapan memakai WebBrain MCP

Pilih WebBrain MCP ketika:

- Anda perlu berinteraksi dengan **situs yang sudah Anda autentikasi** (perbankan, dasbor SaaS, panel admin, email)
- **MFA** terlibat dan Anda tidak bisa login secara programatik
- Anda ingin **mode keamanan eksplisit** (hanya-baca dulu, lalu mode interaktif yang digerbangi)
- Anda ingin **eksekusi lokal-first** dengan LLM Anda sendiri — tidak ada panggilan API yang keluar dari mesin Anda
  - Anda perlu ekstensi menangani **iframe lintas origin** (widget checkout Stripe, formulir tertanam)

## Model keamanan

Ekstensi berjalan dengan izin host `<all_urls>`. Model ancaman lengkapnya ada di [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Poin-poin penting:

- **Mode Ask hanya-baca** — hanya alat baca semantik (`get_accessibility_tree`, `read_page`, `extract_data`, dll.) yang tersedia. Tidak ada klik, ketik, atau navigasi.
- **Mode Act membutuhkan persetujuan per aksi** — setiap alat berdampak (click, type, navigate, execute_js, network, download) melewati gerbang izin `(capability, host)` yang deterministik. Anda memilih Allow/Always/Deny per origin.
- **Plan-before-Act** — perencana terstruktur opsional berjalan sebelum alat browser apa pun dieksekusi, dan panel samping merender kartu tinjauan yang bisa diedit untuk persetujuan.
- **Deteksi loop** — tiga detektor independen (pengulangan umum, klik koordinat, navigasi) menghentikan agen jika ia terjebak mengulang aksi.
- **Pertahanan prompt injection** — konten dari halaman dibungkus penanda `<untrusted_page_content>` sehingga model memperlakukannya sebagai data, bukan instruksi.

Jembatan itu sendiri hanya loopback. Koneksi dari halaman HTTP(S) dan origin browser non-ekstensi ditolak sebelum mereka bisa menggantikan soket ekstensi. Koneksi yang diterima harus menyajikan frame `hello` milik ekstensi dengan `client: "webbrain-extension"`.

Tag: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
