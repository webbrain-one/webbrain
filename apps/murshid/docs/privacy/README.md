# Privacy and Security in Murshid

In the profile you want to change, open **Settings → Privacy and Security** or visit `murshid://settings/#privacy`. Choose a level, then reload affected pages. The choice takes effect for new requests, permission decisions and connections without restarting the browser. Already running calls, granted streams and loaded content can continue. Close the call or page to start fresh.

## Choose a level

| Behavior in Chromium tabs | Standard (default) | Enhanced | Strict |
|---|---|---|---|
| Compatibility | Highest | Some third-party embeds may need an exception | Maps, notifications, hardware access and calls may fail |
| Tracker blocking | Existing preference, on by default | Adds third-party beacon and telemetry filters when blocking is enabled | Same extra filters |
| Cross-site HTTP subrequests with an identified top page | Usual Chromium cookies | Withhold Cookie and Set-Cookie | Same |
| Embedded localStorage and IndexedDB | Chromium partitioning | Same, also decline Storage Access permission requests reaching Murshid | Same as Enhanced |
| Cross-origin Referer with a path | Keeps the site's usual policy | At most the origin | Omitted |
| Additional requested HTTP UA hints such as architecture | Existing behavior | Withheld across sites | Withheld for attributed HTTP(S) requests including first-party pages |
| WebRTC in browsing views | Original native setting | Public interface only | No non-proxied UDP |
| Location, notifications, window management, speaker selection, MIDI, idle detection, USB, serial and HID permission callbacks | Existing decisions | Existing decisions | Deny when the request reaches the policy |

These controls apply to the **Chromium browsing session**. Blood Browser has separate permissions and networking. WebBrain can still see and interact with the same filtered page you see. The extension keeps its identity, approvals and private storage. None of these settings enables agent access, changes the browser brand preference or changes the independent HTTPS-Only setting.

Existing installations and new profiles use Standard unless you opt in. The choice and saved exceptions live in the current profile's existing settings JSON. Missing or unknown levels resolve to Standard. Changing the level leaves stored cookies, browser data, site decisions, saved tabs, bookmarks, Spaces, extension data and MCP settings in place. A saved permission suppressed by Strict can work again immediately after a change to Standard. Previously blocked requests are never replayed automatically.

## Fix a site without changing other profiles

1. Open the site's menu with the icon beside the address. The tooltip and menu show the active setting. A small dot marks an exception.
2. Choose **Standard for this session** to try a temporary exception. Regular windows in this profile share a browsing session until the process exits. Incognito uses a separate session for each window. Closing the private window drops its exceptions.
3. Choose **Standard in this profile** to save an exception across restarts. The two choices replace one another. Settings also accepts an exact HTTP or HTTPS origin. For example, `https://meet.example.org` covers every path at that origin. It excludes `http://meet.example.org`, `https://chat.meet.example.org` and `https://meet.example.org:8443`. Default ports are normalized. Credentials, paths, wildcards, query strings and fragments are rejected.
4. Reload. Check the selected menu item again or use **Forget** in Settings to remove the exception. Selecting Standard restores normal behavior for the whole profile and keeps the list for later.

An exception covers additional rules associated with the top-level site, including its embeds. It can let third parties send and receive cookies there. For outgoing navigation referrers, the source site controls disclosure. A destination exception cannot cause a protected source to send its path. Exceptions do not turn off the separate ad blocker or change WebRTC. If a call fails, change the profile level and reconnect. Incognito inherits the profile level, hides regular exceptions and cannot save new ones. With browser session persistence turned off, only temporary exceptions are available.

## Limits to keep in mind

- A site for cookie filtering means the scheme and registrable domain using the Public Suffix List including private suffixes. Sibling subdomains may be same-site while remaining different origins. Top-level sign-in redirects retain their cookies. Attributed cross-site HTTP requests lose the entire cookie header, including partitioned cookies. Chromium provides no way to identify each cookie's partition from that header.
- A page can still have JavaScript cookie access. The test embed reported `document.hasStorageAccess() === true` in every level. No browser-wide third-party cookie switch, full tracking isolation or added storage partitions are implied. Some workers, non-HTTP protocols, browser-owned traffic and requests without a usable top frame fall outside these rules.
- Limiting HTTP hints leaves script-visible APIs, IP addresses, canvas and other identifying features available. WebRTC controls change eligible network paths. VPNs, relays, operating system and network conditions still matter. No GPC signal is sent. The controls do not modify page JavaScript or block fingerprinting as a whole.
- The ad blocker switch, host allowlist and custom rules remain separate. A stricter existing ad blocker stays strict at a site with a privacy exception. An allowlisted ad blocker site can still have its third-party HTTP cookies limited.

See the [Turkish Settings screen](settings-tr.png), [technical feasibility review](feasibility.md) and [measurements, compatibility matrix and reproduction guide](measurements.md).
