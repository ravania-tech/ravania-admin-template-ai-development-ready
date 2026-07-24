package handler

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"

	"admin-system/apps/api/internal/domain"
	httpx "admin-system/apps/api/internal/http"
	"admin-system/apps/api/internal/middleware"
	"admin-system/apps/api/internal/repository"
	"admin-system/apps/api/internal/service"
)

type Handler struct {
	repo   *repository.PostgresRepository
	auth   *service.AuthService
	hasher *service.PasswordHasher
	logger *slog.Logger
	health HealthChecker
}

type HealthChecker interface {
	Ping(context.Context) error
}

func New(
	repo *repository.PostgresRepository,
	auth *service.AuthService,
	hasher *service.PasswordHasher,
	logger *slog.Logger,
	health HealthChecker,
) *Handler {
	return &Handler{
		repo: repo, auth: auth, hasher: hasher, logger: logger, health: health,
	}
}

func (h *Handler) Health(w http.ResponseWriter, r *http.Request) {
	h.Readiness(w, r)
}

func (h *Handler) Liveness(w http.ResponseWriter, r *http.Request) {
	httpx.WriteJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"time":   time.Now().UTC().Format(time.RFC3339),
	}, nil)
}

func (h *Handler) Readiness(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	if h.health == nil || h.health.Ping(ctx) != nil {
		httpx.WriteError(
			w,
			r,
			http.StatusServiceUnavailable,
			"not_ready",
			"Service is not ready.",
			nil,
		)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"time":   time.Now().UTC().Format(time.RFC3339),
	}, nil)
}

func (h *Handler) DashboardSummary(w http.ResponseWriter, r *http.Request) {
	item, err := h.repo.DashboardSummary(r.Context())
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, item, nil)
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	result, err := h.auth.Login(r.Context(), service.LoginInput{
		Email:     input.Email,
		Password:  input.Password,
		IPAddress: middleware.ClientIPFromContext(r.Context()),
		UserAgent: r.UserAgent(),
	})
	if err != nil {
		h.writeAudit(
			r,
			"auth.login_failed",
			"users",
			nil,
			strings.ToLower(strings.TrimSpace(input.Email)),
			nil,
		)
		writeServiceError(w, r, err)
		return
	}
	h.writeAudit(r, "auth.login", "users", &result.User.ID, result.User.Email, nil)
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) Refresh(w http.ResponseWriter, r *http.Request) {
	var input struct {
		RefreshToken string `json:"refresh_token"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	result, err := h.auth.Refresh(r.Context(), service.RefreshInput{
		RefreshToken: input.RefreshToken,
		IPAddress:    middleware.ClientIPFromContext(r.Context()),
		UserAgent:    r.UserAgent(),
	})
	if err != nil {
		writeServiceError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	var input struct {
		RefreshToken string `json:"refresh_token"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if err := h.auth.Logout(r.Context(), input.RefreshToken); err != nil {
		writeServiceError(w, r, err)
		return
	}
	h.writeAudit(r, "auth.logout", "refresh_tokens", nil, "", nil)
	httpx.WriteNoContent(w)
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	principal, ok := middleware.PrincipalFromContext(r.Context())
	if !ok {
		httpx.WriteError(w, r, http.StatusUnauthorized, "unauthorized", "Authentication is required.", nil)
		return
	}
	user, err := h.auth.Me(r.Context(), principal.UserID)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, user, nil)
}

func (h *Handler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	var input struct {
		CurrentPassword string `json:"current_password"`
		NewPassword     string `json:"new_password"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	issues := []validationIssue{}
	if input.CurrentPassword == "" {
		issues = append(
			issues,
			issue("current_password", "required", "Current password is required."),
		)
	}
	if len(input.NewPassword) < 12 {
		issues = append(
			issues,
			issue("new_password", "too_short", "New password must be at least 12 characters."),
		)
	}
	if input.NewPassword == input.CurrentPassword {
		issues = append(
			issues,
			issue("new_password", "unchanged", "New password must be different."),
		)
	}
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	principal, _ := middleware.PrincipalFromContext(r.Context())
	if err := h.auth.ChangePassword(
		r.Context(),
		principal.UserID,
		input.CurrentPassword,
		input.NewPassword,
	); err != nil {
		writeServiceError(w, r, err)
		return
	}
	h.writeAudit(
		r,
		"profile.password.update",
		"users",
		&principal.UserID,
		"",
		nil,
	)
	httpx.WriteNoContent(w)
}

func (h *Handler) ListSessions(w http.ResponseWriter, r *http.Request) {
	principal, _ := middleware.PrincipalFromContext(r.Context())
	items, err := h.repo.ListUserSessions(r.Context(), principal.UserID, "")
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, items, nil)
}

func (h *Handler) RevokeSession(w http.ResponseWriter, r *http.Request) {
	principal, _ := middleware.PrincipalFromContext(r.Context())
	id := chi.URLParam(r, "id")
	if err := h.repo.RevokeUserSession(r.Context(), principal.UserID, id); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "sessions.revoke", "refresh_tokens", &id, "", nil)
	httpx.WriteNoContent(w)
}

func (h *Handler) ListUsers(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(
		r,
		sortSet("created_at", "email", "name", "status", "last_login_at"),
	)
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListUsers(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) CreateUser(w http.ResponseWriter, r *http.Request) {
	var input createUserRequest
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeCreateUser(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	hash, err := h.hasher.Hash(input.Password)
	if err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid_password", "Password is invalid.", nil)
		return
	}
	user, err := h.repo.CreateUser(r.Context(), repository.CreateUserInput{
		Email:        input.Email,
		Name:         input.Name,
		PasswordHash: hash,
		Status:       input.Status,
	})
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "users.create", "users", &user.ID, user.Email, nil)
	httpx.WriteJSON(w, http.StatusCreated, user, nil)
}

func (h *Handler) ProvisionUser(w http.ResponseWriter, r *http.Request) {
	var input provisionUserRequest
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeProvisionUser(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	temporaryPassword, err := service.NewTemporaryPassword()
	if err != nil {
		httpx.WriteError(
			w,
			r,
			http.StatusInternalServerError,
			"internal_error",
			"Internal server error.",
			nil,
		)
		return
	}
	hash, err := h.hasher.Hash(temporaryPassword)
	if err != nil {
		httpx.WriteError(
			w,
			r,
			http.StatusInternalServerError,
			"internal_error",
			"Internal server error.",
			nil,
		)
		return
	}
	user, err := h.repo.ProvisionUser(r.Context(), repository.ProvisionUserInput{
		CreateUserInput: repository.CreateUserInput{
			Email: input.Email, Name: input.Name, PasswordHash: hash, Status: input.Status,
		},
		RoleIDs: input.RoleIDs,
	})
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(
		r,
		"users.provision",
		"users",
		&user.ID,
		user.Email,
		map[string]any{"role_count": len(input.RoleIDs)},
	)
	httpx.WriteJSON(
		w,
		http.StatusCreated,
		domain.ProvisionedUser{User: user, TemporaryPassword: temporaryPassword},
		nil,
	)
}

func (h *Handler) UpdateUser(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateUserInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeUpdateUser(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	user, err := h.repo.UpdateUser(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "users.update", "users", &user.ID, user.Email, nil)
	httpx.WriteJSON(w, http.StatusOK, user, nil)
}

func (h *Handler) DeleteUser(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.repo.DeleteUser(r.Context(), id); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "users.delete", "users", &id, "", nil)
	httpx.WriteNoContent(w)
}

func (h *Handler) ListUserRoles(w http.ResponseWriter, r *http.Request) {
	items, err := h.repo.ListUserRoles(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, items, nil)
}

func (h *Handler) ReplaceUserRoles(w http.ResponseWriter, r *http.Request) {
	var input struct {
		RoleIDs []string `json:"role_ids"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	input.RoleIDs = uniqueStrings(input.RoleIDs)
	if len(input.RoleIDs) == 0 {
		validationError(
			w,
			r,
			[]validationIssue{
				issue("role_ids", "required", "At least one role is required."),
			},
		)
		return
	}
	id := chi.URLParam(r, "id")
	if err := h.repo.ReplaceUserRoles(r.Context(), id, input.RoleIDs); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(
		r,
		"users.roles.update",
		"users",
		&id,
		"",
		map[string]any{"role_count": len(input.RoleIDs)},
	)
	items, _ := h.repo.ListUserRoles(r.Context(), id)
	httpx.WriteJSON(w, http.StatusOK, items, nil)
}

func (h *Handler) ListRoles(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(
		r,
		sortSet("created_at", "display_name", "name", "status"),
	)
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListRoles(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) CreateRole(w http.ResponseWriter, r *http.Request) {
	var input repository.CreateRoleInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeCreateRole(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	role, err := h.repo.CreateRole(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "roles.create", "roles", &role.ID, role.Name, nil)
	httpx.WriteJSON(w, http.StatusCreated, role, nil)
}

func (h *Handler) UpdateRole(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateRoleInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeUpdateRole(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	role, err := h.repo.UpdateRole(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "roles.update", "roles", &role.ID, role.Name, nil)
	httpx.WriteJSON(w, http.StatusOK, role, nil)
}

func (h *Handler) DeleteRole(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.repo.DeleteRole(r.Context(), id); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "roles.delete", "roles", &id, "", nil)
	httpx.WriteNoContent(w)
}

func (h *Handler) ListRolePermissions(w http.ResponseWriter, r *http.Request) {
	items, err := h.repo.ListRolePermissions(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, items, nil)
}

func (h *Handler) ReplaceRolePermissions(w http.ResponseWriter, r *http.Request) {
	var input struct {
		PermissionIDs []string `json:"permission_ids"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	input.PermissionIDs = uniqueStrings(input.PermissionIDs)
	id := chi.URLParam(r, "id")
	if err := h.repo.ReplaceRolePermissions(
		r.Context(),
		id,
		input.PermissionIDs,
	); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(
		r,
		"roles.permissions.update",
		"roles",
		&id,
		"",
		map[string]any{"permission_count": len(input.PermissionIDs)},
	)
	items, _ := h.repo.ListRolePermissions(r.Context(), id)
	httpx.WriteJSON(w, http.StatusOK, items, nil)
}

func (h *Handler) ListPermissions(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(r, sortSet("created_at", "name", "resource", "action"))
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListPermissions(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) ListSettings(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(r, sortSet("created_at", "key"))
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListSettings(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) UpsertSetting(w http.ResponseWriter, r *http.Request) {
	var input repository.UpsertSettingInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeSetting(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	setting, err := h.repo.UpsertSetting(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "settings.update", "app_settings", &setting.ID, setting.Key, nil)
	httpx.WriteJSON(w, http.StatusOK, setting, nil)
}

func (h *Handler) ListAuditLogs(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(r, sortSet("action", "created_at", "resource_type"))
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListAuditLogs(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) ListFiles(w http.ResponseWriter, r *http.Request) {
	params, issues := listParams(
		r,
		sortSet("created_at", "original_name", "size_bytes", "status"),
	)
	if len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	result, err := h.repo.ListFiles(r.Context(), params)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) CreateFile(w http.ResponseWriter, r *http.Request) {
	var input repository.CreateFileInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeCreateFile(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	file, err := h.repo.CreateFile(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "files.create", "files", &file.ID, file.OriginalName, nil)
	httpx.WriteJSON(w, http.StatusCreated, file, nil)
}

func (h *Handler) UpdateFile(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateFileInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	if issues := normalizeUpdateFile(&input); len(issues) > 0 {
		validationError(w, r, issues)
		return
	}
	file, err := h.repo.UpdateFile(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "files.update", "files", &file.ID, file.OriginalName, nil)
	httpx.WriteJSON(w, http.StatusOK, file, nil)
}

func (h *Handler) DeleteFile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.repo.DeleteFile(r.Context(), id); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	h.writeAudit(r, "files.delete", "files", &id, "", nil)
	httpx.WriteNoContent(w)
}

func writeServiceError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, service.ErrInvalidCredentials):
		httpx.WriteError(w, r, http.StatusUnauthorized, "invalid_credentials", "Email or password is incorrect.", nil)
	case errors.Is(err, service.ErrInactiveUser):
		httpx.WriteError(w, r, http.StatusForbidden, "inactive_user", "User is not active.", nil)
	case errors.Is(err, service.ErrInvalidRefresh):
		httpx.WriteError(w, r, http.StatusUnauthorized, "invalid_refresh_token", "Refresh token is invalid.", nil)
	default:
		httpx.WriteError(w, r, http.StatusInternalServerError, "internal_error", "Internal server error.", nil)
	}
}

func writeRepositoryError(w http.ResponseWriter, r *http.Request, err error) {
	if errors.Is(err, repository.ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "Resource was not found.", nil)
		return
	}
	if errors.Is(err, repository.ErrConflict) {
		httpx.WriteError(w, r, http.StatusConflict, "conflict", err.Error(), nil)
		return
	}
	httpx.WriteError(w, r, http.StatusInternalServerError, "internal_error", "Internal server error.", nil)
}
