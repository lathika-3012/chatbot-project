#!/usr/bin/env bash
ENV_FILE=".env.local"
if [ ! -f "$ENV_FILE" ]; then
  echo "$ENV_FILE not found. Copy .env.local.example -> .env.local and edit it with your secrets, then re-run this script."
  exit 1
fi

# shellcheck disable=SC1090
set -a
. "$ENV_FILE"
set +a

echo "Environment loaded from $ENV_FILE (sensitive values hidden). Starting server..."
npm run dev
