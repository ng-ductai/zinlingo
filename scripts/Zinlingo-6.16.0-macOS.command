#!/bin/bash
set -euo pipefail
umask 077
export PATH="/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/opt/homebrew/bin:$HOME/.docker/bin:$PATH"
sha=1a512cfdaafab2d78449d9697a582f6e4fb96692
root="$HOME/Library/Application Support/Zinlingo/6.16.0"
mkdir -p "$root"
cd "$root"
mkdir .starting || { echo "Launcher busy: $root/.starting"; exit 1; }
trap 'rmdir "$root/.starting" || true' EXIT
export ZIN_PORT="${ZIN_PORT:-80}"
[[ "$ZIN_PORT" =~ ^[1-9][0-9]{0,4}$ && "$ZIN_PORT" -le 65535 ]] || { echo "Invalid ZIN_PORT"; exit 1; }
command -v docker >/dev/null || { echo "Install Docker Desktop for Mac first."; exit 1; }
[[ -z "${DOCKER_HOST:-}" ]] || { echo "Use local Docker Desktop."; exit 1; }
case "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" in
  unix://*) ;;
  *) echo "Select a local Docker socket."; exit 1 ;;
esac
echo "Zinlingo 6.16.0 | Starting Docker Desktop"
docker info >/dev/null 2>&1 || open -a Docker
for i in {1..80}; do
  if docker info >/dev/null 2>&1; then break; fi
  sleep 3
done
docker info >/dev/null
docker compose version
if [[ ! -d app ]]; then
  tmp=$(mktemp -d "$root/download.XXXXXX")
  curl -fLSs --retry 2 "https://codeload.github.com/ng-ductai/zinlingo/zip/$sha" -o "$tmp/src.zip"
  (umask 022; ditto -x -k "$tmp/src.zip" "$tmp")
  test -f "$tmp/zinlingo-$sha/compose.dev.yaml"
  mv "$tmp/zinlingo-$sha" app
  rm -f "$tmp/src.zip"
  rmdir "$tmp"
fi
cd app
grep -Eq '"version":[[:space:]]*"6[.]16[.]0"' apps/web/public/version.json || { echo "Unexpected app version"; exit 1; }
if [[ ! -f ../.env ]]; then
  old=$(docker volume ls -q --filter label=com.docker.compose.project=zinlingo6160)
  [[ -z "$old" ]] || { echo "Restore $root/.env first."; exit 1; }
  {
    for key in POSTGRES_PASSWORD JWT_SECRET ADMIN_PASSWORD MINIO_ROOT_PASSWORD GRAFANA_PASSWORD; do
      value=$(openssl rand -hex 32)
      printf '%s=%s\n' "$key" "$value"
    done
    echo BILLING_MODE=off
  } > ../.env.new
  mv ../.env.new ../.env
fi
unset POSTGRES_PASSWORD JWT_SECRET ADMIN_PASSWORD MINIO_ROOT_PASSWORD GRAFANA_PASSWORD ORIGINS LEARN_ORIGIN GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET IDENTITY_FROM RESEND_API_KEY SECURE_COOKIE
export BILLING_MODE=off
sed 's/lingo-runtime:local/zinlingo6160-runtime:local/g' compose.yaml > compose.local.yaml
zin_compose() {
  docker compose -p zinlingo6160 --env-file ../.env -f compose.local.yaml -f compose.dev.yaml --profile monitoring "$@"
}
zin_compose config --quiet
zin_compose up -d --build
portal="http://dev.zinlingo.localhost:$ZIN_PORT/"
fallback="http://127.0.0.1:$ZIN_PORT/"
ready() { curl --noproxy '*' -fs --max-time 4 "$1" >/dev/null; }
for i in {1..80}; do
  if ready "$fallback" && ready http://localhost:4000/health && ready http://localhost:3000/api/words && ready http://localhost:3000/ && ready http://localhost:3001/; then
    ready "$portal" || portal=$fallback
    echo "Portal: $portal | Credentials: $root/.env"
    open "$portal"
    read -r -p "S + Enter: stop without deleting data. Enter: keep running. " choice || choice=''
    if [[ "$choice" == [sS] ]]; then zin_compose stop; fi
    exit 0
  fi
  sleep 3
done
zin_compose ps -a
echo "Startup timed out. Check Docker Desktop logs."
exit 1
