# Product Requirements Document

## 1. Summary

CodeAtlas is a codebase intelligence tool that builds a versioned structural map of a Git repository. Engineers use it to understand architecture, trace dependencies, locate implementation details, and ask questions answered with source citations.

## 2. Problem

Understanding an unfamiliar or large codebase is slow. Important knowledge is spread across files, framework conventions, imports, API routes, and implicit dependencies. Text search finds occurrences but does not explain how components relate. AI answers without traceable evidence can be misleading.

## 3. Target users

- Backend and full-stack engineers onboarding to an unfamiliar repository.
- Senior engineers reviewing architecture and dependency impact.
- Engineering teams maintaining multi-module services.
- Technical leads investigating where behavior is implemented.

## 4. Product promise

Connect a supported repository and get an explorable, evidence-backed map of its code structure.

## 5. MVP use cases

1. Register a public Git repository.
2. Start an indexing job and observe its stages and status.
3. Extract Java packages, files, classes, interfaces, enums, records, methods, imports, inheritance, and selected framework annotations.
4. Explore graph nodes and supported relationships.
5. Search symbols and source locations.
6. Ask questions such as “Where is this endpoint implemented?” or “What depends on this service?” and receive cited answers.
7. Re-index a changed commit while retaining the last successful index if the new run fails.

Private repository support requires explicit, least-privilege authorization and is a follow-on to the safe public-repository flow.

## 6. MVP scope

**Included**
- Java/Spring Boot parser as the first language adapter.
- Git checkout and safe file scanning.
- Syntax-based symbol extraction and conservative relationship resolution.
- Versioned graph persistence in PostgreSQL.
- Project dashboard, graph explorer, source navigation, search, and grounded chat.
- Job status, retries, structured errors, resource limits, and audit-friendly logs.
- Docker Compose local development and CI.

**Excluded**
- Executing builds, tests, scripts, or arbitrary repository code during indexing.
- Guaranteed full Java semantic resolution.
- Autonomous code modifications or PR creation.
- Runtime telemetry, incident investigation, and remediation.
- Multiple cooperating AI agents.
- Broad language support in the first milestone.

## 7. Functional requirements

| ID | Requirement | Acceptance evidence |
|---|---|---|
| FR-01 | Register and list projects | API and UI tests |
| FR-02 | Start and inspect indexing jobs | State transitions and error tests |
| FR-03 | Scan repository within configured limits | Scanner tests for ignores, size, symlinks |
| FR-04 | Extract supported Java symbols | Parser fixture tests with line ranges |
| FR-05 | Extract supported relationships | Graph fixture tests and resolution status |
| FR-06 | Query graph with bounded traversal | API tests for depth and node caps |
| FR-07 | Search symbols and files | Ranking and pagination tests |
| FR-08 | Ask grounded questions | Answers cite retrieved file paths and line ranges |
| FR-09 | Re-index changed commits | Added/changed/deleted file tests |
| FR-10 | Preserve active index on failure | Failure-injection integration test |

## 8. Non-functional requirements

- **Security:** repository content is untrusted; no repository code execution.
- **Correctness:** provenance on all extracted nodes and edges.
- **Reliability:** a failed indexing run must not replace the active graph.
- **Performance:** benchmark against a documented fixture and environment; initial target for a 100-source-file repository is under 60 seconds.
- **Usability:** users can navigate from a graph node to its source location.
- **Observability:** job stages, duration, counts, and sanitized failure reasons are visible.
- **Maintainability:** parser adapters and AI providers have stable interfaces.

## 9. Success metrics

- Expected symbol extraction precision/recall on a curated Java fixture corpus.
- Relationship precision measured separately for resolved and candidate edges.
- Citation correctness: every citation points to retrieved source lines in the indexed commit.
- Index completion rate and duration by repository size.
- Search and bounded graph query latency.
- Re-index correctness for file additions, modifications, and deletions.

Thresholds will be set after baseline measurements; do not optimize against invented benchmark numbers.

## 10. Risks and mitigations

- **Syntax mistaken for semantics:** expose resolution status and confidence; add compiler/LSP resolution later.
- **Large or hostile repositories:** enforce file, byte, time, and resource limits.
- **Prompt injection in source:** treat source as data, isolate it from system instructions, and constrain tools.
- **Index inconsistency:** build immutable index versions and atomically activate only successful versions.
- **LLM hallucination:** graph-first retrieval, source citations, and explicit “insufficient evidence” responses.
