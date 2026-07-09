package server

import (
	"log/slog"
	"net/http"

	"github.com/go-chi/chi/v5"

	"admin-system/apps/api/internal/config"
	"admin-system/apps/api/internal/handler"
	"admin-system/apps/api/internal/middleware"
	"admin-system/apps/api/internal/service"
)

func NewRouter(cfg config.Config, logger *slog.Logger, handlers *handler.Handler, tokens *service.TokenService) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RequestLogger(logger))
	r.Use(middleware.Recoverer(logger))
	r.Use(middleware.CORS(cfg.CORSAllowedOrigins))

	r.Get("/health", handlers.Health)

	r.Route("/api/v1", func(r chi.Router) {
		r.Post("/auth/login", handlers.Login)
		r.Post("/auth/refresh", handlers.Refresh)
		r.Post("/auth/logout", handlers.Logout)

		r.Group(func(protected chi.Router) {
			protected.Use(middleware.Authenticate(tokens))
			protected.Get("/auth/me", handlers.Me)

			protected.With(middleware.RequirePermission("dashboard.read")).Get("/dashboard", func(w http.ResponseWriter, r *http.Request) {
				handlers.Health(w, r)
			})

			protected.Route("/users", func(users chi.Router) {
				users.With(middleware.RequirePermission("users.read")).Get("/", handlers.ListUsers)
				users.With(middleware.RequirePermission("users.create")).Post("/", handlers.CreateUser)
				users.With(middleware.RequirePermission("users.update")).Patch("/{id}", handlers.UpdateUser)
				users.With(middleware.RequirePermission("users.delete")).Delete("/{id}", handlers.DeleteUser)
			})

			protected.Route("/roles", func(roles chi.Router) {
				roles.With(middleware.RequirePermission("roles.read")).Get("/", handlers.ListRoles)
				roles.With(middleware.RequirePermission("roles.create")).Post("/", handlers.CreateRole)
				roles.With(middleware.RequirePermission("roles.update")).Patch("/{id}", handlers.UpdateRole)
				roles.With(middleware.RequirePermission("roles.delete")).Delete("/{id}", handlers.DeleteRole)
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
