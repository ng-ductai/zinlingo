#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d /tmp/campus.XXXXXXXX)
trap 'pg_ctl -D "$tmp/db" -m fast -w stop >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
initdb -D "$tmp/db" -U probe -A trust --no-locale -E UTF8 >/dev/null
pg_ctl -D "$tmp/db" -l "$tmp/log" -o "-k $tmp -h ''" -w start
psql -X -h "$tmp" -U probe -d postgres -f verify.sql
psql -X -h "$tmp" -U probe -d postgres -f live-scope.sql
