# Admin Workspace

General fullstack starter project for internal/admin workspaces. The architecture is intentionally domain-neutral and should stay free of client-specific business modules until a domain module is explicitly added.

## Stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, Atomic Design
- Backend: Go, Chi, PostgreSQL, SQL migrations with goose
- Database: PostgreSQL with UUID primary keys
- Structure: monorepo with `apps/web`, `apps/api`, `docs`, `infra`, and `scripts`

## Structure

```text
apps/web      Next.js admin UI
apps/api      Go REST API
docs          Technical documentation
infra         Docker, database, and reverse proxy examples
scripts       Local automation helpers
```

## Setup

```bash
npm install
cd apps/api && go mod download
```

Copy env examples before running locally:

```bash
cp apps/web/.env.example apps/web/.env
cp apps/api/.env.example apps/api/.env
```

Do not commit `.env` files.

## Run Locally

Web:

```bash
npm run dev --workspace=@admin-system/web
```

Open `http://localhost:3000/design-system` for the admin UI kit. The catalog
includes base UI, forms, modals, data display, overlays, page sections,
application patterns, tables, charts, navigation, feedback, templates, and usage
rules. It is available by default in development. In production it requires
`DESIGN_SYSTEM_ENABLED=true` and an authenticated user with `ui_kit.read`.

Browser authentication is handled by the Next.js BFF. Access and refresh tokens
stay in `HttpOnly` cookies and browser API calls use `/api/app/*`; do not expose
the internal API URL through a `NEXT_PUBLIC_*` variable.

For a backend-free preview, set both `DEMO_MODE=true` and
`NEXT_PUBLIC_DEMO_MODE=true` in the web environment. Demo mode is rejected when
`NODE_ENV=production`. Demo fixtures live in browser storage and can be reset
from the user menu.

Set `DISPLAY_LOCALE` and `DISPLAY_TIMEZONE` to keep dates and values consistent
across server and client rendering. `DEPLOYMENT_MODE` accepts `development`,
`demo`, `preview`, `staging`, or `production`; non-production shared
environments display a visible banner so preview data is not mistaken for live
production data.

API:

```bash
cd apps/api
export $(grep -v '^#' .env | xargs)
go run ./cmd/api
```

The API exposes `GET /health/live`, `GET /health/ready`, and versioned routes
under `/api/v1`. When `API_DOCS_ENABLED=true`, OpenAPI is available at
`/api/v1/openapi.yaml` with a self-contained interactive reference at
`/api/v1/docs/`. `/openapi.yaml` and `/docs` remain compatibility aliases.

The dashboard uses clearly labeled, typed fictional fixtures. It is enabled by
default outside production and disabled by default in production; set
`DASHBOARD_DEMO_ENABLED=true` only when a deployment intentionally exposes the
preview. Platform health and IAM counts live separately at
`/settings/system-overview`.

## Database

Create the database only after confirming the target PostgreSQL server and credentials.

```bash
createdb admin_system
cd apps/api
go run github.com/pressly/goose/v3/cmd/goose@v3.27.2 -dir migrations postgres "$DATABASE_URL" up
```

Create the first admin after migrations:

```bash
cd apps/api
go run ./cmd/bootstrap-admin -email admin@example.com -name "System Administrator"
```

The bootstrap command prompts for a password and only works while the `users` table is empty.

## Verification

```bash
npm run lint --workspace apps/web
npm run typecheck --workspace apps/web
npm run test:unit --workspace apps/web
npm run build --workspace apps/web
npm run format:check
cd apps/api && go test ./...
```

`make verify` runs the standard local gate. CI additionally runs production npm
audit, PostgreSQL-backed IAM integration checks, the Go race detector, `go vet`,
and `govulncheck`.

The reusable admin foundation includes structured API errors with request IDs,
server-driven list state, responsive advanced filters, adaptive remote selects,
and exact decimal/date-time helpers. New modules should compose these shared
contracts instead of introducing page-specific alternatives.

## Ravania Codex Development Team

This repository includes a project-scoped Codex team in `.codex/agents`. The
primary Codex session acts as tech lead and delegates only the roles needed by a
task. Multi-agent work is limited to three concurrent workers, and all custom
agents use `gpt-5.6-sol` with role-appropriate reasoning effort.

| Agent                       | Focus                                                      | Access                  |
| --------------------------- | ---------------------------------------------------------- | ----------------------- |
| `ravania_explorer`          | Trace code paths and ownership                             | Read-only               |
| `ravania_web_engineer`      | Next.js, BFF, UI, and frontend tests                       | Workspace write         |
| `ravania_api_engineer`      | Go API, services, repositories, middleware, and OpenAPI    | Workspace write         |
| `ravania_database_engineer` | PostgreSQL schema and goose migrations                     | Workspace write         |
| `ravania_qa_engineer`       | Acceptance criteria, regression coverage, and verification | Workspace write (tests) |
| `ravania_security_reviewer` | Auth, RBAC, secrets, boundaries, and dependency risk       | Read-only               |
| `ravania_final_reviewer`    | Correctness, regressions, test gaps, and handoff readiness | Read-only               |

Start Codex from the repository root and mark the project trusted so its
project-scoped configuration is loaded. Keep the active permission mode bounded
to the workspace; do not use full-access or sandbox-bypass modes. A typical
request is:

```text
Implement <feature> using the Ravania development team. Delegate only to the
relevant roles, run targeted checks, perform a security review when the change
touches a sensitive area, and finish with a final review.
```

The lead may run web and API engineers in parallel because they own separate
folders. Database migrations have a single owner, QA starts after implementation
writers finish, and review findings return to the relevant implementer. Small
copy, documentation, or presentational changes should normally stay in the
primary session without spawning workers.

Agents may edit and test locally, install justified dependencies, and run
migrations only against a proven local database. They must not read `.env`
files, commit, push, merge, deploy, create pull requests, or mutate external
resources without an explicit request.

## Add A Module

Read `AGENTS.md` and `docs/module-guide.md` first. Add domain modules without changing the core structure unless the documentation is updated in the same change.
