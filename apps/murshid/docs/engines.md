# How Murshid uses Chromium and Blood Browser

Read a page in Chromium while WebBrain checks a second source in Blood Browser.
You can open the source yourself in a normal tab to inspect it, sign in or
continue a task. The two engines do not transfer live page state.

## Try it in a minute

The 0.1.12 installers use Chromium only. For this preview, [run the current
source](../README.md#run-it) with npm's optional dependencies installed.
Check **About Murshid** for a Blood Browser version. Use a regular, persistent
profile. Each profile has its own list of approved sites, initially empty.
Local clients also need approval in that profile. Incognito windows have
no access to the reader or site list.

1. Open `murshid://settings` and find **Background research**.
2. Add `https://example.com`. This approves the exact HTTPS origin, including
   all its public paths. Subdomains need their own approval.
3. Select **Test**. A successful read shows **Example Domain** and the number
   of characters read. This checks the native engine without using a model.
4. With WebBrain configured, focus the address bar in another tab and try
   `/ask Use research_url to read https://example.com/ and tell me which engine you used.`
   If WebBrain asks for network access, review the destination before approving.
   When WebBrain uses that tool and Blood succeeds, the read reports
   **Blood Browser**. The current tab stays in place.
5. While a read is active, the address bar shows **Blood** and a stop
   button. Select it to cancel current Blood reads across this profile's
   regular windows and local clients. Your site approvals stay in place.
6. Remove the site in Settings to stop its active Blood reads and revoke
   access. Removing the last site turns off background research with Blood.

A model can choose a different tool. To request a Blood read explicitly
from an approved local client, see the [MCP example](agents.md#5-read-a-public-page-without-opening-a-tab).

## Which engine runs a task?

| Task | What happens |
| --- | --- |
| Open a tab, sign in, inspect the screen, fill a form, click or take over | Chromium in the browser window |
| WebBrain calls `research_url` with an eligible public URL from a regular tab | Blood renders the page in a fresh process and returns text, a title and links |
| WebBrain calls `research_url` on another site, with an ineligible URL or on an unsupported system | The usual WebBrain background tab rules apply. Chromium may use your signed-in session |
| A dispatched Blood read times out, is stopped, exceeds a limit or fails | The call ends without a retry in Chromium |
| A local agent calls `research_read` | Blood or an error. Both MCP client approval and site approval are required |
| WebBrain calls `fetch_url` | The existing HTTP fetch path is unchanged |

The site list controls Blood only. It does not block navigation or other
WebBrain tools. Use **Test** or **research_read** if you require a read
without a Chromium session. Blood has no visible tabs in this preview.

## What you are granting

Approve only public websites you trust. [Blood's security
policy](https://github.com/context-dot-dev/blood-browser/blob/main/SECURITY.md)
describes an experimental browser that has not had a security audit.
A page can execute JavaScript and issue network requests. Even loading a
URL may have side effects. Avoid private links, ticket URLs, password resets
and paths that contain secrets.

- Use an HTTPS hostname on the default port. Omit credentials, query strings
  and fragments. Murshid rejects IP literals, local hostnames and non-public
  DNS answers, including mixed answers. It also checks the returned origin.
- Each run has a temporary directory, a minimal environment and a fixed
  page reader. There is no debug port, model-provided JavaScript or transfer
  of Chromium cookies, storage, custom headers or extensions.
- Your machine contacts the site directly. Chromium's extensions, content
  blockers, proxy settings and network observers do not govern this process.
  The DNS preflight does not pin the connection. Blood applies its own origin
  restriction and private-network checks. OS restrictions limit filesystem
  access but do not provide a separate network or a virtual machine.
- Results are untrusted web content. WebBrain can pass them to your model.
  An approved MCP client receives its result directly. Clearing a site stops
  new Blood reads and cancels ongoing ones. It cannot recall data already
  sent to a model or saved in a conversation.

## Build and runtime details

| Host | Native reader |
| --- | --- |
| macOS 15+ on Apple Silicon | `@context-dot-dev/blood-browser-darwin-arm64` with `/usr/bin/sandbox-exec` |
| Linux x64 or arm64 | The matching Linux package with `/usr/bin/bwrap` from Bubblewrap and permission to create namespaces |
| Intel Macs, older macOS, Windows, missing native dependency or launcher | Chromium remains available |

The app pins the optional native packages at 0.1.10. Package on a matching
host with optional dependencies installed. For universal macOS builds, use
an Apple Silicon build host. Check `resources/blood/` for the executable,
package metadata, license and notices. Missing dependencies never trigger
a runtime download or an unsandboxed retry.

[The main process](../app/blood/index.js) accepts approved reads from the
bundled WebBrain worker, Settings and the local MCP server. It runs the
Blood CLI with a fixed script, the requested origin and only `goto` and
`evaluate`. Up to four reads can run at once across all three callers. The
default deadline is eight seconds and the maximum is fifteen. The reader
rejects empty pages, pages above 256,000 characters and output above 1 MiB.
It takes text from the main article or body. Results can differ from a
signed-in Chromium view. Each continuation reads the page again.

Run the following checks in `apps/murshid`. The live checks contact
`https://example.com/` and require a supported machine. The integration
check uses a local simulated model in a disposable profile. It verifies
that Ask sends the result back as untrusted content and leaves the
original tab in place.

```sh
npm test
npm run test:profiles
MURSHID_TEST_BLOOD=1 node --test test/blood.test.cjs
MURSHID_TEST_BLOOD=1 npm run test:integration
MURSHID_TEST_BLOOD=1 npm run test:workspace
```
