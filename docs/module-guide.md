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

## Frontend Steps

1. Add route under `apps/web/src/app/(admin)/<module>`.
2. Add navigation in `src/config/navigation.ts`.
3. Add feature-specific code under `src/features/<module>`.
4. Reuse shared atoms, molecules, organisms, and templates.
5. Add service calls under `src/services` or feature-local service files.

## Boundaries

- Do not put domain business logic in generic core components.
- Do not rename core folders for one module.
- Do not add credentials or tenant-specific constants.
- Update docs when module patterns introduce new conventions.
