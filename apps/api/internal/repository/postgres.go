package repository

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"admin-system/apps/api/internal/domain"
)

var (
	ErrNotFound = errors.New("record not found")
	ErrConflict = errors.New("operation conflicts with the current resource state")
)

type PostgresRepository struct {
	db *pgxpool.Pool
}

func NewPostgres(db *pgxpool.Pool) *PostgresRepository {
	return &PostgresRepository{db: db}
}

type CreateUserInput struct {
	Email        string `json:"email"`
	Name         string `json:"name"`
	PasswordHash string `json:"-"`
	Status       string `json:"status"`
}

type UpdateUserInput struct {
	Name   *string `json:"name"`
	Status *string `json:"status"`
}

type CreateRoleInput struct {
	Name        string `json:"name"`
	DisplayName string `json:"display_name"`
	Description string `json:"description"`
	Status      string `json:"status"`
}

type UpdateRoleInput struct {
	DisplayName *string `json:"display_name"`
	Description *string `json:"description"`
	Status      *string `json:"status"`
}

type UpsertSettingInput struct {
	Key         string `json:"key"`
	Value       any    `json:"value"`
	Description string `json:"description"`
	IsPublic    bool   `json:"is_public"`
	ValueType   string `json:"value_type"`
	IsSecret    bool   `json:"is_secret"`
}

type ProvisionUserInput struct {
	CreateUserInput
	RoleIDs []string `json:"role_ids"`
}

type CreateFileInput struct {
	OwnerUserID  *string `json:"owner_user_id"`
	StorageDisk  string  `json:"storage_disk"`
	StoragePath  string  `json:"storage_path"`
	OriginalName string  `json:"original_name"`
	MimeType     string  `json:"mime_type"`
	SizeBytes    int64   `json:"size_bytes"`
	Checksum     string  `json:"checksum"`
	Status       string  `json:"status"`
}

type UpdateFileInput struct {
	Status *string `json:"status"`
}

func normalizeListParams(params domain.ListParams) domain.ListParams {
	if params.Page <= 0 {
		params.Page = 1
	}
	if params.PageSize <= 0 {
		params.PageSize = 20
	}
	if params.PageSize > 100 {
		params.PageSize = 100
	}
	return params
}

func searchPattern(value string) string {
	return "%" + strings.ToLower(strings.TrimSpace(value)) + "%"
}

func orderBy(sort string, allowed map[string]string, fallback string) string {
	field := strings.TrimPrefix(strings.TrimSpace(sort), "-")
	column, ok := allowed[field]
	if !ok || field == "" {
		return fallback
	}
	direction := "ASC"
	if strings.HasPrefix(sort, "-") {
		direction = "DESC"
	}
	return column + " " + direction
}

func (r *PostgresRepository) Ping(ctx context.Context) error {
	return r.db.Ping(ctx)
}

func (r *PostgresRepository) FindUserByEmail(ctx context.Context, email string) (domain.User, error) {
	row := r.db.QueryRow(ctx, `
		SELECT id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
		FROM users
		WHERE lower(email) = lower($1) AND deleted_at IS NULL
	`, email)
	return scanUser(row)
}

func (r *PostgresRepository) FindUserByID(ctx context.Context, id string) (domain.User, error) {
	row := r.db.QueryRow(ctx, `
		SELECT id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
		FROM users
		WHERE id = $1 AND deleted_at IS NULL
	`, id)
	return scanUser(row)
}

func (r *PostgresRepository) ListUsers(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.User], error) {
	params = normalizeListParams(params)
	query, args := listUsersQuery(params)
	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return domain.ListResult[domain.User]{}, err
	}
	defer rows.Close()

	items := []domain.User{}
	total := 0
	for rows.Next() {
		var user domain.User
		if err := rows.Scan(&user.ID, &user.Email, &user.Name, &user.PasswordHash, &user.Status, &user.LastLoginAt, &user.CreatedAt, &user.UpdatedAt, &user.DeletedAt, &total); err != nil {
			return domain.ListResult[domain.User]{}, err
		}
		items = append(items, user)
	}
	return domain.ListResult[domain.User]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func listUsersQuery(params domain.ListParams) (string, []any) {
	query := fmt.Sprintf(`
		SELECT u.id::text, u.email, u.name, '' AS password_hash, u.status, u.last_login_at, u.created_at, u.updated_at, u.deleted_at,
		       count(*) OVER() AS total
		FROM users u
		WHERE u.deleted_at IS NULL
		  AND ($1 = '%%' OR lower(u.email) LIKE $1 OR lower(u.name) LIKE $1)
		  AND ($2 = '' OR u.status = $2)
		  AND ($3 = '' OR EXISTS (
		    SELECT 1 FROM user_roles ur
		    WHERE ur.user_id = u.id AND ur.role_id = NULLIF($3, '')::uuid
		  ))
		ORDER BY %s
		LIMIT $4 OFFSET $5
	`, orderBy(params.Sort, map[string]string{
		"created_at": "u.created_at", "email": "u.email", "name": "u.name",
		"status": "u.status", "last_login_at": "u.last_login_at",
	}, "u.created_at DESC"))
	return query, []any{
		searchPattern(params.Search), params.Status, params.RoleID, params.Limit(), params.Offset(),
	}
}

func (r *PostgresRepository) CreateUser(ctx context.Context, input CreateUserInput) (domain.User, error) {
	if input.Status == "" {
		input.Status = "active"
	}
	row := r.db.QueryRow(ctx, `
		INSERT INTO users (email, name, password_hash, status)
		VALUES ($1, $2, $3, $4)
		RETURNING id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
	`, input.Email, input.Name, input.PasswordHash, input.Status)
	return scanUser(row)
}

func (r *PostgresRepository) UpdateUser(ctx context.Context, id string, input UpdateUserInput) (domain.User, error) {
	existing, err := r.FindUserByID(ctx, id)
	if err != nil {
		return domain.User{}, err
	}
	if input.Name != nil {
		existing.Name = *input.Name
	}
	if input.Status != nil {
		existing.Status = *input.Status
	}
	row := r.db.QueryRow(ctx, `
		UPDATE users
		SET name = $2, status = $3, updated_at = now()
		WHERE id = $1 AND deleted_at IS NULL
		RETURNING id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
	`, id, existing.Name, existing.Status)
	return scanUser(row)
}

func (r *PostgresRepository) DeleteUser(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `UPDATE users SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresRepository) GetUserRolesPermissions(ctx context.Context, userID string) ([]string, []string, error) {
	rows, err := r.db.Query(ctx, `
		SELECT DISTINCT r.name
		FROM roles r
		JOIN user_roles ur ON ur.role_id = r.id
		WHERE ur.user_id = $1 AND r.deleted_at IS NULL
		ORDER BY r.name
	`, userID)
	if err != nil {
		return nil, nil, err
	}
	roles, err := collectStrings(rows)
	if err != nil {
		return nil, nil, err
	}
	rows, err = r.db.Query(ctx, `
		SELECT DISTINCT p.name
		FROM permissions p
		JOIN role_permissions rp ON rp.permission_id = p.id
		JOIN user_roles ur ON ur.role_id = rp.role_id
		WHERE ur.user_id = $1
		ORDER BY p.name
	`, userID)
	if err != nil {
		return nil, nil, err
	}
	permissions, err := collectStrings(rows)
	return roles, permissions, err
}

func (r *PostgresRepository) UpdateLastLogin(ctx context.Context, userID string) error {
	_, err := r.db.Exec(ctx, `UPDATE users SET last_login_at = now(), updated_at = now() WHERE id = $1`, userID)
	return err
}

func (r *PostgresRepository) StoreRefreshToken(ctx context.Context, token domain.RefreshToken) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
		VALUES ($1, $2, $3, $4, $5)
	`, token.UserID, token.TokenHash, token.ExpiresAt, token.IPAddress, token.UserAgent)
	return err
}

func (r *PostgresRepository) FindRefreshToken(ctx context.Context, hash string) (domain.RefreshToken, error) {
	row := r.db.QueryRow(ctx, `
		SELECT id::text, user_id::text, token_hash, expires_at, revoked_at, ip_address, user_agent, created_at
		FROM refresh_tokens
		WHERE token_hash = $1
	`, hash)
	var token domain.RefreshToken
	err := row.Scan(&token.ID, &token.UserID, &token.TokenHash, &token.ExpiresAt, &token.RevokedAt, &token.IPAddress, &token.UserAgent, &token.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.RefreshToken{}, ErrNotFound
	}
	return token, err
}

func (r *PostgresRepository) RevokeRefreshToken(ctx context.Context, hash string) error {
	_, err := r.db.Exec(ctx, `
		UPDATE refresh_tokens
		SET revoked_at = now(), revoked_reason = 'logout', last_used_at = now()
		WHERE token_hash = $1 AND revoked_at IS NULL
	`, hash)
	return err
}

func (r *PostgresRepository) RotateRefreshToken(
	ctx context.Context,
	currentHash string,
	token domain.RefreshToken,
) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	tag, err := tx.Exec(ctx, `
		UPDATE refresh_tokens
		SET revoked_at = now(), revoked_reason = 'rotated', last_used_at = now()
		WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()
	`, currentHash)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
		VALUES ($1, $2, $3, $4, $5)
	`, token.UserID, token.TokenHash, token.ExpiresAt, token.IPAddress, token.UserAgent); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *PostgresRepository) UpdatePasswordAndRevokeSessions(
	ctx context.Context,
	userID string,
	passwordHash string,
) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	tag, err := tx.Exec(ctx, `
		UPDATE users
		SET password_hash = $2, updated_at = now()
		WHERE id = $1 AND deleted_at IS NULL
	`, userID, passwordHash)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `
		UPDATE refresh_tokens
		SET revoked_at = now(), revoked_reason = 'password_changed'
		WHERE user_id = $1 AND revoked_at IS NULL
	`, userID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *PostgresRepository) ListRoles(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.Role], error) {
	params = normalizeListParams(params)
	rows, err := r.db.Query(ctx, fmt.Sprintf(`
		SELECT id::text, name, display_name, description, is_system, is_assignable, status, created_at, updated_at, deleted_at,
		       count(*) OVER() AS total
		FROM roles
		WHERE deleted_at IS NULL
		  AND ($1 = '%%' OR lower(name) LIKE $1 OR lower(display_name) LIKE $1)
		ORDER BY %s
		LIMIT $2 OFFSET $3
	`, orderBy(params.Sort, map[string]string{
		"created_at": "created_at", "display_name": "display_name",
		"name": "name", "status": "status",
	}, "name ASC")), searchPattern(params.Search), params.Limit(), params.Offset())
	if err != nil {
		return domain.ListResult[domain.Role]{}, err
	}
	defer rows.Close()

	items := []domain.Role{}
	total := 0
	for rows.Next() {
		var item domain.Role
		if err := rows.Scan(&item.ID, &item.Name, &item.DisplayName, &item.Description, &item.IsSystem, &item.IsAssignable, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.DeletedAt, &total); err != nil {
			return domain.ListResult[domain.Role]{}, err
		}
		items = append(items, item)
	}
	return domain.ListResult[domain.Role]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func (r *PostgresRepository) CreateRole(ctx context.Context, input CreateRoleInput) (domain.Role, error) {
	if input.Status == "" {
		input.Status = "active"
	}
	row := r.db.QueryRow(ctx, `
		INSERT INTO roles (name, display_name, description, status)
		VALUES ($1, $2, $3, $4)
		RETURNING id::text, name, display_name, description, is_system, is_assignable, status, created_at, updated_at, deleted_at
	`, input.Name, input.DisplayName, input.Description, input.Status)
	return scanRole(row)
}

func (r *PostgresRepository) UpdateRole(ctx context.Context, id string, input UpdateRoleInput) (domain.Role, error) {
	existing, err := r.findRole(ctx, id)
	if err != nil {
		return domain.Role{}, err
	}
	if input.DisplayName != nil {
		existing.DisplayName = *input.DisplayName
	}
	if input.Description != nil {
		existing.Description = *input.Description
	}
	if input.Status != nil {
		existing.Status = *input.Status
	}
	row := r.db.QueryRow(ctx, `
		UPDATE roles
		SET display_name = $2, description = $3, status = $4, updated_at = now()
		WHERE id = $1 AND deleted_at IS NULL AND is_system = false
		RETURNING id::text, name, display_name, description, is_system, is_assignable, status, created_at, updated_at, deleted_at
	`, id, existing.DisplayName, existing.Description, existing.Status)
	return scanRole(row)
}

func (r *PostgresRepository) DeleteRole(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `UPDATE roles SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND is_system = false`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresRepository) findRole(ctx context.Context, id string) (domain.Role, error) {
	row := r.db.QueryRow(ctx, `
		SELECT id::text, name, display_name, description, is_system, is_assignable, status, created_at, updated_at, deleted_at
		FROM roles
		WHERE id = $1 AND deleted_at IS NULL
	`, id)
	return scanRole(row)
}

func (r *PostgresRepository) ListPermissions(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.Permission], error) {
	params = normalizeListParams(params)
	rows, err := r.db.Query(ctx, fmt.Sprintf(`
		SELECT id::text, name, resource, action, description, created_at, updated_at,
		       count(*) OVER() AS total
		FROM permissions
		WHERE $1 = '%%' OR lower(name) LIKE $1 OR lower(resource) LIKE $1 OR lower(action) LIKE $1
		ORDER BY %s
		LIMIT $2 OFFSET $3
	`, orderBy(params.Sort, map[string]string{
		"created_at": "created_at", "name": "name", "resource": "resource",
		"action": "action",
	}, "resource ASC, action ASC")), searchPattern(params.Search), params.Limit(), params.Offset())
	if err != nil {
		return domain.ListResult[domain.Permission]{}, err
	}
	defer rows.Close()

	items := []domain.Permission{}
	total := 0
	for rows.Next() {
		var item domain.Permission
		if err := rows.Scan(&item.ID, &item.Name, &item.Resource, &item.Action, &item.Description, &item.CreatedAt, &item.UpdatedAt, &total); err != nil {
			return domain.ListResult[domain.Permission]{}, err
		}
		items = append(items, item)
	}
	return domain.ListResult[domain.Permission]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func (r *PostgresRepository) ListSettings(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.AppSetting], error) {
	params = normalizeListParams(params)
	rows, err := r.db.Query(ctx, fmt.Sprintf(`
		SELECT id::text, key, CASE WHEN is_secret THEN 'null'::jsonb ELSE value END,
		       description, is_public, value_type, is_secret, version, created_at, updated_at, deleted_at,
		       count(*) OVER() AS total
		FROM app_settings
		WHERE deleted_at IS NULL
		  AND ($1 = '%%' OR lower(key) LIKE $1)
		ORDER BY %s
		LIMIT $2 OFFSET $3
	`, orderBy(params.Sort, map[string]string{
		"created_at": "created_at", "key": "key",
	}, "key ASC")), searchPattern(params.Search), params.Limit(), params.Offset())
	if err != nil {
		return domain.ListResult[domain.AppSetting]{}, err
	}
	defer rows.Close()

	items := []domain.AppSetting{}
	total := 0
	for rows.Next() {
		var item domain.AppSetting
		var raw []byte
		if err := rows.Scan(
			&item.ID,
			&item.Key,
			&raw,
			&item.Description,
			&item.IsPublic,
			&item.ValueType,
			&item.IsSecret,
			&item.Version,
			&item.CreatedAt,
			&item.UpdatedAt,
			&item.DeletedAt,
			&total,
		); err != nil {
			return domain.ListResult[domain.AppSetting]{}, err
		}
		item.Value = decodeJSON(raw)
		items = append(items, item)
	}
	return domain.ListResult[domain.AppSetting]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func (r *PostgresRepository) UpsertSetting(ctx context.Context, input UpsertSettingInput) (domain.AppSetting, error) {
	raw, err := json.Marshal(input.Value)
	if err != nil {
		return domain.AppSetting{}, err
	}
	row := r.db.QueryRow(ctx, `
		INSERT INTO app_settings (key, value, description, is_public, value_type, is_secret)
		VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (key) DO UPDATE
		SET value = excluded.value,
		    description = excluded.description,
		    is_public = excluded.is_public,
		    value_type = excluded.value_type,
		    is_secret = excluded.is_secret,
		    version = app_settings.version + 1,
		    updated_at = now(),
		    deleted_at = NULL
		RETURNING id::text, key, CASE WHEN is_secret THEN 'null'::jsonb ELSE value END,
		          description, is_public, value_type, is_secret, version, created_at, updated_at, deleted_at
	`, input.Key, raw, input.Description, input.IsPublic, input.ValueType, input.IsSecret)
	var item domain.AppSetting
	var value []byte
	err = row.Scan(
		&item.ID,
		&item.Key,
		&value,
		&item.Description,
		&item.IsPublic,
		&item.ValueType,
		&item.IsSecret,
		&item.Version,
		&item.CreatedAt,
		&item.UpdatedAt,
		&item.DeletedAt,
	)
	item.Value = decodeJSON(value)
	return item, mapNoRows(err)
}

func (r *PostgresRepository) ListAuditLogs(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.AuditLog], error) {
	params = normalizeListParams(params)
	rows, err := r.db.Query(ctx, fmt.Sprintf(`
		SELECT al.id::text, al.actor_user_id::text, COALESCE(u.name, ''), COALESCE(u.email, ''),
		       al.action, al.resource_type, al.resource_id::text,
		       al.metadata, al.ip_address, al.user_agent, al.object_label, al.request_id, al.created_at,
		       count(*) OVER() AS total
		FROM audit_logs al
		LEFT JOIN users u ON u.id = al.actor_user_id
		WHERE $1 = '%%' OR lower(al.action) LIKE $1 OR lower(al.resource_type) LIKE $1
		  OR lower(al.object_label) LIKE $1 OR lower(COALESCE(u.name, '')) LIKE $1
		ORDER BY %s
		LIMIT $2 OFFSET $3
	`, orderBy(params.Sort, map[string]string{
		"action": "al.action", "created_at": "al.created_at", "resource_type": "al.resource_type",
	}, "al.created_at DESC")), searchPattern(params.Search), params.Limit(), params.Offset())
	if err != nil {
		return domain.ListResult[domain.AuditLog]{}, err
	}
	defer rows.Close()

	items := []domain.AuditLog{}
	total := 0
	for rows.Next() {
		var item domain.AuditLog
		var metadata []byte
		if err := rows.Scan(
			&item.ID,
			&item.ActorUserID,
			&item.ActorName,
			&item.ActorEmail,
			&item.Action,
			&item.ResourceType,
			&item.ResourceID,
			&metadata,
			&item.IPAddress,
			&item.UserAgent,
			&item.ObjectLabel,
			&item.RequestID,
			&item.CreatedAt,
			&total,
		); err != nil {
			return domain.ListResult[domain.AuditLog]{}, err
		}
		item.Metadata = decodeJSON(metadata)
		items = append(items, item)
	}
	return domain.ListResult[domain.AuditLog]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func (r *PostgresRepository) ListFiles(ctx context.Context, params domain.ListParams) (domain.ListResult[domain.File], error) {
	params = normalizeListParams(params)
	rows, err := r.db.Query(ctx, fmt.Sprintf(`
		SELECT id::text, owner_user_id::text, storage_disk, storage_path, original_name, mime_type, size_bytes, checksum, status, created_at, updated_at, deleted_at,
		       count(*) OVER() AS total
		FROM files
		WHERE deleted_at IS NULL
		  AND ($1 = '%%' OR lower(original_name) LIKE $1 OR lower(storage_path) LIKE $1)
		ORDER BY %s
		LIMIT $2 OFFSET $3
	`, orderBy(params.Sort, map[string]string{
		"created_at": "created_at", "original_name": "original_name",
		"size_bytes": "size_bytes", "status": "status",
	}, "created_at DESC")), searchPattern(params.Search), params.Limit(), params.Offset())
	if err != nil {
		return domain.ListResult[domain.File]{}, err
	}
	defer rows.Close()

	items := []domain.File{}
	total := 0
	for rows.Next() {
		var item domain.File
		if err := rows.Scan(&item.ID, &item.OwnerUserID, &item.StorageDisk, &item.StoragePath, &item.OriginalName, &item.MimeType, &item.SizeBytes, &item.Checksum, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.DeletedAt, &total); err != nil {
			return domain.ListResult[domain.File]{}, err
		}
		items = append(items, item)
	}
	return domain.ListResult[domain.File]{Items: items, Total: total, Page: params.Page, Size: params.Limit()}, rows.Err()
}

func (r *PostgresRepository) CreateFile(ctx context.Context, input CreateFileInput) (domain.File, error) {
	if input.Status == "" {
		input.Status = "available"
	}
	row := r.db.QueryRow(ctx, `
		INSERT INTO files (owner_user_id, storage_disk, storage_path, original_name, mime_type, size_bytes, checksum, status)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id::text, owner_user_id::text, storage_disk, storage_path, original_name, mime_type, size_bytes, checksum, status, created_at, updated_at, deleted_at
	`, input.OwnerUserID, input.StorageDisk, input.StoragePath, input.OriginalName, input.MimeType, input.SizeBytes, input.Checksum, input.Status)
	return scanFile(row)
}

func (r *PostgresRepository) UpdateFile(ctx context.Context, id string, input UpdateFileInput) (domain.File, error) {
	row := r.db.QueryRow(ctx, `
		UPDATE files
		SET status = COALESCE($2, status), updated_at = now()
		WHERE id = $1 AND deleted_at IS NULL
		RETURNING id::text, owner_user_id::text, storage_disk, storage_path, original_name, mime_type, size_bytes, checksum, status, created_at, updated_at, deleted_at
	`, id, input.Status)
	return scanFile(row)
}

func (r *PostgresRepository) DeleteFile(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `UPDATE files SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresRepository) ProvisionUser(
	ctx context.Context,
	input ProvisionUserInput,
) (domain.User, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return domain.User{}, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	if input.Status == "" {
		input.Status = "active"
	}
	var user domain.User
	row := tx.QueryRow(ctx, `
		INSERT INTO users (email, name, password_hash, status)
		VALUES ($1, $2, $3, $4)
		RETURNING id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
	`, input.Email, input.Name, input.PasswordHash, input.Status)
	if err := row.Scan(
		&user.ID,
		&user.Email,
		&user.Name,
		&user.PasswordHash,
		&user.Status,
		&user.LastLoginAt,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.DeletedAt,
	); err != nil {
		return domain.User{}, mapNoRows(err)
	}

	for _, roleID := range input.RoleIDs {
		tag, err := tx.Exec(ctx, `
			INSERT INTO user_roles (user_id, role_id)
			SELECT $1, id
			FROM roles
			WHERE id = $2 AND deleted_at IS NULL AND status = 'active'
			ON CONFLICT DO NOTHING
		`, user.ID, roleID)
		if err != nil {
			return domain.User{}, err
		}
		if tag.RowsAffected() != 1 {
			return domain.User{}, ErrNotFound
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.User{}, err
	}
	user.PasswordHash = ""
	return user, nil
}

func (r *PostgresRepository) ListUserRoles(
	ctx context.Context,
	userID string,
) ([]domain.Role, error) {
	rows, err := r.db.Query(ctx, `
		SELECT r.id::text, r.name, r.display_name, r.description, r.is_system, r.is_assignable, r.status,
		       r.created_at, r.updated_at, r.deleted_at
		FROM roles r
		JOIN user_roles ur ON ur.role_id = r.id
		WHERE ur.user_id = $1 AND r.deleted_at IS NULL
		ORDER BY r.display_name
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []domain.Role{}
	for rows.Next() {
		item, err := scanRole(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (r *PostgresRepository) ReplaceUserRoles(
	ctx context.Context,
	userID string,
	roleIDs []string,
) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var exists bool
	if err := tx.QueryRow(ctx, `
		SELECT EXISTS(SELECT 1 FROM users WHERE id = $1 AND deleted_at IS NULL)
	`, userID).Scan(&exists); err != nil {
		return err
	}
	if !exists {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `DELETE FROM user_roles WHERE user_id = $1`, userID); err != nil {
		return err
	}
	for _, roleID := range roleIDs {
		tag, err := tx.Exec(ctx, `
			INSERT INTO user_roles (user_id, role_id)
			SELECT $1, id FROM roles
			WHERE id = $2 AND deleted_at IS NULL AND status = 'active'
		`, userID, roleID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return ErrNotFound
		}
	}
	return tx.Commit(ctx)
}

func (r *PostgresRepository) ListRolePermissions(
	ctx context.Context,
	roleID string,
) ([]domain.Permission, error) {
	rows, err := r.db.Query(ctx, `
		SELECT p.id::text, p.name, p.resource, p.action, p.description, p.created_at, p.updated_at
		FROM permissions p
		JOIN role_permissions rp ON rp.permission_id = p.id
		WHERE rp.role_id = $1
		ORDER BY p.resource, p.action
	`, roleID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []domain.Permission{}
	for rows.Next() {
		var item domain.Permission
		if err := rows.Scan(
			&item.ID,
			&item.Name,
			&item.Resource,
			&item.Action,
			&item.Description,
			&item.CreatedAt,
			&item.UpdatedAt,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (r *PostgresRepository) ReplaceRolePermissions(
	ctx context.Context,
	roleID string,
	permissionIDs []string,
) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var roleName string
	if err := tx.QueryRow(ctx, `
		SELECT name FROM roles WHERE id = $1 AND deleted_at IS NULL
	`, roleID).Scan(&roleName); err != nil {
		return mapNoRows(err)
	}
	if roleName == "super_admin" {
		return ErrConflict
	}
	if _, err := tx.Exec(ctx, `DELETE FROM role_permissions WHERE role_id = $1`, roleID); err != nil {
		return err
	}
	for _, permissionID := range permissionIDs {
		tag, err := tx.Exec(ctx, `
			INSERT INTO role_permissions (role_id, permission_id)
			SELECT $1, id FROM permissions WHERE id = $2
		`, roleID, permissionID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return ErrNotFound
		}
	}
	return tx.Commit(ctx)
}

func (r *PostgresRepository) ListUserSessions(
	ctx context.Context,
	userID string,
	currentHash string,
) ([]domain.Session, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id::text, ip_address, user_agent, expires_at, last_used_at, created_at,
		       token_hash = $2 AS current
		FROM refresh_tokens
		WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now()
		ORDER BY created_at DESC
	`, userID, currentHash)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []domain.Session{}
	for rows.Next() {
		var item domain.Session
		if err := rows.Scan(
			&item.ID,
			&item.IPAddress,
			&item.UserAgent,
			&item.ExpiresAt,
			&item.LastUsedAt,
			&item.CreatedAt,
			&item.Current,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (r *PostgresRepository) RevokeUserSession(
	ctx context.Context,
	userID string,
	sessionID string,
) error {
	tag, err := r.db.Exec(ctx, `
		UPDATE refresh_tokens
		SET revoked_at = now(), revoked_reason = 'user_revoked'
		WHERE id = $2 AND user_id = $1 AND revoked_at IS NULL
	`, userID, sessionID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresRepository) SystemOverview(ctx context.Context) (domain.SystemOverviewSummary, error) {
	var item domain.SystemOverviewSummary
	if err := r.db.QueryRow(ctx, `
		SELECT
		  count(*) FILTER (WHERE deleted_at IS NULL AND status = 'active'),
		  (SELECT count(*) FROM roles WHERE deleted_at IS NULL AND status = 'active' AND is_assignable),
		  (SELECT count(*) FROM audit_logs WHERE created_at >= now() - interval '24 hours')
		FROM users
	`).Scan(&item.ActiveUsers, &item.AssignableRoles, &item.AuditEvents24H); err != nil {
		return domain.SystemOverviewSummary{}, err
	}
	item.Readiness = "ready"

	rows, err := r.db.Query(ctx, `
		SELECT al.id::text, al.actor_user_id::text, COALESCE(u.name, ''), COALESCE(u.email, ''),
		       al.action, al.resource_type, al.resource_id::text,
		       al.metadata, al.ip_address, al.user_agent, al.object_label, al.request_id, al.created_at
		FROM audit_logs al
		LEFT JOIN users u ON u.id = al.actor_user_id
		ORDER BY al.created_at DESC
		LIMIT 8
	`)
	if err != nil {
		return domain.SystemOverviewSummary{}, err
	}
	defer rows.Close()
	for rows.Next() {
		var event domain.AuditLog
		var metadata []byte
		if err := rows.Scan(
			&event.ID,
			&event.ActorUserID,
			&event.ActorName,
			&event.ActorEmail,
			&event.Action,
			&event.ResourceType,
			&event.ResourceID,
			&metadata,
			&event.IPAddress,
			&event.UserAgent,
			&event.ObjectLabel,
			&event.RequestID,
			&event.CreatedAt,
		); err != nil {
			return domain.SystemOverviewSummary{}, err
		}
		event.Metadata = decodeJSON(metadata)
		item.RecentAuditEvents = append(item.RecentAuditEvents, event)
	}
	return item, rows.Err()
}

type userScanner interface {
	Scan(dest ...any) error
}

func scanUser(row userScanner) (domain.User, error) {
	var item domain.User
	err := row.Scan(&item.ID, &item.Email, &item.Name, &item.PasswordHash, &item.Status, &item.LastLoginAt, &item.CreatedAt, &item.UpdatedAt, &item.DeletedAt)
	return item, mapNoRows(err)
}

func scanRole(row userScanner) (domain.Role, error) {
	var item domain.Role
	err := row.Scan(&item.ID, &item.Name, &item.DisplayName, &item.Description, &item.IsSystem, &item.IsAssignable, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.DeletedAt)
	return item, mapNoRows(err)
}

func scanFile(row userScanner) (domain.File, error) {
	var item domain.File
	err := row.Scan(&item.ID, &item.OwnerUserID, &item.StorageDisk, &item.StoragePath, &item.OriginalName, &item.MimeType, &item.SizeBytes, &item.Checksum, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.DeletedAt)
	return item, mapNoRows(err)
}

func mapNoRows(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

func collectStrings(rows pgx.Rows) ([]string, error) {
	defer rows.Close()
	out := []string{}
	for rows.Next() {
		var value string
		if err := rows.Scan(&value); err != nil {
			return nil, err
		}
		out = append(out, value)
	}
	return out, rows.Err()
}

func decodeJSON(raw []byte) any {
	if len(raw) == 0 {
		return nil
	}
	var value any
	if err := json.Unmarshal(raw, &value); err != nil {
		return fmt.Sprintf("%s", raw)
	}
	return value
}

func (r *PostgresRepository) AssignUserRole(ctx context.Context, userID string, roleID string) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO user_roles (user_id, role_id)
		VALUES ($1, $2)
		ON CONFLICT DO NOTHING
	`, userID, roleID)
	return err
}

func (r *PostgresRepository) Audit(
	ctx context.Context,
	actorUserID *string,
	action string,
	resourceType string,
	resourceID *string,
	objectLabel string,
	metadata any,
	ipAddress string,
	userAgent string,
	requestID string,
) error {
	raw, err := json.Marshal(metadata)
	if err != nil {
		return err
	}
	_, err = r.db.Exec(ctx, `
		INSERT INTO audit_logs (
		  actor_user_id, action, resource_type, resource_id, object_label,
		  metadata, ip_address, user_agent, request_id
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`, actorUserID, action, resourceType, resourceID, objectLabel, raw, ipAddress, userAgent, requestID)
	return err
}

func (r *PostgresRepository) BootstrapAdmin(ctx context.Context, email string, name string, passwordHash string) (domain.User, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return domain.User{}, err
	}
	defer func() {
		if err != nil {
			_ = tx.Rollback(ctx)
		}
	}()

	var existingCount int
	if err = tx.QueryRow(ctx, `SELECT count(*) FROM users WHERE deleted_at IS NULL`).Scan(&existingCount); err != nil {
		return domain.User{}, err
	}
	if existingCount > 0 {
		return domain.User{}, errors.New("bootstrap is only allowed when no users exist")
	}

	var user domain.User
	row := tx.QueryRow(ctx, `
		INSERT INTO users (email, name, password_hash, status)
		VALUES ($1, $2, $3, 'active')
		RETURNING id::text, email, name, password_hash, status, last_login_at, created_at, updated_at, deleted_at
	`, email, name, passwordHash)
	if err = row.Scan(&user.ID, &user.Email, &user.Name, &user.PasswordHash, &user.Status, &user.LastLoginAt, &user.CreatedAt, &user.UpdatedAt, &user.DeletedAt); err != nil {
		return domain.User{}, mapNoRows(err)
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO user_roles (user_id, role_id)
		SELECT $1, id FROM roles WHERE name = 'super_admin'
		ON CONFLICT DO NOTHING
	`, user.ID)
	if err != nil {
		return domain.User{}, err
	}
	if err = tx.Commit(ctx); err != nil {
		return domain.User{}, err
	}
	return user, nil
}

func IsNotFound(err error) bool {
	return errors.Is(err, ErrNotFound)
}
