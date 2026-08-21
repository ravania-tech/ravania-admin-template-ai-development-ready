# Architecture

## Summary

This repository is a general monorepo starter project for admin/internal systems. The application structure and schema are intentionally domain-neutral.

## Monorepo Boundaries

- `apps/web` owns the admin UI and browser-facing service clients.
- `apps/api` owns REST API contracts, auth, RBAC, persistence, migrations, and operational endpoints.
- `docs` stores technical decisions and extension guides.
- `infra` stores examples for Docker, database setup, and reverse proxy configuration.
- `scripts` stores safe local automation.

## Frontend Architecture

The web app uses Next.js App Router with TypeScript and Tailwind CSS. Components follow Atomic Design:

- Atoms: Button, Input, Label, Card, Badge.
- Molecules: FormField, PageHeader.
- Organisms: Sidebar, Topbar.
- Templates: AdminShell, ResourceAuthoringTemplate, ResourceListTemplate.

Feature-specific UI belongs under `src/features/<feature>`. Shared API access belongs under `src/services`.

The browser talks to same-origin Next.js route handlers:

- `/api/auth/*` owns login, logout, current-session, and refresh behavior.
- `/api/app/*` proxies authenticated application calls to the internal Go API.
- Access and refresh tokens are stored only in `HttpOnly` cookies.
- Concurrent expired requests share one refresh operation and buffered mutation bodies can be retried safely.

Live and demo modes implement the same frontend resource-service contract. Demo
fixtures are browser-local, resettable, and cannot be enabled in production.

The product dashboard is a feature workspace under `src/features/dashboard`.
Its typed fixture adapter preserves URL filters and drill-down reconciliation,
and is disabled by default in production. The API-backed system overview is a
separate administration page so projects can replace dashboard data without
coupling it to platform health.

Shared list screens keep search, pagination, page size, allowlisted sorting, and
advanced filters in URL query state. Reusable error presentation consumes the
API's machine-readable error details while retaining retry and request-ID
actions. Display locale, timezone, and deployment mode enter through the server
layout so client components do not read deployment configuration independently.

## Backend Architecture

The API uses a layered Go structure:

- Handlers parse requests and write responses.
- Services own application rules such as auth and session rotation.
- Repositories own SQL and PostgreSQL persistence.
- Middleware handles request ID, logging, recovery, CORS, authentication, and authorization.
- Permission middleware supports both route-level keys and a generic per-object
  authorizer seam for project ownership or tenancy policies.
- Liveness does not depend on PostgreSQL; readiness performs a bounded database check.
- Request bodies, headers, trusted proxy forwarding, and auth traffic are bounded by configuration.

Routes are versioned under `/api/v1`. The embedded OpenAPI contract is validated
and checked against registered routes in tests.

Error responses use one backward-compatible envelope with a stable code,
user-facing message, request ID, and optional typed validation or retry details.
Internal diagnostics remain in structured server logs and are never copied into
public responses.

## Auth And RBAC

Auth uses email/password login, bcrypt password hashes, short-lived JWT access
tokens, and atomically rotated refresh token hashes. Authorization uses
permission keys in the format `resource.action`. The `super_admin` role is
authoritative, so its token omits a potentially unbounded permission list.

Initial migrations seed roles and permissions only. Real admin users are created through `cmd/bootstrap-admin` after migrations.
