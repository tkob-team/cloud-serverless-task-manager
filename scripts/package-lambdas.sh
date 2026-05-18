#!/usr/bin/env bash
set -euo pipefail

# package-lambdas.sh
#
# Builds a deployable zip for each Lambda function.
# Run from the project root or via: npm run package (from backend/)
#
# Zip structure inside each <function>.zip:
#   index.js
#   shared/          ← copied from backend/shared/
#   node_modules/    ← installed from backend/package.json
#
# Output: backend/<function-name>.zip
# Usage:  bash scripts/package-lambdas.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
BUILD_DIR="$BACKEND_DIR/.build"

echo "=== Installing backend dependencies ==="
(cd "$BACKEND_DIR" && npm ci)

for function_dir in get-tasks create-task update-task delete-task; do
  echo "=== Packaging ${function_dir} ==="

  # Clean and prepare temp build dir
  rm -rf "$BUILD_DIR"
  mkdir -p "$BUILD_DIR"

  # Copy function handler, shared helpers, and installed node_modules
  cp "$BACKEND_DIR/$function_dir/index.js" "$BUILD_DIR/"
  cp -r "$BACKEND_DIR/shared"       "$BUILD_DIR/shared"
  cp -r "$BACKEND_DIR/node_modules" "$BUILD_DIR/node_modules"

  # Zip from inside build dir so index.js is at root of the archive
  (cd "$BUILD_DIR" && zip -qr "$BACKEND_DIR/${function_dir}.zip" .)

  echo "  → backend/${function_dir}.zip created"
done

# Clean up temp build dir
rm -rf "$BUILD_DIR"

echo ""
echo "=== All Lambda zips ready in backend/ ==="
