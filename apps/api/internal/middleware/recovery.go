package middleware

import (
	"log/slog"
	"net/http"

	httpx "admin-system/apps/api/internal/http"
)

func Recoverer(logger *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			defer func() {
				if recovered := recover(); recovered != nil {
					logger.Error("panic_recovered",
						"panic", recovered,
						"request_id", httpx.RequestIDFromContext(r.Context()),
					)
					httpx.WriteError(w, r, http.StatusInternalServerError, "internal_error", "Internal server error.", nil)
				}
			}()
			next.ServeHTTP(w, r)
		})
	}
}
