package repository

import (
	"strings"
	"testing"

	"admin-system/apps/api/internal/domain"
)

func TestOrderByUsesAllowlist(t *testing.T) {
	t.Parallel()
	allowed := map[string]string{
		"created_at": "records.created_at",
		"name":       "records.name",
	}
	tests := []struct {
		name     string
		sort     string
		expected string
	}{
		{name: "default", expected: "records.created_at DESC"},
		{name: "ascending", sort: "name", expected: "records.name ASC"},
		{name: "descending", sort: "-name", expected: "records.name DESC"},
		{name: "unsupported", sort: "raw_sql", expected: "records.created_at DESC"},
	}
	for _, test := range tests {
		test := test
		t.Run(test.name, func(t *testing.T) {
			t.Parallel()
			got := orderBy(test.sort, allowed, "records.created_at DESC")
			if got != test.expected {
				t.Fatalf("expected %q, got %q", test.expected, got)
			}
		})
	}
}

func TestListUsersQueryUsesParameterizedStatusAndRoleFilters(t *testing.T) {
	t.Parallel()
	roleID := "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
	query, args := listUsersQuery(domain.ListParams{
		Page: 2, PageSize: 20, Search: "Admin", Sort: "name", Status: "active", RoleID: roleID,
	})
	if strings.Contains(query, roleID) || strings.Contains(query, "'active'") {
		t.Fatalf("filters must not be interpolated into SQL: %s", query)
	}
	for _, fragment := range []string{"u.status = $2", "ur.role_id = NULLIF($3, '')::uuid", "ORDER BY u.name ASC", "LIMIT $4 OFFSET $5"} {
		if !strings.Contains(query, fragment) {
			t.Fatalf("expected query fragment %q in %s", fragment, query)
		}
	}
	if len(args) != 5 || args[0] != "%admin%" || args[1] != "active" || args[2] != roleID || args[3] != 20 || args[4] != 20 {
		t.Fatalf("unexpected query arguments: %#v", args)
	}
}
