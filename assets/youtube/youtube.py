#!/usr/bin/env python3
"""Upload approved WebBrain videos, one at a time (Python 3.9+, macOS/Linux).

Save Google's Desktop OAuth JSON as private/client.json. Never commit private/.
python3 youtube.py --whoami
python3 youtube.py --channel @handle --visibility private --limit 1 --lang en --case 733
python3 youtube.py --whoami --manage --reauthorize  # optional, separate visibility-management consent

Reuse this directory across runs. private/uploads.json contains completed links.
If interrupted, rerun with the same settings to resume private/session.json.
Do not remove an unresolved session until you have reconciled it in Studio.
"""
import argparse
import base64
from email.utils import parsedate_to_datetime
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
MANAGE_SCOPES = ("https://www.googleapis.com/auth/youtube.force-ssl",)
API = "https://youtube.googleapis.com"
INSERT = API + "/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status,id&notifySubscribers=false"
TOKEN = "https://oauth2.googleapis.com/token"
CHANNEL = API + "/youtube/v3/channels?part=snippet&mine=true"
VIDEOS = API + "/youtube/v3/videos"
UPDATE_STATUS = VIDEOS + "?part=status"
TRANSIENT = {408, 500, 502, 503, 504}
NETWORK = (OSError, http.client.HTTPException)
VIDEO_ID = re.compile(r"[A-Za-z0-9_-]{11}")
# YouTube names these languages differently from our voice renderer. Change
# only the outgoing metadata, never the source manifest or approved video.
LANGUAGE_CODES = {"he-IL": "iw", "he": "iw", "fil-PH": "fil", "tl": "fil"}


class Stop(Exception):
    """A public, non-sensitive error safe for the console."""


class Limit(Stop):
    def __init__(self, kind):
        self.kind = kind
        super().__init__(f"YouTube quota or upload limit reached ({kind}). Resume after the limit resets.")


class Transient(Stop, OSError):
    """Transient API failure after immediate retries, or one that cannot
    be scheduled within them.

    A Stop so interactive runs print the safe message, and an OSError so
    release.tick() takes its NETWORK branch and schedules a retry instead
    of the permanent stopped state.
    """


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
    } or method not in {"GET", "POST", "PUT"} or (method == "PUT" and url != UPDATE_STATUS
                               and (u.path != "/upload/youtube/v3/videos"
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


def limit_kind(status, raw):
    if status < 400:
        return None
    if (b"uploadLimitExceeded" in raw or b"exceeded the number of videos" in raw.lower()
            or b"upload limit" in raw.lower()):
        return "channel"
    if b"quotaExceeded" in raw or b"dailyLimitExceeded" in raw:
        return "daily"
    if status == 429 or b"ratelimitexceeded" in raw.lower():
        return "rate"
    return None


def check(status, raw, *, operation="upload"):
    if status in (200, 201):
        return
    kind = limit_kind(status, raw)
    if kind:
        raise Limit(kind)
    if status in (404, 410) and operation == "upload":
        raise Stop("Session unavailable. Check Studio before attempting any new upload.")
    if status == 401 or b"invalid_grant" in raw:
        flag = " --manage" if operation in ("management login", "videos.update") else ""
        raise Stop(f"Authorization expired. Run --whoami{flag} --reauthorize.")
    # Google can include request contents, signed URLs and OAuth details in
    # messages. Surface only machine-readable reason codes and known fields.
    info = []
    try:
        error = json.loads(raw)["error"]
        for item in [error, *error.get("errors", []), *error.get("details", [])]:
            for code in (item.get("reason"), item.get("status")):
                if isinstance(code, str) and re.fullmatch(r"[A-Za-z][A-Za-z_]{1,63}", code):
                    info.append(code)
        message = json.dumps(error).lower()
        for field in ("defaultAudioLanguage", "defaultLanguage", "categoryId", "privacyStatus",
                      "title", "description", "tags", "containsSyntheticMedia"):
            if field.lower() in message:
                info.append(field)
    except (ValueError, TypeError, KeyError, AttributeError):
        pass
    details = f" ({', '.join(dict.fromkeys(info))})" if info else ""
    message = f"Google returned HTTP {status} during {operation}{details}."
    # Limits handled above keep their cooldown. A transient status reaching
    # here has exhausted immediate retries (api_request) or cannot be
    # scheduled within them, so stay retryable for the release scheduler
    # instead of becoming a permanent Stop. The visibility mutation never
    # calls check() for transient codes; it reconciles by reading back.
    if status in TRANSIENT:
        raise Transient(message)
    raise Stop(message)


def retry_delay(status, meta, raw, attempt):
    kind = limit_kind(status, raw)
    if kind in ("channel", "daily") or (status != 308 and status not in TRANSIENT and kind != "rate"):
        return None
    retry = meta.get("retry-after", "0")
    try:
        seconds = int(retry) if retry.isdecimal() else parsedate_to_datetime(retry).timestamp() - time.time()
    except (ValueError, OverflowError, TypeError):
        return None
    minimum = 0 if status == 308 else 2 ** attempt
    return max(minimum, seconds) if seconds <= 120 else None


def api_request(method, url, body=None, headers=None, *, operation):
    """Retry reads and session initialization, never a visibility mutation."""
    if method != "GET" and (method != "POST" or url != INSERT):
        raise Stop("Unexpected method for retryable API call.")
    for attempt in range(4):
        try:
            status, meta, raw = request(method, url, body, headers)
        except NETWORK:
            status, meta, raw = 503, {}, b""
        if status in (200, 201):
            return meta, json.loads(raw) if raw else {}
        if status == 308:
            raise Stop(f"Unexpected redirect during {operation}.")
        delay = retry_delay(status, meta, raw, attempt)
        if delay is None or attempt == 3:
            # check() raises Limit for limits and Transient for transient
            # statuses (including the synthesized 503 above), so exhausting
            # these retries stays recoverable by the scheduler.
            check(status, raw, operation=operation)
        time.sleep(delay)


def consent(client_id, scopes=SCOPES):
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
        query = urlencode(dict(client_id=client_id, response_type="code", scope=" ".join(scopes),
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


def login(private, reauthorize=False, *, manage=False):
    path = private / "client.json"
    if not path.is_file() or path.is_symlink():
        raise Stop("Place Google's Desktop app credentials in private/client.json.")
    client = read(path).get("installed", {})
    if not client.get("client_id"):
        raise Stop("Expected a Desktop OAuth client, not a web client or API key.")
    form = {k: client[k] for k in ("client_id", "client_secret") if k in client}
    cache = private / ("manage-token.json" if manage else "token.json")
    command = "--whoami --manage --reauthorize" if manage else "--whoami --reauthorize"
    scopes = MANAGE_SCOPES if manage else SCOPES
    operation = "management login" if manage else "login"
    if cache.is_symlink():
        raise Stop("Expected a local OAuth token file.")
    if cache.exists() and not reauthorize:
        saved = read(cache)
        if saved["client_id"] != form["client_id"]:
            raise Stop(f"OAuth client changed. Run {command}.")
        form.update(grant_type="refresh_token", refresh_token=saved["refresh_token"])
    elif manage and not reauthorize:
        raise Stop(f"Management access is not configured. Run {command}.")
    else:
        form.update(consent(form["client_id"], scopes))
    code, _, raw = request("POST", TOKEN, urlencode(form).encode(),
                           {"Content-Type": "application/x-www-form-urlencoded"})
    check(code, raw, operation=operation)
    token = json.loads(raw)
    if not set(scopes).issubset(token.get("scope", "").split()):
        raise Stop(f"Missing required YouTube permissions. Run {command}.")
    refresh = token.get("refresh_token") or form.get("refresh_token")
    if refresh:
        save(cache, dict(client_id=form["client_id"], refresh_token=refresh))
    auth = {"Authorization": "Bearer " + token["access_token"]}
    _, page = api_request("GET", CHANNEL, headers=auth, operation=operation)
    if len(page.get("items", [])) != 1 or page.get("nextPageToken"):
        raise Stop(f"Choose exactly one channel with {command}.")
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


def video_statuses(auth, ids):
    """Return video resources by exact ID. Inaccessible IDs are absent."""
    ids = list(dict.fromkeys(ids))
    if any(not isinstance(v, str) or not VIDEO_ID.fullmatch(v) for v in ids):
        raise Stop("Invalid YouTube video ID.")
    resources = {}
    for i in range(0, len(ids), 50):
        batch = ids[i:i + 50]
        query = urlencode({"part": "snippet,status", "id": ",".join(batch)})
        _, page = api_request("GET", VIDEOS + "?" + query, headers=auth, operation="videos.list")
        for item in page.get("items", []):
            video_id = item.get("id")
            if video_id not in batch or video_id in resources:
                raise Stop("Unexpected video ID in videos.list response.")
            resources[video_id] = item
    return resources


def _public(item, channel_id):
    if not item:
        return False
    if not channel_id or item.get("snippet", {}).get("channelId") != channel_id:
        raise Stop("Wrong channel in videos.list response.")
    status = item.get("status", {})
    upload = status.get("uploadStatus")
    if upload in {"failed", "rejected", "deleted"}:
        raise Stop(f"Video {item['id']} has upload status {upload}. Check Studio.")
    return upload == "processed" and status.get("privacyStatus") == "public"


def verify_public(auth, channel_id, video_id):
    """One live check. Missing, private, unlisted or still processing returns False."""
    return _public(video_statuses(auth, [video_id]).get(video_id), channel_id)


def unlist_replaced(auth, channel_id, original, replacement):
    """Only retire an exact-key original after checking both IDs live on the same channel."""
    key = original.get("key")
    old, new = original.get("id"), replacement.get("id")
    if (not key or key != replacement.get("key") or not old or not new or old == new
            or not channel_id or original.get("channelId") != channel_id
            or replacement.get("channelId") != channel_id):
        raise Stop("Expected distinct video IDs with matching receipt keys and channel.")
    videos = video_statuses(auth, [old, new])
    if not _public(videos.get(new), channel_id):
        raise Stop("Replacement is not public and processed. Original unchanged.")
    before = videos.get(old)
    if not _public(before, channel_id):
        if before and before.get("status", {}).get("privacyStatus") == "unlisted":
            return "unlisted"
        raise Stop("Original is missing or not public and processed. No visibility change.")

    # videos.update replaces writable fields of each supplied part. Keep the
    # original's license and playback settings, and never submit the snippet.
    current = before["status"]
    fields = ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids",
              "containsSyntheticMedia")
    status = {k: current[k] for k in fields if k in current}
    status["privacyStatus"] = "unlisted"
    body = json.dumps({"id": old, "status": status}).encode()
    headers = {**auth, "Content-Type": "application/json; charset=UTF-8"}
    if before.get("etag"):
        etag = before["etag"]
        headers["If-Match"] = etag if etag.startswith(('"', 'W/"')) else f'"{etag}"'
    # If a write may have succeeded, always reconcile via a fresh read.
    # A later retry must start from another live check of the replacement.
    try:
        code, _, raw = request("PUT", UPDATE_STATUS, body, headers)
    except NETWORK:
        code = None
    if code is not None and code not in TRANSIENT:
        check(code, raw, operation="videos.update")
    # A successful update can be visible to videos.list a few seconds later.
    # Retry only reads of a still-public original, never the visibility write.
    for delay in (0, 2, 4, 8, 16):
        if delay:
            time.sleep(delay)
        after = video_statuses(auth, [old]).get(old)
        if not _public(after, channel_id):
            if after and after.get("status", {}).get("privacyStatus") == "unlisted":
                return "unlisted"
            break
        if code not in (200, 201):
            break
    raise Stop("Could not verify the visibility change. Check the original in Studio.")


def transfer(session, data, auth, resume):
    # A status probe after every uncertain PUT handles a lost final response.
    if session == UPDATE_STATUS:
        raise Stop("Refusing an unexpected upload URL.")
    total = len(data)
    offset = 0
    for attempt in range(8):
        headers = dict(auth, **{"Content-Type": "video/mp4",
                                 "Content-Range": f"bytes */{total}" if resume
                                 else f"bytes {offset}-{total-1}/{total}"})
        try:
            status, meta, raw = request("PUT", session, b"" if resume else data[offset:], headers)
        except NETWORK:
            status, meta, raw = 503, {}, b""
        delay = retry_delay(status, meta, raw, attempt)
        if status == 308:
            if delay is None:
                break
            reported = meta.get("range")
            match = re.fullmatch(r"bytes=0-(\d+)", reported or "")
            if reported is not None and not match:
                raise Stop("Malformed server range. Upload paused.")
            next_byte = int(match.group(1)) + 1 if match else 0
            if not offset <= next_byte < total:
                raise Stop("Uncertain server offset. Check Studio before continuing.")
            offset, resume = next_byte, False
        elif delay is not None:
            resume = True
        else:
            check(status, raw)
            return json.loads(raw)
        if attempt == 7:
            if limit_kind(status, raw):
                check(status, raw)
            break
        if delay:
            time.sleep(delay)
    # Only an incomplete or transient transfer reaches here (other statuses
    # return or raise in check() above), and the session is retained, so
    # let the scheduler resume it instead of stopping permanently.
    raise Transient("Upload interrupted. Session retained. Retry later with the same options.")


def _validate_snippet(key, snippet):
    title, description, tags = (snippet[k] for k in ("title", "description", "tags"))
    if not isinstance(title, str) or not title.strip() or len(title) > 100 or re.search(r"[<>]", title):
        raise Stop(f"Invalid title for {key}.")
    if (not isinstance(description, str) or len(description.encode()) > 5000
            or re.search(r"[<>]", description)):
        raise Stop(f"Invalid description for {key}.")
    if (not isinstance(tags, list) or any(not isinstance(t, str) or not t.strip()
                                           or len(t) > 100 for t in tags)
            or sum(len(t) + 2 * (" " in t) for t in tags) + len(tags) - 1 > 500):
        raise Stop(f"Invalid tags for {key}.")
    for field in ("defaultLanguage", "defaultAudioLanguage"):
        value = snippet[field]
        if not isinstance(value, str) or not re.fullmatch(r"[a-z]{2,3}(-[A-Za-z0-9]{2,8})*", value):
            raise Stop(f"Invalid {field} for {key}.")
        snippet[field] = LANGUAGE_CODES.get(value, value)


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
    _validate_snippet(key, snippet)
    body = json.dumps(dict(snippet=snippet, status=dict(privacyStatus=visibility,
                      containsSyntheticMedia=True)), sort_keys=True, ensure_ascii=False).encode()
    return data, body, dict(key=key, file=name, sha256=sha, metadata=hashlib.sha256(body).hexdigest())


def publish(private, auth, receipt, data, body, uploaded):
    path = private / "session.json"
    if path.exists():
        saved = read(path)
        if saved["receipt"] != receipt:
            # The server already holds the metadata of a pending session. A
            # locale alias is safe only if the prior payload hash matches exactly.
            previous = {"he": "he-IL", "tl": "fil-PH"}.get(receipt["key"].split("/")[0])
            payload = json.loads(body)
            if previous and all(payload["snippet"][k] == LANGUAGE_CODES[previous]
                                for k in ("defaultLanguage", "defaultAudioLanguage")):
                payload["snippet"].update(defaultLanguage=previous, defaultAudioLanguage=previous)
                legacy = json.dumps(payload, sort_keys=True, ensure_ascii=False).encode()
                receipt = dict(receipt, metadata=hashlib.sha256(legacy).hexdigest())
            if saved["receipt"] != receipt:
                raise Stop("An unfinished session belongs to a different upload. Resume it first.")
        url, resume = saved["url"], True
    else:
        headers = {**auth, "Content-Type": "application/json; charset=UTF-8",
                   "X-Upload-Content-Length": str(len(data)), "X-Upload-Content-Type": "video/mp4"}
        meta, _ = api_request("POST", INSERT, body, headers, operation=f"videos.insert for {receipt['key']}")
        if not meta.get("location"):
            raise Stop("Missing resumable upload URL in videos.insert response.")
        url, resume = meta["location"], False
        save(path, dict(receipt=receipt, url=url))
    result = transfer(url, data, auth, resume)
    video = result.get("id", "")
    if not VIDEO_ID.fullmatch(video):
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
            identify(login(private, args.reauthorize, manage=getattr(args, "manage", False))[1], None)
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
    parser.add_argument("--manage", action="store_true",
                        help="Check separate management access with --whoami. Add --reauthorize for consent.")
    parser.add_argument("--channel", help="Exact YouTube channel ID or @handle")
    parser.add_argument("--visibility", choices=["private", "unlisted", "public"])
    parser.add_argument("--limit", type=int, default=1)
    parser.add_argument("--with-shorts", action="store_true")
    parser.add_argument("--rotate-topics", action="store_true", help="Interleave topics, languages and formats")
    parser.add_argument("--lang")
    parser.add_argument("--case")
    args = parser.parse_args()
    if not args.whoami and (args.reauthorize or args.manage or not args.channel or not args.visibility or args.limit < 1):
        parser.error("Use --whoami [--reauthorize] or --channel ID --visibility LEVEL [--limit N].")
    try:
        run(ROOT, args)
    except Stop as exc:
        sys.exit(str(exc))
    except (KeyError, ValueError, TypeError, AttributeError, *NETWORK):
        sys.exit("Upload stopped. Check local configuration, connection and saved session before retrying.")


if __name__ == "__main__":
    main()
