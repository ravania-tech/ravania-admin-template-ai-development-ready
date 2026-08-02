.PHONY: install dev dev-web dev-api lint typecheck test verify audit api-test api-race api-vet web-lint web-build migrate-status migrate-up migrate-down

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

verify: lint typecheck
	npm run test:unit --workspace apps/web
	npm run format:check
	cd apps/api && go test ./...

audit:
	npm audit --omit=dev
	cd apps/api && govulncheck ./...

api-test:
	cd apps/api && go test ./...

api-race:
	cd apps/api && go test -race ./...

api-vet:
	cd apps/api && go vet ./...

web-lint:
	npm run lint --workspace apps/web

web-build:
	npm run build --workspace apps/web

migrate-status:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@v3.27.2 -dir migrations postgres "$$DATABASE_URL" status

migrate-up:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@v3.27.2 -dir migrations postgres "$$DATABASE_URL" up

migrate-down:
	cd apps/api && go run github.com/pressly/goose/v3/cmd/goose@v3.27.2 -dir migrations postgres "$$DATABASE_URL" down
