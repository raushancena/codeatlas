# CodeAtlas

**Codebase intelligence for engineers.**

CodeAtlas turns a source repository into a navigable map of its architecture, symbols, and dependencies. It is designed to help engineers understand unfamiliar codebases, trace relationships, find relevant implementation details, and ask questions grounded in source evidence.

> Project status: **Early development — foundation phase.** The first milestone targets Java and Spring Boot repositories.

## Product goals

- Index a Git repository safely and reproducibly.
- Extract code symbols and structural relationships with file/line provenance.
- Explore dependencies and architecture through an interactive graph.
- Search for classes, methods, files, and API endpoints.
- Answer codebase questions using retrieved source and graph evidence, with citations.
- Re-index changes without losing the last known-good index.

## Initial scope

The MVP focuses on Java/Spring Boot. Tree-sitter provides syntax-level extraction; relationships that cannot be resolved confidently are explicitly marked as candidates or unresolved. CodeAtlas will not claim complete Java semantic understanding in the first release.

**Not in the MVP:** autonomous code changes, pull-request creation, production incident analysis, multi-agent orchestration, and broad multi-language support.

## Architecture at a glance

A modular monolith keeps the first release understandable and deployable:

1. **Web app** — React, TypeScript, Vite, Cytoscape.js.
2. **API** — Python, FastAPI, Pydantic.
3. **Indexing worker** — isolated Git checkout, file scanner, Tree-sitter parsers, symbol extraction, relationship resolution.
4. **Persistence** — PostgreSQL; pgvector is optional for semantic retrieval.
5. **Job infrastructure** — Redis and Celery.
6. **AI retrieval** — graph-first and source-grounded, behind a provider abstraction.

See [Architecture](docs/HLD.md), [Low-Level Design](docs/LLD.md), and [Security](docs/SECURITY.md).

## Repository layout

```text
backend/                 FastAPI application and indexing worker (planned)
frontend/                React application (planned)
infrastructure/          Local development infrastructure (planned)
docs/                    Product and engineering documentation
examples/                Small fixture repositories (planned)
.github/workflows/       CI workflows (planned)
```

The implementation will be added incrementally. Documentation describes the intended design; a component is not considered implemented until code and tests exist.

## Getting started

The application bootstrap is not yet available. The current working branch is `feature/project-foundation`. Follow [Development Plan](docs/DEVELOPMENT_PLAN.md) for the implementation sequence.

## Engineering principles

- Evidence over guesses: every extracted symbol and relationship carries provenance.
- Explicit uncertainty: unresolved calls and dynamic framework wiring are not presented as facts.
- Safe by default: never execute repository code during indexing.
- Versioned indexing: publish a new graph only after a successful index.
- Modular monolith first: introduce service boundaries only when justified.
- Testable increments: each milestone includes fixtures, automated tests, and acceptance criteria.

## Documentation

- [Product Requirements (PRD)](docs/PRD.md)
- [High-Level Design (HLD)](docs/HLD.md)
- [Low-Level Design (LLD)](docs/LLD.md)
- [API Specification](docs/API_SPEC.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Development Plan](docs/DEVELOPMENT_PLAN.md)
- [Security Model](docs/SECURITY.md)
- [Architecture Decision Records](docs/ADR.md)
- [Contributing](CONTRIBUTING.md)

## License

A license has not yet been selected. Until one is added, do not assume the repository grants permission to reuse, modify, or distribute its contents.
