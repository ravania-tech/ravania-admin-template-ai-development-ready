.PHONY: install dev dev-web dev-api lint typecheck test api-test web-lint web-build migrate-status migrate-up migrate-down

install:
	npm install
	cd apps/api && go mod download

dev:
	@echo "Run web and API in separate terminals: make dev-web and make dev-api"

dev-web:
	npm run dev --workspace apps/web

dev-api:
	cd apps/api && go run ./cmd/api

lint:
	npm run lint --workspace apps/web

typecheck:
	npm run typecheck --workspace apps/web

test: web-lint typecheck api-test

api-test:
	cd apps/api && go test ./...

web-lint:
	npm run lint --workspace apps/web

web-build:
	npm run build --workspace apps/web

migrate-status:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@latest -dir migrations postgres "$$DATABASE_URL" status

migrate-up:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@latest -dir migrations postgres "$$DATABASE_URL" up

migrate-down:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@latest -dir migrations postgres "$$DATABASE_URL" down
