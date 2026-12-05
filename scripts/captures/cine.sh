#!/usr/bin/env bash
# Retakes the Cinema CEFI screenshots from a local checkout of the private cine_cefi repo. The app
# runs from a throwaway copy, without the checkout's Google client secret (a placeholder takes its
# place) and with its own virtualenv; cine.py feeds it, cine.mjs captures the pages. Everything is
# removed when it ends.
# usage: scripts/captures/cine.sh <cine_cefi checkout> <out dir>
set -euo pipefail

repo=$(realpath "$1")
out=$(realpath "$2")
here=$(dirname "$(realpath "$0")")
port=5318

work=$(mktemp -d)
server=''
cleanup() {
  [ -n "$server" ] && kill "$server" 2>/dev/null || true
  rm -rf "$work"
}
trap cleanup EXIT

tar -C "$repo" --exclude=.git --exclude=reimon_client_secret.json --exclude=.venv -cf - . | tar -C "$work" -xf -
cat > "$work/reimon_client_secret.json" <<'JSON'
{"web": {"client_id": "placeholder.apps.googleusercontent.com", "project_id": "placeholder",
 "auth_uri": "https://accounts.google.com/o/oauth2/auth", "token_uri": "https://oauth2.googleapis.com/token",
 "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs", "client_secret": "placeholder"}}
JSON
cp "$here/cine.py" "$work/"

python3 -m venv "$work/.venv"
"$work/.venv/bin/pip" install -q flask google-auth-oauthlib pillow requests

(cd "$work" && exec .venv/bin/python cine.py "$port") >"$work/server.log" 2>&1 &
server=$!
for _ in $(seq 40); do curl -s -o /dev/null "http://127.0.0.1:$port/" && break; sleep 0.5; done

node "$here/cine.mjs" "http://127.0.0.1:$port" "$out"
