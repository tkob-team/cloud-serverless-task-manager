#!/usr/bin/env bash
set -euo pipefail

# Load variables from .env file
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

: "${API_BASE_URL:?Missing API_BASE_URL. Add to .env or export it. Example: API_BASE_URL=https://xxx.execute-api.ap-southeast-1.amazonaws.com/prod}"
: "${ALICE_TOKEN:?Missing ALICE_TOKEN. Add to .env or export a valid Cognito ID token.}"

LOG_DIR="${LOG_DIR:-logs}"
mkdir -p "$LOG_DIR"

SMOKE_LOG="$LOG_DIR/b08-smoke-test.log"
: > "$SMOKE_LOG"

log() {
  echo "$@" | tee -a "$SMOKE_LOG"
}

request() {
  local method="$1"
  local url="$2"
  local body="${3:-}"

  if [[ -n "$body" ]]; then
    curl -sS -i \
      -X "$method" \
      -H "Authorization: Bearer $ALICE_TOKEN" \
      -H "Content-Type: application/json" \
      --data "$body" \
      "$url"
  else
    curl -sS -i \
      -X "$method" \
      -H "Authorization: Bearer $ALICE_TOKEN" \
      "$url"
  fi
}

extract_status() {
  awk '/^HTTP\// { code=$2 } END { print code }'
}

extract_body() {
  awk '/^[[:space:]]*$/ { body=1; next } body { print }'
}

assert_status() {
  local expected="$1"
  local actual="$2"
  local step="$3"

  if [[ "$actual" != "$expected" ]]; then
    log "$step failed: expected HTTP $expected, got HTTP $actual"
    exit 1
  fi

  log "$step passed: HTTP $actual"
}

log "B08 Smoke Test"
log "API_BASE_URL=$API_BASE_URL"
log "Started at $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
log ""

# 1. GET /tasks before CRUD
log "Step 1 — GET /tasks"
GET_RESPONSE="$(request GET "$API_BASE_URL/tasks")"
GET_STATUS="$(printf "%s" "$GET_RESPONSE" | extract_status)"
assert_status "200" "$GET_STATUS" "GET /tasks"
printf "%s\n\n" "$GET_RESPONSE" >> "$SMOKE_LOG"

# 2. POST /tasks
log "Step 2 — POST /tasks"
CREATE_BODY='{
  "title": "Smoke test task",
  "description": "Created by B08 smoke_test.sh",
  "priority": "high",
  "dueDate": "2026-06-09",
  "status": "pending"
}'

POST_RESPONSE="$(request POST "$API_BASE_URL/tasks" "$CREATE_BODY")"
POST_STATUS="$(printf "%s" "$POST_RESPONSE" | extract_status)"
assert_status "201" "$POST_STATUS" "POST /tasks"
printf "%s\n\n" "$POST_RESPONSE" >> "$SMOKE_LOG"

POST_BODY="$(printf "%s" "$POST_RESPONSE" | extract_body)"

# log "DEBUG: POST_BODY=$POST_BODY"

TASK_ID="$(printf "%s" "$POST_BODY" | python3 -c '
import json, sys
body = json.load(sys.stdin)
task = body.get("task") or body.get("item") or body
task_id = task.get("taskId")
if not task_id:
    raise SystemExit("taskId not found in POST response")
print(task_id)
')"

log "Created taskId=$TASK_ID"

# 3. PUT /tasks/{id}
log "Step 3 — PUT /tasks/$TASK_ID"
UPDATE_BODY='{
  "title": "Smoke test task updated",
  "description": "Updated by B08 smoke_test.sh",
  "priority": "medium",
  "dueDate": "2026-06-10",
  "status": "done"
}'

PUT_RESPONSE="$(request PUT "$API_BASE_URL/tasks/$TASK_ID" "$UPDATE_BODY")"
PUT_STATUS="$(printf "%s" "$PUT_RESPONSE" | extract_status)"
assert_status "200" "$PUT_STATUS" "PUT /tasks/{id}"
printf "%s\n\n" "$PUT_RESPONSE" >> "$SMOKE_LOG"

# 4. DELETE /tasks/{id}
log "Step 4 — DELETE /tasks/$TASK_ID"
DELETE_RESPONSE="$(request DELETE "$API_BASE_URL/tasks/$TASK_ID")"
DELETE_STATUS="$(printf "%s" "$DELETE_RESPONSE" | extract_status)"
assert_status "200" "$DELETE_STATUS" "DELETE /tasks/{id}"
printf "%s\n\n" "$DELETE_RESPONSE" >> "$SMOKE_LOG"

# 5. GET /tasks after delete
log "Step 5 — GET /tasks after delete"
FINAL_GET_RESPONSE="$(request GET "$API_BASE_URL/tasks")"
FINAL_GET_STATUS="$(printf "%s" "$FINAL_GET_RESPONSE" | extract_status)"
assert_status "200" "$FINAL_GET_STATUS" "Final GET /tasks"
printf "%s\n\n" "$FINAL_GET_RESPONSE" >> "$SMOKE_LOG"

log ""
log "Smoke test completed successfully"
log "Log saved to $SMOKE_LOG"