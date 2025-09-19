Specification: Todo Notes MVP

Ingest the information from this file, implement the Low-Level Tasks, and generate the code that will satisfy the High and Mid-Level Objectives.
Based on Context7 principles - https://context7.com/

High-Level Objective

Build a minimal Todo Notes web application where users can create, view, mark as done, and delete tasks.

Use SQLite as the database for simplicity.

Provide an API (Node/Express) and a lightweight UI (React or vanilla HTML).

Ensure the app passes automated tests (unit + Playwright end-to-end).

Mid-Level Objectives

Scaffold a Node.js + Express backend with SQLite integration.

Implement CRUD routes (/tasks) for create, read, update, delete.

Build a minimal frontend UI to display tasks and allow basic interactions.

Write unit tests for core functions (task creation, retrieval, update, deletion).

Implement Playwright end-to-end tests for adding, marking done, and deleting tasks.

Ensure the workflow runs fully autonomous with QA + Self-Healing agents.

IDKs (Important Domain Keywords)

Task: A single todo item with title, description, and status.

CRUD: Create, Read, Update, Delete operations forming the app backbone.

SQLite: Lightweight relational database storing tasks.

Express: Web framework handling HTTP routes.

API Endpoint: URL where frontend requests backend actions (e.g., POST /tasks).

Frontend UI: User interface for task interaction.

Playwright: Testing tool for simulating user flows.

MVP: Minimal viable product; simple, functional, no extras.

TYPE Artifacts
Types (Data Structures)
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Task(BaseModel):
    """Represents a single Todo task"""
    id: Optional[int]
    title: str
    description: Optional[str]
    completed: bool = False
    created_at: datetime

Invariants

Unique ID: Each task must have a unique id.

Non-Empty Title: A task must always have a title.

Completion Boolean: completed must be either True or False.

Protocols (Interfaces and Contracts)
from abc import ABC, abstractmethod

class TaskRepository(ABC):
    """Contract for database operations on tasks"""
    
    @abstractmethod
    def add_task(self, task: Task) -> Task:
        """Insert a new task into the DB"""
        pass

    @abstractmethod
    def get_tasks(self) -> list[Task]:
        """Retrieve all tasks"""
        pass

    @abstractmethod
    def update_task(self, task_id: int, completed: bool) -> Task:
        """Mark task as complete/incomplete"""
        pass

    @abstractmethod
    def delete_task(self, task_id: int) -> bool:
        """Delete a task by id"""
        pass

Examples
# Example 1: Adding a task
input_task = {"title": "Buy milk", "description": "Low-fat"}
expected_output = {"id": 1, "title": "Buy milk", "description": "Low-fat", "completed": False}

# Example 2: Invalid task (no title)
error_input = {"description": "Forgot title"}
expected_error = ValidationError("title is required")

Implementation Notes

Tech stack: Node.js, Express, SQLite, React (or HTML).

Dependencies: express, sqlite3, playwright, vitest.

Coding standards: Clean, modular, RESTful API.

Performance: Single-user demo app, must run smoothly on local machine.

Security: Basic input validation, no auth needed (MVP).

Testing: Vitest for unit tests, Playwright for e2e.

Context
Beginning Context

Empty repo with package.json ready.

Ending Context

/backend with Express + SQLite setup.

/frontend with React (or HTML) UI.

/tests with unit + Playwright scripts.

App runs locally with npm run dev.

Success Criteria

User can add, mark done, delete tasks via UI.

API routes fully functional.

All unit + e2e tests pass.

Low-Level Tasks
Task 1: Backend Setup
agent: BackendEngineer
description: Scaffold Node.js + Express app with SQLite DB
acceptance_criteria:
  - Express server runs at localhost:3000
  - SQLite file created with `tasks` table
test_mapping: test_backend.py::test_server_runs
dependencies: []
estimated_duration: 30m

prompt: |
  Create `backend/server.js` with Express boilerplate.
  Setup SQLite DB in `backend/db.js` with `tasks` table.

Task 2: Implement CRUD API
agent: BackendEngineer
description: Add routes for CRUD operations on tasks
acceptance_criteria:
  - POST /tasks creates task
  - GET /tasks lists all tasks
  - PUT /tasks/:id updates completed flag
  - DELETE /tasks/:id deletes task
test_mapping: test_backend.py::test_crud
dependencies: [Task 1]
estimated_duration: 1h

prompt: |
  Implement CRUD routes in `backend/routes/tasks.js`

Task 3: Frontend UI
agent: FrontendEngineer
description: Build minimal UI for adding, viewing, and managing tasks
acceptance_criteria:
  - Tasks display in list
  - Button toggles completed
  - Delete button removes task
test_mapping: test_frontend.py::test_ui
dependencies: [Task 2]
estimated_duration: 1h

prompt: |
  Create `frontend/index.html` with form + task list
  Fetch from API and update DOM

Task 4: End-to-End Testing
agent: QAAgent
description: Write Playwright tests for user flows
acceptance_criteria:
  - Adding task works
  - Marking task as complete works
  - Deleting task works
test_mapping: test_e2e.py::test_user_flow
dependencies: [Task 3]
estimated_duration: 1h

prompt: |
  Create `tests/e2e.spec.js` with Playwright
  Simulate full user journey

Test Plan
Unit Tests

 Task model validation.

 DB insert/retrieve/update/delete.

Integration Tests

 API endpoints return correct responses.

End-to-End Tests (Playwright)

 Add → Complete → Delete flow.

 Handle invalid input (no title).

Edge Cases

 Add empty task (reject).

 Delete non-existent task (no crash).

Risk Assessment
Risk	Probability	Impact	Mitigation
SQLite file corruption	L	M	Use try/catch, recreate DB if missing
Frontend not syncing with backend	M	H	Add simple polling or refresh button
Playwright flaky tests	M	M	Use waits and retries
Success Metrics

 All CRUD operations work reliably.

 100% test pass rate.

 >80% unit test coverage.

 App demo runs locally in <2 min setup.

Notes

Keep UI minimal (demo focus is agent workflow, not design).

Future extensions: deadlines, categories, auth.

Contact: TechLeadAgent for workflow orchestration.