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
CID = PROFILE["id"]
OLD = dict(key="he/738", id="old_0123456", channelId=CID)
NEW = dict(OLD, id="new_0123456")


def resource(receipt, **status):
    return dict(id=receipt["id"], etag='"video-etag"', snippet=dict(channelId=receipt["channelId"]),
                status={"privacyStatus": "public", "uploadStatus": "processed", **status})


def listed(*items):
    return 200, {}, json.dumps({"items": items}).encode()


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

    def test_management_requires_separate_explicit_consent(self):
        yt.save(self.p / "client.json", {"installed": {"client_id": "desktop"}})
        saved = dict(client_id="desktop", refresh_token="upload-only")
        yt.save(self.p / "token.json", saved)
        browser = self.mock("youtube.consent", return_value={"code": "consented"})
        with self.assertRaisesRegex(yt.Stop, "--whoami --manage --reauthorize"):
            yt.login(self.p, manage=True)
        browser.assert_not_called()
        token = dict(access_token="test", refresh_token="separate", expires_in=3600,
                     scope="https://www.googleapis.com/auth/youtube.force-ssl")
        calls = self.mock("youtube.request", side_effect=[(200, {}, json.dumps(token).encode()),
                                                          listed(PROFILE)] * 2)
        yt.login(self.p, reauthorize=True, manage=True)
        yt.login(self.p, manage=True)
        browser.assert_called_once_with("desktop", (token["scope"],))
        self.assertEqual(yt.read(self.p / "token.json"), saved)
        self.assertIn(b"refresh_token=separate", calls.call_args_list[2].args[2])
        self.assertEqual((self.p / "manage-token.json").stat().st_mode & 0o777, 0o600)

    def test_wire_locales_keep_manifest_and_video_hashes(self):
        for language, locale, wire in [("he", "he-IL", "iw"), ("tl", "fil-PH", "fil"), ("en", "en-US", "en-US")]:
            self.row["key"] = language + "/738"
            self.row["snippet"].update(defaultLanguage=locale, defaultAudioLanguage=locale)
            data, body, receipt = yt.candidate(self.root, self.row, yt.read(self.p / "ready.json"), "public")
            snippet = json.loads(body)["snippet"]
            self.assertEqual((snippet["defaultLanguage"], snippet["defaultAudioLanguage"]), (wire, wire))
            self.assertEqual(self.row["snippet"]["defaultLanguage"], locale)
            self.assertEqual(receipt["sha256"], hashlib.sha256(data).hexdigest())
            self.assertEqual(receipt["metadata"], hashlib.sha256(body).hexdigest())

    def test_pending_pre_alias_session_resumes_exact_metadata(self):
        self.row["key"] = "he/738"
        self.row["snippet"].update(defaultLanguage="he-IL", defaultAudioLanguage="he-IL")
        yt.save(self.root / "manifest.json", [self.row])
        with patch.object(yt, "LANGUAGE_CODES", {}):
            _, _, receipt = yt.candidate(self.root, self.row, yt.read(self.p / "ready.json"), "private")
        receipt.update(channelId=CID, requested="private")
        yt.save(self.p / "session.json", dict(url=SESSION, receipt=receipt))
        calls = self.api(DONE)
        self.args.visibility = "public"
        with self.assertRaisesRegex(yt.Stop, "unfinished"):
            self.upload()
        calls.assert_not_called()
        self.args.visibility = "private"
        self.upload()
        self.assertEqual(calls.call_args.args[:3], ("PUT", SESSION, b""))
        self.assertEqual(yt.read(self.p / "uploads.json")["he/738"]["metadata"], receipt["metadata"])

    def test_metadata_errors_precede_api_calls(self):
        calls = self.api()
        invalid = [("title", "broken > title"), ("description", "<tag>"),
                   ("tags", ["aa"] + ["x " + "a" * 95] * 5), ("defaultAudioLanguage", "he_IL")]
        for key, value in invalid:
            with self.subTest(key=key):
                row = dict(self.row, snippet={**self.row["snippet"], key: value})
                yt.save(self.root / "manifest.json", [row])
                with self.assertRaisesRegex(yt.Stop, key):
                    self.upload()
        calls.assert_not_called()

    def test_rate_limits_retry_without_duplicate_bytes(self):
        rate = 403, {"retry-after": "6"}, b'{"error":{"errors":[{"reason":"userRateLimitExceeded"}]}}'
        calls = self.api(rate, START, (429, {}, b""), DONE)
        self.upload()
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["POST", "POST", "PUT", "PUT"])
        self.assertEqual(calls.call_args.args[2], b"")
        self.assertEqual(yt.time.sleep.call_args_list[0].args, (6,))

    def test_incomplete_upload_honors_retry_after_and_offset(self):
        calls = self.api(START, (308, {"range": "bytes=0-1", "retry-after": "3"}, b""), DONE)
        self.upload()
        yt.time.sleep.assert_called_once_with(3)
        self.assertEqual(calls.call_args.args[2], self.video.read_bytes()[2:])

    def test_unavailable_upload_limit_does_not_blindly_retry(self):
        calls = self.api((400, {}, b'{"error":{"message":"The user has exceeded the number of videos"}}'))
        with self.assertRaises(yt.Limit) as caught:
            self.upload()
        self.assertEqual(caught.exception.kind, "channel")
        self.assertEqual(calls.call_count, 1)

    def test_error_reports_field_and_reason_without_private_message(self):
        raw = json.dumps({"error": {"status": "INVALID_ARGUMENT", "errors": [
            {"reason": "badRequest", "location": "snippet.defaultAudioLanguage"}],
            "message": "Private text and https://example.org/?token=hidden"}}).encode()
        calls = self.api((400, {}, raw))
        with self.assertRaises(yt.Stop) as exc:
            self.upload()
        self.assertIn("defaultAudioLanguage", str(exc.exception))
        self.assertIn("INVALID_ARGUMENT", str(exc.exception))
        self.assertIn("badRequest", str(exc.exception))
        self.assertNotIn("hidden", str(exc.exception))
        self.assertNotIn("Private", str(exc.exception))
        self.assertEqual(calls.call_count, 1)
        self.assertFalse((self.p / "session.json").exists())

    def test_video_status_batches_retry_and_handle_missing(self):
        ids = [str(i).zfill(11) for i in range(53)]
        calls = self.api((503, {}, b""), listed(*(resource(dict(NEW, id=v)) for v in ids[:50])),
                         listed(resource(dict(NEW, id=ids[-1]))))
        result = yt.video_statuses(AUTH, ids + ids)
        self.assertEqual(list(result), ids[:50] + ids[-1:])
        self.assertEqual(calls.call_count, 3)
        query = parse_qs(urlsplit(calls.call_args.args[1]).query)
        self.assertEqual(query["part"], ["snippet,status"])
        self.assertEqual(query["id"], [",".join(ids[50:])])

    def test_transient_http_exhaustion_is_retryable(self):
        raw = json.dumps({"error": {"errors": [{"reason": "backendError"}],
                                     "message": "Private text https://example.org/?token=hidden"}}).encode()
        calls = self.api(*[(503, {}, raw)] * 4)
        with self.assertRaises(yt.Transient) as caught:
            yt.video_statuses(AUTH, [NEW["id"]])
        self.assertIsInstance(caught.exception, yt.Stop)
        self.assertIsInstance(caught.exception, OSError)
        self.assertIn("HTTP 503 during videos.list (backendError)", str(caught.exception))
        self.assertNotIn("hidden", str(caught.exception))
        self.assertEqual(calls.call_count, 4)

    def test_network_exhaustion_is_retryable(self):
        calls = self.api(*[OSError("down") for _ in range(4)])
        with self.assertRaisesRegex(yt.Transient, "HTTP 503 during videos.list"):
            yt.video_statuses(AUTH, [NEW["id"]])
        self.assertEqual(calls.call_count, 4)

    def test_transient_with_unusable_retry_after_is_retryable(self):
        calls = self.api((503, {"retry-after": "999"}, b""))
        with self.assertRaises(yt.Transient):
            yt.video_statuses(AUTH, [NEW["id"]])
        self.assertEqual(calls.call_count, 1)

    def test_rate_limit_exhaustion_still_raises_limit(self):
        calls = self.api(*[(429, {}, b"")] * 4)
        with self.assertRaises(yt.Limit) as caught:
            yt.video_statuses(AUTH, [NEW["id"]])
        self.assertEqual(caught.exception.kind, "rate")
        self.assertNotIsInstance(caught.exception, OSError)
        self.assertEqual(calls.call_count, 4)

    def test_exhausted_transfer_is_retryable_and_retains_session(self):
        calls = self.api(START, *[(503, {}, b"")] * 8)
        with self.assertRaisesRegex(yt.Transient, "Session retained"):
            self.upload()
        self.assertEqual(calls.call_count, 9)
        self.assertTrue((self.p / "session.json").exists())

    def test_live_verification_requires_public_processed_owner(self):
        self.api(listed(), listed(resource(NEW, uploadStatus="uploaded")),
                 listed(resource(NEW, privacyStatus="unlisted")), listed(resource(NEW)),
                 listed(resource(dict(NEW, channelId="other"))), listed(resource(NEW, uploadStatus="rejected")))
        for expected in (False, False, False, True):
            self.assertIs(yt.verify_public(AUTH, CID, NEW["id"]), expected)
        for reason in ("channel", "rejected"):
            with self.assertRaisesRegex(yt.Stop, reason):
                yt.verify_public(AUTH, CID, NEW["id"])

    def test_retirement_refuses_mismatched_pairs(self):
        calls = self.api()
        for replacement in (OLD, dict(NEW, channelId="other"), dict(NEW, key="he/738/short"), dict(NEW, id="!")):
            with self.assertRaises(yt.Stop):
                yt.unlist_replaced(AUTH, CID, OLD, replacement)
        calls.assert_not_called()

    def test_retirement_refuses_nonpublic_or_wrong_owner_live(self):
        cases = [(resource(OLD),), (resource(OLD), resource(NEW, uploadStatus="uploaded")),
                 (resource(OLD), resource(NEW, privacyStatus="private")),
                 (resource(OLD, privacyStatus="private"), resource(NEW)),
                 (resource(dict(OLD, channelId="other")), resource(NEW)),
                 (resource(OLD), resource(dict(NEW, channelId="other")))]
        calls = self.api(*(listed(*pair) for pair in cases))
        for _ in cases:
            with self.assertRaises(yt.Stop):
                yt.unlist_replaced(AUTH, CID, OLD, NEW)
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["GET"] * len(cases))

    def test_retirement_preserves_status_and_verifies_readback(self):
        preserved = dict(license="creativeCommon", publicStatsViewable=True, embeddable=True,
                         containsSyntheticMedia=True, selfDeclaredMadeForKids=False)
        before = resource(OLD, madeForKids=False, **preserved)
        after = resource(OLD, privacyStatus="unlisted", **preserved)
        calls = self.api(listed(before, resource(NEW)), (200, {}, b"{}"), listed(after),
                         listed(after, resource(NEW)))
        for _ in range(2):
            self.assertEqual(yt.unlist_replaced(AUTH, CID, OLD, NEW), "unlisted")
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["GET", "PUT", "GET", "GET"])
        put = calls.call_args_list[1].args
        self.assertEqual(put[1], yt.UPDATE_STATUS)
        self.assertEqual(json.loads(put[2]), dict(id=OLD["id"], status=dict(preserved, privacyStatus="unlisted")))
        self.assertEqual(put[3]["If-Match"], before["etag"])

    def test_visibility_readback_waits_for_propagation_without_another_write(self):
        visible = listed(resource(OLD))
        calls = self.api(listed(resource(OLD), resource(NEW)), (200, {}, b"{}"),
                         visible, visible, listed(resource(OLD, privacyStatus="unlisted")))
        self.assertEqual(yt.unlist_replaced(AUTH, CID, OLD, NEW), "unlisted")
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["GET", "PUT", "GET", "GET", "GET"])
        self.assertEqual([c.args[0] for c in yt.time.sleep.call_args_list], [2, 4])

    def test_visibility_readback_stops_when_original_stays_public(self):
        calls = self.api(listed(resource(OLD), resource(NEW)), (200, {}, b"{}"),
                         *[listed(resource(OLD))] * 5)
        with self.assertRaisesRegex(yt.Stop, "verify"):
            yt.unlist_replaced(AUTH, CID, OLD, NEW)
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["GET", "PUT"] + ["GET"] * 5)

    def test_visibility_readback_stops_on_unexpected_result(self):
        for result in (listed(), listed(resource(OLD, privacyStatus="private")),
                       listed(resource(dict(OLD, channelId="other"), privacyStatus="unlisted"))):
            with self.subTest(result=result):
                calls = self.api(listed(resource(OLD), resource(NEW)), (200, {}, b"{}"), result)
                with self.assertRaises(yt.Stop):
                    yt.unlist_replaced(AUTH, CID, OLD, NEW)
                self.assertEqual(calls.call_count, 3)
                yt.time.sleep.assert_not_called()

    def test_uncertain_mutation_is_read_back_never_blindly_repeated(self):
        calls = self.api(listed(resource(OLD), resource(NEW)), TimeoutError(), listed(resource(OLD)))
        with self.assertRaisesRegex(yt.Stop, "verify"):
            yt.unlist_replaced(AUTH, CID, OLD, NEW)
        self.assertEqual([c.args[0] for c in calls.call_args_list], ["GET", "PUT", "GET"])

    def test_stale_video_precondition_stops_without_repeating_write(self):
        original = dict(resource(OLD), etag="opaqueValue")
        calls = self.api(listed(original, resource(NEW)), (412, {}, b""))
        with self.assertRaisesRegex(yt.Stop, "412"):
            yt.unlist_replaced(AUTH, CID, OLD, NEW)
        self.assertEqual(calls.call_args.args[3]["If-Match"], '"opaqueValue"')
        self.assertEqual(calls.call_count, 2)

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
