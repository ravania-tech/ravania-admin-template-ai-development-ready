package main

import (
	"context"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"strings"
	"syscall"

	"golang.org/x/term"

	"admin-system/apps/api/internal/config"
	"admin-system/apps/api/internal/database"
	"admin-system/apps/api/internal/repository"
	"admin-system/apps/api/internal/service"
)

func main() {
	email := flag.String("email", "", "Admin email address")
	name := flag.String("name", "System Administrator", "Admin display name")
	flag.Parse()

	if strings.TrimSpace(*email) == "" {
		slog.Error("email is required")
		os.Exit(1)
	}

	fmt.Print("Admin password: ")
	passwordBytes, err := term.ReadPassword(int(syscall.Stdin))
	fmt.Println()
	if err != nil {
		slog.Error("read password failed", "error", err)
		os.Exit(1)
	}
	password := strings.TrimSpace(string(passwordBytes))
	if len(password) < 12 {
		slog.Error("password must be at least 12 characters")
		os.Exit(1)
	}

	cfg, err := config.Load()
	if err != nil {
		slog.Error("load config failed", "error", err)
		os.Exit(1)
	}
	ctx := context.Background()
	db, err := database.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		slog.Error("database connect failed", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	hash, err := service.NewPasswordHasher(12).Hash(password)
	if err != nil {
		slog.Error("hash password failed", "error", err)
		os.Exit(1)
	}
	user, err := repository.NewPostgres(db).BootstrapAdmin(ctx, *email, *name, hash)
	if err != nil {
		slog.Error("bootstrap admin failed", "error", err)
		os.Exit(1)
	}
	slog.Info("bootstrap admin created", "user_id", user.ID, "email", user.Email)
}
