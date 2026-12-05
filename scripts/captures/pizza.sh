#!/usr/bin/env bash
# Retakes the Pyzza! screenshots from a local checkout of the private pizza repo. A throwaway
# MariaDB container loads the repo's SQL dump, the Flask app runs against it with a random admin
# password, and pizza.mjs captures the pages. The container and server stop when it ends.
# usage: scripts/captures/pizza.sh <pizza checkout> <out dir>
#   Needs Docker (through sudo when the user cannot reach the daemon) and the checkout's .venv.
set -euo pipefail

repo=$(realpath "$1")
out=$(realpath "$2")
here=$(dirname "$(realpath "$0")")
docker=(docker)
docker info >/dev/null 2>&1 || docker=(sudo -n docker)

secret() { head -c 18 /dev/urandom | base64 | tr -d '/+='; }
db_password=$(secret)
export PIZZA_ADMIN_USER=admin PIZZA_ADMIN_PASSWORD=$(secret) PIZZA_SECRET_KEY=$(secret)
export PIZZA_DB_HOST=127.0.0.1 PIZZA_DB_PORT=3317 PIZZA_DB_USER=pizza PIZZA_DB_PASSWORD=$db_password PIZZA_DB_NAME=pizzas
export PIZZA_DB_SOCKET=/nonexistent PORT=5317

# The prices date from 2021; shifting them by the time since the last backup shows each one's age
# as the app showed it back then, instead of five years.
init=$(mktemp -d)
cp "$repo/dump-pizzas.sql" "$init/1-dump.sql"
echo "UPDATE precios_ingredientes SET fecha = fecha + INTERVAL DATEDIFF(NOW(), '2021-07-03') DAY;" > "$init/2-age.sql"
chmod -R a+rX "$init"

container=$("${docker[@]}" run -d --rm -p 127.0.0.1:3317:3306 \
  -e MARIADB_RANDOM_ROOT_PASSWORD=1 -e MARIADB_DATABASE=pizzas -e MARIADB_USER=pizza -e MARIADB_PASSWORD="$db_password" \
  -v "$init:/docker-entrypoint-initdb.d:ro" mariadb:10.11)
server=''
cleanup() {
  [ -n "$server" ] && kill "$server" 2>/dev/null || true
  "${docker[@]}" stop "$container" >/dev/null 2>&1 || true
  rm -rf "$init"
}
trap cleanup EXIT

# The entrypoint restarts the server after loading the dump; wait for the data, not just the port.
for _ in $(seq 60); do
  "${docker[@]}" exec "$container" mariadb -upizza -p"$db_password" pizzas -e 'SELECT 1 FROM recetas LIMIT 1' >/dev/null 2>&1 && break
  sleep 1
done

(cd "$repo" && exec .venv/bin/python flask_app.py) >/dev/null 2>&1 &
server=$!
for _ in $(seq 30); do curl -s -o /dev/null "http://127.0.0.1:$PORT/login" && break; sleep 0.5; done

node "$here/pizza.mjs" "http://127.0.0.1:$PORT" "$out"
