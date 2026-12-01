# High-Level Design

## 1. Architecture

CodeAtlas uses a modular monolith with an asynchronous indexing worker. This keeps the MVP deployable as a small system while maintaining clear module boundaries.

```text
Browser (React + TypeScript)
        |
        v
FastAPI application
  | Project API | Graph API | Search API | Chat API |
  | Project service | Graph service | Retrieval service |
        |                         |
        v                         v
   PostgreSQL <------------- AI provider adapter
        ^
        |
Indexing worker (Celery) <---- Redis
        |
        v
Safe Git checkout -> file scanner -> parser registry
                                  -> symbol extractor
                                  -> relationship resolver
                                  -> graph builder
                                  -> versioned persistence
```

## 2. Main components

- **Frontend:** project dashboard, graph explorer, source viewer, search, and chat.
- **API layer:** validation, authentication/authorization, request IDs, pagination, and consistent errors.
- **Project service:** repository metadata and project lifecycle.
- **Git manager:** fetches approved repository refs into temporary workspaces; does not run repository hooks or build commands.
- **File scanner:** applies ignore rules, path checks, symlink policy, and resource limits.
- **Parser registry:** selects language-specific parsers; Java is first.
- **Symbol extractor:** emits normalized symbol records with file and line provenance.
- **Relationship resolver:** creates edges with explicit resolution status and evidence.
- **Graph service:** bounded traversal, dependencies, dependents, and graph serialization.
- **Index manager:** immutable index versions and atomic activation.
- **Retrieval service:** graph-first retrieval plus lexical and optional vector retrieval.
- **LLM adapter:** provider-independent interface; model output is never treated as source-of-truth graph data.

## 3. Technology choices

| Concern | Initial choice | Rationale |
|---|---|---|
| Frontend | React, TypeScript, Vite | Familiar ecosystem and fast iteration |
| Graph UI | Cytoscape.js | Interactive node/edge exploration |
| API | Python, FastAPI, Pydantic | Typed async API and Python parser ecosystem |
| Parsing | Tree-sitter | Incremental, language-oriented syntax parsing |
| Persistence | PostgreSQL | Relational integrity and JSONB metadata |
| Vector retrieval | pgvector (optional) | Avoid a separate vector database initially |
| Jobs | Redis + Celery | Separate long-running indexing from requests |
| Migrations | Alembic | Versioned schema evolution |
| Tests | Pytest, Vitest | Backend and frontend test coverage |
| Local deployment | Docker Compose | Reproducible developer environment |

## 4. Indexing lifecycle

```text
REQUESTED -> QUEUED -> CLONING -> SCANNING -> PARSING
          -> RESOLVING -> PERSISTING -> COMPLETED
                                      \-> FAILED
                                      \-> CANCELLED
```

A job is associated with a commit SHA and parser version. New graph data is written under a new index version. The active version pointer changes only after all required stages succeed. A failed run leaves the prior active version available.

## 5. Graph model

**Node types:** REPOSITORY, MODULE, PACKAGE, FILE, CLASS, INTERFACE, METHOD, ENDPOINT, DATABASE_ENTITY.

**Relationship types:** CONTAINS, DEFINES, HAS_METHOD, IMPORTS, CALLS, EXTENDS, IMPLEMENTS, DEPENDS_ON, EXPOSES, MAPS_TO.

Each node includes project and index-version identity, name/type, qualified name where available, file path, line range, and metadata. Each edge includes source/target, relationship type, resolution status, confidence where meaningful, and evidence.

Tree-sitter extracts syntax, not complete Java semantics. Overloads, inherited dispatch, reflection, proxies, and dynamic Spring wiring can remain ambiguous. Preserve candidates instead of asserting certainty.

## 6. AI question answering

1. Classify the question: structural, symbol lookup, source search, or conceptual.
2. Retrieve relevant graph nodes and bounded neighborhoods.
3. Retrieve matching source chunks and exact line ranges.
4. Build a compact evidence context.
5. Ask the configured provider to answer only from supplied evidence.
6. Validate and return citations, plus uncertainty when evidence is incomplete.

Do not send the entire repository to the model. Structural questions should prefer graph traversal; embeddings are optional and supplementary.

## 7. Deployment topology

For local development, Docker Compose runs API, worker, PostgreSQL, and Redis; frontend can run in the developer environment or as a container. Production deployment is a later decision after measuring workload, isolation needs, and operating cost. AWS is a candidate, not a locked deployment commitment.

## 8. Key design decisions

See [Architecture Decision Records](ADR.md). Security constraints are detailed in [Security](SECURITY.md).
