package config

import (
	"errors"
	"fmt"
	"log/slog"
	"net/netip"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	AppEnv             string
	AppHost            string
	AppName            string
	AppPort            int
	DatabaseURL        string
	JWTSecret          string
	JWTExpiresIn       time.Duration
	CORSAllowedOrigins []string
	LogLevel           slog.Level
	MaxBodyBytes       int64
	MaxHeaderBytes     int
	AuthRateLimit      int
	APIDocsEnabled     bool
	TrustedProxyCIDRs  []netip.Prefix
}

func Load() (Config, error) {
	var cfg Config
	var err error
	cfg.AppEnv = env("APP_ENV", "development")
	cfg.AppHost = env("APP_HOST", "")
	cfg.AppName = env("APP_NAME", "Admin Workspace API")
	cfg.DatabaseURL = env("DATABASE_URL", "")
	cfg.JWTSecret = env("JWT_SECRET", "")
	cfg.CORSAllowedOrigins = splitCSV(env("CORS_ALLOWED_ORIGINS", "http://localhost:3000"))
	cfg.MaxBodyBytes = int64Env("MAX_BODY_BYTES", 1<<20)
	cfg.MaxHeaderBytes = intEnv("MAX_HEADER_BYTES", 1<<20)
	cfg.AuthRateLimit = intEnv("AUTH_RATE_LIMIT_PER_MINUTE", 20)

	cfg.APIDocsEnabled, err = boolEnv(
		"API_DOCS_ENABLED",
		cfg.AppEnv != "production",
	)
	if err != nil {
		return cfg, err
	}
	cfg.TrustedProxyCIDRs, err = parseCIDRs(env("TRUSTED_PROXY_CIDRS", "127.0.0.1/32,::1/128"))
	if err != nil {
		return cfg, err
	}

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
	if cfg.AppEnv == "production" && strings.Contains(cfg.DatabaseURL, "sslmode=disable") {
		return cfg, errors.New("DATABASE_URL must not use sslmode=disable in production")
	}
	if cfg.MaxBodyBytes <= 0 || cfg.MaxHeaderBytes <= 0 {
		return cfg, errors.New("request size limits must be positive")
	}
	if cfg.AuthRateLimit <= 0 {
		return cfg, errors.New("AUTH_RATE_LIMIT_PER_MINUTE must be positive")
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

func intEnv(key string, fallback int) int {
	value := strings.TrimSpace(env(key, ""))
	if value == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}
	return parsed
}

func int64Env(key string, fallback int64) int64 {
	value := strings.TrimSpace(env(key, ""))
	if value == "" {
		return fallback
	}
	parsed, err := strconv.ParseInt(value, 10, 64)
	if err != nil {
		return fallback
	}
	return parsed
}

func boolEnv(key string, fallback bool) (bool, error) {
	value := strings.TrimSpace(env(key, ""))
	if value == "" {
		return fallback, nil
	}
	parsed, err := strconv.ParseBool(value)
	if err != nil {
		return false, fmt.Errorf("parse %s: %w", key, err)
	}
	return parsed, nil
}

func parseCIDRs(value string) ([]netip.Prefix, error) {
	parts := splitCSV(value)
	prefixes := make([]netip.Prefix, 0, len(parts))
	for _, part := range parts {
		prefix, err := netip.ParsePrefix(part)
		if err != nil {
			return nil, fmt.Errorf("parse TRUSTED_PROXY_CIDRS entry %q: %w", part, err)
		}
		prefixes = append(prefixes, prefix.Masked())
	}
	return prefixes, nil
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
