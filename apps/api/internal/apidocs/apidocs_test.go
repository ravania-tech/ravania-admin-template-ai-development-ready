package apidocs

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

func TestSpecIsValidOpenAPI(t *testing.T) {
	t.Parallel()
	document, err := openapi3.NewLoader().LoadFromData(Spec)
	if err != nil {
		t.Fatalf("load OpenAPI: %v", err)
	}
	if err := document.Validate(context.Background()); err != nil {
		t.Fatalf("validate OpenAPI: %v", err)
	}
}

func TestEmbeddedUIHasNoExternalCDNDependency(t *testing.T) {
	t.Parallel()
	res := httptest.NewRecorder()
	UI().ServeHTTP(res, httptest.NewRequest(http.MethodGet, "/api/v1/docs/", nil))
	if res.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", res.Code)
	}
	if strings.Contains(res.Body.String(), "cdn.jsdelivr.net") {
		t.Fatal("API UI must not depend on an external CDN")
	}
}

func TestSpecCoversGenericAdminRoutes(t *testing.T) {
	t.Parallel()
	document, err := openapi3.NewLoader().LoadFromData(Spec)
	if err != nil {
		t.Fatalf("load OpenAPI: %v", err)
	}
	for _, path := range []string{"/auth/login", "/auth/refresh", "/auth/sessions", "/system/overview", "/dashboard", "/users", "/users/{id}/roles", "/roles", "/roles/{id}/permissions", "/permissions", "/settings", "/audit-logs", "/files"} {
		if document.Paths.Find(path) == nil {
			t.Errorf("OpenAPI spec does not contain %s", path)
		}
	}
}

func TestSpecDocumentsActionableErrorsAndUserFilters(t *testing.T) {
	t.Parallel()
	document, err := openapi3.NewLoader().LoadFromData(Spec)
	if err != nil {
		t.Fatalf("load OpenAPI: %v", err)
	}

	users := document.Paths.Find("/users").Get
	if users == nil {
		t.Fatal("GET /users is not documented")
	}
	parameters := map[string]bool{}
	for _, parameter := range users.Parameters {
		if parameter.Value != nil {
			parameters[parameter.Value.Name] = true
		}
	}
	for _, name := range []string{"status", "role_id"} {
		if !parameters[name] {
			t.Errorf("GET /users is missing %s filter", name)
		}
	}

	for _, name := range []string{"ValidationIssue", "ErrorDetails", "ErrorResponse", "ValidationErrorResponse"} {
		if document.Components.Schemas[name] == nil {
			t.Errorf("OpenAPI is missing %s schema", name)
		}
	}
	details := document.Components.Schemas["ErrorDetails"].Value
	for _, property := range []string{"issues", "retryable", "retry_after_seconds"} {
		if details == nil || details.Properties[property] == nil {
			t.Errorf("ErrorDetails is missing %s", property)
		}
	}
	if document.Components.Responses["RateLimited"] == nil {
		t.Error("OpenAPI is missing the RateLimited response")
	}
}
