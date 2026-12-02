#!/usr/bin/env bash
set -euo pipefail

main() {
  APP_DIR="${APP_DIR:-/opt/voice-ai-crm}"
  cd "$APP_DIR"
  git pull --ff-only

  PROFILES=()
  if grep -qE '^LIVEKIT_API_KEY=.+' apps/api/.env && grep -qE '^(DEEPGRAM|CARTESIA)_API_KEY=.+' apps/api/.env; then
    PROFILES+=(--profile voice)
  fi

  docker compose -f docker-compose.yml -f docker-compose.prod.yml "${PROFILES[@]}" up -d --build --remove-orphans
  docker image prune -f
}

main "$@"
