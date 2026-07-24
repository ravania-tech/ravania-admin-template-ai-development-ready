package middleware

import (
	"context"
	"net/http"

	httpx "admin-system/apps/api/internal/http"
)

type principalContextKey struct{}

type Principal struct {
	UserID      string
	Email       string
	Roles       []string
	Permissions []string
}

func WithPrincipal(ctx context.Context, principal Principal) context.Context {
	return context.WithValue(ctx, principalContextKey{}, principal)
}

func PrincipalFromContext(ctx context.Context) (Principal, bool) {
	principal, ok := ctx.Value(principalContextKey{}).(Principal)
	return principal, ok
}

func (p Principal) HasPermission(permission string) bool {
	for _, role := range p.Roles {
		if role == "super_admin" {
			return true
		}
	}
	for _, candidate := range p.Permissions {
		if candidate == permission {
			return true
		}
	}
	return false
}

func RequirePermission(permission string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			principal, ok := PrincipalFromContext(r.Context())
			if !ok {
				httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Authentication is required.", nil)
				return
			}
			if !principal.HasPermission(permission) {
				httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "You do not have permission to access this resource.", nil)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
