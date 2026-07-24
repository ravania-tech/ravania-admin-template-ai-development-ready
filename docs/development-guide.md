# Development Guide

## Prerequisites

- Node.js 22.19 or newer (use `.nvmrc`).
- npm 10 or newer.
- Go 1.25.7 or newer.
- PostgreSQL 16 or compatible.

## Install

```bash
npm install
cd apps/api && go mod download
```

## Run Web

```bash
cp apps/web/.env.example apps/web/.env
npm run dev --workspace apps/web
```

Use `http://localhost:3000/design-system` as the UI kit reference while building
admin pages. Use `/design-system/modals` for modal patterns,
`/design-system/overlays` for layered interactions, and
`/design-system/application-patterns` for common page workflows.

## Run API

```bash
cp apps/api/.env.example apps/api/.env
cd apps/api
export $(grep -v '^#' .env | xargs)
go run ./cmd/api
```

## Run Checks

```bash
npm run lint --workspace apps/web
npm run typecheck --workspace apps/web
npm run test:unit --workspace apps/web
npm run format:check
cd apps/api && go test ./...
```

Run `npm run format` before committing broad UI or documentation changes.

## Demo Mode

Set `DEMO_MODE=true` and `NEXT_PUBLIC_DEMO_MODE=true` only for local preview.
The server validates that demo mode is off in production. The user menu resets
the versioned browser fixtures.

## First Admin

Run this only after database migrations:

```bash
cd apps/api
go run ./cmd/bootstrap-admin -email admin@example.com -name "System Administrator"
```

The command prompts for a password and refuses to run if any user already exists.
