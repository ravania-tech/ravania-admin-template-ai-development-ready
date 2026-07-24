package main

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"admin-system/apps/api/internal/config"
	"admin-system/apps/api/internal/database"
	"admin-system/apps/api/internal/handler"
	"admin-system/apps/api/internal/repository"
	"admin-system/apps/api/internal/server"
	"admin-system/apps/api/internal/service"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		slog.Error("load_config_failed", "error", err)
		os.Exit(1)
	}

	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: cfg.LogLevel}))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	db, err := database.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		logger.Error("database_connect_failed", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	repo := repository.NewPostgres(db)
	hasher := service.NewPasswordHasher(12)
	tokens := service.NewTokenService(service.TokenConfig{
		Issuer:    cfg.AppName,
		Secret:    cfg.JWTSecret,
		AccessTTL: cfg.JWTExpiresIn,
	})
	auth := service.NewAuthService(repo, hasher, tokens, service.NewRefreshTokenFactory())
	handlers := handler.New(repo, auth, hasher, logger, repo)
	router := server.NewRouter(cfg, logger, handlers, tokens)

	addr := fmt.Sprintf(":%d", cfg.AppPort)
	if cfg.AppHost != "" {
		addr = fmt.Sprintf("%s:%d", cfg.AppHost, cfg.AppPort)
	}
	httpServer := &http.Server{
		Addr:              addr,
		Handler:           router,
		MaxHeaderBytes:    cfg.MaxHeaderBytes,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		logger.Info("api_started", "addr", httpServer.Addr, "env", cfg.AppEnv)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Error("api_failed", "error", err)
			stop()
		}
	}()

	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := httpServer.Shutdown(shutdownCtx); err != nil {
		logger.Error("api_shutdown_failed", "error", err)
		os.Exit(1)
	}
	logger.Info("api_stopped")
}
