# Expanded UI Kit Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the admin UI kit catalog with practical, ready-to-use examples while avoiding heavy dependencies.

**Architecture:** Add focused design-system category routes backed by template catalog components. Reuse existing atoms, molecules, organisms, and templates instead of adding new libraries. Keep examples domain-neutral and documented through route tests, docs, and the decision log.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, existing Radix wrappers, Playwright.

---

### Task 1: Route Coverage First

**Files:**
- Modify: `apps/web/tests/e2e/design-system.spec.ts`

- [ ] Add render expectations for `/design-system/data-display`, `/design-system/overlays`, `/design-system/page-sections`, and `/design-system/application-patterns`.
- [ ] Add an overlay interaction test that opens a sheet and a command menu from the new overlays catalog.
- [ ] Run `npm run test:e2e --workspace apps/web -- --project=chromium tests/e2e/design-system.spec.ts`; expected result before implementation: failures for the missing routes.

### Task 2: Catalog Pages

**Files:**
- Create: `apps/web/src/components/templates/design-system/DataDisplayCatalog.tsx`
- Create: `apps/web/src/components/templates/design-system/OverlaysCatalog.tsx`
- Create: `apps/web/src/components/templates/design-system/PageSectionsCatalog.tsx`
- Create: `apps/web/src/components/templates/design-system/ApplicationPatternsCatalog.tsx`
- Create: `apps/web/src/app/(admin)/design-system/data-display/page.tsx`
- Create: `apps/web/src/app/(admin)/design-system/overlays/page.tsx`
- Create: `apps/web/src/app/(admin)/design-system/page-sections/page.tsx`
- Create: `apps/web/src/app/(admin)/design-system/application-patterns/page.tsx`

- [ ] Build each catalog with `ShowcasePage`, `ComponentExample`, and existing shared components.
- [ ] Include snippets and usage rules where the catalog introduces a choice developers must make.
- [ ] Avoid new dependencies, business-specific copy, maps, full calendar, or drag-and-drop kanban.

### Task 3: Overview And Documentation

**Files:**
- Modify: `apps/web/src/components/templates/design-system/DesignSystemOverview.tsx`
- Modify: `docs/frontend-conventions.md`
- Modify: `docs/development-guide.md`
- Modify: `docs/decision-log.md`

- [ ] Add new category cards to `/design-system`.
- [ ] Add route references and usage guidance to frontend docs.
- [ ] Record the no-heavy-dependency decision in the decision log.

### Task 4: Verification

**Commands:**
- `npm run lint --workspace apps/web`
- `npm run typecheck --workspace apps/web`
- `npm run build --workspace apps/web`
- `npm run test:e2e --workspace apps/web`

- [ ] Confirm all commands exit 0.
- [ ] Smoke check that the new routes render and overlay interactions are reachable.
