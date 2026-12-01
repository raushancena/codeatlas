# Low-Level Design

## 1. Backend package boundaries

```text
backend/app/
  main.py
  core/             # settings, logging, errors, security
  api/v1/           # route handlers
  services/         # project and job orchestration
  repository/       # git manager, file scanner
  indexing/         # pipeline, job lifecycle, incremental index
  parsers/
    base.py
    registry.py
    java/           # Tree-sitter Java extraction
  graph/            # builder, resolver, query and traversal
  ai/               # retrieval, provider interface, citations
  db/               # session, models, repositories
  schemas/          # request and response DTOs
backend/tests/
```

Route handlers remain thin: validate input, call a service, map domain errors to HTTP responses. Database access belongs in repositories/services, not parser code.

## 2. Parser contracts

Language-neutral output records:

- **Symbol:** kind, name, qualified_name, file_path, start_line, end_line, attributes.
- **RelationshipCandidate:** source symbol key, target symbol key/name, relationship kind, resolution status, confidence, evidence location.
- **ParseResult:** symbols, relationship candidates, diagnostics, parser version.

Illustrative interface:

```python
from typing import Protocol

class LanguageParser(Protocol):
    language: str

    def supports(self, file_path: str) -> bool: ...
    def parse_file(self, source: bytes, file_path: str) -> "ParseResult": ...
```

Java extraction starts with package declarations, imports, classes, interfaces, enums, records, methods, constructors, inheritance, method invocation candidates, and selected Spring annotations. Annotation extraction must preserve raw annotation values and avoid claiming runtime route resolution when values are dynamic.

## 3. Symbol identity

Use a deterministic symbol key within an index version, derived from project, file path, symbol kind, qualified name/signature, and source span. Do not use display names alone as unique identifiers. Overloaded methods require signature-aware identity; unresolved signatures remain explicitly partial.

## 4. Relationship resolution

Resolution order:
1. Resolve exact same-file declarations where unambiguous.
2. Resolve imported and same-package type references.
3. Resolve inheritance/interface references when uniquely identified.
4. Record method invocation candidates using receiver/type information available statically.
5. Mark unresolved or ambiguous references instead of selecting an arbitrary target.

Suggested statuses: RESOLVED, CANDIDATE, AMBIGUOUS, UNRESOLVED. Confidence is optional and must not imply semantic certainty without evidence.

## 5. Index pipeline

- Create job and reserve a workspace.
- Validate repository URL and requested ref.
- Fetch/checkout the requested commit without running hooks or scripts.
- Scan eligible files under configured limits.
- Parse supported files and collect diagnostics.
- Resolve relationships across the project.
- Persist nodes/edges/chunks under a new immutable index version.
- Run integrity checks and activate the version transactionally.
- Mark job complete and clean the workspace in a finally block.

Retries must be idempotent for a given project, commit SHA, and parser version. Cancellation should be cooperative between stages.

## 6. API design conventions

- Prefix: `/api/v1`.
- UUID identifiers.
- Pagination for potentially large collections.
- Bounded graph depth and maximum node count.
- Consistent error envelope with machine-readable code and request ID.
- Project authorization checked on every project-scoped operation.
- Job creation returns promptly; clients poll or subscribe for status.

## 7. Error categories

Examples: PROJECT_NOT_FOUND, INVALID_REPOSITORY_URL, REPOSITORY_ACCESS_DENIED, REPOSITORY_LIMIT_EXCEEDED, UNSUPPORTED_LANGUAGE, INDEX_JOB_NOT_FOUND, INDEX_FAILED, GRAPH_QUERY_LIMIT_EXCEEDED, INSUFFICIENT_EVIDENCE.

Avoid returning raw secrets, access tokens, stack traces, or untrusted repository output to clients.

## 8. Testing strategy

- Parser unit tests from curated Java source fixtures.
- Relationship resolution tests for imports, inheritance, overloads, and ambiguous calls.
- Graph persistence and traversal tests.
- Pipeline integration tests using a local fixture repository.
- Failure-injection tests proving active-index preservation.
- API tests for validation, authorization, pagination, and job states.
- Security tests for SSRF, path traversal, symlinks, resource limits, and prompt injection.
