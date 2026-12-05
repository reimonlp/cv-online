#!/usr/bin/env bash
# Retakes the Tareas Hogar screenshots (th-*.webp) from a local checkout of the app, against the
# Firebase emulators, at 1170x2532 so the viewer can show them in detail; then rebuilds the page copies.
# usage: scripts/captures/tareas-hogar.sh [path to tareas-hogar, default ~/Work/tareas-hogar]
set -euo pipefail
cv="$(cd "$(dirname "$0")/../.." && pwd)"
app="${1:-$HOME/Work/tareas-hogar}"
work="$app/tmp/cv-capture"   # tmp/ is git-ignored in tareas-hogar
out="$(mktemp -d)"
trap 'rm -rf "$work" "$out"' EXIT
mkdir -p "$work"
cp "$cv/scripts/captures/tareas-hogar.config.ts" "$cv/scripts/captures/tareas-hogar.capture.ts" "$work/"
(cd "$app" && CAPTURE_OUT="$out" npx firebase emulators:exec --only auth,firestore --project demo-tareas-hogar \
  "npx playwright test --config tmp/cv-capture/tareas-hogar.config.ts")
for name in th-pending th-panel th-history; do
  magick "$out/$name.png" -quality 82 -define webp:method=6 "$cv/assets/site/$name.webp"
done
(cd "$cv" && npm run -s images)
