package middleware

import (
	"net/http"
	"strings"

	httpx "admin-system/apps/api/internal/http"
	"admin-system/apps/api/internal/service"
)

func Authenticate(tokens *service.TokenService) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Bearer token is required.", nil)
				return
			}
			rawToken, ok := strings.CutPrefix(authHeader, "Bearer ")
			if !ok || strings.TrimSpace(rawToken) == "" {
				httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Bearer token is invalid.", nil)
				return
			}
			claims, err := tokens.VerifyAccessToken(strings.TrimSpace(rawToken))
			if err != nil {
				httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Bearer token is invalid.", nil)
				return
			}
			principal := Principal{
				UserID:      claims.UserID,
				Email:       claims.Email,
				Roles:       claims.Roles,
				Permissions: claims.Permissions,
			}
			next.ServeHTTP(w, r.WithContext(WithPrincipal(r.Context(), principal)))
		})
	}
}
