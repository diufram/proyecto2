#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

pull_latest_code() {
  git -C "$ROOT" pull --ff-only
}

update_backend() {
  cd "$ROOT/backend"
  composer install --no-dev --optimize-autoloader --no-interaction
  mkdir -p public/storage storage/logs storage/framework/{cache/data,sessions,views} bootstrap/cache
  php artisan migrate --force
  php artisan config:cache
  php artisan route:cache
}

build_frontend() {
  cd "$ROOT/frontend"
  npm ci
  npm run build
}

pull_latest_code
update_backend
build_frontend

echo "Listo: https://www.tecnoweb.org.bo/inf513/grupo10sa/proyecto2/"
