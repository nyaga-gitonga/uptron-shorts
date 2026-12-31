# uptron-shorts

The studio behind **Bop & Slab**, a series of original blocky-comedy YouTube Shorts.

| Command | Result |
|---|---|
| `./setup.sh` | installs the speech engine and proof-listener (about 560 MB, checksum-verified) |
| `node render.mjs ep01 stills 0,3,21` | test frames in `out/` |
| `./make.sh ep01` | finished 1080x1920 video in `out/ep01.mp4` (15 to 20 minutes on 2 CPU cores) |
| `./check.sh ep01` | technical checks and a contact sheet |
| `./upload.sh ep01` | posts the video straight to YouTube, once, at the time in `out/ep01.youtube.json` |
| `./publish.sh ep01` | uploads the video to the public `media` branch and prints its URL |

Needs Node, Playwright with Chromium (`STUDIO_MODULES` sets where it is installed), Python with numpy and scipy, and ffmpeg.

- `src/engine.js`: cast, props, camera, captions. `episodes/`: one file per story. `audio.py`: synthesised music and effects. `speech.py`: character voices ([Kokoro](https://github.com/thewh1teagle/kokoro-onnx), Apache-2.0).
- `youtube/`: uploads reviews and Shorts straight to YouTube; see its README.
- `PRODUCTION.md`: how an episode is written, checked and scheduled. `episodes.json`: what has been made.

This repository is public. Never commit credentials or personal information; the studio needs none.
Third-party licences are in `licenses/`.
