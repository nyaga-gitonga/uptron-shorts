"""Upload the one review added by the latest commit. Standard library only.

A manifest, reviews/<name>.json, points at a video on the `media` branch by commit
and SHA-256. The video is always uploaded as private. YouTube makes it public at
`publishAt`; when `publishAt` is null it stays private.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

MEDIA_URL = "https://raw.githubusercontent.com/nyaga-gitonga/uptron-shorts"
TOKEN_URL = "https://oauth2.googleapis.com/token"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"
CHANNEL_ID = "UCVoqOAR4aXVbwFnURv1eVdA"  # @uptronstudio
GAMING, FILM_ANIMATION = "20", "1"
SHORT = re.compile(r"bop-slab-ep\d{2,3}")  # cartoon episodes, sent by upload.sh
MAX_BYTES = 256 * 1024 * 1024
FIELDS = {"name", "mediaCommit", "sha256", "title", "description", "tags", "publishAt"}
ATTEMPTS, TIMEOUT = 5, 300


class UploadError(Exception):
    """A problem that is safe to print in the public log."""


def added_manifest() -> Path:
    changed = subprocess.run(
        ["git", "diff", "--name-only", "--diff-filter=A", "HEAD^", "HEAD", "--", "reviews/"],
        check=True, capture_output=True, text=True).stdout.split("\n")
    manifests = [line for line in changed if re.fullmatch(r"reviews/[a-z0-9-]+\.json", line)]
    if len(manifests) != 1:
        raise UploadError(f"expected one new manifest in the latest commit, found {len(manifests)}")
    return Path(manifests[0])


def load_manifest(path: Path, now: datetime) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or set(data) != FIELDS:
        raise UploadError(f"manifest must have exactly these fields: {sorted(FIELDS)}")
    texts = ("name", "mediaCommit", "sha256", "title", "description")
    if not all(isinstance(data[key], str) for key in texts):
        raise UploadError(f"{texts} must be text")
    if data["name"] != path.stem:
        raise UploadError("name must match the file name")
    if not re.fullmatch(r"[0-9a-f]{40}", data["mediaCommit"]) or not re.fullmatch(r"[0-9a-f]{64}", data["sha256"]):
        raise UploadError("mediaCommit or sha256 is malformed")
    if not 0 < len(data["title"].strip()) <= 100 or len(data["description"].encode()) > 5000:
        raise UploadError("title or description is empty or too long")
    if re.search(r"[<>]", data["title"] + data["description"]):
        raise UploadError("YouTube does not accept < or > in the title or description")
    tags = data["tags"]
    if not isinstance(tags, list) or not all(isinstance(tag, str) and tag for tag in tags) \
            or sum(len(tag) + 3 for tag in tags) > 500:
        raise UploadError("tags must be a list of text, 500 characters at most in all")
    if data["publishAt"] is not None:
        when = datetime.fromisoformat(data["publishAt"])
        if when.tzinfo is None:
            raise UploadError("publishAt needs a time zone")
        # YouTube publishes at once when the time has passed, so refuse late or distant times.
        if not now + timedelta(minutes=15) <= when <= now + timedelta(days=3):
            raise UploadError("publishAt must be between 15 minutes and 3 days from now")
        data["publishAt"] = when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return data


def download(manifest: dict, target: Path) -> int:
    url = f"{MEDIA_URL}/{manifest['mediaCommit']}/reviews/{manifest['name']}.mp4"
    digest, size = hashlib.sha256(), 0
    with urllib.request.urlopen(url, timeout=TIMEOUT) as response, target.open("wb") as out:
        while chunk := response.read(1 << 20):
            size += len(chunk)
            if size > MAX_BYTES:
                raise UploadError("video is larger than 256 MB")
            digest.update(chunk)
            out.write(chunk)
    if digest.hexdigest() != manifest["sha256"]:
        raise UploadError("video does not match its SHA-256")
    return size


def access_token() -> str:
    form = {"grant_type": "refresh_token"}
    for field in ("client_id", "client_secret", "refresh_token"):
        form[field] = os.environ.get(f"YOUTUBE_{field.upper()}", "")
        if not form[field]:
            raise UploadError(f"secret YOUTUBE_{field.upper()} is missing")
    request = urllib.request.Request(TOKEN_URL, urllib.parse.urlencode(form).encode())
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            token = json.load(response)["access_token"]
    except urllib.error.HTTPError as error:
        raise UploadError(f"Google refused the sign-in (HTTP {error.code}); run youtube/authorize.py again") from None
    print(f"::add-mask::{token}")
    return token


def reason(error: urllib.error.HTTPError) -> str:
    try:
        detail = json.load(error)["error"]["errors"][0]["reason"]
    except (ValueError, KeyError, IndexError, TypeError):
        detail = "no reason given"
    return f"HTTP {error.code}, {re.sub(r'[^A-Za-z0-9 _-]', '', str(detail))[:80]}"


def start_upload(manifest: dict, size: int, token: str) -> str:
    # YouTube asks for the synthetic-media label on realistic content; the Shorts are plainly cartoons.
    short = SHORT.fullmatch(manifest["name"]) is not None
    status = {"privacyStatus": "private", "selfDeclaredMadeForKids": False, "containsSyntheticMedia": not short}
    if manifest["publishAt"]:
        status["publishAt"] = manifest["publishAt"]
    body = {"snippet": {"title": manifest["title"], "description": manifest["description"],
                        "tags": manifest["tags"], "categoryId": FILM_ANIMATION if short else GAMING, "defaultLanguage": "en"},
            "status": status}
    request = urllib.request.Request(
        f"{UPLOAD_URL}?uploadType=resumable&part=snippet,status", json.dumps(body).encode(), {
            "Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": str(size), "X-Upload-Content-Type": "video/mp4"})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.headers["Location"]
    except urllib.error.HTTPError as error:
        raise UploadError(f"YouTube refused the upload: {reason(error)}") from None


def put(session: str, token: str, body: bytes, content_range: str) -> tuple[dict | None, int]:
    """Send bytes to the upload session. Return (video, 0) when complete, else (None, bytes stored)."""
    request = urllib.request.Request(session, body, {
        "Authorization": f"Bearer {token}", "Content-Type": "video/mp4", "Content-Range": content_range}, method="PUT")
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return json.load(response), 0
    except urllib.error.HTTPError as error:
        if error.code == 308:
            stored = error.headers.get("Range")
            return None, int(stored.rsplit("-", 1)[1]) + 1 if stored else 0
        raise


def send_video(session: str, video: bytes, token: str) -> dict:
    """Send the file, asking the same session what it already has after any interruption."""
    size, offset, interrupted = len(video), 0, False
    for attempt in range(ATTEMPTS):
        try:
            if interrupted:
                done, offset = put(session, token, b"", f"bytes */{size}")
                if done:
                    return done
            done, offset = put(session, token, video[offset:], f"bytes {offset}-{size - 1}/{size}")
            if done:
                return done
        except urllib.error.HTTPError as error:
            if error.code < 500:
                raise UploadError(f"YouTube refused the video: {reason(error)}") from None
        except OSError:
            pass
        interrupted = True
        time.sleep(2 ** attempt)
    raise UploadError("the upload kept failing; check YouTube Studio before trying again")


def main() -> None:
    manifest = load_manifest(added_manifest(), datetime.now(timezone.utc))
    with tempfile.TemporaryDirectory() as folder:
        video = Path(folder) / "video.mp4"
        size = download(manifest, video)
        token = access_token()
        result = send_video(start_upload(manifest, size, token), video.read_bytes(), token)
    video_id = result.get("id", "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{6,20}", video_id):
        raise UploadError("YouTube returned no video ID; check YouTube Studio")
    if result.get("snippet", {}).get("channelId") != CHANNEL_ID:
        raise UploadError(f"video {video_id} went to a different channel; delete it in YouTube Studio")
    state = f"goes public at {manifest['publishAt']}" if manifest["publishAt"] else "stays private"
    print(f"::notice title=Uploaded::https://youtu.be/{video_id} {state}")


if __name__ == "__main__":
    try:
        main()
    except UploadError as problem:
        sys.exit(f"::error title=Upload stopped::{problem}")
