package config

import (
	"errors"
	"fmt"
	"log/slog"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	AppEnv             string
	AppName            string
	AppPort            int
	DatabaseURL        string
	JWTSecret          string
	JWTExpiresIn       time.Duration
	CORSAllowedOrigins []string
	LogLevel           slog.Level
}

func Load() (Config, error) {
	var cfg Config
	cfg.AppEnv = env("APP_ENV", "development")
	cfg.AppName = env("APP_NAME", "Admin Workspace API")
	cfg.DatabaseURL = env("DATABASE_URL", "")
	cfg.JWTSecret = env("JWT_SECRET", "")
	cfg.CORSAllowedOrigins = splitCSV(env("CORS_ALLOWED_ORIGINS", "http://localhost:3000"))

	port, err := strconv.Atoi(env("APP_PORT", "8080"))
	if err != nil {
		return cfg, fmt.Errorf("parse APP_PORT: %w", err)
	}
	cfg.AppPort = port

	ttl, err := time.ParseDuration(env("JWT_EXPIRES_IN", "15m"))
	if err != nil {
		return cfg, fmt.Errorf("parse JWT_EXPIRES_IN: %w", err)
	}
	cfg.JWTExpiresIn = ttl

	level, err := parseLogLevel(env("LOG_LEVEL", "info"))
	if err != nil {
		return cfg, err
	}
	cfg.LogLevel = level

	if cfg.DatabaseURL == "" {
		return cfg, errors.New("DATABASE_URL is required")
	}
	if len(cfg.JWTSecret) < 32 {
		return cfg, errors.New("JWT_SECRET must be at least 32 characters")
	}
	return cfg, nil
}

func env(key string, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

func splitCSV(value string) []string {
	parts := strings.Split(value, ",")
	out := make([]string, 0, len(parts))
	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part != "" {
			out = append(out, part)
		}
	}
	return out
}

func parseLogLevel(value string) (slog.Level, error) {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "debug":
		return slog.LevelDebug, nil
	case "info", "":
		return slog.LevelInfo, nil
	case "warn", "warning":
		return slog.LevelWarn, nil
	case "error":
		return slog.LevelError, nil
	default:
		return slog.LevelInfo, fmt.Errorf("unsupported LOG_LEVEL %q", value)
	}
}
