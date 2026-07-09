# apps/web AGENTS.md

## Purpose

This app is the general admin UI. Keep pages and components generic for internal systems. Do not add client-specific screens here unless a task explicitly creates a business module.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Atomic Design structure
- `lucide-react` for icons
- Radix UI primitives for accessible interactive components
- TanStack Table for data tables
- React Hook Form and Zod for validated forms
- Recharts for dashboard charts
- Tiptap for rich text editor surfaces
- Embla Carousel for carousel surfaces
- Playwright and axe for UI kit smoke and accessibility checks

## Structure

- `src/app`: routes and route layouts.
- `src/components/atoms`: Button, Input, Label, Card, Badge, and similar primitives.
- `src/components/molecules`: small component combinations.
- `src/components/organisms`: larger layout regions such as Sidebar and Topbar.
- `src/components/templates`: page shells and shared page layouts.
- `src/features`: feature-specific UI and logic.
- `src/services`: API clients and service modules.
- `src/hooks`: shared client hooks.
- `src/types`: shared TypeScript types.
- `src/config`: navigation and app config.

## Frontend Rules

- Prefer Server Components by default.
- Use Client Components only for state, events, browser APIs, or hooks.
- Keep components small and composable.
- Use existing atoms/molecules before creating new UI patterns.
- Use `src/components/index.ts` exports when building shared UI outside this folder.
- Keep component variants controlled with `class-variance-authority` when a component has repeated visual variants.
- Use `Dialog` for focused modal workflows, `ConfirmDialog` for destructive confirmations, and `Sheet` for side workflows that need page context.
- Use `DataTable` for sortable/paginated table surfaces.
- Use `AdvancedDataTable` for selection, bulk actions, column visibility, density, and server-ready table state.
- Use `/design-system` and category routes to inspect variants and states after component changes.
- Keep UI kit examples current when changing shared components.
- Use semantic HTML and visible focus states.
- Keep admin UI dense, calm, and task-focused.
- Keep the visual language brand-neutral and enterprise-focused: navy primary, amber accent, slate borders/text, white panels, compact radius, and muted workspace backgrounds.
- Prefer lightweight UI kit compositions before adding heavy dependencies such as full calendar, maps, or drag-and-drop boards.
- Do not hardcode reference brand names, logos, or business copy unless a task explicitly asks for a branded product surface.
- Prefer semantic tokens from `src/app/globals.css` over literal hex colors in components.
- Use `next/link` for internal navigation.
- Do not hardcode API base URLs outside config/service helpers.
- Do not store secrets in frontend code.

## Adding A Page

1. Add route under `src/app/(admin)/<route>/page.tsx`.
2. Reuse `PageHeader`, `ResourceListTemplate`, `ResourceDetailTemplate`, `ResourceFormTemplate`, or a focused template.
3. Add navigation item in `src/config/navigation.ts` if it should appear in Sidebar.
4. Add feature-specific code under `src/features/<feature>`.

## Adding A Component

1. Put primitives in `atoms`, composed controls in `molecules`, larger page sections in `organisms`, and page layouts in `templates`.
2. Prefer existing Radix wrappers for accordion, dialog, dropdown, select, popover, tabs, toast, tooltip, menu, scroll, slider, and toggle behavior.
3. Add examples to `/design-system` when the component is intended for broad reuse. Modal changes must be reflected in `/design-system/modals`.
4. Keep prop names generic and avoid business-specific naming.
5. Export stable shared components from `src/components/index.ts`.

## Testing

- Use TDD with judgment. Write failing tests first for behavior changes, regressions, auth/session logic, route guards, form validation, shared component behavior, and API integration contracts.
- Do not force TDD for docs-only, copy-only, token/style-only, or small presentational layout changes. For those, prefer focused verification such as lint, typecheck, build, a targeted Playwright route, or visual inspection.
- Prefer targeted Playwright specs or specific routes before running the full e2e suite. Run the full suite only for broad UI kit, navigation, shell, auth, or shared component changes.
- Run `npm run typecheck --workspace apps/web`.
- Run `npm run lint --workspace apps/web`.
- Run `npm run build --workspace apps/web` before release-level changes.
- Run `npm run test:e2e --workspace apps/web` for broad UI kit or navigation changes when Playwright browsers are installed.
- The e2e command builds the app and starts a temporary production server on `127.0.0.1:3100` by default. Use `E2E_PORT` to change the port or `PLAYWRIGHT_BASE_URL` to target an existing server.

## Do Not

- Do not make oversized components.
- Do not create one-off styling when a shared component fits.
- Do not add dependencies without a clear need.
- Do not commit `.env`.
- Do not place business logic in route components when a feature/service module fits better.
- Do not add broad UI kit components without documentation and a design-system example.
