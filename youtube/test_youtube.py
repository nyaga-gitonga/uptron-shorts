"""python -m unittest discover youtube — runs against a local stand-in for Google and GitHub."""
import contextlib
import hashlib
import http.server
import io
import json
import os
import subprocess
import tempfile
import threading
import unittest
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

import authorize
import upload

VIDEO = b"not really a video" * 5000
NOW = datetime.now(timezone.utc)


class FakeGoogle(http.server.BaseHTTPRequestHandler):
    def handle_any(self) -> None:
        fake, body = self.server, self.rfile.read(int(self.headers.get("Content-Length", 0)))
        fake.calls.append((self.command, self.path, dict(self.headers), body))
        status, headers, reply = 200, {}, b"{}"
        if self.path.endswith(".mp4"):
            reply = VIDEO
        elif self.path == "/token":
            status, reply = fake.token_reply
        elif self.path.startswith("/upload"):
            headers["Location"] = f"{fake.base}/session"
        elif self.path == "/session":
            step = fake.steps.pop(0) if fake.steps else "ok"
            if step == "ok":
                reply = json.dumps({"id": "abcdefghijk", "snippet": {"channelId": fake.channel}}).encode()
            elif isinstance(step, tuple):
                status, headers["Range"], reply = 308, f"bytes=0-{step[0] - 1}", b""
            else:
                status = step
        self.send_response(status)
        for name, value in headers.items():
            self.send_header(name, value)
        self.send_header("Content-Length", str(len(reply)))
        self.end_headers()
        self.wfile.write(reply)

    do_GET = do_POST = do_PUT = handle_any

    def log_message(self, *_: object) -> None:
        pass


class WithFakeGoogle(unittest.TestCase):
    def setUp(self) -> None:
        self.fake = http.server.ThreadingHTTPServer(("127.0.0.1", 0), FakeGoogle)
        self.fake.base = f"http://127.0.0.1:{self.fake.server_port}"
        self.fake.calls, self.fake.steps, self.fake.channel = [], [], upload.CHANNEL_ID
        self.fake.token_reply = (200, b'{"access_token": "token-value"}')
        threading.Thread(target=self.fake.serve_forever, daemon=True).start()
        self.addCleanup(self.fake.server_close)
        self.addCleanup(self.fake.shutdown)
        self.printed = io.StringIO()
        for target in (contextlib.redirect_stdout(self.printed), mock.patch.object(upload.time, "sleep")):
            target.__enter__()
            self.addCleanup(target.__exit__, None, None, None)


class UploadTest(WithFakeGoogle):
    def setUp(self) -> None:
        super().setUp()
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "a-game.json"
        base = self.fake.base
        for patch in (
                mock.patch.multiple(upload, MEDIA_URL=base, TOKEN_URL=f"{base}/token", UPLOAD_URL=f"{base}/upload"),
                mock.patch.object(upload, "added_manifest", lambda: self.path),
                mock.patch.dict(os.environ, {f"YOUTUBE_{n}": "x" for n in ("CLIENT_ID", "CLIENT_SECRET", "REFRESH_TOKEN")})):
            patch.start()
            self.addCleanup(patch.stop)
        self.write()

    def write(self, **changes: object) -> None:
        self.path.write_text(json.dumps({
            "name": "a-game", "mediaCommit": "a" * 40, "sha256": hashlib.sha256(VIDEO).hexdigest(),
            "title": "A game", "description": "Words", "tags": ["indie"],
            "publishAt": (NOW + timedelta(hours=5)).isoformat()} | changes))

    def sent(self, path: str) -> list:
        return [call for call in self.fake.calls if call[1].startswith(path)]

    def test_uploads_private_with_publish_time(self) -> None:
        upload.main()
        status = json.loads(self.sent("/upload")[0][3])["status"]
        self.assertEqual(status["privacyStatus"], "private")
        self.assertTrue(status["publishAt"].endswith("Z"))
        self.assertTrue(status["containsSyntheticMedia"])
        self.assertEqual(self.sent("/session")[0][3], VIDEO)
        self.assertIn("https://youtu.be/abcdefghijk", self.printed.getvalue())

    def test_only_episodes_are_film_without_synthetic_label(self) -> None:
        for name, category, synthetic in (("bop-slab-ep05", "1", False), ("a-game", "20", True),
                                          ("bop-slab-ep05-review", "20", True)):
            with self.subTest(name):
                self.fake.calls.clear()
                self.path = self.path.with_name(f"{name}.json")
                self.write(name=name)
                upload.main()
                body = json.loads(self.sent("/upload")[0][3])
                self.assertEqual((body["snippet"]["categoryId"], body["status"]["containsSyntheticMedia"]),
                                 (category, synthetic))
                self.assertIs(body["status"]["selfDeclaredMadeForKids"], False)

    def test_no_publish_time_stays_private(self) -> None:
        self.write(publishAt=None)
        upload.main()
        status = json.loads(self.sent("/upload")[0][3])["status"]
        self.assertEqual((status["privacyStatus"], "publishAt" in status), ("private", False))

    def test_resumes_after_server_error(self) -> None:
        self.fake.steps = [503, (1000,), "ok"]
        upload.main()
        self.assertEqual(self.sent("/session")[-1][3], VIDEO[1000:])
        self.assertEqual(len(self.sent("/upload")), 1)

    def test_finished_upload_is_not_sent_again(self) -> None:
        self.fake.steps = [503, "ok"]
        upload.main()
        self.assertEqual(self.sent("/session")[-1][3], b"")

    def test_refusals(self) -> None:
        cases = {
            "wrong hash": {"sha256": "0" * 64}, "bad commit": {"mediaCommit": "../x"}, "wrong name": {"name": "other"},
            "past": {"publishAt": (NOW - timedelta(hours=1)).isoformat()},
            "far": {"publishAt": (NOW + timedelta(days=9)).isoformat()},
            "no zone": {"publishAt": "2030-01-01T10:00:00"}, "extra field": {"privacy": "public"},
            "long title": {"title": "x" * 101}, "markup": {"description": "<b>"}, "bad tags": {"tags": "indie"}}
        for label, change in cases.items():
            with self.subTest(label):
                self.write(**change)
                self.assertRaises(upload.UploadError, upload.main)
        self.assertEqual(self.sent("/upload"), [])

    def test_wrong_channel_and_expired_sign_in_fail(self) -> None:
        self.fake.channel = "UCother"
        self.assertRaisesRegex(upload.UploadError, "different channel", upload.main)
        self.fake.token_reply = (400, b'{"error": "invalid_grant"}')
        self.assertRaisesRegex(upload.UploadError, "authorize.py", upload.main)


class AddedManifestTest(unittest.TestCase):
    def test_only_one_new_manifest_counts(self) -> None:
        with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder):
            def git(*arguments: str) -> None:
                subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *arguments], check=True, capture_output=True)

            def commit(**files: str) -> None:
                for name, words in files.items():
                    Path("reviews", f"{name}.json").write_text(words)
                git("add", "-A")
                git("commit", "-m", "x", "--allow-empty")
            git("init")
            Path("reviews").mkdir()
            commit(one="1")
            commit(two="2")
            self.assertEqual(upload.added_manifest(), Path("reviews/two.json"))
            commit(two="changed")
            self.assertRaises(upload.UploadError, upload.added_manifest)
            commit(three="3", four="4")
            self.assertRaises(upload.UploadError, upload.added_manifest)


class AuthorizeTest(WithFakeGoogle):
    def run_main(self, state: str | None = None) -> list:
        self.fake.token_reply = (200, json.dumps({"refresh_token": "refresh-value", "scope": self.scope}).encode())
        saved = []

        def browser(url: str) -> None:
            query = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query))
            self.assertEqual((query["scope"], query["code_challenge_method"]), (authorize.SCOPE, "S256"))

            def visit() -> None:
                for value in ("forged", query["state"]):
                    with contextlib.suppress(urllib.error.HTTPError):
                        urllib.request.urlopen(f"{query['redirect_uri']}/?code=code-{value}&state={value}").close()
            threading.Thread(target=visit, daemon=True).start()

        def gh(*arguments: str, stdin: str | None = None) -> str:
            saved.append((arguments, stdin))
            return '{"branch_policies": []}'
        with tempfile.TemporaryDirectory() as folder:
            client = Path(folder) / "client.json"
            client.write_text('{"installed": {"client_id": "id-value", "client_secret": "secret-value"}}')
            with mock.patch.multiple(authorize, TOKEN_URL=f"{self.fake.base}/token", gh=gh), \
                    mock.patch.object(authorize.webbrowser, "open", browser), \
                    mock.patch.object(authorize.sys, "argv", ["authorize.py", str(client)]):
                authorize.main()
        return saved

    def test_saves_secrets_without_printing_them(self) -> None:
        self.scope = authorize.SCOPE
        saved = [call for call in self.run_main() if call[0][:2] == ("secret", "set")]
        self.assertEqual([stdin for _, stdin in saved], ["id-value", "secret-value", "refresh-value"])
        self.assertTrue(all("--env" in arguments for arguments, _ in saved))
        form = dict(urllib.parse.parse_qsl(self.fake.calls[0][3].decode()))
        self.assertNotIn("forged", form["code"])
        self.assertNotRegex(self.printed.getvalue(), "secret-value|refresh-value")

    def test_wider_permission_is_not_saved(self) -> None:
        self.scope = f"{authorize.SCOPE} https://www.googleapis.com/auth/youtube"
        self.assertRaises(SystemExit, self.run_main)


if __name__ == "__main__":
    unittest.main()
