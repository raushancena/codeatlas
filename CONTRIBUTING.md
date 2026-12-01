# Contributing

CodeAtlas is in its foundation phase. Keep changes small, reviewable, and covered by tests.

## Workflow

1. Create a focused branch from `main` (or the current integration branch when one is established).
2. Use a descriptive name: `feature/<topic>`, `fix/<topic>`, `docs/<topic>`, or `test/<topic>`.
3. Open a pull request with context, implementation notes, test evidence, and any security implications.
4. Do not commit secrets, repository credentials, customer source code, or generated index data.

## Commit conventions

Use concise conventional prefixes:

- `feat:` new capability
- `fix:` bug fix
- `docs:` documentation
- `test:` tests or fixtures
- `refactor:` behavior-preserving restructuring
- `chore:` tooling and maintenance

## Quality expectations

- Add or update tests for behavior changes.
- Keep parser fixtures minimal and representative.
- Preserve file paths and line ranges for extracted evidence.
- Represent uncertain relationships explicitly.
- Never execute code, build scripts, package hooks, or repository-provided commands as part of indexing.
- Update the relevant design document when an architectural decision changes.

## Pull request checklist

- [ ] Scope is focused and documented.
- [ ] Tests pass locally and in CI.
- [ ] No credentials or sensitive repository contents are included.
- [ ] Error handling and resource limits are considered.
- [ ] Documentation and examples are updated.
