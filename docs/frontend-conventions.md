# Frontend Conventions

## Structure

- Routes: `src/app`
- Atoms: `src/components/atoms`
- Molecules: `src/components/molecules`
- Organisms: `src/components/organisms`
- Templates: `src/components/templates`
- Feature UI: `src/features`
- API clients: `src/services`
- Shared hooks: `src/hooks`
- Shared types: `src/types`
- Navigation/config: `src/config`
- Same-origin BFF routes: `src/app/api`

## Component Rules

- Prefer Server Components.
- Use `"use client"` only for state, event handlers, browser APIs, or hooks.
- Reuse existing atoms, molecules, organisms, and templates before creating a new pattern.
- Keep component props explicit and stable.
- Use lucide icons in icon buttons.
- Keep cards for repeated items, tools, or focused panels.
- Keep interactive primitives accessible by building on Radix wrappers in `src/components/molecules`.
- Use `Dialog` for focused modal workflows, `ConfirmDialog` for destructive decisions, and `Sheet` when users need page context while editing.
- Use `DataTable` for list/table surfaces instead of hand-rolling table behavior.
- Use `AdvancedDataTable` when a table needs selection, column visibility, density, bulk actions, row actions, or server-ready state.
- Use `ResourceListTemplate`, `ResourceDetailTemplate`, and `ResourceFormTemplate` for standard admin pages.
- Use `ResourceAuthoringTemplate` for long forms that need section navigation,
  recovery, and persistent save/publish actions.
- Add or update `/design-system/*` examples whenever a shared component is added or materially changed.

## Styling

- Tailwind CSS is the default styling system.
- Use semantic CSS variables from `src/app/globals.css`; avoid hardcoded color drift.
- Use a brand-neutral enterprise admin tone: navy primary, amber accent, slate text/borders, white panels, and muted workspace backgrounds.
- Keep new color usage behind semantic tokens instead of one-off hex values.
- Keep border radius at `rounded-lg` or smaller.
- Ensure text does not overflow buttons or navigation items.
- Preserve focus-visible states.
- Support light and dark themes through `next-themes`.

## Pages

Admin pages live under `src/app/(admin)`. Add Sidebar navigation entries in `src/config/navigation.ts`.
Navigation entries that expose protected resources must declare their permission.

Use `/design-system` during development to inspect component variants, states, and composition examples. Category routes:

- `/design-system/base-ui`
- `/design-system/forms`
- `/design-system/modals`
- `/design-system/data-display`
- `/design-system/overlays`
- `/design-system/page-sections`
- `/design-system/application-patterns`
- `/design-system/tables`
- `/design-system/charts`
- `/design-system/navigation`
- `/design-system/feedback`
- `/design-system/templates`
- `/design-system/usage`

Production access to the catalogue is disabled unless
`DESIGN_SYSTEM_ENABLED=true`; normal authentication and `ui_kit.read` still
apply.

## Data And Authentication

- Browser components call `src/services/api-client.ts`, which targets `/api/app`.
- Do not store access or refresh tokens in browser storage.
- Keep server-only API URLs in `API_INTERNAL_BASE_URL`.
- Use `ResourceState` for loading/error feedback and a mobile-card renderer for
  dense tables where horizontal scrolling would obscure primary actions.
- Demo mutations must stay inside the versioned demo fixture store and expose a
  reset action.
- Namespace local authoring drafts with `NEXT_PUBLIC_STORAGE_NAMESPACE`, user,
  resource, mode, and entity. Drafts expire after seven days and are cleared on
  logout; never store secrets or uploaded file bodies in them.

## Forms And Tables

- Use `react-hook-form` and `zod` for forms that require validation.
- Use `FormField`, `PasswordInput`, `Select`, `DatePicker`, and `DateRangePicker` for common inputs.
- Use `Combobox`, `MultiSelect`, `TagInput`, `FileUpload`, `ImageUpload`, `OtpInput`, and `RichTextEditor` instead of one-off form controls.
- Use `SearchSelect` for large or remotely searched option sets. Its remote
  loader must honor `AbortSignal` and return paginated options.
- Use `@tanstack/react-table` through `DataTable` or `AdvancedDataTable`.
- Use controlled search and server pagination for administration collections;
  the default page size is 20.
- Keep empty, loading, and error states explicit with `EmptyState`, `LoadingState`, and `ErrorState`.
- Preserve `ApiClientError` objects through hooks and mutation state. Render them
  with `FormErrorFeedback` so validation issues can focus their fields and
  retryable failures retain request references.
- Use `ExactDecimalInput` and the BigInt-backed helpers in
  `src/lib/exact-decimal.ts` whenever decimal strings must survive round trips
  without floating-point loss. Use `defaultValue` for uncontrolled forms or
  `value` when parent resets and async record changes must synchronize; consume
  `onValueChange` for canonical values. Invalid edits emit an empty canonical
  value and are never submitted through the hidden form field.
- Treat `YYYY-MM-DD` business dates separately from timestamps. Use
  `BusinessDateInput`, `DateTimeInput`, `DisplayDateTime`, and
  `src/lib/date-time.ts` with the configured display timezone. `DateTimeInput`
  also supports `defaultValue` or a synchronized parent-controlled `value`.
- Server lists use a single allowlisted sort, page sizes 10/20/50/100, and URL
  keys `search`, `page`, `page_size`, and `sort`. Feature filters use stable
  snake_case keys and reset the page when applied.
- `FilterToolbar` keeps advanced values as drafts until Apply. Show removable
  active-filter chips, use its desktop collapsible panel and mobile sheet, and
  keep Reset semantics explicit.
- Remote `SearchSelect` loaders must honor `AbortSignal`. Pass `selectedOption`
  when the current value is not guaranteed to be in the loaded result page.

## Display And Deployment Context

- `DISPLAY_LOCALE` defaults to `en-GB`; `DISPLAY_TIMEZONE` defaults to `UTC`.
- `DEPLOYMENT_MODE` accepts `development`, `demo`, `preview`, `staging`, or
  `production`. If omitted, demo mode wins, followed by production
  `NODE_ENV`, then development.
- Root layout resolves these server-only values and passes a serializable
  display config to `AppProviders`. Only demo, preview, and staging show the
  non-production banner.

## Modals

- Use `/design-system/modals` as the reference for basic, static backdrop, scrollable, positioned, chained, sized, fullscreen, form, confirmation, and alert modal patterns.
- Keep modal content focused. Move long workflows to a page, wizard, or `Sheet`.
- Do not stack multiple modals. Use controlled state to toggle between modal steps when a short two-step flow is necessary.
- Use `scrollable` when content can exceed the viewport.
- Disable outside click or escape dismissal only for required decisions where accidental dismissal creates real risk.

## Catalog Scope

- Use `/design-system/data-display` for metrics, status lists, description grids, timelines, board previews, and calendar previews.
- Use `/design-system/overlays` for sheets, command menus, dropdowns, popovers, hover cards, tooltips, and context menus.
- Use `/design-system/page-sections` for KPI strips, filter bars, action bars, bulk actions, summary panels, settings blocks, and banners.
- Use `/design-system/application-patterns` for list, form, detail, split workspace, wizard, and state patterns.
- Avoid adding heavy components such as full calendar, maps, and drag-and-drop boards until a real product workflow needs them.

## Regression Guard

- Run Playwright smoke tests for UI kit changes when browser dependencies are available.
- The Playwright command uses a production build and starts a temporary server on `127.0.0.1:3100` by default.
- At minimum, run lint, typecheck, and build before considering a UI kit change complete.
- Keep interactive components keyboard-operable and labeled.
