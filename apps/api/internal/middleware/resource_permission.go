package middleware

import (
	"net/http"

	httpx "admin-system/apps/api/internal/http"
)

// RequireResourcePermission maps HTTP methods to stable permission keys. It is
// useful for conventional resources while still allowing explicit middleware
// on routes with different business semantics.
func RequireResourcePermission(methodPermissions map[string]string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			permission, ok := methodPermissions[r.Method]
			if !ok {
				httpx.WriteError(w, r, http.StatusMethodNotAllowed, "method_not_allowed", "This method is not allowed for the resource.", nil)
				return
			}
			RequirePermission(permission)(next).ServeHTTP(w, r)
		})
	}
}
