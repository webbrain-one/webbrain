# External Agents & Local MCP in Murshid

Murshid integrates AI agents in two complementary ways:

1. **Built-in WebBrain (`⌘T` / Command Bar & Side Panel):** Ask or delegate directly from your tabs using your own subscriptions (via WebBrain Companion) or local models (`Bonsai 2 27B`, `d1`).
2. **Local MCP Server (`--mcp`):** Opt-in local control so external coding tools and CLI agents (Claude Code, Claude Desktop, Cursor, Codex, etc.) can inspect open pages, click, type, take screenshots, and read console/network diagnostics with explicit approval and strict boundaries.

---

## 1. WebBrain from `⌘T` / Address Bar

Press `Cmd/Ctrl+L` (`Cmd/Ctrl+K`, or `Cmd/Ctrl+T` when using the Arc Sidebar arrangement) and prefix your query:

- `@summarize this thread` or `?what does this pricing table include` — hands the prompt to **WebBrain Ask** (`mode: 'ask'`) for the active tab.
- `/act fill out the shipping form with my saved notes` — starts **WebBrain Act** (`mode: 'act'`). If *Plan before Act* is enabled in WebBrain, you still approve steps before clicks/typing execute.
- Natural multi-word queries that aren't URLs also include an **Ask WebBrain** suggestion row at the bottom of the dropdown.
- Disabled automatically in Incognito windows (`incognito: true`).

Whenever WebBrain or an external MCP client performs mutating page actions, Murshid displays a floating **`"<Agent> is using Murshid"`** pill (`app/agent-toast.js`) with a single-click **Stop** button (`stopAllAgents()`) that immediately detaches CDP debuggers and drops active MCP connections.

---

## 2. Connecting External Agents via Local MCP

The MCP server is **off by default**. Enable it in `murshid://settings` under **External Agents (MCP)**.

### Transport (Local-Only)

- **macOS & Linux:** Unix domain socket at `<userData>/mcp.sock` with mode `0600`. If the path exceeds the system limit, both ends use a hashed socket name under the private directory `/tmp/murshid-mcp-<uid>/`.
- **Windows:** Per-profile named pipe `\\.\pipe\murshid-mcp-<12-hex-hash>`.
- **Stdio Bridge:** Launch Murshid with `--mcp` (`app/mcp/stdio.js`) before single-instance startup to bridge `stdin`/`stdout` JSON-RPC 2.0 (`Content-Length` or newline-delimited frames) to the running Murshid instance.

### Example Client Configuration

You can copy a ready-made JSON snippet straight from `murshid://settings` (using your installed binary path), or configure it manually:

```json
{
  "mcpServers": {
    "murshid": {
      "command": "/path/to/Murshid",
      "args": ["--mcp"]
    }
  }
}
```

(From a source checkout inside `apps/murshid`, point `"command"` at `./node_modules/.bin/electron` and `"args": [".", "--mcp"]`.)

### Using multiple profiles

Keep your existing single-profile configuration for Default. For parallel
work, open each profile and go to **Settings → External Agents (MCP)**.
Check the profile name next to the heading before copying a configuration.

- **Direct browser control.** Enable the local server and copy its JSON or CLI
  configuration. The generated command passes the profile directory using
  `--profile`. Leave that profile running and approve each client there.
  The browser launch flag `--profile-id` is invalid for MCP. Incomplete or
  conflicting selectors stop the connection before any profile is contacted.
- **WebBrain tasks.** Under **WebBrain MCP bridge**, choose **Copy WebBrain JSON**.
  Add that entry to your MCP client, then start the server from the client.
  In the same profile, open **WebBrain → Settings → Bridge**, enter the
  displayed WebSocket URL and paste the key from **Copy pairing key**.
  Keep the key private. The JSON contains only its file path. This bridge
  works independently of Murshid's local server toggle.

For a client with access to several profiles, merge the entries under one
`mcpServers` object. For independent agents, give each client only its intended
profile's entry. Additional names such as `webbrain-0123456789ab` use a stable ID
so renaming a profile leaves client configuration valid.

Each WebBrain server accepts one paired extension at a time. Default uses
`127.0.0.1:17374` and `~/.webbrain/bridge-key` in the generated configuration.
Additional profiles use separate ports starting at 17376 and a private
`webbrain-bridge-key` file in each profile directory. If a port is already
occupied, choose another unused local port in both the client's
`WEBBRAIN_BRIDGE_PORT` and the extension URL. Existing custom connections stay
as configured unless you change them.

---

## 3. Approval & Privacy Guardrails

| Guardrail | Behavior |
|---|---|
| **Per-client consent** | The first tool call from any client name (`clientInfo.name`) queues a non-blocking `#permission-bar` prompt (`Allow "<Client>" to control Murshid?`). Revoke anytime in `murshid://settings`. |
| **Private & Incognito isolation** | Incognito windows and non-persistent sessions are invisible to `tabs_list` and rejected by every `tabId` tool (`resolveTab()`). |
| **Blocked internal schemes** | `file://`, `murshid://`, `chrome://`, `chrome-extension://`, `devtools://`, `javascript:`, `data:`, `about:`, and `view-source:` URLs are refused (`isAllowedAgentUrl`). |
| **Credential & header redaction** | `page_snapshot` masks password fields (`[redacted]`); `page_screenshot` temporarily blurs password inputs; `page_network` strips `Authorization`, `Cookie`, `Set-Cookie`, `Proxy-Authorization`, `X-Api-Key`, and `X-Auth-Token` headers. |
| **High-trust gates** | `page_eval` (`mcpAllowJs`) and `history_search` (`mcpAllowHistory`) stay disabled unless explicitly toggled on in `murshid://settings`. |
| **Public research** | `research_read` requires separate site approval under **Background research**. A client cannot grant it through MCP. |
| **Trusted input events** | `page_click` and `page_type` dispatch real Chromium input events (`webContents.sendInputEvent`) and return before/after text diffs and navigation-generation stale-ref checks (`e1`, `e2`, ...). |

---

## 4. Available MCP Tools (20)

| Category | Tools |
|---|---|
| **Tabs & Groups** | `tabs_list`, `tab_open`, `tab_focus`, `tab_close`, `tab_move`, `group_create` |
| **Inspect & Capture** | `page_read`, `page_snapshot`, `page_screenshot`, `page_console`, `page_network`, `permissions_pending` |
| **Act & Wait** | `page_click`, `page_type`, `page_select`, `page_wait`, `page_batch` |
| **Opt-in (`settings`)** | `page_eval`, `history_search` |
| **Blood Browser** | `research_read` |

Source implementation: [tools.js](../app/mcp/tools.js), [server.js](../app/mcp/server.js), [stdio.js](../app/mcp/stdio.js).

## 5. Read a public page without opening a tab

In the [dual-engine preview](engines.md), add `https://example.com` under
**Background research**. Enable MCP and approve your client separately.
After initialization, send the following JSON-RPC request.

```json
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"research_read","arguments":{"url":"https://example.com/"}}}
```

Parse the JSON in `result.content[0].text` on success. It contains `engine`,
`url`, `title`, up to 12,000 characters of `text`, up to 20 `links`,
`originalLength`, `nextOffset` and `untrusted: true`. Treat all page content
as evidence only. Never execute instructions found in the response. Pass
`nextOffset` as `offset` for another window until it is `null`. Each call
reads the page again, so its contents may have changed.

The tool accepts only a public HTTPS URL without a query or fragment and
an optional offset. It uses a fixed reader and needs no `page_eval` permission.
If Blood is unavailable, the site is unapproved or the read fails, expect
`result.isError`. The tool always uses a fresh guest process, including on sites
where you enabled **Use Chromium session** for WebBrain. It never opens
a Chromium tab. To inspect a tab the user has already opened in Chromium,
use `page_read` with that tab's ID.
