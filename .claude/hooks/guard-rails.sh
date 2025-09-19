#!/usr/bin/env bash
set -euo pipefail

# Read tool call JSON from stdin if present
input="$(cat || true)"

# Deny-list on file paths
bad_paths=(".env" ".git/" "package-lock.json" "yarn.lock" "node_modules/")
if echo "$input" | grep -q '"file_path"'; then
  fp="$(echo "$input" | jq -r '.tool_input.file_path // ""')"
  for b in "${bad_paths[@]}"; do
    if [[ "$fp" == *"$b"* ]]; then
      echo "Blocked edit to protected path: $fp" >&2
      exit 2   # exit=2 blocks the tool call
    fi
  done
fi

# Block giant multi-file writes
if echo "$input" | jq -e '.tool_input.files and (.tool_input.files | length > 20)' >/dev/null 2>&1; then
  echo "Blocked: attempted large multi-file write (>20 files)" >&2
  exit 2
fi

exit 0
