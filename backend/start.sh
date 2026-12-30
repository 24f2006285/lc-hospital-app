#!/usr/bin/env bash
# Starts Postgres and Redis (podman), applies migrations, seeds the admin and runs the API.
set -euo pipefail
cd "$(dirname "$0")"

POSTGRES_PASSWORD=$(grep -m1 '^POSTGRES_PASSWORD=' .env | cut -d= -f2-)
[ -n "$POSTGRES_PASSWORD" ] || { echo "Set POSTGRES_PASSWORD in .env" >&2; exit 1; }
export POSTGRES_PASSWORD

up() { # name, then podman run arguments
  local name=$1; shift
  if podman container exists "$name"; then
    podman start "$name" >/dev/null
  else
    podman run -d --name "$name" "$@" >/dev/null
  fi
}

up hospital-db -p 127.0.0.1:5432:5432 -v hospital-pgdata:/var/lib/postgresql/data \
  -e POSTGRES_USER=hospital -e POSTGRES_DB=hospital -e POSTGRES_PASSWORD \
  docker.io/library/postgres:17
up hospital-redis -p 127.0.0.1:6379:6379 docker.io/library/redis:7

# -h forces TCP, so this waits for the real server and not the init-time one.
for _ in $(seq 30); do
  podman exec hospital-db pg_isready -q -h 127.0.0.1 -U hospital && break
  sleep 1
done

uv run flask --app app db upgrade
uv run python seed.py
exec uv run flask --app app run --debug
