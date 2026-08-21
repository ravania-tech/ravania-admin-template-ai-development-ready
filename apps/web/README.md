# Web Admin

Next.js admin frontend for the general admin workspace.

## Commands

```bash
npm run dev --workspace apps/web
npm run lint --workspace apps/web
npm run typecheck --workspace apps/web
npm run test:unit --workspace apps/web
npm run build --workspace apps/web
npm run test:e2e --workspace apps/web
```

`test:e2e` builds the app and starts a temporary production server on
`127.0.0.1:3100` by default. Override the port with `E2E_PORT` or run against
an existing server with `PLAYWRIGHT_BASE_URL`.

## Component Kit

The admin UI includes a built-in component kit under `src/components`:

- `atoms`: primitives such as buttons, inputs, badges, cards, switches, and skeletons.
- `molecules`: form fields, dialogs, dropdowns, date pickers, uploaders, editor helpers, toasts, tabs, menus, and states.
- `organisms`: sidebar, topbar, data tables, filter toolbar, metrics, charts, timeline, rich text editor, carousel, and profile blocks.
- `templates`: admin shell, auth layout, resource list/detail/form layouts, wizard, split panel, and page templates.

Open `/design-system` while the dev server is running to preview the catalog. Category pages are available for base UI, forms, tables, charts, navigation, feedback, templates, and usage rules.

## Environment

Copy `.env.example` to `.env` and keep real values out of Git.

```bash
NEXT_PUBLIC_APP_NAME=Admin Workspace
API_INTERNAL_BASE_URL=http://localhost:8080/api/v1
DISPLAY_LOCALE=en-GB
DISPLAY_TIMEZONE=UTC
DEPLOYMENT_MODE=development
```

Browser requests use the same-origin `/api/app/*` BFF. Keep
`API_INTERNAL_BASE_URL`, session configuration, and display/deployment settings
server-only; do not expose the internal API through a `NEXT_PUBLIC_*` variable.

## Conventions

Read `AGENTS.md` before changing routes, components, services, or feature modules.
