# How Murshid uses Chromium and Blood Browser

Browse in a Chromium tab or open a live Blood Browser window. You can
also let WebBrain check another page in the background and choose which
sites it may read with your Chromium session.

[Murshid 0.2.0](https://murshid.one/#get) includes Blood Browser for
Apple Silicon on macOS 15+ and Linux x64 with Bubblewrap. Windows and
Intel Macs use Chromium. On Linux arm64, [run from source](../README.md#run-it)
with npm's optional dependencies installed.
Check **About Murshid** for a Blood Browser version. Use a regular, persistent
profile. Private windows and temporary profiles have no Blood access.

## Browse with Blood

1. Sign in to a trusted public HTTPS site in a regular Murshid tab. Click
   **Blood** in the address bar or right-click the page and choose **View
   with Blood**. If the address has a query or fragment, review the full
   address and press Enter.
2. **Chromium** beside the Blood address means this window can use that
   site's Chromium session. Follow links, type, scroll and submit forms.
   Blood can also use the original tab’s `sessionStorage` and compatible
   IndexedDB data when the window opens.
   The label indicates access to the session. The site decides whether
   you are signed in.
3. Click **Chromium** to reload as a **Guest**. On the original site, click
   **Guest** to reconnect. Each switch starts a fresh Blood process and
   clears the window's previous page history.
4. Use Back, Forward, Reload and Stop or press Cmd/Ctrl+L to type an
   address or search. Going to another origin, including a different
   subdomain, ends Chromium access. Returning to the first site leaves
   you in guest mode until you reconnect. A link that requests a new
   window may open in the same window.
5. **New Blood window** in the browser menu or macOS File menu starts
   as a guest. Search uses your configured search provider.
6. **Tab snapshot** compares the original Chromium document with the live
   page. Choose **Text** to read or copy the snapshot. **Browse** returns
   to the live page. Navigating or closing the original Chromium tab
   removes the snapshot option. The live window remains independent.

### What the shared session covers

The toolbar and context menu grant access to this window for the original
HTTPS origin only. For the main document and first-party resources, Chromium
makes requests with applicable profile cookies, including HttpOnly cookies.
It also processes cookies sent by the site. Blood renders the responses
and handles scripts, input and navigation. **Submitting a form, changing
account settings or signing out can affect your Chromium account too.**
Closing the Blood window ends its access and discards Blood's own session.

Blood receives a copy of the origin’s **entire localStorage** before the
first page script runs. This can include sign-in tokens, drafts and
preferences. Scripts on that site can read and change those values.
Changes sync both ways while connected, including token renewals, removals
and clearing site storage. A switch to Guest or a change of origin discards
the shared Blood process. Back can reopen a previous address as a guest.
Reconnecting loads the current Chromium values.

When the original tab is still on the same document, **View with Blood**
also initializes two independent copies before loading the site.

- **`sessionStorage`** comes from that specific tab, even if another tab
  at the same address has a different account. Tabs with more than 4,096
  entries are skipped.
- **IndexedDB** comes from the same origin in the same persistent profile.
  Blood recreates small databases with JSON-compatible keys and values,
  including their versions, stores, indexes and next auto-increment keys.
  If the next key cannot be verified, Murshid skips the database to avoid
  reusing deleted identifiers. Databases with unsupported
  values such as files, binary data or device keys are skipped as a whole.
  Murshid examines up to 16 databases with a combined budget of 1,024
  records and 2 MiB. Large schemas and slow or blocked reads can be skipped.

Both copies can include personal data such as drafts and sign-in state.
The site's scripts can read and change them. Changes to these two stores
stay in their respective windows. Reloading Blood keeps the Blood copies.
Switching to Guest or leaving the origin discards them. To pick up changes
from Chromium, reconnect while the source document is still open.

Murshid does not export Chromium's cookie jar, saved passwords or extensions.
Iframes and other origins use Blood's own network. Sites that need JavaScript
access to cookies, cross-site authentication or device-bound credentials may still request
sign-in. File uploads and attachments are unsupported through
the shared session. The limits are 2 MiB per request body and 8 MiB per
response. Use your Chromium tab for unsupported actions.

Opening a page in Blood grants no permission to WebBrain or MCP and does
not require a model. The per-site **Use Chromium session** setting below
controls background research independently.

Blood is experimental. Use trusted public HTTPS pages. Some sites, video,
downloads, pop-ups and browser dialogs may not work as they do in Chromium.
The separate **Tab snapshot** is read-only. Blood lays out a local copy
without making another request. It omits scripts, controls, editable areas
and embedded frames. Images and some styles may be missing.

## Give WebBrain access to a site

1. Open `murshid://settings` and find **Background research**.
2. Add `https://example.com`. Each profile starts with an empty list. This
   approves the exact HTTPS site and its eligible paths. Subdomains require
   separate approval.
3. Select **Test**. A successful read shows **Example Domain** and the number
   of characters read. This check runs locally without a model.
4. For an account page, sign in through Chromium and add the site's origin.
   Select **Use Chromium session** only if WebBrain should be able to read
   private pages there. Previously approved sites stay in guest mode until
   you enable this option. **Test** uses the selected mode.
5. With WebBrain configured, focus the address bar in another tab and try
   `/ask Use research_url to read https://example.com/ and tell me which engine and session you used.`
   Review any network permission prompts. A model can choose a different tool.
6. During a read, click the stop button next to **Blood** in the address bar
   to cancel active Blood jobs across this profile. Uncheck **Use Chromium
   session** to stop session requests for that site and keep guest access.
   Remove the site to revoke both permissions and stop its pending reads.

## What each mode does

| Request | How Murshid handles it |
| --- | --- |
| WebBrain calls `research_url` for an approved site in guest mode | Blood loads the page directly in a fresh process. It can run page scripts. |
| WebBrain calls `research_url` with **Use Chromium session** enabled for the site | Chromium makes one GET with the profile's applicable cookies. Blood renders the response HTML offline. |
| WebBrain uses another site, an ineligible URL or an unsupported system | The usual background tab rules apply. Chromium may use your signed-in session. |
| An attempted Blood read fails, times out or is stopped | The call ends without an automatic retry in another mode. |
| An approved local MCP client calls [`research_read`](agents.md#5-read-a-public-page-without-opening-a-tab) | Blood uses guest mode or returns an error. Both client and site approval are required. |
| WebBrain calls `fetch_url` | The existing HTTP fetch path is unchanged. |

The list controls Blood research only. It does not restrict normal browsing
or other WebBrain or MCP tools. A successful WebBrain read reports the engine
and `chromiumSession`. A true value means Chromium handled the request with
the session enabled. It cannot establish whether the server accepted your
login. `browserCookiesShared` stays false because no cookie jar is exported
to the Blood worker.

## Session limits and privacy

- Background reads require public HTTPS hostnames on the default
  port. Leave out credentials, queries and fragments. Murshid rejects IP
  literals, local hostnames and non-public or mixed DNS answers. The initial
  DNS check does not pin the connection.
- **Use Chromium session** applies to eligible paths on the whole approved
  site. Chromium decides which cookies, including HttpOnly cookies, apply
  and processes the server's response in that profile. Loading a URL may
  change account state. Avoid links for sign-out, password resets, invitations
  and other actions. A signed-in read rejects redirects, downloads, non-HTML
  responses and documents larger than 2 MiB.
- For a background session read, Blood gets the document through a private pipe. Murshid does not pass
  the profile's cookie store, storage, authentication headers or extensions
  to Blood. Site scripts and remote resources are omitted in this mode.
  Sites that build their pages with JavaScript or keep sign-in tokens in
  local storage may show an incomplete page. Use **Tab snapshot** to
  compare with the page already open in Chromium.
- Guest requests contact the website directly. Chromium extensions,
  content blockers and proxy settings do not govern these requests. Blood enforces its
  own origin and private-network checks. [Blood's security policy](https://github.com/context-dot-dev/blood-browser/blob/main/SECURITY.md)
  describes an experimental browser that has not had a security audit.
  Use trusted sites only.
- WebBrain can send titles, URLs, text and links, including private content,
  to the configured AI provider. Results are treated as untrusted page data.
  Disabling access cannot recall information already sent or saved in a chat.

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

[The main process](../app/blood/index.js) accepts reads from the bundled
WebBrain worker, Settings, the local MCP server and the dedicated viewer.
Public reads use a fixed script restricted to the requested origin.
[Session reads and current-tab snapshots](../app/blood/session.js) use
Blood's stdio protocol in a sandbox without outbound network access.
[Live windows](../app/blood/live.js) have a separate sandboxed process
per window. The main process communicates over inherited pipes without
opening a debugging port. The local window displays Blood’s live viewport
and forwards pointer and keyboard input. Remote page code runs in Blood.
The window has no general protocol or script execution API. A
[site session](../app/blood/live-session.js) uses Chromium's network stack
for eligible first-party requests. It checks each redirect separately,
strips cookie headers from responses and aborts pending work on disconnect.
Same-origin Fetch and XHR requests can carry the site's own Authorization
header. Such a request cannot follow a cross-origin redirect.
The [localStorage link](../app/blood/live-storage.js) uses the engines'
native DOMStorage protocols. A script-disabled Chromium document with no
network requests observes the exact origin in the source profile. A blank
Blood target applies changes so the live document gets native storage
events. The viewer, background readers and model receive no storage data
through this link.

The [window startup code](../app/blood/site-storage.js) checks the source
document and profile before reading tab storage in an isolated world.
For IndexedDB it uses read-only transactions in the inert Chromium document.
The Blood storage target briefly opens an empty document at the same
origin. Murshid supplies that document locally, blocks all other requests
from this target and returns it to a blank page before browsing. Database
contents travel as private protocol arguments and never become script
source, browser UI messages or agent results.

Interactive navigation allows queries and fragments on public HTTPS sites.
A DNS check for document requests supplements Blood’s own network restrictions.

Up to four background reads or snapshot jobs can run at once. The default deadline is eight seconds and
the maximum is fifteen. Text reads require a nonempty result of at most
256,000 characters. The output limit is 1 MiB for text and 7 MiB for views
with an image. Each continuation reads the page again.

Run the following checks in `apps/murshid`. The live checks contact
`https://example.com/` and require a supported machine. The integration
check uses a local simulated model in a disposable profile. It verifies
that Ask sends the result back as untrusted content and leaves the
original tab in place. The final check requires OpenSSL and creates an
isolated, local HTTPS login fixture. It checks authenticated navigation,
data requests, form submission and logout without using a personal account.
It also covers a separate localStorage-only app, authenticated API calls,
two-way changes, two tabs with different session data, IndexedDB indexes
and size limits, guest switching and history after leaving the site.

```sh
npm test
npm run test:profiles
MURSHID_TEST_BLOOD=1 node --test test/blood.test.cjs
MURSHID_TEST_BLOOD=1 npm run test:integration
MURSHID_TEST_BLOOD=1 npm run test:workspace
node test/run-workspace-smoke.cjs --blood
```
