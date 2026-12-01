# API Specification (MVP Draft)

Base path: `/api/v1`. This is a proposed contract; implementation may refine fields while preserving documented behavior.

## Conventions

- JSON request/response bodies.
- UUID resource identifiers.
- Timestamps in ISO 8601 UTC.
- Paginated list responses include `items` and `next_cursor` (null when complete).
- Errors use `{ "error": { "code": "...", "message": "...", "request_id": "..." } }`.
- All project-scoped routes enforce project-level authorization.

## Projects

### POST /projects

Register a repository.

Request:
```json
{
  "name": "sample-service",
  "git_url": "https://github.com/example/sample-service",
  "default_branch": "main"
}
```

Response: `201 Created` with project ID, name, repository URL, default branch, and timestamps.

### GET /projects

List projects visible to the caller. Supports cursor pagination.

### GET /projects/{project_id}

Return project metadata and active index summary.

### DELETE /projects/{project_id}

Delete project metadata and associated index data according to the documented retention policy. This operation must be authorized and auditable.

## Indexing jobs

### POST /projects/{project_id}/index

Start indexing. Optional request fields: ref (branch/tag/commit), force_full (boolean).

Response: `202 Accepted` with job ID and initial status.

### GET /jobs/{job_id}

Return status, stage, commit SHA, parser version, progress counters where available, timestamps, and sanitized error details.

### POST /jobs/{job_id}/cancel

Request cooperative cancellation. Return current job state.

## Graph

### GET /projects/{project_id}/nodes

Filters: node_type, file_path, qualified_name, cursor, limit.

### GET /projects/{project_id}/edges

Filters: relationship_type, source_node_id, target_node_id, cursor, limit.

### GET /projects/{project_id}/graph

Bounded subgraph query. Parameters: root_node_id, depth, max_nodes, relationship_types. Server enforces hard upper bounds and reports truncation.

### GET /nodes/{node_id}/dependencies

Return outgoing dependency relationships and target summaries.

### GET /nodes/{node_id}/dependents

Return incoming dependency relationships and source summaries.

## Search

### GET /projects/{project_id}/search

Query parameters: q, kinds, file_path, cursor, limit. Results include symbol identity, kind, file path, line range, and a short source preview where permitted.

## Chat

### POST /projects/{project_id}/chat

Request:
```json
{
  "session_id": null,
  "question": "Where is the customer lookup endpoint implemented?"
}
```

Response includes session ID, answer, citations (file path, start/end line, symbol ID, index version), and an evidence status. If evidence is insufficient, the response must say so.

## Operational requirements

- Enforce request size, query limits, pagination limits, and graph traversal bounds.
- Return `404` for inaccessible resources where needed to avoid leaking project existence.
- Use `401` for unauthenticated requests and `403` only where disclosure is safe.
- Use `409` for conflicting state transitions and `422` for invalid inputs.
- Never expose internal filesystem paths, credentials, or raw clone command output.
