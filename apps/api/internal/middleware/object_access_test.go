package middleware

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
)

type objectAuthorizerFunc func(context.Context, ObjectAccessRequest) (bool, error)

func (f objectAuthorizerFunc) AuthorizeObject(ctx context.Context, request ObjectAccessRequest) (bool, error) {
	return f(ctx, request)
}

func TestRequireObjectAccessPassesRecordContext(t *testing.T) {
	t.Parallel()
	var received ObjectAccessRequest
	authorizer := objectAuthorizerFunc(func(_ context.Context, request ObjectAccessRequest) (bool, error) {
		received = request
		return true, nil
	})
	router := chi.NewRouter()
	router.With(
		func(next http.Handler) http.Handler {
			return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				next.ServeHTTP(w, r.WithContext(WithPrincipal(r.Context(), Principal{UserID: "user-1"})))
			})
		},
		RequireObjectAccess("records", "update", "id", authorizer),
	).Patch("/records/{id}", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })

	res := httptest.NewRecorder()
	router.ServeHTTP(res, httptest.NewRequest(http.MethodPatch, "/records/record-7", nil))

	if res.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", res.Code)
	}
	if received.ObjectID != "record-7" || received.Resource != "records" || received.Action != "update" || received.Principal.UserID != "user-1" {
		t.Fatalf("unexpected authorization request: %+v", received)
	}
}

func TestRequireObjectAccessDeniesRejectedRecord(t *testing.T) {
	t.Parallel()
	authorizer := objectAuthorizerFunc(func(context.Context, ObjectAccessRequest) (bool, error) { return false, nil })
	handler := RequireObjectAccess("records", "read", "id", authorizer)(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) }))
	router := chi.NewRouter()
	router.With(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			next.ServeHTTP(w, r.WithContext(WithPrincipal(r.Context(), Principal{UserID: "user-1"})))
		})
	}).Get("/records/{id}", handler.ServeHTTP)
	res := httptest.NewRecorder()
	router.ServeHTTP(res, httptest.NewRequest(http.MethodGet, "/records/record-7", nil))
	if res.Code != http.StatusForbidden {
		t.Fatalf("expected 403, got %d", res.Code)
	}
}

func TestRequireResourcePermissionUsesMethodMapping(t *testing.T) {
	t.Parallel()
	handler := RequireResourcePermission(map[string]string{http.MethodGet: "records.read"})(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) }))
	req := httptest.NewRequest(http.MethodGet, "/records", nil)
	req = req.WithContext(WithPrincipal(req.Context(), Principal{Permissions: []string{"records.read"}}))
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", res.Code)
	}
}
