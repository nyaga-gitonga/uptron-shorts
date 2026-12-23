#!/usr/bin/env bash
# check.sh <episode> — technical gate. Exits non-zero if the video must not be published.
set -euo pipefail; cd "$(dirname "$0")"; ep="${1:?episode}"; [[ "$ep" =~ ^[A-Za-z0-9_-]+$ ]]; f="out/$ep.mp4"
v=$(ffprobe -v error -select_streams v -show_entries stream=codec_name,width,height,r_frame_rate -of csv=p=0 "$f")
[ "$v" = "h264,1080,1920,30/1" ] || { echo "FAIL video stream: $v"; exit 1; }
[ "$(ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 "$f")" = aac ] || { echo "FAIL no aac audio"; exit 1; }
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
awk -v d="$d" 'BEGIN{exit !(d>=15&&d<=58)}' || { echo "FAIL duration $d"; exit 1; }
[ "$(stat -c%s "$f")" -lt 50000000 ] || { echo "FAIL larger than 50 MB"; exit 1; }
log=$(ffmpeg -hide_banner -i "$f" -vf blackdetect=d=0.3:pix_th=0.05,freezedetect=n=0.0003:d=2 -af ebur128 -f null - 2>&1)
if grep -qE 'black_start|freeze_start' <<<"$log"; then echo "FAIL black or frozen section"; exit 1; fi
l=$(grep -E '^ +I:' <<<"$log" | tail -1 | awk '{print $2}')
awk -v l="$l" 'BEGIN{exit !(l>=-17&&l<=-12)}' || { echo "FAIL loudness $l LUFS"; exit 1; }
ffmpeg -y -loglevel error -i "$f" -vf "fps=2,scale=200:-1,tile=12x10" -frames:v 1 "out/$ep.sheet.jpg"
echo "OK $ep ${d}s ${l} LUFS. Now LOOK at out/$ep.sheet.jpg"
