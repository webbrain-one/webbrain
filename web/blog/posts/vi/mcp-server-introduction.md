---
title: >
  WebBrain MCP: Cho Claude Code, OpenCode và Codex truy cập phiên trình duyệt thật của bạn
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Máy chủ MCP của WebBrain cho phép mọi tác nhân lập trình hỗ trợ MCP — Claude Code, OpenCode, Codex, Cursor — giao phó tác vụ trình duyệt cho trình duyệt thật, đã được xác thực của bạn. Không còn những màn đăng nhập headless rối rắm, không chuyển cookie. Cứ yêu cầu tác nhân điền biểu mẫu, kiểm tra bảng điều khiển hoặc đọc một trang nằm sau SSO, và nó chạy ngay trong trình duyệt bạn vẫn dùng.
excerpt: >
  Máy chủ MCP của WebBrain nối Claude Code, OpenCode và Codex với trình duyệt thật, đã đăng nhập của bạn. Không tường đăng nhập headless. Không chuyển cookie. Chỉ cần yêu cầu tác nhân lập trình tương tác với bất kỳ trang nào bạn đã đăng nhập.
titleTag: >
  WebBrain MCP: Cho Claude Code, OpenCode và Codex truy cập phiên trình duyệt thật của bạn - Blog WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex trong trình duyệt thật của bạn
ogDescription: >
  Máy chủ MCP của WebBrain cho phép mọi tác nhân hỗ trợ MCP giao tác vụ trình duyệt cho phiên Chromium thật, đã xác thực của bạn. Không tường đăng nhập headless.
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
  Chúng tôi xây dựng máy chủ MCP của WebBrain để bất kỳ tác nhân lập trình nào hỗ trợ MCP — Claude Code, OpenCode, Codex, Cursor — đều có thể giao tác vụ trình duyệt cho phiên Chromium thật, đã được xác thực của người dùng. Thay vì khởi động một trình duyệt headless bắt đầu trong trạng thái chưa đăng nhập gì, tác nhân bàn giao mục tiêu cho WebBrain đang chạy trong hồ sơ trình duyệt mà người dùng đã dùng, và tiện ích mở rộng thực hiện điều đó trong tab đang hoạt động. Bài viết này giải thích cách hoạt động, điểm khác biệt so với các cách tiếp cận MCP trình duyệt khác, và cách kết nối với tác nhân bạn chọn.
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

## Tại sao cần máy chủ MCP cho tự động hóa trình duyệt?

Công cụ tự động hóa trình duyệt headless luôn bắt đầu từ đầu. Không cookie. Không phiên đã đăng nhập. Không token MFA. Trang hữu ích đầu tiên chặn bạn bằng tường đăng nhập, và bạn hoặc hardcode thông tin xác thực vào script, hoặc phát lại cookie thủ công sau mỗi lần khởi động lại.

WebBrain khác biệt ngay từ thiết kế. Cầu MCP của nó chạy bên trong tiện ích mở rộng Chromium — Chrome, Edge, Brave, Opera hoặc Vivaldi — với vòng lặp tác nhân nhúng ngay trong hồ sơ trình duyệt của chính người dùng. Bạn đã đăng nhập GitHub, cổng ngân hàng, bảng điều khiển Stripe và các công cụ quản trị nội bộ. Tiện ích mở rộng có thể truy cập chúng với toàn bộ quyền của người dùng, đúng như khi con người thao tác nhấp chuột. Tiện ích mở rộng Firefox thông thường vẫn hoạt động như một tác nhân trình duyệt độc lập, nhưng không thể chạy cầu này vì Firefox không có runtime offscreen-document MV3 tương ứng.

Máy chủ MCP phơi bày khả năng đó cho mọi MCP client:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

MCP client (Claude Code, OpenCode, Codex, Cursor) khởi chạy `npx -y @webbrain/mcp-server` như một tiến trình con. Tiến trình đó chạy một listener WebSocket cục bộ trên `127.0.0.1:17374`. Tiện ích mở rộng WebBrain chủ động kết nối **ra ngoài** tới listener đó — tiện ích mở rộng Manifest V3 không thể lắng nghe trên socket, nên hướng này là cố định. Sau khi bắt tay, MCP client gửi một tác vụ; tiện ích mở rộng chạy nó trong trình duyệt; kết quả chảy ngược qua cùng kênh.

## Khác biệt so với các công cụ MCP trình duyệt headless

Các máy chủ MCP trình duyệt khác trong hệ sinh thái thường bao bọc một **Chromium headless** qua Playwright hoặc tương tự. Cách tiếp cận đó có những đánh đổi:

| | **WebBrain MCP** | **MCP trình duyệt headless** |
|---|---|---|
| **Xác thực** | Phiên trình duyệt thật của bạn — đã đăng nhập, đã qua MFA | Trình duyệt mới — tường đăng nhập ngay ở trang hữu ích đầu tiên |
| **Quản lý cookie** | Không cần — dùng cookie phiên hiện có | Xuất/phát lại thủ công, hoặc chèn thông tin xác thực trong code |
| **MFA** | Hoạt động nguyên trạng — trình duyệt của bạn đã qua | Không thể vượt MFA bằng chương trình |
| **Bề mặt công cụ** | 6 công cụ cấp tác vụ (mô hình giao phó) | 8–12 công cụ nguyên thủy (navigate, click, type, screenshot…) |
| **Mô hình an toàn** | Chế độ Ask/Act/Dev, cổng quyền theo từng hành động | Ranh giới tin cậy chỉ nằm ở MCP client |
| **Mô hình cục bộ** | Hỗ trợ đầy đủ nhà cung cấp cục bộ (llama.cpp, vLLM, Ollama, LM Studio) | Phụ thuộc vào framework tác nhân bao bọc máy chủ MCP |
| **Frame khác nguồn gốc** | Tiện ích mở rộng chèn trực tiếp vào iframe (widget Stripe, biểu mẫu nhúng) | Bị chính sách cùng nguồn chặn trừ khi xử lý tường minh |

Khác biệt kiến trúc then chốt là **vị trí đặt ranh giới tin cậy**. Công cụ headless phơi bày các nguyên tử trình duyệt chi tiết (`click`, `type`, `navigate`, `screenshot`) qua MCP — đó là toàn bộ bề mặt. WebBrain cố ý **không** làm vậy. Thay vào đó nó phơi bày sáu công cụ **cấp tác vụ**:

| Công cụ | Mục đích |
|---|---|
| `webbrain_run` | Giao phó một tác vụ trình duyệt. `mode='ask'` chỉ đọc; `mode='act'` có thể nhấp và gõ, bị chặn bởi phê duyệt trong trình duyệt. |
| `webbrain_extract` | Trả về dữ liệu trang đã xác thực khớp với JSON Schema do bên gọi cung cấp. Luôn dùng chế độ Ask chỉ đọc. |
| `webbrain_status` | Thăm dò một lượt chạy, hoặc liệt kê mọi lượt chạy. |
| `webbrain_respond` | Trả lời một lượt chạy đang ở trạng thái `needs_user_input`. |
| `webbrain_abort` | Dừng một lượt chạy. Các hành động đã thực hiện không được hoàn tác. |
| `webbrain_connection` | Báo cáo tiện ích mở rộng đã kết nối hay chưa, và cách khắc phục nếu chưa. |

Đây không phải giới hạn — mà là quyết định an toàn. Cổng quyền khả năng × nguồn gốc của WebBrain chạy bên trong vòng lặp tác nhân của tiện ích mở rộng (`_executeToolBatch`), không nằm trong đường dẫn thực thi công cụ MCP. Một công cụ MCP headless gọi `click` trực tiếp sẽ bỏ qua mọi lời nhắc phê duyệt mà sản phẩm được xây dựng trên đó. Giao phó mục tiêu thay vào đó giữ ranh giới tin cậy trong trình duyệt, nơi con người hiện diện.

## Thiết lập: đăng ký máy chủ MCP

Máy chủ được xuất bản trên npm với tên `@webbrain/mcp-server`. Thêm nó vào cấu hình MCP client của bạn:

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
dụng, CLI và tiện ích mở rộng IDE của Codex dùng chung cấu hình máy chủ đó.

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

Sau khi thêm cấu hình, khởi động lại MCP client. Khi khởi động, nó sinh ra `npx -y @webbrain/mcp-server` như một tiến trình con. Tiến trình đó bind vào `127.0.0.1:17374` và chờ tiện ích mở rộng kết nối.

## Kết nối tiện ích mở rộng trình duyệt

Chỉ máy chủ MCP là chưa đủ — bạn cần cài tiện ích mở rộng WebBrain và trỏ nó vào máy chủ:

1. Cài [tiện ích mở rộng WebBrain](https://webbrain.one) trên Chrome, Edge, Brave, Opera hoặc Vivaldi và mở trình duyệt.
2. Trong **WebBrain → Settings → Bridge**, đặt URL thành `ws://127.0.0.1:17374/extension` và bật nó.
3. Khởi động lại MCP client (hoặc chỉ khởi động lại tiến trình máy chủ MCP) và yêu cầu client gọi `webbrain_connection` để xác minh.

Tiện ích mở rộng giữ đúng một socket cầu hướng ra ngoài. Trỏ nó vào đây nghĩa là nó *không* trỏ tới WebBrain Cloud (cổng `17373`) hay plugin LM Studio (cổng `17375`). Chuyển đổi trong **Settings → Bridge** khi bạn cần đổi đích.

<div class="callout">
**Liên kết mạng chỉ là loopback.** Listener chỉ bind `127.0.0.1`. Bất cứ thứ gì tiếp cận được cổng này đều có thể điều khiển trình duyệt đã đăng nhập của bạn — đừng bao giờ phơi bày nó ra mạng hoặc cầu container. Tiện ích mở rộng khi phân phối không gửi secret chung, nên hãy coi cổng này là cục bộ đáng tin.
</div>

## Ví dụ sử dụng

Sau khi cấu hình, MCP client thấy sáu công cụ WebBrain trong danh sách công cụ. Bạn tương tác với chúng một cách tự nhiên:

> "Mở bảng điều khiển Stripe của tôi và liệt kê các khoản thanh toán thất bại tuần trước kèm số tiền và email khách hàng."

Tác nhân gọi:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Tiện ích mở rộng nhận tác vụ, điều hướng bảng điều khiển đã xác thực, đọc kết quả và trả về bản tóm tắt. `mode='ask'` là chỉ đọc — không thể nhấp, gõ hay gửi. Để tương tác, dùng `mode='act'`, chế độ này yêu cầu phê duyệt trong trình duyệt cho các hành động có hệ quả, thông qua cổng quyền khả năng × nguồn gốc.

Nếu một lượt chạy dừng với trạng thái `needs_user_input`, tiện ích mở rộng đang hỏi một câu làm rõ. Trả lời bằng `webbrain_respond`, truyền `run_id` và `clarify_id` từ snapshot.

Để có kết quả máy đọc được, dùng `webbrain_extract` với một JSON Schema. Nó chạy qua
cùng vòng lặp tác nhân ở chế độ Ask, nhưng yêu cầu câu trả lời cuối cùng khớp với cấu trúc
được yêu cầu:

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

Tất cả đều do môi trường điều khiển; đặt các biến này trước khi khởi chạy máy chủ MCP nếu bạn cần hành vi khác mặc định:

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Cổng mà tiện ích mở rộng kết nối tới. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Phân đoạn đường dẫn; phải khớp URL trong Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Thời gian chờ phản hồi cho mỗi lệnh. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Mức trần mặc định cho việc thăm dò `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Chu kỳ thăm dò trạng thái. |

## Khi nào dùng WebBrain MCP

Chọn WebBrain MCP khi:

- Bạn cần tương tác với **các trang bạn đã xác thực** (ngân hàng, bảng điều khiển SaaS, trang quản trị, email)
- Có **MFA** tham gia và bạn không thể đăng nhập bằng chương trình
- Bạn muốn **chế độ an toàn tường minh** (chỉ đọc trước, rồi chế độ tương tác có cổng)
- Bạn muốn **thực thi cục bộ trước tiên** với LLM của chính mình — không có lệnh gọi API nào rời khỏi máy bạn
  - Bạn cần tiện ích mở rộng xử lý **iframe khác nguồn gốc** (widget checkout Stripe, biểu mẫu nhúng)

## Mô hình bảo mật

Tiện ích mở rộng chạy với quyền máy chủ `<all_urls>`. Mô hình mối đe dọa đầy đủ nằm trong [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Các điểm chính:

- **Chế độ Ask chỉ đọc** — chỉ các công cụ đọc ngữ nghĩa (`get_accessibility_tree`, `read_page`, `extract_data`, v.v.) khả dụng. Không nhấp, không gõ, không điều hướng.
- **Chế độ Act yêu cầu phê duyệt theo từng hành động** — mọi công cụ có hệ quả (click, type, navigate, execute_js, network, download) đều đi qua cổng quyền `(capability, host)` tất định. Bạn chọn Allow/Always/Deny cho từng nguồn gốc.
- **Plan-before-Act** — một bộ lập kế hoạch có cấu trúc tùy chọn chạy trước khi bất kỳ công cụ trình duyệt nào thực thi, và bảng bên hiển thị thẻ xem xét có thể chỉnh sửa để phê duyệt.
- **Phát hiện vòng lặp** — ba bộ phát hiện độc lập (lặp tổng quát, nhấp theo tọa độ, điều hướng) dừng tác nhân nếu nó bị kẹt lặp đi lặp lại hành động.
- **Phòng vệ chống prompt injection** — nội dung lấy từ trang được bao trong các mốc `<untrusted_page_content>` để mô hình coi đó là dữ liệu, không phải chỉ dẫn.

Bản thân cầu chỉ là loopback. Kết nối từ các trang HTTP(S) và nguồn gốc trình duyệt không phải tiện ích mở rộng bị từ chối trước khi chúng có thể thay thế socket của tiện ích mở rộng. Kết nối được chấp nhận phải trình bày frame `hello` của tiện ích mở rộng với `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM
