-- +goose Up
INSERT INTO permissions (name, resource, action, description)
VALUES
  ('dashboard.read', 'dashboard', 'read', 'View dashboard'),
  ('profile.read', 'profile', 'read', 'View own profile'),
  ('profile.update', 'profile', 'update', 'Update own profile'),
  ('users.read', 'users', 'read', 'View users'),
  ('users.create', 'users', 'create', 'Create users'),
  ('users.update', 'users', 'update', 'Update users'),
  ('users.delete', 'users', 'delete', 'Delete users'),
  ('roles.read', 'roles', 'read', 'View roles'),
  ('roles.create', 'roles', 'create', 'Create roles'),
  ('roles.update', 'roles', 'update', 'Update roles'),
  ('roles.delete', 'roles', 'delete', 'Delete roles'),
  ('permissions.read', 'permissions', 'read', 'View permissions'),
  ('settings.read', 'settings', 'read', 'View settings'),
  ('settings.update', 'settings', 'update', 'Update settings'),
  ('audit_logs.read', 'audit_logs', 'read', 'View audit logs'),
  ('files.read', 'files', 'read', 'View file metadata'),
  ('files.create', 'files', 'create', 'Create file metadata'),
  ('files.update', 'files', 'update', 'Update file metadata'),
  ('files.delete', 'files', 'delete', 'Delete file metadata')
ON CONFLICT (name) DO NOTHING;

INSERT INTO roles (name, display_name, description, is_system, status)
VALUES
  ('super_admin', 'Super Admin', 'Full application access.', true, 'active'),
  ('admin', 'Admin', 'General admin access for internal operations.', true, 'active'),
  ('viewer', 'Viewer', 'Read-only internal access.', true, 'active')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.name IN (
  'dashboard.read',
  'profile.read',
  'profile.update',
  'users.read',
  'users.create',
  'users.update',
  'roles.read',
  'permissions.read',
  'settings.read',
  'settings.update',
  'audit_logs.read',
  'files.read',
  'files.create',
  'files.update'
)
WHERE r.name = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.name IN (
  'dashboard.read',
  'profile.read',
  'users.read',
  'roles.read',
  'permissions.read',
  'settings.read',
  'files.read'
)
WHERE r.name = 'viewer'
ON CONFLICT DO NOTHING;

-- +goose Down
DELETE FROM role_permissions
WHERE role_id IN (SELECT id FROM roles WHERE name IN ('super_admin', 'admin', 'viewer'));

DELETE FROM roles
WHERE name IN ('super_admin', 'admin', 'viewer');

DELETE FROM permissions
WHERE name IN (
  'dashboard.read',
  'profile.read',
  'profile.update',
  'users.read',
  'users.create',
  'users.update',
  'users.delete',
  'roles.read',
  'roles.create',
  'roles.update',
  'roles.delete',
  'permissions.read',
  'settings.read',
  'settings.update',
  'audit_logs.read',
  'files.read',
  'files.create',
  'files.update',
  'files.delete'
);
