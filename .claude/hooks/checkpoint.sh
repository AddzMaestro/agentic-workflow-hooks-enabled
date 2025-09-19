#!/usr/bin/env bash
set -euo pipefail
what="${1:-generic}"
extra="${2:-}"
ts=$(date -u +%Y-%m-%dT%H:%M:%SZ)
mkdir -p workflow/logs
echo "[$ts] checkpoint: $what $extra" >> workflow/logs/run.log

# Try to commit a small checkpoint (best-effort; repo may not be git-initialized)
if command -v git >/dev/null 2>&1; then
  git add -A >/dev/null 2>&1 || true
  git commit -m "checkpoint($what): $extra" >/dev/null 2>&1 || true
fi
