#!/usr/bin/env bash
set -euo pipefail
event="${1:-stop}"
plan="workflow/plan/RUN_PLAN.json"

if [[ ! -f "$plan" ]]; then
  echo "[watchdog] no plan found; nothing to do"
  exit 0
fi

done_flag="$(jq -r '([ .steps[] | select(.status=="DONE") ] | length) as $d | ($d == (.steps | length))' "$plan" 2>/dev/null || echo "false")"

if [[ "$done_flag" == "true" ]]; then
  echo "[watchdog] Plan complete. Nothing to resume."
  exit 0
fi

# Auto-trigger /resume with the CLI if available; ignore errors
if command -v claude >/dev/null 2>&1; then
  claude query "/resume" >/dev/null 2>&1 || true
else
  echo "[watchdog] claude CLI not found; can't auto-resume. Consider installing Anthropic CLI."
fi
