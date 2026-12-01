# Architecture Decision Records

This file records initial decisions. Revisit them when evidence from implementation or benchmarks warrants a change.

## ADR-001: Start with a modular monolith

**Status:** Accepted

**Decision:** Build one FastAPI application and a separately executed background worker with shared domain modules.

**Context:** The MVP needs clear boundaries without the deployment and operational cost of microservices.

**Consequences:** Modules must have explicit interfaces and avoid circular dependencies. Split services only when scale, ownership, or reliability needs justify it.

## ADR-002: Use PostgreSQL as the graph system of record

**Status:** Accepted for MVP

**Decision:** Store nodes and edges in relational tables with JSONB metadata; evaluate recursive queries and bounded traversal before adopting a dedicated graph database.

**Context:** The MVP graph is scoped per repository/index and needs transactional version activation.

**Consequences:** Query patterns and performance must be benchmarked. Reconsider a graph database only with measured evidence.

## ADR-003: Tree-sitter first, semantic resolution conservative

**Status:** Accepted

**Decision:** Use Tree-sitter for syntax extraction and explicitly model candidate/ambiguous/unresolved relationships.

**Context:** Syntax trees do not provide complete Java compiler semantics.

**Consequences:** Do not label inferred calls as certain. A Java compiler or language-server integration can be evaluated later.

## ADR-004: Immutable index versions

**Status:** Accepted

**Decision:** Write each indexing result under a new version and switch the active version only after successful validation.

**Context:** Users must retain access to the last known-good graph when re-indexing fails.

**Consequences:** Storage cleanup and retention policies are required for old versions.

## ADR-005: AI is an evidence interpreter, not graph authority

**Status:** Accepted

**Decision:** Retrieve graph and source evidence before model generation; return citations and uncertainty.

**Context:** Generated answers can hallucinate or be influenced by repository prompt injection.

**Consequences:** Citation validation, source isolation, and insufficient-evidence behavior are required.
