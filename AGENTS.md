# AGENTS.md

## Purpose

This repository is a general fullstack starter project for admin/internal systems. Keep it domain-neutral. Do not add client-specific business logic unless a task explicitly asks for a business module.

## Architecture

- `apps/web`: Next.js admin frontend.
- `apps/api`: Go REST API.
- `docs`: technical documentation and decision logs.
- `infra`: deployment, database, Docker, and reverse proxy examples.
- `scripts`: automation helpers.

## General Rules

- Do not create random files at the repository root.
- Do not hardcode credentials, host passwords, API tokens, JWT secrets, or production URLs.
- Do not run destructive database commands without explicit confirmation.
- Do not change the main folder structure without updating docs.
- Keep business logic out of handlers; handlers validate, call services/repositories, and format responses.
- Prefer small focused files over large mixed-responsibility files.
- Add or update tests when behavior changes.
- Use TDD selectively and pragmatically. Prefer test-first for business logic, API contracts, permissions, database behavior, security-sensitive flows, and bug fixes. For copy-only, styling-only, docs-only, or small layout changes, use focused verification instead of forcing TDD.

## Naming

- Use `snake_case` for database columns, env vars, and permission keys.
- Use `PascalCase` for React components and Go exported types.
- Use `camelCase` for frontend variables and functions.
- Use concise, stable permission names: `resource.action`.

## Environment

- Commit only `.env.example`.
- Keep app-specific examples in `apps/web/.env.example` and `apps/api/.env.example`.
- Add new env vars to README and the relevant app docs.

## Database

- Use goose SQL migrations in `apps/api/migrations`.
- Use additive migrations when possible.
- Include `-- +goose Up` and `-- +goose Down`.
- Never edit an applied migration in shared environments; create a new migration.
- Never run `DROP`, `TRUNCATE`, or irreversible data updates against non-local databases without explicit confirmation.

## Adding A Module

1. Read `docs/module-guide.md`.
2. Add backend domain/repository/service/handler code under the existing API structure.
3. Add frontend pages under `apps/web/src/app/(admin)` and feature code under `apps/web/src/features`.
4. Add permissions and migrations if the module needs access control or persistence.
5. Update docs and `docs/decision-log.md` for important decisions.

## Ravania Codex Development Team

The primary Codex session is the tech lead and the only orchestrator. Project-scoped
custom agents live in `.codex/agents`. Workers must not spawn more agents.

- Delegate selectively. The presence of seven roles does not mean every role runs for every task.
- Handle copy-only, docs-only, and small presentational one-file changes directly unless delegation materially improves the result.
- Use `ravania_explorer` only when the execution path or ownership is unclear.
- Use `ravania_web_engineer` for `apps/web` and `ravania_api_engineer` for Go application code in `apps/api`.
- Use `ravania_database_engineer` for migrations and schema decisions. It owns migration files while active; the API engineer must not edit them concurrently.
- Web and API work may run in parallel because their folder ownership is separate. Do not run multiple writers against the same area.
- Run `ravania_qa_engineer` after writers finish in the affected area, not while those files are still changing.
- Run `ravania_security_reviewer` for auth, sessions, RBAC, object authorization, secrets, middleware boundaries, dependencies, database policy, or destructive behavior.
- Run `ravania_final_reviewer` for every non-trivial change after implementation and verification evidence are ready.
- Reviewers are read-only. Send findings back to the owning engineer instead of asking a reviewer to patch them.
- Allow at most two implementer-review fix cycles unless the user explicitly requests more.
- Implementers own directly related documentation updates; do not create a separate docs agent.

### Agent Safety Boundaries

- Never read `.env` files; inspect committed `.env.example` files instead.
- Local edits, dependency installation, and local checks are allowed inside the workspace.
- Run migrations only after proving that the target is localhost, `127.0.0.1`, or a verified local container service.
- Never commit, push, merge, deploy, create a PR, or mutate an external resource unless the user explicitly requests it.
- Do not use `danger-full-access` or bypass the sandbox for this workflow.

## Token Efficiency For AI Agents

- Read only files relevant to the current task.
- Do not dump long files into chat.
- Summarize inspection results.
- Use direct patches for edits.
- Update only documentation sections that changed.
- Store durable decisions in `docs/decision-log.md`.
- Do not repeat content already covered here unless needed.
- Split large tasks by area: web, api, database, docs.
- Check the nearest `AGENTS.md` before editing nested app code.
- Spawn only the roles required by the task and close completed worker threads promptly.
- Avoid running broad test suites when a narrower command proves the change. Escalate from targeted checks to full suites only when shared behavior, routing, auth, data flow, or high-risk UI surfaces are affected.
