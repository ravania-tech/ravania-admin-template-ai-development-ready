package handler

import (
	"fmt"
	"net/http"
	"net/mail"
	"regexp"
	"strconv"
	"strings"

	"github.com/google/uuid"

	"admin-system/apps/api/internal/domain"
	httpx "admin-system/apps/api/internal/http"
	"admin-system/apps/api/internal/repository"
)

type validationIssue = httpx.ValidationIssue

type createUserRequest struct {
	Email    string `json:"email"`
	Name     string `json:"name"`
	Password string `json:"password"`
	Status   string `json:"status"`
}

type provisionUserRequest struct {
	Email   string   `json:"email"`
	Name    string   `json:"name"`
	Status  string   `json:"status"`
	RoleIDs []string `json:"role_ids"`
}

var keyPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9_.-]*$`)

func validationError(
	w http.ResponseWriter,
	r *http.Request,
	issues []validationIssue,
) {
	httpx.WriteValidationError(w, r, issues)
}

func listParams(
	r *http.Request,
	allowedSorts map[string]struct{},
) (domain.ListParams, []validationIssue) {
	query := r.URL.Query()
	params := domain.ListParams{
		Search: strings.TrimSpace(query.Get("search")),
		Sort:   strings.TrimSpace(query.Get("sort")),
	}
	issues := []validationIssue{}

	if raw := strings.TrimSpace(query.Get("page")); raw != "" {
		page, err := strconv.Atoi(raw)
		if err != nil || page < 1 {
			issues = append(issues, issue("page", "invalid", "Page must be a positive integer."))
		} else {
			params.Page = page
		}
	}
	if raw := strings.TrimSpace(query.Get("page_size")); raw != "" {
		pageSize, err := strconv.Atoi(raw)
		if err != nil || pageSize < 1 || pageSize > 100 {
			issues = append(
				issues,
				issue("page_size", "invalid", "Page size must be between 1 and 100."),
			)
		} else {
			params.PageSize = pageSize
		}
	}
	if len(params.Search) > 200 {
		issues = append(issues, issue("search", "too_long", "Search must be 200 characters or fewer."))
	}
	if params.Sort != "" {
		sortField := strings.TrimPrefix(params.Sort, "-")
		if _, ok := allowedSorts[sortField]; !ok {
			issues = append(
				issues,
				issue(
					"sort",
					"unsupported",
					fmt.Sprintf("Sort field %q is not supported.", sortField),
				),
			)
		}
	}
	return params, issues
}

func userListParams(r *http.Request) (domain.ListParams, []validationIssue) {
	params, issues := listParams(
		r,
		sortSet("created_at", "email", "name", "status", "last_login_at"),
	)
	query := r.URL.Query()
	params.Status = strings.TrimSpace(query.Get("status"))
	params.RoleID = strings.TrimSpace(query.Get("role_id"))
	if params.Status != "" && !allowed(params.Status, "active", "inactive", "suspended") {
		issues = append(
			issues,
			issue("status", "unsupported", "Status must be active, inactive, or suspended."),
		)
	}
	if params.RoleID != "" {
		if _, err := uuid.Parse(params.RoleID); err != nil {
			issues = append(issues, issue("role_id", "invalid", "Role ID must be a valid UUID."))
		}
	}
	return params, issues
}

func normalizeCreateUser(input *createUserRequest) []validationIssue {
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	input.Name = strings.TrimSpace(input.Name)
	input.Status = defaultValue(strings.TrimSpace(input.Status), "active")
	issues := []validationIssue{}
	if !validEmail(input.Email) {
		issues = append(issues, issue("email", "invalid", "Email must be valid."))
	}
	if input.Name == "" {
		issues = append(issues, issue("name", "required", "Name is required."))
	}
	if len(input.Password) < 12 {
		issues = append(
			issues,
			issue("password", "too_short", "Password must be at least 12 characters."),
		)
	}
	if !allowed(input.Status, "active", "inactive", "suspended") {
		issues = append(
			issues,
			issue("status", "unsupported", "Status must be active, inactive, or suspended."),
		)
	}
	return issues
}

func normalizeProvisionUser(input *provisionUserRequest) []validationIssue {
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	input.Name = strings.TrimSpace(input.Name)
	input.Status = defaultValue(strings.TrimSpace(input.Status), "active")
	input.RoleIDs = uniqueStrings(input.RoleIDs)
	issues := []validationIssue{}
	if !validEmail(input.Email) {
		issues = append(issues, issue("email", "invalid", "Email must be valid."))
	}
	if input.Name == "" {
		issues = append(issues, issue("name", "required", "Name is required."))
	}
	if len(input.RoleIDs) == 0 {
		issues = append(
			issues,
			issue("role_ids", "required", "At least one role is required."),
		)
	}
	if !allowed(input.Status, "active", "inactive", "suspended") {
		issues = append(
			issues,
			issue("status", "unsupported", "Status must be active, inactive, or suspended."),
		)
	}
	return issues
}

func normalizeUpdateUser(input *repository.UpdateUserInput) []validationIssue {
	issues := []validationIssue{}
	if input.Name != nil {
		value := strings.TrimSpace(*input.Name)
		input.Name = &value
		if value == "" {
			issues = append(issues, issue("name", "required", "Name cannot be empty."))
		}
	}
	if input.Status != nil {
		value := strings.TrimSpace(*input.Status)
		input.Status = &value
		if !allowed(value, "active", "inactive", "suspended") {
			issues = append(
				issues,
				issue("status", "unsupported", "Status must be active, inactive, or suspended."),
			)
		}
	}
	return issues
}

func normalizeCreateRole(input *repository.CreateRoleInput) []validationIssue {
	input.Name = strings.TrimSpace(input.Name)
	input.DisplayName = strings.TrimSpace(input.DisplayName)
	input.Description = strings.TrimSpace(input.Description)
	input.Status = defaultValue(strings.TrimSpace(input.Status), "active")
	issues := []validationIssue{}
	if !keyPattern.MatchString(input.Name) {
		issues = append(
			issues,
			issue(
				"name",
				"invalid",
				"Role key must use lowercase letters, numbers, underscores, dots, or dashes.",
			),
		)
	}
	if input.DisplayName == "" {
		issues = append(issues, issue("display_name", "required", "Display name is required."))
	}
	if !allowed(input.Status, "active", "inactive") {
		issues = append(
			issues,
			issue("status", "unsupported", "Status must be active or inactive."),
		)
	}
	return issues
}

func normalizeUpdateRole(input *repository.UpdateRoleInput) []validationIssue {
	issues := []validationIssue{}
	if input.DisplayName != nil {
		value := strings.TrimSpace(*input.DisplayName)
		input.DisplayName = &value
		if value == "" {
			issues = append(
				issues,
				issue("display_name", "required", "Display name cannot be empty."),
			)
		}
	}
	if input.Description != nil {
		value := strings.TrimSpace(*input.Description)
		input.Description = &value
	}
	if input.Status != nil {
		value := strings.TrimSpace(*input.Status)
		input.Status = &value
		if !allowed(value, "active", "inactive") {
			issues = append(
				issues,
				issue("status", "unsupported", "Status must be active or inactive."),
			)
		}
	}
	return issues
}

func normalizeSetting(input *repository.UpsertSettingInput) []validationIssue {
	input.Key = strings.TrimSpace(input.Key)
	input.Description = strings.TrimSpace(input.Description)
	if input.ValueType == "" {
		input.ValueType = inferValueType(input.Value)
	}
	issues := []validationIssue{}
	if !keyPattern.MatchString(input.Key) {
		issues = append(
			issues,
			issue(
				"key",
				"invalid",
				"Key must use lowercase letters, numbers, underscores, dots, or dashes.",
			),
		)
	}
	if input.Value == nil {
		issues = append(issues, issue("value", "required", "Value is required."))
	} else if !settingValueMatches(input.ValueType, input.Value) {
		issues = append(
			issues,
			issue("value", "type_mismatch", "Value does not match value_type."),
		)
	}
	return issues
}

func normalizeCreateFile(input *repository.CreateFileInput) []validationIssue {
	input.StorageDisk = defaultValue(strings.TrimSpace(input.StorageDisk), "local")
	input.StoragePath = strings.TrimSpace(input.StoragePath)
	input.OriginalName = strings.TrimSpace(input.OriginalName)
	input.MimeType = defaultValue(
		strings.TrimSpace(input.MimeType),
		"application/octet-stream",
	)
	input.Checksum = strings.TrimSpace(input.Checksum)
	input.Status = defaultValue(strings.TrimSpace(input.Status), "available")
	issues := []validationIssue{}
	if input.StoragePath == "" {
		issues = append(
			issues,
			issue("storage_path", "required", "Storage path is required."),
		)
	}
	if input.OriginalName == "" {
		issues = append(
			issues,
			issue("original_name", "required", "Original name is required."),
		)
	}
	if input.SizeBytes < 0 {
		issues = append(
			issues,
			issue("size_bytes", "invalid", "Size bytes cannot be negative."),
		)
	}
	if !allowed(input.Status, "available", "quarantined", "deleted") {
		issues = append(
			issues,
			issue(
				"status",
				"unsupported",
				"Status must be available, quarantined, or deleted.",
			),
		)
	}
	return issues
}

func normalizeUpdateFile(input *repository.UpdateFileInput) []validationIssue {
	if input.Status == nil {
		return nil
	}
	value := strings.TrimSpace(*input.Status)
	input.Status = &value
	if !allowed(value, "available", "quarantined", "deleted") {
		return []validationIssue{
			issue(
				"status",
				"unsupported",
				"Status must be available, quarantined, or deleted.",
			),
		}
	}
	return nil
}

func inferValueType(value any) string {
	switch value.(type) {
	case string:
		return "string"
	case float64, float32, int, int64, int32:
		return "number"
	case bool:
		return "boolean"
	case []any:
		return "array"
	default:
		return "object"
	}
}

func settingValueMatches(valueType string, value any) bool {
	switch valueType {
	case "string":
		_, ok := value.(string)
		return ok
	case "number":
		switch value.(type) {
		case float64, float32, int, int32, int64:
			return true
		default:
			return false
		}
	case "boolean":
		_, ok := value.(bool)
		return ok
	case "array":
		_, ok := value.([]any)
		return ok
	case "object":
		_, ok := value.(map[string]any)
		return ok
	default:
		return false
	}
}

func validEmail(value string) bool {
	address, err := mail.ParseAddress(value)
	return err == nil && address.Address == value
}

func allowed(value string, values ...string) bool {
	for _, candidate := range values {
		if value == candidate {
			return true
		}
	}
	return false
}

func defaultValue(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}

func issue(field, code, message string) validationIssue {
	return validationIssue{Field: field, Code: code, Message: message}
}

func sortSet(values ...string) map[string]struct{} {
	out := make(map[string]struct{}, len(values))
	for _, value := range values {
		out[value] = struct{}{}
	}
	return out
}

func uniqueStrings(values []string) []string {
	seen := map[string]struct{}{}
	result := make([]string, 0, len(values))
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value == "" {
			continue
		}
		if _, exists := seen[value]; exists {
			continue
		}
		seen[value] = struct{}{}
		result = append(result, value)
	}
	return result
}
