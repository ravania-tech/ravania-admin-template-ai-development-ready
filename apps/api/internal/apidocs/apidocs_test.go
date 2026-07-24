package apidocs

import (
	"strings"
	"testing"
)

func TestSpecCoversGenericAdminRoutes(t *testing.T) {
	t.Parallel()
	required := []string{
		"/auth/login:",
		"/auth/refresh:",
		"/auth/sessions:",
		"/dashboard:",
		"/users:",
		"/users/{id}/roles:",
		"/roles:",
		"/roles/{id}/permissions:",
		"/permissions:",
		"/settings:",
		"/audit-logs:",
		"/files:",
	}
	spec := string(Spec)
	for _, path := range required {
		if !strings.Contains(spec, path) {
			t.Errorf("OpenAPI spec does not contain %s", path)
		}
	}
}
