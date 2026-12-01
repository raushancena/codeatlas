# Development Plan

The first delivery target is a usable Java/Spring Boot codebase explorer. The schedule is a 30-day plan, not a promise of completion independent of scope, availability, and test results.

## Week 1 — Foundation and first indexing slice

| Day | Outcome |
|---|---|
| 1 | Repository foundation, PRD, HLD, LLD, API and security docs |
| 2 | FastAPI, React/Vite, PostgreSQL, Redis, Docker Compose bootstrap |
| 3 | Project model, migrations, project CRUD API |
| 4 | Safe Git checkout and repository metadata |
| 5 | File scanner, ignore rules, limits, Tree-sitter setup |
| 6 | Java package/type/method extraction with fixtures |
| 7 | End-to-end local repository indexing job |

## Week 2 — Graph engine

| Day | Outcome |
|---|---|
| 8 | Graph persistence and deterministic symbol identity |
| 9 | Imports and package relationships |
| 10 | Extends/implements relationships |
| 11 | Method invocation candidates |
| 12 | Conservative resolution and ambiguity reporting |
| 13 | Spring endpoint and dependency-injection candidates |
| 14 | Bounded graph traversal and integration tests |

## Week 3 — User experience and grounded Q&A

| Day | Outcome |
|---|---|
| 15 | Frontend shell and project dashboard |
| 16 | Add repository and indexing status |
| 17 | Cytoscape graph explorer |
| 18 | Node detail and source navigation |
| 19 | Symbol and file search |
| 20 | Retrieval pipeline and provider abstraction |
| 21 | Chat answers with source citations |

## Week 4 — Reliability and release readiness

| Day | Outcome |
|---|---|
| 22 | Changed-file detection |
| 23 | Version activation and failed-index preservation |
| 24 | Authentication and project authorization |
| 25 | Security hardening and abuse limits |
| 26 | Backend/frontend/integration test coverage |
| 27 | Benchmark and tune representative repositories |
| 28 | CI and deployment workflow |
| 29 | Documentation, demo fixture, operational notes |
| 30 | Acceptance review and MVP release candidate |

## Working rules

- Keep each change independently testable.
- Finish a vertical slice before broadening scope.
- Track unfinished work rather than silently skipping acceptance criteria.
- Prioritize parser correctness and provenance over flashy graph visuals.
- Defer semantic features that cannot be validated reliably.
- No production credentials or private repository contents in test fixtures.

## Initial milestones

1. **M1 — Foundation:** repeatable local development and CI.
2. **M2 — Indexing:** a fixture Java repository produces versioned symbols.
3. **M3 — Graph:** supported relationships can be queried and explored.
4. **M4 — Intelligence:** source-grounded answers include valid citations.
5. **M5 — Release candidate:** incremental indexing, security tests, docs, and demo.
