#!/usr/bin/env bash
# Backup semanal sugerido: Postgres + fotos.
# Uso en el VPS: bash /var/www/olivia-web/scripts/backup.sh
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/olivia-web}"
DEST="${DEST:-/var/backups/olivia}"
KEEP="${KEEP:-8}"
STAMP="$(date +%Y%m%d-%H%M)"

mkdir -p "$DEST"
cd "$APP_DIR"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL no está definido." >&2
  exit 1
fi

# pg_dump no acepta ?schema=public
DB_URL="${DATABASE_URL%%\?*}"
pg_dump "$DB_URL" | gzip > "$DEST/db-$STAMP.sql.gz"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "$APP_DIR" uploads

ls -1t "$DEST"/db-*.sql.gz 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f
ls -1t "$DEST"/uploads-*.tar.gz 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f

echo "Backup OK: $DEST ($STAMP)"
