#!/usr/bin/env bash
# make.sh <episode> — render picture, synthesise sound, produce out/<episode>.mp4
set -euo pipefail; cd "$(dirname "$0")"; ep="${1:?episode}"; [[ "$ep" =~ ^[A-Za-z0-9_-]+$ ]]
node render.mjs "$ep" meta; python3 speech.py "$ep"
[ -n "${AUDIO_ONLY:-}" ] || node render.mjs "$ep"
python3 audio.py "$ep"
ffmpeg -y -loglevel error -i "out/$ep.silent.mp4" -i "out/$ep.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "out/$ep.tmp.mp4"
mv "out/$ep.tmp.mp4" "out/$ep.mp4"
