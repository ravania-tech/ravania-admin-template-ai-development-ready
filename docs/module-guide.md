# Module Guide

## Goal

Add business modules without weakening the core project structure. Examples include purchase orders, shipment, trucking, invoices, or other internal domains.

## Backend Steps

1. Add domain-neutral or business-specific types under `apps/api/internal/domain`.
2. Add SQL migrations for new tables.
3. Add repository methods in `internal/repository`.
4. Add service logic in `internal/service` when behavior is more than CRUD.
5. Add handlers in `internal/handler`.
6. Register routes in `internal/server/router.go`.
7. Add permissions with names such as `purchase_orders.read`.
8. Add service and middleware tests.
9. Add object-level authorization through `RequireObjectAccess` when a coarse
   permission alone cannot protect individual records.

## Frontend Steps

1. Add route under `apps/web/src/app/(admin)/<module>`.
2. Add navigation in `src/config/navigation.ts`.
3. Add feature-specific code under `src/features/<module>`.
4. Reuse shared atoms, molecules, organisms, and templates.
5. Add service calls under `src/services` or feature-local service files.
6. Use server pagination for list screens and `SearchSelect` for remote option
   sets.
7. Use `ResourceAuthoringTemplate` and `useAuthoringDraft` when a form is long
   enough that accidental navigation would cause meaningful work loss.
8. Keep list search, page, page size, allowlisted sort, and applied filters in
   the shared URL query-state contract so browser history and deep links work.
9. Feed structured API errors into the shared error presenter and form summary;
   preserve request IDs and retry metadata instead of reducing failures to a
   plain string.
10. Use the shared exact-decimal and date-time helpers when a field must survive
    values beyond JavaScript safe precision or explicit timezone conversion.

## Dashboard Adapter

Keep reusable presentation types under `src/features/dashboard`. Replace typed
fixtures with a project-local adapter that returns the same dataset shape,
preserves URL filter context, and guarantees that linked KPI values reconcile
with drill-down row counts. Do not relabel fictional data as live data.

## Boundaries

- Do not put domain business logic in generic core components.
- Do not rename core folders for one module.
- Do not add credentials or tenant-specific constants.
- Do not duplicate locale, timezone, pagination, or error-mapping policy inside
  a feature when the shared foundation already owns it.
- Update docs when module patterns introduce new conventions.
