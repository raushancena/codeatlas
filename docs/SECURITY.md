# Security Model

Repository contents are untrusted input. Indexing must not execute repository code.

## Repository acquisition

- Accept only approved Git URL schemes and hosts.
- Block loopback, private, link-local, and cloud metadata destinations.
- Revalidate DNS and redirect targets to reduce SSRF and DNS-rebinding risk.
- Do not embed credentials in clone URLs or logs.
- Private repository access must use explicit user authorization and least-privilege, short-lived credentials.
- Restrict refs and checkout behavior; do not run Git hooks or submodule commands that fetch arbitrary content without a separate security review.

## Workspace and filesystem

- Use a fresh temporary workspace per job.
- Reject path traversal and paths escaping the workspace.
- Define a safe symlink policy; never follow links outside the checkout.
- Enforce repository byte, file-count, per-file size, CPU, memory, and wall-clock limits.
- Clean up workspaces on success, failure, timeout, and cancellation.
- Never run Maven, Gradle, npm, shell scripts, Makefiles, tests, or other repository-provided commands during indexing.

## Content handling

- Exclude secrets and sensitive file types by default (private keys, environment files, credential files).
- Avoid logging source content; redact tokens and credentials.
- Treat comments, documentation, and source strings as untrusted data, including prompt-injection attempts.
- Send only relevant retrieved snippets to an AI provider, not the entire repository.
- Require model answers to cite retrieved source and allow “insufficient evidence.”

## Application security

- Authenticate users and authorize every project-scoped read/write.
- Apply request validation, rate limits, pagination, and graph traversal bounds.
- Use parameterized database access.
- Store provider credentials in a secrets manager in production.
- Use TLS in deployed environments and encrypt sensitive data at rest where appropriate.
- Audit project connection, indexing, deletion, and credential lifecycle events.

## Data lifecycle

Document retention, deletion, backup expiry, and provider data handling before production use. Project deletion must remove or schedule removal of associated graph data, chunks, chat history, and repository credentials according to policy.

## Security test cases

- SSRF via localhost, private IP, redirects, IPv6, and DNS rebinding.
- Traversal paths, absolute paths, malicious symlinks, and unusual filenames.
- Oversized repositories/files and excessive file counts.
- Timeout, cancellation, and workspace cleanup.
- Secret exclusion and log redaction.
- Prompt injection embedded in source comments and README files.
- Cross-project authorization and object-ID guessing.
