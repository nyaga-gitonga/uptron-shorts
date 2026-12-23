#!/usr/bin/env bash
# setup.sh — installs the speech engine and the speech recogniser that proof-listens to it.
# Every download is pinned by checksum. Safe to run again.
set -euo pipefail
d="${TTS_DIR:-$HOME/.cache/uptron-tts}"; mkdir -p "$d"; gh=https://github.com
get(){ echo "$3  $d/$1" | sha256sum -c --status 2>/dev/null && return; curl -fsSL --retry 3 -o "$d/$1.part" "$2/$1"; echo "$3  $d/$1.part" | sha256sum -c --quiet; mv "$d/$1.part" "$d/$1"; }
k=$gh/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
get kokoro-v1.0.onnx $k 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
get voices-v1.0.bin $k bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
w=sherpa-onnx-whisper-base.en
get $w.tar.bz2 $gh/k2-fsa/sherpa-onnx/releases/download/asr-models 475bc7052ce299c007f6d5d5407ba8601f819a2867f6eecee510ed17df581542
[ -f "$d/$w/base.en-tokens.txt" ] || tar xjf "$d/$w.tar.bz2" -C "$d"
python3 -c 'import kokoro_onnx,sherpa_onnx,scipy' 2>/dev/null || pip install -q --break-system-packages kokoro-onnx==0.6.1 sherpa-onnx==2.0.4 scipy
echo "speech engine ready"
