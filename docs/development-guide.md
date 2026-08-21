# Development Guide

## Prerequisites

- Node.js 22.19 or newer (use `.nvmrc`).
- npm 10 or newer.
- Go 1.25.12 or newer.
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
Use `make verify` for the normal local gate and `make audit` when the security
tools are installed.

## Demo Mode

Set `DEMO_MODE=true` and `NEXT_PUBLIC_DEMO_MODE=true` only for local preview.
The server validates that demo mode is off in production. The user menu resets
the versioned browser fixtures.

The performance dashboard fixture is a separate preview controlled by
`DASHBOARD_DEMO_ENABLED`. It defaults on locally and off in production. Use the
scenario selector to verify missing-target and partial-source states before
connecting a project data adapter.

## Display And Deployment Mode

The web server provides display settings to the client tree. Defaults are
`DISPLAY_LOCALE=en-GB`, `DISPLAY_TIMEZONE=UTC`, and development deployment mode.
Use an IANA timezone such as `Asia/Jakarta` when a project needs localized
timestamp display.

`DEPLOYMENT_MODE` supports `development`, `demo`, `preview`, `staging`, and
`production`. When it is omitted, demo mode wins when `DEMO_MODE=true`, then
production follows `NODE_ENV=production`, otherwise the app uses development.
Demo, preview, and staging render a deployment banner.

Do not expose the internal API URL or deployment-only values through new
`NEXT_PUBLIC_*` variables. The BFF reads `API_INTERNAL_BASE_URL` on the server.

## First Admin

Run this only after database migrations:

```bash
cd apps/api
go run ./cmd/bootstrap-admin -email admin@example.com -name "System Administrator"
```

The command prompts for a password and refuses to run if any user already exists.
