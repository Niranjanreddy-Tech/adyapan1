#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="/home/ubuntu/adyapan1"
RELEASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="/home/ubuntu/adyapan-deploy-backups"
BACKUP_FILE=""
RESTORE_DIR=""

echo "===== ADYAPAN DEPLOYMENT START ====="
echo "Release directory: $RELEASE_DIR"

# Confirm the live application and required files exist.
test -d "$APP_DIR/backend"
test -d "$APP_DIR/frontend"
test -f "$APP_DIR/backend/.env"
test -f "$APP_DIR/frontend/.env.local"

# Protect the existing installed dependencies.
for package_file in \
  backend/package.json \
  backend/package-lock.json \
  frontend/package.json \
  frontend/package-lock.json
do
  if ! cmp -s "$RELEASE_DIR/$package_file" "$APP_DIR/$package_file"; then
    echo "ERROR: Dependency file changed: $package_file"
    echo "Deployment stopped safely. Dependency installation needs a separate rollout."
    exit 20
  fi
done

echo "Dependency manifests and lockfiles match production."

mkdir -p "$BACKUP_DIR"

BACKUP_FILE="$BACKUP_DIR/pre-deploy-$(date +%Y%m%d-%H%M%S).tar.gz"

echo "===== CREATING ROLLBACK BACKUP ====="

tar -czf "$BACKUP_FILE" \
  --exclude='*/node_modules' \
  --exclude='*/.env*' \
  --exclude='frontend/.vercel' \
  -C "$APP_DIR" backend frontend

echo "Backup created: $BACKUP_FILE"

rollback() {
  local original_status="${1:-1}"
  local rollback_failed=0

  echo "===== DEPLOYMENT FAILED: ROLLING BACK ====="

  trap - ERR
  set +e

  if [[ ! -f "$BACKUP_FILE" ]]; then
    echo "CRITICAL: Rollback backup is missing."
    exit 90
  fi

  RESTORE_DIR="$(mktemp -d /tmp/adyapan-rollback.XXXXXX)" || {
    echo "CRITICAL: Cannot create rollback workspace."
    exit 90
  }

  tar -xzf "$BACKUP_FILE" -C "$RESTORE_DIR"
  if [[ $? -ne 0 ]]; then
    echo "CRITICAL: Cannot extract rollback backup."
    exit 90
  fi

  if [[ ! -d "$RESTORE_DIR/backend" ||
        ! -d "$RESTORE_DIR/frontend" ||
        ! -d "$RESTORE_DIR/frontend/.next" ]]; then
    echo "CRITICAL: Rollback backup is incomplete."
    exit 90
  fi

  echo "===== RESTORING BACKEND ====="

  rsync -a --delete \
    --exclude='node_modules/' \
    --exclude='.env*' \
    "$RESTORE_DIR/backend/" "$APP_DIR/backend/" ||
    rollback_failed=1

  echo "===== RESTORING FRONTEND ====="

  rsync -a --delete \
    --exclude='node_modules/' \
    --exclude='.next/' \
    --exclude='.env*' \
    --exclude='.vercel/' \
    "$RESTORE_DIR/frontend/" "$APP_DIR/frontend/" ||
    rollback_failed=1

  echo "===== RESTORING PREVIOUS NEXT.JS BUILD ====="

  if [[ -d "$RESTORE_DIR/frontend/.next" ]]; then
    rm -rf "$APP_DIR/frontend/.next"
    cp -a "$RESTORE_DIR/frontend/.next" "$APP_DIR/frontend/.next" ||
      rollback_failed=1
  else
    rollback_failed=1
  fi

  echo "===== RESTARTING PREVIOUS PM2 PROCESSES ====="

  pm2 restart adyapan-backend || rollback_failed=1
  pm2 restart adyapan-frontend || rollback_failed=1

  echo "===== VERIFYING ROLLBACK HEALTH ====="

  node -e '
    fetch("http://127.0.0.1:5000/api/health")
      .then(async r => {
        const j = await r.json();
        if (!r.ok || j.status !== "ok" || j.database !== "connected") {
          process.exit(1);
        }
      })
      .catch(() => process.exit(1));
  ' || rollback_failed=1

  curl -fsS --max-time 15 \
    http://127.0.0.1:3000/ >/dev/null || rollback_failed=1

  rm -rf "$RESTORE_DIR"

  if [[ "$rollback_failed" -ne 0 ]]; then
    echo "CRITICAL: ROLLBACK FAILED. Manual production recovery is required."
    exit 90
  fi

  echo "ROLLBACK VERIFIED: Previous application and database health checks passed."
  echo "Previous backup retained at: $BACKUP_FILE"

  exit "$original_status"
}

trap 'rollback $?' ERR

echo "===== SYNCHRONIZING BACKEND ====="

rsync -a --delete \
  --exclude='node_modules/' \
  --exclude='.env*' \
  "$RELEASE_DIR/backend/" "$APP_DIR/backend/"

echo "===== SYNCHRONIZING FRONTEND ====="

rsync -a --delete \
  --exclude='node_modules/' \
  --exclude='.next/' \
  --exclude='.env*' \
  --exclude='.vercel/' \
  "$RELEASE_DIR/frontend/" "$APP_DIR/frontend/"

echo "===== BUILDING NEXT.JS ====="

cd "$APP_DIR/frontend"

NODE_OPTIONS="--max-old-space-size=1536" npm run build

echo "===== RESTARTING PM2 SERVICES ====="

pm2 restart adyapan-backend
pm2 restart adyapan-frontend

echo "===== VERIFYING BACKEND AND DATABASE ====="

backend_ok=0

for attempt in $(seq 1 30); do
  if node -e '
    fetch("http://127.0.0.1:5000/api/health")
      .then(async r => {
        const j = await r.json();
        if (!r.ok || j.status !== "ok" || j.database !== "connected") {
          process.exit(1);
        }
      })
      .catch(() => process.exit(1));
  '; then
    backend_ok=1
    break
  fi

  echo "Waiting for backend/database... ($attempt/30)"
  sleep 5
done

test "$backend_ok" -eq 1

echo "===== VERIFYING FRONTEND ====="

frontend_ok=0

for attempt in $(seq 1 30); do
  if curl -fsS --max-time 15 \
    http://127.0.0.1:3000/ >/dev/null; then
    frontend_ok=1
    break
  fi

  echo "Waiting for frontend... ($attempt/30)"
  sleep 5
done

test "$frontend_ok" -eq 1

echo "===== VERIFYING PUBLIC WEBSITE ====="

curl -fsSI --max-time 20 https://adyapan.com >/dev/null

echo "===== FINAL PM2 STATUS ====="

pm2 status

echo "===== DEPLOYMENT SUCCESSFUL ====="
echo "Backup retained at: $BACKUP_FILE"

trap - ERR
