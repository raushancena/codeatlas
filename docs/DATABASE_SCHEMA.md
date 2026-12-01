# Database Schema (MVP Draft)

PostgreSQL is the system of record. All graph records are scoped to a project and immutable index version.

## Tables

### projects
- `id UUID PRIMARY KEY`
- `name TEXT NOT NULL`
- `git_url TEXT NOT NULL`
- `provider TEXT`
- `default_branch TEXT`
- `active_index_version_id UUID NULL`
- `created_at TIMESTAMPTZ NOT NULL`
- `updated_at TIMESTAMPTZ NOT NULL`

### indexing_jobs
- `id UUID PRIMARY KEY`
- `project_id UUID NOT NULL REFERENCES projects(id)`
- `status TEXT NOT NULL`
- `stage TEXT NOT NULL`
- `commit_sha TEXT`
- `parser_version TEXT`
- `error_code TEXT`
- `error_message TEXT` (sanitized)
- `started_at TIMESTAMPTZ`
- `completed_at TIMESTAMPTZ`
- `created_at TIMESTAMPTZ NOT NULL`

### index_versions
- `id UUID PRIMARY KEY`
- `project_id UUID NOT NULL REFERENCES projects(id)`
- `commit_sha TEXT NOT NULL`
- `parser_version TEXT NOT NULL`
- `status TEXT NOT NULL`
- `created_at TIMESTAMPTZ NOT NULL`
- Unique key: `(project_id, commit_sha, parser_version)`

### graph_nodes
- `id UUID PRIMARY KEY`
- `project_id UUID NOT NULL REFERENCES projects(id)`
- `index_version_id UUID NOT NULL REFERENCES index_versions(id)`
- `node_type TEXT NOT NULL`
- `name TEXT NOT NULL`
- `qualified_name TEXT`
- `file_path TEXT`
- `start_line INTEGER`
- `end_line INTEGER`
- `metadata JSONB NOT NULL DEFAULT '{}'`

### graph_edges
- `id UUID PRIMARY KEY`
- `project_id UUID NOT NULL REFERENCES projects(id)`
- `index_version_id UUID NOT NULL REFERENCES index_versions(id)`
- `source_node_id UUID NOT NULL REFERENCES graph_nodes(id)`
- `target_node_id UUID NOT NULL REFERENCES graph_nodes(id)`
- `relationship_type TEXT NOT NULL`
- `resolution_status TEXT NOT NULL`
- `confidence DOUBLE PRECISION NULL`
- `metadata JSONB NOT NULL DEFAULT '{}'`

### code_chunks
- `id UUID PRIMARY KEY`
- `project_id UUID NOT NULL REFERENCES projects(id)`
- `index_version_id UUID NOT NULL REFERENCES index_versions(id)`
- `node_id UUID NULL REFERENCES graph_nodes(id)`
- `content TEXT NOT NULL`
- `embedding VECTOR NULL` (requires pgvector; optional in first migration)
- `file_path TEXT NOT NULL`
- `start_line INTEGER NOT NULL`
- `end_line INTEGER NOT NULL`

### chat_sessions and chat_messages
Sessions are project-scoped and owned by a user/tenant. Messages store role, content, timestamps, and citation metadata. Retention and deletion follow project policy.

## Indexes and constraints

- `graph_nodes(project_id, index_version_id, node_type)`
- `graph_nodes(project_id, index_version_id, qualified_name)`
- `graph_nodes(project_id, index_version_id, file_path)`
- `graph_edges(project_id, index_version_id, source_node_id)`
- `graph_edges(project_id, index_version_id, target_node_id)`
- `graph_edges(project_id, index_version_id, relationship_type)`
- `indexing_jobs(project_id, status)`
- `code_chunks(project_id, index_version_id, file_path)`

Add uniqueness constraints for deterministic symbol/edge identity after the key strategy is implemented. Enforce that an edge's endpoints belong to the same project and index version (via application validation or composite foreign keys).

## Version activation

Build new nodes, edges, and chunks under a non-active index version. In one transaction, mark the version complete and update `projects.active_index_version_id`. A failed or cancelled build never changes the active pointer.

## Migration note

This is a logical schema specification, not an executed migration. Choose UUID generation, pgvector installation strategy, cascade behavior, and composite constraints in the first database migration.
