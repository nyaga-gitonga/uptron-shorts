"""One-time setup, run on your own computer: python youtube/authorize.py client_secret.json

Opens Google's sign-in page, asks only for permission to upload videos, and saves the
result as GitHub environment secrets through your own signed-in `gh`. It prints no
secret and writes none to disk. Delete client_secret.json afterwards.
"""
import base64
import hashlib
import http.server
import json
import secrets
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from pathlib import Path

REPO, ENVIRONMENT, BRANCH = "nyaga-gitonga/uptron-shorts", "youtube", "master"
SCOPE = "https://www.googleapis.com/auth/youtube.upload"
AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"


def gh(*arguments: str, stdin: str | None = None) -> str:
    result = subprocess.run(["gh", *arguments], input=stdin, capture_output=True, text=True)
    if result.returncode:
        sys.exit(f"gh {arguments[0]} failed: {result.stderr.strip()}")
    return result.stdout


def prepare_environment() -> None:
    """Create the environment and let only the master branch use it."""
    path = f"repos/{REPO}/environments/{ENVIRONMENT}"
    policy = {"deployment_branch_policy": {"protected_branches": False, "custom_branch_policies": True}}
    gh("api", "-X", "PUT", path, "--input", "-", stdin=json.dumps(policy))
    names = [item["name"] for item in json.loads(gh("api", f"{path}/deployment-branch-policies"))["branch_policies"]]
    if BRANCH not in names:
        gh("api", "-X", "POST", f"{path}/deployment-branch-policies", "-f", f"name={BRANCH}")
    if extra := [name for name in names if name != BRANCH]:
        sys.exit(f"The {ENVIRONMENT} environment also allows {extra}. Remove them in the repository settings, then run this again.")


def sign_in(client_id: str, client_secret: str) -> str:
    """Run the desktop sign-in flow with PKCE and return the refresh token."""
    state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    answer: dict[str, str] = {}

    class Callback(http.server.BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            query = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(self.path).query))
            matched = secrets.compare_digest(query.get("state", "").encode(), state.encode())
            if matched:
                answer.update(query)
            self.send_response(200 if matched else 400)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(b"You can close this tab and return to the terminal." if matched else b"Not found.")

        def log_message(self, *_: object) -> None:
            """Keep the sign-in code out of the terminal."""

    with http.server.HTTPServer(("127.0.0.1", 0), Callback) as server:
        redirect = f"http://127.0.0.1:{server.server_port}"
        url = f"{AUTH_URL}?" + urllib.parse.urlencode({
            "client_id": client_id, "redirect_uri": redirect, "response_type": "code", "scope": SCOPE,
            "state": state, "code_challenge": challenge, "code_challenge_method": "S256",
            "access_type": "offline", "prompt": "consent"})
        print(f"Opening Google sign-in. If no page opens, visit:\n{url}\n")
        webbrowser.open(url)
        while not answer:
            server.handle_request()
    if "code" not in answer:
        sys.exit(f"Google did not grant access: {answer.get('error', 'unknown reason')}")
    form = {"client_id": client_id, "client_secret": client_secret, "code": answer["code"],
            "code_verifier": verifier, "grant_type": "authorization_code", "redirect_uri": redirect}
    try:
        with urllib.request.urlopen(TOKEN_URL, urllib.parse.urlencode(form).encode(), timeout=60) as response:
            tokens = json.load(response)
    except urllib.error.HTTPError as error:
        sys.exit(f"Google refused the sign-in code (HTTP {error.code}).")
    if tokens.get("scope") != SCOPE or "refresh_token" not in tokens:
        sys.exit("Google did not return the upload-only permission. Nothing was saved.")
    if "refresh_token_expires_in" in tokens:
        days = int(tokens["refresh_token_expires_in"]) // 86400
        print(f"Warning: this sign-in expires in {days} days. Use a Personal mode project to avoid that.")
    return tokens["refresh_token"]


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    client = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")).get("installed")
    if not client:
        sys.exit("This is not a Desktop app client file. Create the client as a Desktop app.")
    gh("auth", "status")
    prepare_environment()
    values = {"YOUTUBE_CLIENT_ID": client["client_id"], "YOUTUBE_CLIENT_SECRET": client["client_secret"],
              "YOUTUBE_REFRESH_TOKEN": sign_in(client["client_id"], client["client_secret"])}
    for name, value in values.items():
        gh("secret", "set", name, "--repo", REPO, "--env", ENVIRONMENT, stdin=value)
    print(f"Saved. Only the {BRANCH} branch of {REPO} can use it. Now delete {sys.argv[1]}.")


if __name__ == "__main__":
    main()
