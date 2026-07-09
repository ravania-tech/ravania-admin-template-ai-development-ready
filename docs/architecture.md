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
- Templates: AdminShell, DashboardTemplate, ResourcePageTemplate.

Feature-specific UI belongs under `src/features/<feature>`. Shared API access belongs under `src/services`.

## Backend Architecture

The API uses a layered Go structure:

- Handlers parse requests and write responses.
- Services own application rules such as auth and session rotation.
- Repositories own SQL and PostgreSQL persistence.
- Middleware handles request ID, logging, recovery, CORS, authentication, and authorization.

Routes are versioned under `/api/v1`.

## Auth And RBAC

Auth uses email/password login, bcrypt password hashes, JWT access tokens, and stored refresh token hashes. Authorization uses permission keys in the format `resource.action`.

Initial migrations seed roles and permissions only. Real admin users are created through `cmd/bootstrap-admin` after migrations.
