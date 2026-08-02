package integration

import (
	"context"
	"os"
	"testing"
	"time"

	"admin-system/apps/api/internal/database"
	"admin-system/apps/api/internal/domain"
	"admin-system/apps/api/internal/repository"
)

func TestIAMSeedAndPagination(t *testing.T) {
	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("TEST_DATABASE_URL is not configured")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	pool, err := database.Connect(ctx, databaseURL)
	if err != nil {
		t.Fatalf("connect test database: %v", err)
	}
	defer pool.Close()
	repo := repository.NewPostgres(pool)

	roles, err := repo.ListRoles(ctx, domain.ListParams{Page: 1, PageSize: 1, Search: "admin", Sort: "name"})
	if err != nil {
		t.Fatalf("list roles: %v", err)
	}
	if roles.Total < 1 || len(roles.Items) != 1 {
		t.Fatalf("expected paginated seeded roles, got total=%d items=%d", roles.Total, len(roles.Items))
	}

	permissions, err := repo.ListPermissions(ctx, domain.ListParams{Page: 1, PageSize: 20, Search: "users", Sort: "name"})
	if err != nil {
		t.Fatalf("list permissions: %v", err)
	}
	if permissions.Total < 1 {
		t.Fatal("expected seeded user permissions")
	}
}
