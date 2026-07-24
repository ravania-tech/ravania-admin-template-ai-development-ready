package repository

import "testing"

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
