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

## Current implementation

The foundation branch contains:
- FastAPI application with liveness and dependency-readiness endpoints.
- SQLAlchemy database session and initial Project model.
- Initial Alembic migration for the projects table.
- Celery worker and a small infrastructure smoke-test task.
- React + TypeScript starter dashboard that checks API connectivity.
- Docker Compose services for PostgreSQL, Redis, API, worker, and frontend.

Repository indexing, graph extraction, authentication, and AI question answering are **not implemented yet**.

## Run locally

Requirements: Docker Desktop / Docker Engine with Docker Compose v2.20+.

From the repository root:

```bash
docker compose up --build
```

Then open:
- Frontend: http://localhost:5173
- API docs: http://localhost:8000/docs
- API liveness: http://localhost:8000/api/v1/health
- API readiness (PostgreSQL + Redis): http://localhost:8000/api/v1/health/ready

To create the initial database schema, run in a second terminal:

```bash
docker compose exec api alembic -c alembic.ini upgrade head
```

To run backend tests locally:

```bash
cd backend
python -m pip install -r requirements.txt
pytest
```

The Compose stack uses local-only development credentials. Do not expose it publicly or reuse these credentials in shared or production environments.

## Repository layout

```text
backend/                 FastAPI application, models, migrations, worker
frontend/                React + TypeScript starter
infrastructure/          Local Docker Compose stack
docs/                    Product and engineering documentation
examples/                Fixture repositories (planned)
.github/workflows/       CI workflows (planned)
```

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
