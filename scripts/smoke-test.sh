#!/usr/bin/env bash
set -euo pipefail

: "${API_BASE_URL:?Set API_BASE_URL}"
: "${ID_TOKEN:?Set ID_TOKEN}"

curl -i "${API_BASE_URL}/tasks"
curl -i -H "Authorization: Bearer ${ID_TOKEN}" "${API_BASE_URL}/tasks"
