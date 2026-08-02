package middleware

import (
	"context"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"

	httpx "admin-system/apps/api/internal/http"
)

// ObjectAccessRequest keeps record-level authorization domain-neutral. Projects
// can implement ObjectAuthorizer with ownership, tenancy, or policy rules.
type ObjectAccessRequest struct {
	Principal Principal
	Resource  string
	ObjectID  string
	Action    string
}

type ObjectAuthorizer interface {
	AuthorizeObject(context.Context, ObjectAccessRequest) (bool, error)
}

func RequireObjectAccess(resource, action, param string, authorizer ObjectAuthorizer) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			principal, ok := PrincipalFromContext(r.Context())
			if !ok {
				httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Authentication is required.", nil)
				return
			}
			objectID := strings.TrimSpace(chi.URLParam(r, param))
			if objectID == "" {
				httpx.WriteError(w, r, http.StatusBadRequest, "invalid_object", "A resource identifier is required.", nil)
				return
			}
			allowed, err := authorizer.AuthorizeObject(r.Context(), ObjectAccessRequest{
				Principal: principal,
				Resource:  resource,
				ObjectID:  objectID,
				Action:    action,
			})
			if err != nil {
				httpx.WriteError(w, r, http.StatusInternalServerError, "authorization_failed", "Object access could not be evaluated.", nil)
				return
			}
			if !allowed {
				httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "You do not have access to this resource.", nil)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
