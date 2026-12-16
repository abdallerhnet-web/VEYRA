#!/usr/bin/env bash
# Runs the migration + permission tests on a throwaway local Postgres.
# Needs PostgreSQL server binaries; run as a non-root user.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}
DIR=$(mktemp -d)
trap '"$BIN/pg_ctl" -D "$DIR/db" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"$BIN/initdb" -D "$DIR/db" -U postgres >/dev/null
"$BIN/pg_ctl" -D "$DIR/db" -o "-k $DIR -h ''" -l "$DIR/log" -w start >/dev/null
psql -h "$DIR" -U postgres -v ON_ERROR_STOP=1 -q -o /dev/null \
  -f tests/stub_supabase.sql -f migrations/0001_stage1.sql -f migrations/0002_ideas.sql -f migrations/0003_signup_username.sql -f migrations/0004_verified_calls.sql -f tests/permissions.sql -f tests/ideas.sql -f tests/signup.sql
