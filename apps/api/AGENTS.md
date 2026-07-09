# apps/api AGENTS.md

## Purpose

This app is the general Go API for admin/internal systems. Keep the API domain-neutral until a business module is explicitly requested.

## Stack

- Go
- Chi router
- PostgreSQL via pgx
- goose SQL migrations
- JWT access tokens and stored refresh tokens
- `log/slog` structured logging

## Structure

- `cmd/api`: API server entrypoint.
- `cmd/bootstrap-admin`: first-admin setup command.
- `internal/config`: environment loading and validation.
- `internal/database`: PostgreSQL connection setup.
- `internal/domain`: domain-neutral entities and value types.
- `internal/repository`: persistence interfaces and PostgreSQL implementation.
- `internal/service`: business/application logic.
- `internal/handler`: HTTP handlers.
- `internal/middleware`: request ID, logging, recovery, CORS, auth, permissions.
- `internal/http`: response/request helpers.
- `migrations`: goose SQL migrations.

## Backend Rules

- Keep handlers thin.
- Put business rules in services.
- Put SQL in repositories or migrations.
- Use context-aware database calls.
- Return consistent response envelopes.
- Authenticate before authorization.
- Enforce permissions close to route boundaries.
- Do not log secrets, passwords, or raw tokens.
- Do not hardcode credentials.

## Adding An Endpoint

1. Add or reuse domain types in `internal/domain`.
2. Add repository methods for persistence.
3. Add service logic if behavior is more than simple CRUD.
4. Add handler method in `internal/handler`.
5. Register route and permission in `internal/server/router.go`.
6. Add migration/seed permission when needed.
7. Add tests for service and middleware behavior.

## Migration Rules

- Create SQL files in `migrations` with incremental names.
- Always include `-- +goose Up` and `-- +goose Down`.
- Keep migrations generic and portable.
- Do not edit applied migrations in shared environments.
- Do not run destructive SQL without explicit confirmation.

## Testing

- Run `go test ./...` from `apps/api`.
- Add unit tests for services, middleware, and error handling.
- Use integration tests only when a local PostgreSQL database is explicitly configured.

## Do Not

- Do not mix business logic into handlers.
- Do not put client-specific logic in core packages.
- Do not add framework-heavy dependencies without a clear need.
- Do not bypass permission middleware for protected resources.
- Do not create default users or passwords in migrations.
