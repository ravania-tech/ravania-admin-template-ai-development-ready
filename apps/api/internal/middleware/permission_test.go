package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRequirePermissionAllowsMatchingPermission(t *testing.T) {
	handler := RequirePermission("users.read")(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))
	req := httptest.NewRequest(http.MethodGet, "/users", nil)
	req = req.WithContext(WithPrincipal(req.Context(), Principal{
		UserID:      "1f1e8801-a585-49be-a05c-ae6ec2390a45",
		Permissions: []string{"users.read"},
	}))
	res := httptest.NewRecorder()

	handler.ServeHTTP(res, req)

	if res.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", res.Code)
	}
}

func TestRequirePermissionDeniesMissingPermission(t *testing.T) {
	handler := RequirePermission("users.read")(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))
	req := httptest.NewRequest(http.MethodGet, "/users", nil)
	req = req.WithContext(WithPrincipal(req.Context(), Principal{
		UserID:      "1f1e8801-a585-49be-a05c-ae6ec2390a45",
		Permissions: []string{"roles.read"},
	}))
	res := httptest.NewRecorder()

	handler.ServeHTTP(res, req)

	if res.Code != http.StatusForbidden {
		t.Fatalf("expected 403, got %d", res.Code)
	}
}

func TestRequirePermissionAllowsSuperAdminRoleWithoutExpandedClaims(t *testing.T) {
	t.Parallel()
	handler := RequirePermission("future.capability")(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req = req.WithContext(WithPrincipal(req.Context(), Principal{
		UserID: "1f1e8801-a585-49be-a05c-ae6ec2390a45",
		Roles:  []string{"super_admin"},
	}))
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", res.Code)
	}
}
