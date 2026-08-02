package server

import (
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"

	"admin-system/apps/api/internal/apidocs"
	"admin-system/apps/api/internal/config"
	"admin-system/apps/api/internal/handler"
	"admin-system/apps/api/internal/middleware"
	"admin-system/apps/api/internal/service"
)

func NewRouter(cfg config.Config, logger *slog.Logger, handlers *handler.Handler, tokens *service.TokenService) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.ClientIP(cfg.TrustedProxyCIDRs))
	r.Use(middleware.RequestLogger(logger))
	r.Use(middleware.Recoverer(logger))
	r.Use(middleware.BodyLimit(cfg.MaxBodyBytes))
	r.Use(middleware.CORS(cfg.CORSAllowedOrigins))

	r.Get("/health", handlers.Health)
	r.Get("/health/live", handlers.Liveness)
	r.Get("/health/ready", handlers.Readiness)
	if cfg.APIDocsEnabled {
		r.Get("/openapi.yaml", apidocs.OpenAPI)
		r.Get("/docs", func(w http.ResponseWriter, r *http.Request) {
			http.Redirect(w, r, "/api/v1/docs/", http.StatusTemporaryRedirect)
		})
		r.Get("/api/v1/openapi.yaml", apidocs.OpenAPI)
		r.Mount("/api/v1/docs", apidocs.UI())
	}

	r.Route("/api/v1", func(r chi.Router) {
		authLimiter := middleware.NewRateLimiter(cfg.AuthRateLimit, time.Minute)
		r.With(authLimiter.Limit).Post("/auth/login", handlers.Login)
		r.With(authLimiter.Limit).Post("/auth/refresh", handlers.Refresh)
		r.Post("/auth/logout", handlers.Logout)

		r.Group(func(protected chi.Router) {
			protected.Use(middleware.Authenticate(tokens))
			protected.Get("/auth/me", handlers.Me)
			protected.With(
				middleware.RequirePermission("profile.password.update"),
			).Put("/auth/password", handlers.ChangePassword)
			protected.With(
				middleware.RequirePermission("sessions.read"),
			).Get("/auth/sessions", handlers.ListSessions)
			protected.With(
				middleware.RequirePermission("sessions.revoke"),
			).Delete("/auth/sessions/{id}", handlers.RevokeSession)

			protected.With(
				middleware.RequirePermission("dashboard.read"),
			).Get("/system/overview", handlers.SystemOverview)
			// Compatibility alias for projects upgrading from template v0.2.x.
			protected.With(
				middleware.RequirePermission("dashboard.read"),
			).Get("/dashboard", handlers.SystemOverview)

			protected.Route("/users", func(users chi.Router) {
				users.With(middleware.RequirePermission("users.read")).Get("/", handlers.ListUsers)
				users.With(middleware.RequirePermission("users.create")).Post("/", handlers.CreateUser)
				users.With(
					middleware.RequirePermission("users.create"),
				).Post("/provision", handlers.ProvisionUser)
				users.With(middleware.RequirePermission("users.update")).Patch("/{id}", handlers.UpdateUser)
				users.With(middleware.RequirePermission("users.delete")).Delete("/{id}", handlers.DeleteUser)
				users.With(
					middleware.RequirePermission("users.read"),
				).Get("/{id}/roles", handlers.ListUserRoles)
				users.With(
					middleware.RequirePermission("users.roles.update"),
				).Put("/{id}/roles", handlers.ReplaceUserRoles)
			})

			protected.Route("/roles", func(roles chi.Router) {
				roles.With(middleware.RequirePermission("roles.read")).Get("/", handlers.ListRoles)
				roles.With(middleware.RequirePermission("roles.create")).Post("/", handlers.CreateRole)
				roles.With(middleware.RequirePermission("roles.update")).Patch("/{id}", handlers.UpdateRole)
				roles.With(middleware.RequirePermission("roles.delete")).Delete("/{id}", handlers.DeleteRole)
				roles.With(
					middleware.RequirePermission("roles.read"),
				).Get("/{id}/permissions", handlers.ListRolePermissions)
				roles.With(
					middleware.RequirePermission("roles.permissions.update"),
				).Put("/{id}/permissions", handlers.ReplaceRolePermissions)
			})

			protected.With(middleware.RequirePermission("permissions.read")).Get("/permissions", handlers.ListPermissions)

			protected.Route("/settings", func(settings chi.Router) {
				settings.With(middleware.RequirePermission("settings.read")).Get("/", handlers.ListSettings)
				settings.With(middleware.RequirePermission("settings.update")).Put("/", handlers.UpsertSetting)
			})

			protected.With(middleware.RequirePermission("audit_logs.read")).Get("/audit-logs", handlers.ListAuditLogs)

			protected.Route("/files", func(files chi.Router) {
				files.With(middleware.RequirePermission("files.read")).Get("/", handlers.ListFiles)
				files.With(middleware.RequirePermission("files.create")).Post("/", handlers.CreateFile)
				files.With(middleware.RequirePermission("files.update")).Patch("/{id}", handlers.UpdateFile)
				files.With(middleware.RequirePermission("files.delete")).Delete("/{id}", handlers.DeleteFile)
			})
		})
	})

	return r
}
