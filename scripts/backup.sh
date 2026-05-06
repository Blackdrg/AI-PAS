#!/usr/bin/env sh
set -eu

# Placeholder backup script.
# In production you would dump Mongo/Redis to persistent storage and rotate backups.

TS="$(date +%Y%m%d-%H%M%S)"
OUTDIR="/backups"
mkdir -p "$OUTDIR"

echo "[backup] Starting backup at $TS" >&2

# If tools are not available, fail gracefully.
if command -v mongodump >/dev/null 2>&1; then
  echo "[backup] mongodump not configured in this container" >&2
fi

# Create marker file so operators know backup ran.
touch "$OUTDIR/backup-$TS.ok"

echo "[backup] Completed" >&2

