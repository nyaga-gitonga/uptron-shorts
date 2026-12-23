#!/usr/bin/env bash
# publish.sh <episode> — puts out/<episode>.mp4 on the public `media` branch and prints its URL.
# Videos live on their own branch so the code branch stays small.
set -euo pipefail; cd "$(dirname "$0")"; ep="${1:?episode}"; [[ "$ep" =~ ^[A-Za-z0-9_-]+$ ]]; ./check.sh "$ep"
root=$PWD; url=$(git remote get-url origin); name=$(git config user.name); mail=$(git config user.email); tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
if git ls-remote --exit-code --heads origin media >/dev/null; then git clone -q --depth 1 --filter=blob:none --no-checkout --branch media "$url" "$tmp/m"; cd "$tmp/m"; git read-tree HEAD
else git init -q -b media "$tmp/m"; cd "$tmp/m"; git remote add origin "$url"; fi
[ -z "$(git ls-files "videos/$ep.mp4")" ] || { echo "videos/$ep.mp4 is already published; refusing to overwrite" >&2; exit 1; }
blob=$(git hash-object -w "$root/out/$ep.mp4"); git update-index --add --cacheinfo "100644,$blob,videos/$ep.mp4"
git -c user.name="$name" -c user.email="$mail" commit -q -m "Add $ep video"; git push -q origin HEAD:media
slug=$(sed -E 's#.*github\.com[:/]##; s#\.git$##' <<<"$url")
echo "https://raw.githubusercontent.com/$slug/$(git rev-parse HEAD)/videos/$ep.mp4"
echo "fallback: https://cdn.jsdelivr.net/gh/$slug@$(git rev-parse HEAD)/videos/$ep.mp4"
