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
npm run dev --workspace apps/web
```

Open `http://localhost:3000/design-system` for the admin UI kit. The catalog
includes base UI, forms, modals, data display, overlays, page sections,
application patterns, tables, charts, navigation, feedback, templates, and usage
rules.

API:

```bash
cd apps/api
export $(grep -v '^#' .env | xargs)
go run ./cmd/api
```

The API exposes `GET /health` and versioned routes under `/api/v1`.

## Database

Create the database only after confirming the target PostgreSQL server and credentials.

```bash
createdb admin_system
cd apps/api
go run github.com/pressly/goose/v3/cmd/goose@latest -dir migrations postgres "$DATABASE_URL" up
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
cd apps/api && go test ./...
```

## Add A Module

Read `AGENTS.md` and `docs/module-guide.md` first. Add domain modules without changing the core structure unless the documentation is updated in the same change.
