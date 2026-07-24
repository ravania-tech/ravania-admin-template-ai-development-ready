-- +goose Up
ALTER TABLE refresh_tokens
  ADD COLUMN last_used_at timestamptz,
  ADD COLUMN revoked_reason text NOT NULL DEFAULT '';

CREATE INDEX idx_refresh_tokens_active_user
  ON refresh_tokens(user_id, created_at DESC)
  WHERE revoked_at IS NULL;

ALTER TABLE roles
  ADD COLUMN is_assignable boolean NOT NULL DEFAULT true;

ALTER TABLE app_settings
  ADD COLUMN value_type text NOT NULL DEFAULT 'object',
  ADD COLUMN is_secret boolean NOT NULL DEFAULT false,
  ADD COLUMN version integer NOT NULL DEFAULT 1,
  ADD CONSTRAINT app_settings_value_type_check
    CHECK (value_type IN ('string', 'number', 'boolean', 'object', 'array'));

ALTER TABLE audit_logs
  ADD COLUMN object_label text NOT NULL DEFAULT '',
  ADD COLUMN request_id text NOT NULL DEFAULT '';

CREATE INDEX idx_audit_logs_request_id
  ON audit_logs(request_id)
  WHERE request_id <> '';

INSERT INTO permissions (name, resource, action, description)
VALUES
  ('users.roles.update', 'users', 'roles.update', 'Assign roles to users'),
  ('roles.permissions.update', 'roles', 'permissions.update', 'Manage role permissions'),
  ('sessions.read', 'sessions', 'read', 'View own active sessions'),
  ('sessions.revoke', 'sessions', 'revoke', 'Revoke own active sessions'),
  ('profile.password.update', 'profile', 'password.update', 'Change own password'),
  ('ui_kit.read', 'ui_kit', 'read', 'View the internal UI kit')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.name IN (
  'users.roles.update',
  'roles.permissions.update',
  'sessions.read',
  'sessions.revoke',
  'profile.password.update',
  'ui_kit.read'
)
WHERE r.name = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.name IN (
  'sessions.read',
  'sessions.revoke',
  'profile.password.update'
)
WHERE r.name IN ('admin', 'viewer')
ON CONFLICT DO NOTHING;

-- +goose Down
DELETE FROM role_permissions
WHERE permission_id IN (
  SELECT id
  FROM permissions
  WHERE name IN (
    'users.roles.update',
    'roles.permissions.update',
    'sessions.read',
    'sessions.revoke',
    'profile.password.update',
    'ui_kit.read'
  )
);

DELETE FROM permissions
WHERE name IN (
  'users.roles.update',
  'roles.permissions.update',
  'sessions.read',
  'sessions.revoke',
  'profile.password.update',
  'ui_kit.read'
);

DROP INDEX IF EXISTS idx_audit_logs_request_id;
ALTER TABLE audit_logs
  DROP COLUMN request_id,
  DROP COLUMN object_label;

ALTER TABLE app_settings
  DROP CONSTRAINT app_settings_value_type_check,
  DROP COLUMN version,
  DROP COLUMN is_secret,
  DROP COLUMN value_type;

ALTER TABLE roles
  DROP COLUMN is_assignable;

DROP INDEX IF EXISTS idx_refresh_tokens_active_user;
ALTER TABLE refresh_tokens
  DROP COLUMN revoked_reason,
  DROP COLUMN last_used_at;
