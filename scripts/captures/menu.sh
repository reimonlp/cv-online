#!/usr/bin/env bash
# Retakes the Menú screenshots (menu-*.webp) from a local checkout of the app, against its local Supabase
# (`npx supabase start` there first); then rebuilds the page copies.
# It uses Caro, a test person with no group, and removes only the group it creates.
# usage: scripts/captures/menu.sh [path to meal-planner, default ~/.t3/projects/meal-planner]
set -euo pipefail
cv="$(cd "$(dirname "$0")/../.." && pwd)"
app="${1:-$HOME/.t3/projects/meal-planner}"
work="$app/tmp/cv-capture"   # tmp/ is git-ignored in meal-planner
out="$(mktemp -d)"
trap 'rm -rf "$work" "$out"' EXIT
mkdir -p "$work"
cp "$cv/scripts/captures/menu.config.ts" "$cv/scripts/captures/menu.capture.ts" "$work/"
(cd "$app" && CAPTURE_OUT="$out" npx playwright test --config tmp/cv-capture/menu.config.ts)
for name in menu-receta menu-recetas menu-dia menu-mes; do
  magick "$out/$name.png" -quality 82 -define webp:method=6 "$cv/assets/site/$name.webp"
done
(cd "$cv" && npm run -s images)
