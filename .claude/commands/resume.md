Look at workflow/plan/RUN_PLAN.json. If any step is not DONE:
- Pick the next NOT_STARTED or BLOCKED step.
- Unblock it using available tools and proceed.
- Update the plan and logs.
- Repeat until all steps are DONE. Do not ask the user for permission; propose and execute safe workarounds.

If tools are missing, install or configure them via Bash with sensible defaults.
