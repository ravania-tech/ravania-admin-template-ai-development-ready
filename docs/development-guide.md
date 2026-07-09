# Development Guide

## Prerequisites

- Node.js 20.19 or newer is recommended for the current frontend lint dependency tree.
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
cd apps/api && go test ./...
```

## First Admin

Run this only after database migrations:

```bash
cd apps/api
go run ./cmd/bootstrap-admin -email admin@example.com -name "System Administrator"
```

The command prompts for a password and refuses to run if any user already exists.
