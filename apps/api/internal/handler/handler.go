package handler

import (
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"

	httpx "admin-system/apps/api/internal/http"
	"admin-system/apps/api/internal/middleware"
	"admin-system/apps/api/internal/repository"
	"admin-system/apps/api/internal/service"
)

type Handler struct {
	repo   *repository.PostgresRepository
	auth   *service.AuthService
	hasher *service.PasswordHasher
}

func New(repo *repository.PostgresRepository, auth *service.AuthService, hasher *service.PasswordHasher) *Handler {
	return &Handler{repo: repo, auth: auth, hasher: hasher}
}

func (h *Handler) Health(w http.ResponseWriter, r *http.Request) {
	httpx.WriteJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"time":   time.Now().UTC().Format(time.RFC3339),
	}, nil)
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
		IPAddress: r.RemoteAddr,
		UserAgent: r.UserAgent(),
	})
	if err != nil {
		writeServiceError(w, r, err)
		return
	}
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
		IPAddress:    r.RemoteAddr,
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

func (h *Handler) ListUsers(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListUsers(r.Context(), httpx.ListParams(r))
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) CreateUser(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Email    string `json:"email"`
		Name     string `json:"name"`
		Password string `json:"password"`
		Status   string `json:"status"`
	}
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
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
	httpx.WriteJSON(w, http.StatusCreated, user, nil)
}

func (h *Handler) UpdateUser(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateUserInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	user, err := h.repo.UpdateUser(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, user, nil)
}

func (h *Handler) DeleteUser(w http.ResponseWriter, r *http.Request) {
	if err := h.repo.DeleteUser(r.Context(), chi.URLParam(r, "id")); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteNoContent(w)
}

func (h *Handler) ListRoles(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListRoles(r.Context(), httpx.ListParams(r))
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
	role, err := h.repo.CreateRole(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusCreated, role, nil)
}

func (h *Handler) UpdateRole(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateRoleInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	role, err := h.repo.UpdateRole(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, role, nil)
}

func (h *Handler) DeleteRole(w http.ResponseWriter, r *http.Request) {
	if err := h.repo.DeleteRole(r.Context(), chi.URLParam(r, "id")); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteNoContent(w)
}

func (h *Handler) ListPermissions(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListPermissions(r.Context(), httpx.ListParams(r))
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) ListSettings(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListSettings(r.Context(), httpx.ListParams(r))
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
	setting, err := h.repo.UpsertSetting(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, setting, nil)
}

func (h *Handler) ListAuditLogs(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListAuditLogs(r.Context(), httpx.ListParams(r))
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, result, nil)
}

func (h *Handler) ListFiles(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.ListFiles(r.Context(), httpx.ListParams(r))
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
	file, err := h.repo.CreateFile(r.Context(), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusCreated, file, nil)
}

func (h *Handler) UpdateFile(w http.ResponseWriter, r *http.Request) {
	var input repository.UpdateFileInput
	if err := httpx.DecodeJSON(r, &input); err != nil {
		httpx.BadRequest(w, r, err)
		return
	}
	file, err := h.repo.UpdateFile(r.Context(), chi.URLParam(r, "id"), input)
	if err != nil {
		writeRepositoryError(w, r, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, file, nil)
}

func (h *Handler) DeleteFile(w http.ResponseWriter, r *http.Request) {
	if err := h.repo.DeleteFile(r.Context(), chi.URLParam(r, "id")); err != nil {
		writeRepositoryError(w, r, err)
		return
	}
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
	httpx.WriteError(w, r, http.StatusInternalServerError, "internal_error", "Internal server error.", nil)
}
