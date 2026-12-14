"""Local tests with synthetic fixtures. No Google credentials or API access."""
import hashlib
import io
import json
from pathlib import Path
from types import SimpleNamespace
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch
from urllib.parse import parse_qs, urlsplit
import youtube as yt


PROFILE = dict(id="UCExample", snippet=dict(title="WebBrain", customUrl="@WebBrain"))
AUTH = {"Authorization": "Bearer dummy"}
SESSION = "https://www.googleapis.com/upload/youtube/v3/videos?upload_id=dummy"
START = 200, {"location": SESSION}, b""
DONE = 201, {}, json.dumps(dict(
    id="abcdefghijk", snippet=dict(channelId=PROFILE["id"]),
    status=dict(privacyStatus="private", uploadStatus="uploaded"))).encode()


class Upload(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.p = self.root / "private"
        self.p.mkdir()
        self.key = "en/733"
        self.name = "videos/en/python.mp4"
        self.video = self.root / self.name
        self.video.parent.mkdir(parents=True)
        self.video.write_bytes(b"0123456789")
        snippet = dict(title="Check a package", description="Test on PyPI", tags=["Python"],
                       categoryId="28", defaultLanguage="en", defaultAudioLanguage="en")
        self.row = dict(file=self.name, key=self.key, snippet=snippet)
        yt.save(self.root / "manifest.json", [self.row])
        yt.save(self.p / "ready.json", {self.name: hashlib.sha256(self.video.read_bytes()).hexdigest()})
        self.args = SimpleNamespace(channel="@webbrain", visibility="private", limit=1,
                                    lang=None, case=None, whoami=False)
        self.mock("builtins.print")
        self.mock("youtube.time.sleep")
        self.mock("youtube.http.client.HTTPSConnection", side_effect=AssertionError("unmocked request"))

    def mock(self, target, **kw):
        context = patch(target, **kw)
        self.addCleanup(context.stop)
        return context.start()

    def api(self, *responses):
        self.mock("youtube.login", return_value=(AUTH, PROFILE, float("inf")))
        return self.mock("youtube.request", side_effect=responses)

    def upload(self):
        yt.run(self.root, self.args)

    def test_login_and_cache(self):
        yt.save(self.p / "client.json", {"installed": {"client_id": "desktop"}})
        self.mock("youtube.consent", return_value={"code": "dummy"})
        token = dict(access_token="test", refresh_token="refresh", expires_in=3600, scope=" ".join(yt.SCOPES))
        reply = 200, {}, json.dumps({"items": [PROFILE]}).encode()
        calls = self.mock("youtube.request", side_effect=[(200, {}, json.dumps(token).encode()), reply] * 2)
        self.assertEqual(yt.login(self.p)[1], PROFILE)
        self.assertEqual((self.p / "token.json").stat().st_mode & 0o777, 0o600)
        self.assertNotIn("access_token", yt.read(self.p / "token.json"))
        yt.login(self.p)
        self.assertIn(b"grant_type=refresh_token", calls.call_args_list[2].args[2])
        self.assertIn("mine=true", calls.call_args_list[1].args[1])

    def test_consent_uses_pkce_and_rejects_wrong_state(self):
        # Exercise the callback in memory, with fake server and browser objects.
        server = self.mock("youtube.http.server.HTTPServer")
        fake = server.return_value.__enter__.return_value
        fake.server_port = 12345
        browser = self.mock("youtube.webbrowser.open", return_value=True)
        def callback():
            params = parse_qs(urlsplit(browser.call_args.args[0]).query)
            cls = server.call_args.args[1]
            handler = cls.__new__(cls)
            handler.send_error = Mock()
            handler.path = "/?code=no&state=wrong"
            handler.do_GET()
            handler.send_error.assert_called_once_with(400)
            handler.wfile = io.BytesIO()
            handler.request_version = "HTTP/1.1"
            handler.requestline = "GET / HTTP/1.1"
            handler.path = "/?code=yes&state=" + params["state"][0]
            handler.do_GET()
        fake.handle_request.side_effect = callback
        form = yt.consent("client")
        params = parse_qs(urlsplit(browser.call_args.args[0]).query)
        self.assertEqual(form["code"], "yes")
        self.assertEqual(form["redirect_uri"], "http://127.0.0.1:12345/")
        challenge = yt.base64.urlsafe_b64encode(hashlib.sha256(form["code_verifier"].encode()).digest())
        self.assertEqual(params["code_challenge"], [challenge.rstrip(b"=").decode()])

    def test_channel_guard(self):
        api = self.api()
        self.args.channel = "@elsewhere"
        with self.assertRaisesRegex(yt.Stop, "Wrong channel"):
            self.upload()
        api.assert_not_called()

    def test_skip_unapproved_or_missing(self):
        api = self.api()
        self.args.lang = "de"
        self.upload()
        self.args.lang = None
        yt.save(self.p / "ready.json", {})
        self.upload()
        self.video.unlink()
        self.upload()
        api.assert_not_called()

    def test_tamper_and_traversal(self):
        api = self.api()
        self.video.write_bytes(b"changed")
        with self.assertRaisesRegex(yt.Stop, "changed"):
            self.upload()
        yt.save(self.root / "manifest.json", [dict(self.row, file="videos/../private/token.json")])
        with self.assertRaisesRegex(yt.Stop, "path"):
            self.upload()
        api.assert_not_called()

    def test_resume_no_duplicate(self):
        api = self.api(START, TimeoutError(), (308, {"range": "bytes=0-4"}, b""), DONE)
        self.upload()
        self.upload()
        post, put, probe, rest = [step.args for step in api.call_args_list]
        self.assertIn("notifySubscribers=false", post[1])
        self.assertIn("AI-generated", json.loads(post[2])["snippet"]["description"])
        self.assertEqual(put[2], self.video.read_bytes())
        self.assertEqual(probe[2], b"")
        self.assertEqual(probe[3]["Content-Range"], "bytes */10")
        self.assertEqual(rest[2], b"56789")
        self.assertEqual(rest[3]["Content-Range"], "bytes 5-9/10")
        self.assertFalse((self.p / "session.json").exists())
        self.assertEqual(yt.read(self.p / "uploads.json")[self.key]["url"], "https://youtu.be/abcdefghijk")

    def test_unexpected_session_host(self):
        with self.assertRaisesRegex(yt.Stop, "unexpected"):
            yt.transfer("https://example.org/upload/youtube/v3/videos?upload_id=dummy", b"x", AUTH, False)

    def test_quota_pauses_batch_and_reconciles_completion(self):
        api = self.api(START, (403, {}, b"quotaExceeded"), DONE)
        with self.assertRaisesRegex(yt.Stop, "quota"):
            self.upload()
        self.assertEqual((self.p / "session.json").stat().st_mode & 0o777, 0o600)
        self.upload()
        self.assertEqual([step.args[0] for step in api.call_args_list], ["POST", "PUT", "PUT"])
        self.assertEqual(api.call_args.args[2], b"")

    def test_different_limits(self):
        for detail,kind in [(b"quotaExceeded","daily"),(b"uploadLimitExceeded","channel"),(b"rateLimitExceeded","rate")]:
            with self.assertRaises(yt.Limit) as caught:
                yt.check(403,detail)
            self.assertEqual(caught.exception.kind,kind)

    def test_ambiguous_response_preserves_session(self):
        api = self.api(START, (201, {}, b"{}"), (404, {}, b""))
        with self.assertRaisesRegex(yt.Stop, "valid video ID"):
            self.upload()
        self.args.visibility = "public"
        with self.assertRaisesRegex(yt.Stop, "unfinished"):
            self.upload()
        self.args.visibility = "private"
        with self.assertRaisesRegex(yt.Stop, "Session unavailable"):
            self.upload()
        self.assertEqual(sum(call.args[0] == "POST" for call in api.call_args_list), 1)

    def test_privacy_mismatch_stops(self):
        api = self.api(START, DONE)
        self.args.visibility = "public"
        with self.assertRaisesRegex(yt.Stop, "visibility"):
            self.upload()
        with self.assertRaisesRegex(yt.Stop, "No duplicate"):
            self.upload()
        self.assertFalse(yt.read(self.p / "uploads.json")[self.key]["verified"])
        self.assertEqual(api.call_count, 2)


if __name__ == "__main__":
    unittest.main()
