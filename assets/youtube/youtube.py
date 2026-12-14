#!/usr/bin/env python3
"""Upload approved WebBrain videos, one at a time (Python 3.9+, macOS/Linux).

Save Google's Desktop OAuth JSON as private/client.json. Never commit private/.
python3 youtube.py --whoami
python3 youtube.py --channel @handle --visibility private --limit 1 --lang en --case 733

Reuse this directory across runs. private/uploads.json contains completed links.
If interrupted, rerun with the same settings to resume private/session.json.
Do not remove an unresolved session until you have reconciled it in Studio.
"""
import argparse
import base64
import fcntl
import hashlib
import http.client
import http.server
import json
import os
from pathlib import Path
import re
import secrets
import sys
import tempfile
import time
from urllib.parse import parse_qs, urlencode, urlsplit
import webbrowser


ROOT = Path(__file__).resolve().parent
SCOPES = ("https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly")
API = "https://youtube.googleapis.com"
INSERT = API + "/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status,id&notifySubscribers=false"
TOKEN = "https://oauth2.googleapis.com/token"
CHANNEL = API + "/youtube/v3/channels?part=snippet&mine=true"
TRANSIENT = {500, 502, 503, 504}
NETWORK = (OSError, http.client.HTTPException)


class Stop(Exception):
    """A public, non-sensitive error safe for the console."""


class Limit(Stop):
    def __init__(self, kind):
        self.kind = kind
        super().__init__(f"YouTube quota or upload limit reached ({kind}). Resume after the limit resets.")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, value):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        out.write(json.dumps(value, indent=2, ensure_ascii=False).encode())
        out.flush()
        os.fsync(out.fileno())
    os.replace(out.name, path)


def request(method, url, body=None, headers=None):
    # Never follow redirects with a bearer token or print an upload session URL.
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc not in {
        "oauth2.googleapis.com", "youtube.googleapis.com", "www.googleapis.com"
    } or (method == "PUT" and (u.path != "/upload/youtube/v3/videos"
                               or u.netloc == "oauth2.googleapis.com"
                               or not parse_qs(u.query).get("upload_id"))):
        raise Stop("Refusing an unexpected API or upload URL.")
    conn = http.client.HTTPSConnection(u.netloc, timeout=120)
    try:
        conn.request(method, u.path + ("?" + u.query if u.query else ""), body, headers or {})
        result = conn.getresponse()
        return result.status, {k.lower(): v for k, v in result.getheaders()}, result.read()
    finally:
        conn.close()


def check(status, raw):
    if status in (200, 201):
        return
    if status == 429 or any(t in raw for t in (b"quotaExceeded", b"dailyLimitExceeded",
                                               b"uploadLimitExceeded", b"rateLimitExceeded")):
        if b"uploadLimitExceeded" in raw:
            raise Limit("channel")
        if b"quotaExceeded" in raw or b"dailyLimitExceeded" in raw:
            raise Limit("daily")
        raise Limit("rate")
    if status in (404, 410):
        raise Stop("Session unavailable. Check Studio before attempting any new upload.")
    if status == 401 or b"invalid_grant" in raw:
        raise Stop("Authorization expired. Run --whoami --reauthorize.")
    try:
        reason = json.loads(raw)["error"]["errors"][0]["reason"]
        if re.fullmatch(r"[A-Za-z]{1,48}", reason):
            raise Stop(f"Google returned HTTP {status} ({reason}). Check project, permissions and metadata.")
    except (ValueError, TypeError, KeyError, IndexError):
        pass
    raise Stop(f"Google returned HTTP {status}. Check the project, permissions and video metadata.")


def consent(client_id):
    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(64)
    digest = hashlib.sha256(nonce.encode()).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode()
    result = {}

    class Callback(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass  # The URL contains a one-time code.

        def do_GET(self):
            url = urlsplit(self.path)
            query = parse_qs(url.query)
            if url.path != "/" or query.get("state") != [state]:
                self.send_error(400)
                return
            result["code"] = query.get("code", [None])[0]
            self.send_response(200)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"Return to the uploader to check authorization. You may close this tab.")

    with http.server.HTTPServer(("127.0.0.1", 0), Callback) as server:
        redirect = f"http://127.0.0.1:{server.server_port}/"
        query = urlencode(dict(client_id=client_id, response_type="code", scope=" ".join(SCOPES),
                               state=state, redirect_uri=redirect, code_challenge=challenge,
                               code_challenge_method="S256", access_type="offline",
                               prompt="select_account consent"))
        if not webbrowser.open("https://accounts.google.com/o/oauth2/v2/auth?" + query):
            raise Stop("Could not open Google's consent screen in the system browser.")
        deadline = time.monotonic() + 300
        server.timeout = 1
        while not result and time.monotonic() < deadline:
            server.handle_request()
    if not result.get("code"):
        raise Stop("Consent was declined or timed out.")
    return dict(grant_type="authorization_code", code=result["code"],
                code_verifier=nonce, redirect_uri=redirect)


def login(private, reauthorize=False):
    path = private / "client.json"
    if not path.is_file() or path.is_symlink():
        raise Stop("Place Google's Desktop app credentials in private/client.json.")
    client = read(path).get("installed", {})
    if not client.get("client_id"):
        raise Stop("Expected a Desktop OAuth client, not a web client or API key.")
    form = {k: client[k] for k in ("client_id", "client_secret") if k in client}
    cache = private / "token.json"
    if cache.exists() and not reauthorize:
        saved = read(cache)
        if saved["client_id"] != form["client_id"]:
            raise Stop("OAuth client changed. Run --whoami --reauthorize.")
        form.update(grant_type="refresh_token", refresh_token=saved["refresh_token"])
    else:
        form.update(consent(form["client_id"]))
    code, _, raw = request("POST", TOKEN, urlencode(form).encode(),
                           {"Content-Type": "application/x-www-form-urlencoded"})
    check(code, raw)
    token = json.loads(raw)
    if not set(SCOPES).issubset(token.get("scope", "").split()):
        raise Stop("Both YouTube scopes are required. Run --whoami --reauthorize.")
    refresh = token.get("refresh_token") or form.get("refresh_token")
    if refresh:
        save(cache, dict(client_id=form["client_id"], refresh_token=refresh))
    auth = {"Authorization": "Bearer " + token["access_token"]}
    code, _, raw = request("GET", CHANNEL, headers=auth)
    check(code, raw)
    page = json.loads(raw)
    if len(page.get("items", [])) != 1 or page.get("nextPageToken"):
        raise Stop("Choose exactly one channel with --whoami --reauthorize.")
    channel = page["items"][0]
    return auth, channel, time.time() + int(token["expires_in"]) - 90


def identify(channel, expected):
    cid = channel["id"]
    profile = channel["snippet"]
    handle = profile.get("customUrl", "")
    print(json.dumps([cid, handle, profile["title"]], ensure_ascii=False), flush=True)
    if expected is not None and not (expected == cid or
                                     (expected.startswith("@") and expected.casefold() == handle.casefold())):
        raise Stop("Wrong channel. Use --whoami --reauthorize to switch.")
    return cid


def transfer(session, data, auth, resume):
    # A status probe after every uncertain PUT handles a lost final response.
    total = len(data)
    offset = 0
    for attempt in range(8):
        headers = dict(auth, **{"Content-Type": "video/mp4",
                                 "Content-Range": f"bytes */{total}" if resume
                                 else f"bytes {offset}-{total-1}/{total}"})
        try:
            status, meta, raw = request("PUT", session, b"" if resume else data[offset:], headers)
        except NETWORK:
            status, meta = 503, {}
        if status in TRANSIENT:
            resume = True
            delay = 2 ** attempt
        elif status == 308:
            reported = meta.get("range")
            match = re.fullmatch(r"bytes=0-(\d+)", reported or "")
            if reported is not None and not match:
                raise Stop("Malformed server range. Upload paused.")
            next_byte = int(match.group(1)) + 1 if match else 0
            if not offset <= next_byte < total:
                raise Stop("Uncertain server offset. Check Studio before continuing.")
            offset, resume = next_byte, False
            delay = 0
        else:
            check(status, raw)
            return json.loads(raw)
        retry = meta.get("retry-after", "0")
        if not retry.isdecimal() or int(retry) > 120 or attempt == 7:
            break
        time.sleep(max(int(retry), delay))
    raise Stop("Upload interrupted. Session retained. Retry later with the same options.")


def candidate(root, row, ready, visibility):
    key, name = row["key"], row["file"]
    path = (root / name).resolve()
    if (not path.is_relative_to(root / ("shorts" if key.endswith("/short") else "videos")) or path.suffix != ".mp4"
            or path != root / name or ".." in Path(name).parts or Path(name).is_absolute()):
        raise Stop("Unexpected video path in manifest.")
    if name not in ready or not path.is_file():
        return None
    data = path.read_bytes()
    sha = hashlib.sha256(data).hexdigest()
    if not data or ready[name] != sha:
        raise Stop(f"Missing or changed approved bytes for {key}.")
    fields = ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage")
    snippet = {field: row["snippet"][field] for field in fields}
    text = root / "text" / (key.split("/")[0] + ".json")
    disclosure = read(text)["disclosure"] if text.is_file() else "This video uses AI-generated narration."
    if disclosure not in snippet["description"]:
        snippet["description"] += "\n\n" + disclosure
    if (not snippet["title"].strip() or len(snippet["title"]) > 100
            or len(snippet["description"].encode()) > 5000):
        raise Stop(f"Invalid title or description length for {key}.")
    body = json.dumps(dict(snippet=snippet, status=dict(privacyStatus=visibility,
                      containsSyntheticMedia=True)), sort_keys=True, ensure_ascii=False).encode()
    return data, body, dict(key=key, file=name, sha256=sha, metadata=hashlib.sha256(body).hexdigest())


def publish(private, auth, receipt, data, body, uploaded):
    path = private / "session.json"
    if path.exists():
        saved = read(path)
        if saved["receipt"] != receipt:
            raise Stop("An unfinished session belongs to a different upload. Resume it first.")
        url, resume = saved["url"], True
    else:
        headers = {**auth, "Content-Type": "application/json; charset=UTF-8",
                   "X-Upload-Content-Length": str(len(data)), "X-Upload-Content-Type": "video/mp4"}
        code, meta, raw = request("POST", INSERT, body, headers)
        check(code, raw)
        url, resume = meta["location"], False
        save(path, dict(receipt=receipt, url=url))
    result = transfer(url, data, auth, resume)
    video = result.get("id", "")
    if not re.fullmatch(r"[\w-]{11}", video, re.ASCII):
        raise Stop("YouTube returned no valid video ID. Check Studio. Session retained.")
    status = result.get("status", {})
    actual = status.get("privacyStatus")
    link = f"https://youtu.be/{video}"
    verified = (result.get("snippet", {}).get("channelId") == receipt["channelId"]
                and actual == receipt["requested"] and status.get("uploadStatus") in ("uploaded", "processed"))
    uploaded[receipt["key"]] = dict(receipt, id=video, url=link, privacyStatus=actual, verified=verified)
    save(private / "uploads.json", uploaded)
    print(receipt["key"], link, actual, flush=True)
    if not verified:
        raise Stop("Video ID recorded. Check the channel, visibility and processing status in Studio.")
    path.unlink()


def rotation(rows):
    # Each pass visits every locale once. Spread full and vertical cuts apart.
    languages = "en tr es pt fr de hi ja ar zh ko id pl ru vi nl uk ms th he tl fa bn".split()
    subjects = "734 733 735 736 737/short 738 739 740 741 742/short 734/short 737 740/short 742".split()
    def rank(row):
        lang, topic = row["key"].split("/", 1)
        i = languages.index(lang)
        return (subjects.index(topic) - i) % len(subjects), i
    return sorted(rows, key=rank)


def run(root, args):
    private = root / "private"
    if private.is_symlink():
        raise Stop("Expected a local private directory.")
    private.mkdir(mode=0o700, exist_ok=True)
    private.chmod(0o700)
    with (private / "youtube.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Stop("Another uploader is running.") from None
        if args.whoami:
            identify(login(private, args.reauthorize)[1], None)
            return
        ready = read(private / "ready.json")
        ledger = private / "uploads.json"
        uploaded = read(ledger) if ledger.exists() else {}
        pending = private / "session.json"
        active = read(pending)["receipt"]["key"] if pending.exists() else None
        rows = read(root / "manifest.json")
        if getattr(args, "with_shorts", False):
            rows += read(root / "shorts.json")
        if getattr(args, "rotate_topics", False):
            rows = rotation(rows)
        count, expiry = 0, 0
        for row in sorted(rows, key=lambda item: item["key"] != active):
            key = row["key"]
            if not re.fullmatch(r"[a-zA-Z0-9_-]+/\d+(?:/[a-zA-Z0-9_-]+)?", key):
                raise Stop("Unexpected manifest key.")
            lang, number = key.split("/")[:2]
            if (args.lang and lang != args.lang) or (args.case and number != args.case):
                continue
            if key in uploaded:
                if not uploaded[key].get("verified") or key == active:
                    raise Stop("Review the existing upload in Studio. No duplicate will be created.")
                continue
            item = candidate(root, row, ready, args.visibility)
            if item is None:
                continue
            data, body, receipt = item
            if any(r["sha256"] == receipt["sha256"] or r["file"] == row["file"] for r in uploaded.values()):
                raise Stop("These bytes or this file already have a receipt under another key.")
            if time.time() >= expiry:
                auth, channel, expiry = login(private)
                cid = identify(channel, args.channel)
                if any(r["channelId"] != cid for r in uploaded.values()):
                    raise Stop("This upload ledger belongs to another channel.")
            receipt.update(channelId=cid, requested=args.visibility)
            publish(private, auth, receipt, data, body, uploaded)
            count += 1
            if count >= args.limit:
                break
        if active and pending.exists():
            raise Stop("Previous session still pending. Check your filters and approved files.")
        print(f"Confirmed {count} new uploads. Receipts in private/uploads.json.")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--whoami", action="store_true")
    parser.add_argument("--reauthorize", action="store_true")
    parser.add_argument("--channel", help="Exact YouTube channel ID or @handle")
    parser.add_argument("--visibility", choices=["private", "unlisted", "public"])
    parser.add_argument("--limit", type=int, default=1)
    parser.add_argument("--with-shorts", action="store_true")
    parser.add_argument("--rotate-topics", action="store_true", help="Interleave topics, languages and formats")
    parser.add_argument("--lang")
    parser.add_argument("--case")
    args = parser.parse_args()
    if not args.whoami and (args.reauthorize or not args.channel or not args.visibility or args.limit < 1):
        parser.error("Use --whoami [--reauthorize] or --channel ID --visibility LEVEL [--limit N].")
    try:
        run(ROOT, args)
    except Stop as exc:
        sys.exit(str(exc))
    except (KeyError, ValueError, TypeError, AttributeError, *NETWORK):
        sys.exit("Upload stopped. Check local configuration, connection and saved session before retrying.")


if __name__ == "__main__":
    main()
