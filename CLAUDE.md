# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an agentic workflow template that uses Claude Code hooks to automate development workflows. The system is built around specs, plans, and automated execution with checkpoints.

### Core Architecture

- **Workflow-driven development**: Features are specified in `workflow/spec/` and executed via `workflow/plan/RUN_PLAN.json`
- **Hook-based automation**: Claude hooks in `.claude/` provide automated formatting, testing, and workflow resumption
- **State management**: `RUN_PLAN.json` tracks step status (NOT_STARTED, DOING, DONE, BLOCKED)

## Essential Commands

### Development

```bash
npm run dev              # Run the main application (src/index.js)
npm start                # Start the backend server (backend/server.js)
npm run dev:backend      # Run backend server in development
npm run dev:frontend     # Serve frontend on port 8080
npm run test             # Run unit tests (Vitest)
npm run test:watch       # Run tests in watch mode
npm run e2e              # Run end-to-end tests (Playwright)
npm run e2e:ui           # Open Playwright test UI
npm run fmt              # Format code with Prettier
npm prepare              # Install Playwright browsers (safe on CI)
```

### Workflow Commands

```bash
/ship workflow/spec/FeatureX.md   # Start automated workflow from spec
/resume                           # Continue interrupted workflow
```

## Testing Setup

### Unit Tests (Vitest)

- Configuration: `vitest.config.ts`
- Test files: `src/**/*.test.{js,ts}` and `backend/**/*.test.{js,ts}`
- Pattern: Import functions and use `describe/it/expect` syntax

### E2E Tests (Playwright)

- Configuration: `playwright.config.ts`
- Test directory: `e2e/`
- Runs on Chromium, Firefox, and WebKit
- Timeout: 30 seconds with trace on retry

## Hook System

The `.claude/settings.json` configures automated hooks:

- **PreToolUse**: `guard-rails.sh` blocks risky edits
- **PostToolUse**: `post-write-format.sh` formats code and runs tests after writes
- **UserPromptSubmit**: `checkpoint.sh` creates git checkpoints
- **Stop/SubagentStop**: `watchdog.sh` auto-resumes workflows via `/resume`

## Workflow System

1. **Specs** in `workflow/spec/` define requirements
2. **Plans** in `workflow/plan/RUN_PLAN.json` track numbered steps with status
3. **Execution** happens step-by-step with automated checkpoints
4. **Summary** written to `workflow/plan/SUMMARY.md` upon completion

### Plan Structure

```json
{
  "title": "Feature Name",
  "steps": [{ "id": "1", "title": "Step description", "status": "NOT_STARTED" }]
}
```

## Key Files to Understand

- `.claude/commands/ship.md` - Main workflow kickoff command
- `.claude/commands/resume.md` - Auto-resume logic for interrupted workflows
- `workflow/plan/RUN_PLAN.json` - Current workflow state
- `src/index.js` - Simple utility functions with ESM exports
- `backend/server.js` - Express server with TODO API endpoints
- `backend/db.js` - SQLite database operations
- `frontend/index.html` - Complete TODO web application

## Application Architecture

This project implements a **complete TODO application** with:

- **Backend**: Express.js REST API with SQLite database
  - `/api/tasks` - CRUD operations for TODO items
  - `/api/health` - Health check endpoint
  - Database operations in `backend/db.js`
- **Frontend**: Single-page web application
  - Served from `frontend/index.html`
  - JavaScript UI with API integration
- **Full-stack development**: Backend and frontend can run independently

## Development Notes

- Project uses ESM modules (`"type": "module"`)
- TypeScript-ready but JavaScript by default
- All scripts are idempotent
- Hooks ensure code formatting and testing after every change
- Workflows continue automatically until completion via watchdog system
- Backend serves frontend at root path, API at `/api/*`
