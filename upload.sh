#!/usr/bin/env bash
# upload.sh <episode> — sends out/<episode>.mp4 straight to YouTube through the repository's upload workflow.
# Needs out/<episode>.youtube.json with title, description, tags and publishAt (15 minutes to 3 days ahead).
# Runs once per episode: it refuses to repeat, because a second run could post the video twice.
set -euo pipefail; cd "$(dirname "$0")"; ep="${1:?episode}"; [[ "$ep" =~ ^ep[0-9]{2,3}$ ]]; ./check.sh "$ep"
root=$PWD; id="bop-slab-$ep"; man="reviews/$id.json"; url=$(git remote get-url origin); name=$(git config user.name); mail=$(git config user.email)
[ "$(git branch --show-current)" = master ] && [ -z "$(git status --porcelain)" ] || { echo "commit your work on master first" >&2; exit 1; }
git pull -q --rebase origin master; git push -q origin master
[ ! -e "$man" ] || { echo "$man already exists; refusing to upload twice" >&2; exit 1; }
write(){ python3 -I - "$root" "$ep" "$1" "$2" <<'P'
import datetime,hashlib,importlib.util,json,pathlib,sys
root,ep,commit,out=sys.argv[1:]; r=pathlib.Path(root)
s=importlib.util.spec_from_file_location('upload',r/'youtube/upload.py'); up=importlib.util.module_from_spec(s); s.loader.exec_module(up)
d=json.loads((r/f'out/{ep}.youtube.json').read_text(encoding='utf-8'))
if set(d)!={'title','description','tags','publishAt'} or not d['publishAt']: sys.exit('need exactly title, description, tags and publishAt')
d={'name':f'bop-slab-{ep}',**d,'mediaCommit':commit,'sha256':hashlib.sha256((r/f'out/{ep}.mp4').read_bytes()).hexdigest()}
p=pathlib.Path(out); p.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
try: up.load_manifest(p,datetime.datetime.now(datetime.timezone.utc))
except (up.UploadError,ValueError) as e: p.unlink(); sys.exit(f'manifest refused: {e}')
P
}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
write "$(printf '0%.0s' {1..40})" "$tmp/$id.json"   # validate before anything is published
git clone -q --depth 1 --filter=blob:none --no-checkout --branch media "$url" "$tmp/m"; cd "$tmp/m"; git read-tree HEAD
[ -z "$(git ls-files "reviews/$id.mp4")" ] || { echo "reviews/$id.mp4 is already on the media branch; check YouTube Studio" >&2; exit 1; }
blob=$(git hash-object -w "$root/out/$ep.mp4"); git update-index --add --cacheinfo "100644,$blob,reviews/$id.mp4"
git -c user.name="$name" -c user.email="$mail" commit -q -m "Add $id video"; git push -q origin HEAD:media; c=$(git rev-parse HEAD); cd "$root"
write "$c" "$root/$man"; git add "$man"; git commit -q -m "Publish $id"; git push -q origin master
echo "manifest commit $(git rev-parse HEAD): now wait for the 'Upload review to YouTube' run on it to succeed"
