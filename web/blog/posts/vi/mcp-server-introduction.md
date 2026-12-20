---
title: >
  WebBrain MCP: cho Claude Code, OpenCode và Codex quyền truy cập vào phiên trình duyệt thật của bạn
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Máy chủ MCP của WebBrain cho phép bất kỳ tác nhân lập trình nào hỗ trợ MCP — Claude Code, OpenCode, Codex, Cursor — ủy quyền tác vụ trình duyệt cho trình duyệt thật, đã đăng nhập của bạn. Không còn những màn đăng nhập headless, không chuyển cookie. Chỉ cần yêu cầu tác nhân điền biểu mẫu, kiểm tra bảng điều khiển hoặc đọc trang nằm sau SSO, và nó chạy ngay trong trình duyệt bạn vẫn dùng.
excerpt: >
  Máy chủ MCP của WebBrain cầu nối Claude Code, OpenCode và Codex tới trình duyệt thật, đã đăng nhập của bạn. Không có tường đăng nhập headless. Không chuyển cookie. Chỉ cần yêu cầu tác nhân lập trình tương tác với bất kỳ trang nào bạn đã đăng nhập.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex trong trình duyệt thật của bạn — Blog WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex trong trình duyệt thật của bạn
ogDescription: >
  Máy chủ MCP của WebBrain cho phép bất kỳ tác nhân nào hỗ trợ MCP ủy quyền tác vụ trình duyệt cho phiên Chromium thật, đã xác thực của bạn. Không có tường đăng nhập headless.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex trong trình duyệt thật của bạn
twitterDescription: >
  Trang bị cho tác nhân lập trình khả năng tương tác với bất kỳ trang nào bạn đã đăng nhập — Stripe, Gmail, GitHub, ngân hàng. Chỉ cần yêu cầu.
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
  Chúng tôi xây dựng máy chủ MCP của WebBrain để bất kỳ tác nhân lập trình nào hỗ trợ MCP — Claude Code, OpenCode, Codex, Cursor — có thể ủy quyền các tác vụ trình duyệt cho phiên Chromium thật, đã xác thực của người dùng. Thay vì khởi động một trình duyệt headless bắt đầu trong trạng thái chưa đăng nhập gì cả, tác nhân giao mục tiêu cho WebBrain đang chạy trong hồ sơ trình duyệt người dùng đã dùng, và tiện ích mở rộng thực hiện nó trong tab đang hoạt động. Bài viết này giải thích cách hoạt động, điểm khác biệt so với các cách tiếp cận MCP trình duyệt khác, và cách kết nối nó với tác nhân bạn chọn.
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

## Vì sao cần máy chủ MCP cho tự động hóa trình duyệt?

Công cụ tự động hóa trình duyệt headless bắt đầu lại từ đầu mỗi lần. Không cookie. Không phiên đăng nhập. Không token MFA. Trang hữu ích đầu tiên chặn bạn bằng tường đăng nhập, và bạn hoặc là hardcode thông tin đăng nhập vào script hoặc là phát lại cookie thủ công sau mỗi lần khởi động lại.

WebBrain khác ngay từ thiết kế. Cầu nối MCP của nó chạy bên trong tiện ích mở rộng Chromium — Chrome, Edge, Brave, Opera hoặc Vivaldi — với vòng lặp tác nhân nhúng sống ngay trong hồ sơ trình duyệt của chính người dùng. Bạn đã đăng nhập GitHub, cổng ngân hàng, bảng điều khiển Stripe, các công cụ quản trị nội bộ. Tiện ích mở rộng truy cập chúng với toàn bộ quyền của người dùng, đúng như khi con người bấm chuột. Tiện ích Firefox thông thường vẫn hoạt động như một tác nhân trình duyệt độc lập, nhưng không thể chạy cầu nối này vì Firefox không có runtime offscreen-document MV3 tương ứng.

Máy chủ MCP phơi bày khả năng đó cho bất kỳ máy khách MCP nào:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Máy khách MCP (Claude Code, OpenCode, Codex, Cursor) khởi động `npx -y @webbrain/mcp-server` như một tiến trình con. Tiến trình đó chạy một listener WebSocket cục bộ trên `127.0.0.1:17374`. Tiện ích WebBrain gọi **ra ngoài** tới listener đó — tiện ích Manifest V3 không thể listen trên socket, nên hướng này là cố định. Sau khi bắt tay, máy khách MCP gửi một tác vụ; tiện ích chạy nó trong trình duyệt; kết quả chảy ngược qua cùng kênh.

## Khác gì so với công cụ MCP trình duyệt headless

Các máy chủ MCP trình duyệt khác trong hệ sinh thái thường bọc **Chromium headless** qua Playwright hoặc tương tự. Cách tiếp cận đó có những đánh đổi:

| | **WebBrain MCP** | **MCP trình duyệt headless** |
|---|---|---|
| **Xác thực** | Phiên trình duyệt thật của bạn — đã đăng nhập, đã qua MFA | Trình duyệt mới — tường đăng nhập ở trang hữu ích đầu tiên |
| **Quản lý cookie** | Không cần — dùng cookie phiên hiện có | Xuất/phát lại thủ công, hoặc bơm thông tin đăng nhập trong code |
| **MFA** | Hoạt động nguyên trạng — trình duyệt của bạn đã qua | Không thể qua MFA bằng lập trình |
| **Bề mặt công cụ** | 6 công cụ cấp tác vụ (mẫu ủy quyền) | 8–12 công cụ nguyên thủy (navigate, click, type, screenshot…) |
| **Mô hình an toàn** | Chế độ Ask/Act/Dev, cổng quyền theo từng hành động | Ranh giới tin cậy chỉ nằm ở máy khách MCP |
| **Mô hình cục bộ** | Hỗ trợ đầy đủ nhà cung cấp cục bộ (llama.cpp, vLLM, Ollama, LM Studio) | Phụ thuộc vào framework tác nhân bọc máy chủ MCP |
| **Frame cross-origin** | Tiện ích chèn trực tiếp vào iframe (widget Stripe, biểu mẫu nhúng) | Bị chặn bởi same-origin policy trừ khi xử lý tường minh |

Điểm khác biệt kiến trúc then chốt là **vị trí ranh giới tin cậy**. Công cụ headless phơi bày các nguyên tử trình duyệt hạt mịn (`click`, `type`, `navigate`, `screenshot`) qua MCP — đó là toàn bộ bề mặt. WebBrain cố ý **không** làm vậy. Nó phơi bày sáu công cụ **cấp tác vụ**:

| Công cụ | Mục đích |
|---|---|
| `webbrain_run` | Ủy quyền một tác vụ trình duyệt. `mode='ask'` chỉ đọc; `mode='act'` có thể bấm và gõ, bị chặn bởi phê duyệt trong trình duyệt. |
| `webbrain_extract` | Trả về dữ liệu trang đã xác thực khớp với JSON Schema do bên gọi cung cấp. Luôn dùng chế độ Ask chỉ đọc. |
| `webbrain_status` | Thăm dò (poll) một lượt chạy, hoặc liệt kê mọi lượt chạy. |
| `webbrain_respond` | Trả lời một lượt chạy đang ở trạng thái `needs_user_input`. |
| `webbrain_abort` | Dừng một lượt chạy. Các hành động đã thực hiện không được hoàn tác. |
| `webbrain_connection` | Báo cáo tiện ích đã kết nối hay chưa, và cách sửa nếu chưa. |

Đây không phải hạn chế — đây là quyết định an toàn. Cổng quyền capability × origin của WebBrain chạy bên trong vòng lặp tác nhân của tiện ích (`_executeToolBatch`), không nằm trong đường dẫn thực thi công cụ MCP. Một công cụ MCP headless gọi thẳng `click` sẽ bỏ qua mọi lời nhắc phê duyệt mà sản phẩm được xây dựng trên đó. Ủy quyền mục tiêu thay vào đó giữ ranh giới tin cậy trong trình duyệt, nơi con người đang ở.

## Thiết lập: đăng ký máy chủ MCP

Máy chủ được xuất bản trên npm với tên `@webbrain/mcp-server`. Thêm nó vào cấu hình máy khách MCP của bạn:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Thêm vào `~/.config/opencode/opencode.json`:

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

Codex lưu cấu hình này dưới dạng máy chủ MCP stdio trong `~/.codex/config.toml`. Ứng
dụng, CLI và tiện ích IDE của Codex chia sẻ cấu hình host đó.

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

Sau khi thêm cấu hình, khởi động lại máy khách MCP. Khi khởi động, nó spawn `npx -y @webbrain/mcp-server` thành tiến trình con. Tiến trình đó bind vào `127.0.0.1:17374` và chờ tiện ích kết nối.

## Kết nối tiện ích mở rộng trình duyệt

Chỉ máy chủ MCP là chưa đủ — bạn cần cài tiện ích WebBrain và trỏ nó tới máy chủ:

1. Cài [tiện ích WebBrain](https://webbrain.one) trên Chrome, Edge, Brave, Opera hoặc Vivaldi và mở trình duyệt.
2. Trong **WebBrain → Settings → Bridge**, đặt URL thành `ws://127.0.0.1:17374/extension` và bật nó.
3. Khởi động lại máy khách MCP (hoặc chỉ khởi động lại tiến trình máy chủ MCP) và yêu cầu máy khách gọi `webbrain_connection` để xác minh.

Tiện ích giữ đúng một socket cầu nối hướng ra ngoài. Trỏ nó tới đây nghĩa là nó *không* trỏ tới WebBrain Cloud (cổng `17373`) hay plugin LM Studio (cổng `17375`). Chuyển nó trong **Settings → Bridge** khi bạn cần đổi đích.

<div class="callout">
**Liên kết mạng chỉ là loopback.** Listener chỉ bind trên `127.0.0.1`. Bất cứ thứ gì tiếp cận được cổng này đều có thể điều khiển trình duyệt đã đăng nhập của bạn — đừng bao giờ phơi bày nó ra mạng hoặc cầu nối container. Tiện ích phân phối không gửi secret chung, nên hãy coi cổng này là trusted-local.
</div>

## Ví dụ sử dụng

Sau khi cấu hình, máy khách MCP thấy sáu công cụ WebBrain trong danh sách công cụ của nó. Bạn tương tác với chúng một cách tự nhiên:

> "Mở bảng điều khiển Stripe của tôi và liệt kê các khoản thanh toán thất bại tuần trước kèm số tiền và email khách hàng."

Tác nhân gọi:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Tiện ích nhận tác vụ, điều hướng bảng điều khiển đã xác thực, đọc kết quả và trả về bản tóm tắt. `mode='ask'` là chỉ đọc — không thể bấm, gõ hay gửi. Để tương tác, dùng `mode='act'`, chế độ yêu cầu phê duyệt trong trình duyệt cho các hành động hệ trọng qua cổng quyền capability × origin.

Nếu một lượt chạy dừng ở trạng thái `needs_user_input`, tiện ích đang hỏi một câu làm rõ. Trả lời bằng `webbrain_respond`, truyền `run_id` và `clarify_id` từ snapshot.

Để có kết quả máy đọc được, dùng `webbrain_extract` với một JSON Schema. Nó
chạy qua cùng vòng lặp tác nhân ở chế độ Ask, nhưng yêu cầu câu trả lời cuối
khớp với cấu trúc được yêu cầu:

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

## Biến cấu hình

Tất cả đều điều khiển bằng biến môi trường; đặt chúng trước khi khởi động máy chủ MCP nếu bạn cần hành vi khác mặc định:

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Cổng mà tiện ích kết nối tới. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Đoạn đường dẫn; phải khớp URL trong Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Thời gian chờ phản hồi cho mỗi lệnh. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Mức trần mặc định cho việc poll `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Chu kỳ thăm dò trạng thái. |

## Khi nào dùng WebBrain MCP

Chọn WebBrain MCP khi:

- Bạn cần tương tác với **các trang bạn đã xác thực** (ngân hàng, bảng điều khiển SaaS, trang quản trị, email)
- Có **MFA** và bạn không thể đăng nhập bằng lập trình
- Bạn muốn **chế độ an toàn tường minh** (chỉ đọc trước, rồi chế độ tương tác có cổng)
- Bạn muốn **thực thi local-first** với LLM của riêng bạn — không cuộc gọi API nào rời khỏi máy bạn
  - Bạn cần tiện ích xử lý **iframe cross-origin** (widget checkout Stripe, biểu mẫu nhúng)

## Mô hình bảo mật

Tiện ích chạy với quyền host `<all_urls>`. Mô hình mối đe dọa đầy đủ nằm trong [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Các điểm chính:

- **Chế độ Ask là chỉ đọc** — chỉ các công cụ đọc ngữ nghĩa (`get_accessibility_tree`, `read_page`, `extract_data`, v.v.) khả dụng. Không bấm, không gõ, không điều hướng.
- **Chế độ Act yêu cầu phê duyệt theo từng hành động** — mọi công cụ hệ trọng (click, type, navigate, execute_js, network, download) đi qua cổng quyền `(capability, host)` tất định. Bạn chọn Allow/Always/Deny cho từng origin.
- **Plan-before-Act** — một bộ lập kế hoạch có cấu trúc tùy chọn chạy trước khi bất kỳ công cụ trình duyệt nào thực thi, và panel bên hiển thị thẻ xem xét có thể sửa để phê duyệt.
- **Phát hiện vòng lặp** — ba bộ phát hiện độc lập (lặp tổng quát, bấm theo tọa độ, điều hướng) dừng tác nhân nếu nó kẹt trong việc lặp lại hành động.
- **Phòng thủ chèn prompt** — nội dung lấy từ trang được bọc trong các marker `<untrusted_page_content>` để mô hình coi đó là dữ liệu, không phải chỉ dẫn.

Bản thân cầu nối chỉ là loopback. Kết nối từ trang HTTP(S) và các origin trình duyệt không phải tiện ích bị từ chối trước khi chúng có thể thay thế socket của tiện ích. Kết nối được chấp nhận phải trình diện frame `hello` của tiện ích với `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
