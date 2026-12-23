#!/usr/bin/env bash
# setup.sh — installs the speech engine and verifies the model files by checksum. Safe to run again.
set -euo pipefail
d="${TTS_DIR:-$HOME/.cache/uptron-tts}"; mkdir -p "$d"; base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
get(){ echo "$2  $d/$1" | sha256sum -c --status 2>/dev/null && return; curl -fsSL --retry 3 -o "$d/$1.part" "$base/$1"; echo "$2  $d/$1.part" | sha256sum -c --quiet; mv "$d/$1.part" "$d/$1"; }
get kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
get voices-v1.0.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
python3 -c 'import kokoro_onnx,scipy' 2>/dev/null || pip install -q --break-system-packages kokoro-onnx==0.6.1 scipy
echo "speech engine ready"
