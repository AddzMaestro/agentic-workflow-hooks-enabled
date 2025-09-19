#!/usr/bin/env bash
set -euo pipefail

# Try to get the file path from the tool input JSON (stdin is optional for PostToolUse)
file="$(jq -r '.tool_input.file_path // ""' 2>/dev/null || true)"

# Format by extension (best-effort; non-fatal)
if [[ -n "${file:-}" && -f "$file" ]]; then
  case "$file" in
    *.ts|*.tsx|*.js|*.jsx) npx --yes prettier --write "$file" >/dev/null 2>&1 || true ;;
    *.json|*.md|*.css|*.yml|*.yaml) npx --yes prettier --write "$file" >/dev/null 2>&1 || true ;;
  esac
fi

# Run fast unit tests (non-fatal, let Claude read failures and fix)
if command -v pnpm >/dev/null 2>&1; then pnpm -s test || true
elif command -v npm >/dev/null 2>&1; then npm run -s test || true
elif command -v yarn >/dev/null 2>&1; then yarn -s test || true
fi

# Run a quick e2e smoke (non-fatal)
if command -v pnpm >/dev/null 2>&1; then pnpm -s e2e -- --reporter=list || true
elif command -v npx >/dev/null 2>&1; then npx -y playwright test --reporter=list || true
fi

# Checkpoint commit (non-fatal)
bash .claude/hooks/checkpoint.sh on_write "${file:-unknown}" || true
