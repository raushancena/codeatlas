# CodeAtlas — MVP1 Requirements, Features & Implementation Plan

**Project Name:** CodeAtlas

**Version:** MVP1 (Learning & Iterative Foundation)

**Target Platforms:** Web, Desktop (Go + Wails), CLI

**Backend Stack:** Python, FastAPI, Async LLM SDK

**Frontend Stack:** React, TypeScript, Tailwind CSS, Go (Wails)

**Storage / Cache:** None (Stateless backend; in-memory client session state)

---

## 1. Project Overview & Goals

### 1.1 Purpose

CodeAtlas is an AI coding assistant modeled after Claude Code, built specifically to learn how agentic systems work end-to-end—from LLM tool-calling loops and streaming protocols to multi-surface UI architecture.

### 1.2 Core MVP1 Principles

* **Iterative Simplicity:** No database, Redis cache, authentication layer, or background task queue in MVP1. Every request is transparent and easy to debug.
* **Single Backend Brain:** All LLM reasoning, prompt assembly, and tool execution live in Python + FastAPI.
* **Reusable Frontend:** A shared React + Tailwind UI package (`packages/ui`) powers both the Web app and the Wails Desktop app, while the CLI consumes the exact same streaming backend contract.
* **Scale Later:** Persistence (SQLite), prompt caching, and human-in-the-loop approval gates are deferred until MVP1 works reliably end-to-end.

---

## 2. Requirements Specification

### 2.1 Functional Requirements

| ID | Category | Requirement | Priority |
| --- | --- | --- | --- |
| **FR-01** | **Agent Loop** | Backend executes an iterative `while` loop (`step < max_steps`) that sends conversation history + tool schemas to an LLM, executes requested tools, appends results, and continues until a final text answer is produced. | Must Have |
| **FR-02** | **Real-Time Streaming** | Backend streams incremental tokens and tool lifecycle events (`token`, `tool_start`, `tool_end`, `done`, `error`) over HTTP Server-Sent Events (`text/event-stream`). | Must Have |
| **FR-03** | **Workspace File Tools** | Agent can list directory contents, read files, and write/create files strictly inside a user-specified `workspace_root` directory. | Must Have |
| **FR-04** | **Code Search Tools** | Agent can search file names (glob) and file contents (regex/text grep) within `workspace_root`. | Must Have |
| **FR-05** | **Stateless Session Handoff** | Client holds the `messages[]` array in memory and sends it with each turn; backend returns the updated `messages[]` array on `done`. | Must Have |
| **FR-06** | **Shared UI Package** | Core chat interface, markdown/code renderer, and tool-call activity cards live in a shared React + Tailwind library independent of transport (`fetch` vs. Wails). | Must Have |
| **FR-07** | **Web Shell** | Vite + React web application connects to FastAPI over HTTP/SSE for browser-based testing and usage. | Must Have |
| **FR-08** | **Desktop Shell (Wails)** | Go Wails application wraps the shared React UI in a native desktop window and provides workspace folder selection. | Should Have |
| **FR-09** | **CLI Shell** | Lightweight terminal client sends prompts to FastAPI and streams tokens and tool execution logs to `stdout`. | Should Have |

### 2.2 Non-Functional & Guardrail Requirements

| ID | Area | Requirement |
| --- | --- | --- |
| **NFR-01** | **Path Safety** | All file and search tools must resolve canonical paths and reject any path escaping `workspace_root` (preventing `../` traversal). |
| **NFR-02** | **Loop Guardrails** | Hard cap on agent iterations per turn (default `max_steps = 10`) and per-tool execution timeout (default `10s`) to prevent infinite loops or hangs. |
| **NFR-03** | **Non-Blocking I/O** | FastAPI routes and LLM calls must use `async`/`await` so streaming remains responsive without blocking Uvicorn workers. |
| **NFR-04** | **Zero External Infra** | System must run locally with only Python, Node.js, and Go installed—no Docker, DB server, or cache daemon required. |
| **NFR-05** | **Clean Extensibility** | Adding a new tool (e.g., `run_command` or `git_diff`) requires adding one function and schema entry without modifying UI components. |

---

## 3. MVP1 Feature Breakdown

### 3.1 Backend Features (`backend/`)

1. **Streaming Agent Endpoint (`POST /agent/stream`):**
* Accepts `{ prompt, messages, workspace_root }`.
* Emits structured JSON SSE frames (`token`, `tool_start`, `tool_end`, `done`, `error`).


2. **Provider-Agnostic LLM Adapter (`provider.py`):**
* Normalizes message roles (`system`, `user`, `assistant`, `tool`) and tool-call chunks so you can swap models/providers easily.


3. **Core Workspace Toolset (`tools/`):**
* `list_dir(path)`: Lists files and subdirectories with type indicators.
* `read_file(path, start_line, end_line)`: Reads file contents with line numbers for accurate code references.
* `write_file(path, content)`: Creates or overwrites a file inside `workspace_root`.
* `grep_search(pattern, path)`: Finds matching lines across project files.
* `find_files(glob_pattern)`: Locates files by filename pattern.


4. **Execution Safety Layer (`registry.py`):**
* Validates JSON arguments against tool schemas.
* Enforces workspace root containment, file size limits (e.g., max 200 KB read), and ignored directories (`.git`, `node_modules`, `.venv`).



### 3.2 Frontend Features (`packages/ui` + `apps/*`)

1. **Reusable Chat & Tool UI (`packages/ui`):**
* **Prompt Composer:** Multi-line input with `Enter` to send, `Shift+Enter` for newline, and stop/cancel stream button.
* **Streaming Message Stream:** Renders assistant markdown, syntax-highlighted code blocks, and live token updates.
* **Collapsible Tool Call Cards:** Shows tool name, target file/query, running spinner, and expandable output/error result.
* **Workspace Header Bar:** Displays active `workspace_root` path and a "Clear Session" button to reset in-memory `messages[]`.


2. **Web App (`apps/web`):**
* Browser-based shell using `fetch` + `ReadableStream` SSE transport and manual workspace path input.


3. **Desktop App (`apps/desktop` — Go + Wails):**
* Native desktop window embedding `packages/ui`.
* Native OS folder picker dialog in Go (`runtime.OpenDirectoryDialog`) to select `workspace_root`.
* Optional auto-start/health check for the local FastAPI server.


4. **CLI App (`apps/cli`):**
* Terminal command (`codeatlas "explain main.py"`) that uses the current working directory as `workspace_root` and prints streaming responses cleanly.



---

## 4. Phased Implementation Plan

### Phase 1: Backend Foundation & Minimal Agent Loop (Days 1–3)

* **Goal:** Run a working agent loop in Python that can read files and answer questions via `curl` or a simple test script.
* **Tasks:**
1. Initialize `backend/` with FastAPI, Uvicorn, Pydantic, and your chosen LLM SDK.
2. Implement `tools/files.py` (`list_dir`, `read_file`) with strict `workspace_root` path validation.
3. Build `agent/loop.py` with `max_steps` guard and SSE event generator.
4. Verify `POST /agent/stream` streams `token`, `tool_start`, `tool_end`, and `done` events accurately.



### Phase 2: Complete Toolset & Error Resilience (Days 4–5)

* **Goal:** Enable code editing and repository-wide search safely.
* **Tasks:**
1. Add `write_file`, `find_files`, and `grep_search` tools (excluding `.git`, `node_modules`, `__pycache__`).
2. Add structured tool error handling (return clear error strings to the LLM so it can self-correct rather than crashing the stream).
3. Add client disconnect detection (`request.is_disconnected()`) to abort active LLM streams cleanly.



### Phase 3: Shared React + Tailwind UI & Web App (Days 6–9)

* **Goal:** Build the reusable UI package and test the full visual experience in the browser.
* **Tasks:**
1. Set up monorepo workspaces (`packages/ui`, `apps/web`).
2. Define `AgentTransport` TypeScript interface and `useAgentSession` reducer hook.
3. Build `ChatStream`, `MessageBubble`, `ToolCallCard`, and `PromptBox` components in Tailwind CSS.
4. Connect `apps/web` to FastAPI via `fetch` SSE streaming and verify multi-turn in-memory history.



### Phase 4: Desktop App with Go + Wails (Days 10–12)

* **Goal:** Package the exact same React UI into a native desktop app.
* **Tasks:**
1. Initialize Wails project in `apps/desktop` configured to consume `packages/ui`.
2. Expose Go backend methods to React: `SelectWorkspaceFolder()` and `GetBackendStatus()`.
3. Verify identical UI rendering and SSE streaming inside the Wails WebView.



### Phase 5: CLI Client & MVP1 Polish (Days 13–14)

* **Goal:** Complete the third frontend surface and document MVP1 learnings.
* **Tasks:**
1. Build a lightweight CLI in `apps/cli` (Go or Python) that sends `cwd` as `workspace_root` to `POST /agent/stream`.
2. Format streaming tokens and compact `[tool] read_file(...)` status lines in the terminal.
3. Test all three clients (Web, Desktop, CLI) against the same FastAPI server.



---

## 5. Post-MVP1 Roadmap (Future Iterations)

Once MVP1 is working, add capabilities one layer at a time:

1. **Iteration 2 — Tool Approval & Diffs:** Pause before `write_file` or shell execution so the user can approve/reject changes and view unified diffs.
2. **Iteration 3 — Local Persistence:** Add SQLite to save sessions, workspace history, and token usage metrics across restarts.
3. **Iteration 4 — Context Optimization:** Introduce prompt caching, file-tree summaries, and conversation compaction when `messages[]` grows large.
4. **Iteration 5 — Shell Execution Tool:** Add sandboxed `run_command` support for running tests and linters automatically.
