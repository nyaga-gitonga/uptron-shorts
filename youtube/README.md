# Direct YouTube upload

Reviews and Bop & Slab Shorts go straight to YouTube from GitHub Actions. Shorts are sent by `./upload.sh`, as `reviews/bop-slab-epNN.json`.

1. The video goes on the `media` branch as `reviews/<name>.mp4`.
2. `reviews/<name>.json` is added to `master`, one per commit.
3. The workflow checks the video's SHA-256 and uploads it as private. YouTube makes it public at `publishAt`.

```json
{
  "name": "a-game",
  "mediaCommit": "40-character commit on the media branch",
  "sha256": "of the video",
  "title": "Up to 100 characters",
  "description": "Up to 5,000 bytes, with sources",
  "tags": ["indie games"],
  "publishAt": "2027-01-01T19:00:00+03:00"
}
```

`publishAt` must be 15 minutes to 3 days ahead. Use `null` to keep a video private. Every upload is marked as not made for kids. Reviews go under Gaming and are marked as containing synthetic media. Bop & Slab episodes (`bop-slab-epNN`) go under Film & Animation without that mark, because they are plainly cartoons; an episode with realistic content would need it.

A failed run never repeats by itself, because that could post a video twice. Check YouTube Studio first, then add the manifest under a new name.

## One-time setup

You need Python 3.11 or later and the [GitHub CLI](https://cli.github.com), signed in as the repository owner.

1. In Google Cloud, signed in to the account that owns the channel, create a project with a **Desktop app** OAuth client. Choose the **Personal** audience if offered: it skips app review and the seven-day sign-in expiry. Enable **YouTube Data API v3** in the project.
2. Download the client file as `client_secret.json`.
3. Run `python youtube/authorize.py client_secret.json`, sign in and choose the channel.
4. Delete `client_secret.json`.
5. This repository is a fork, so open its **Actions** tab once and enable workflows.

## Security

- The only permission is `youtube.upload`: it can add videos, not edit or delete them.
- The credential is in the `youtube` environment, which only `master` can use. Anyone who can push to `master` can use it, so keep that list short.
- To cut access, remove the app at https://myaccount.google.com/connections.

Tests: `python -m unittest discover youtube`
