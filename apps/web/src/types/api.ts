export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export type ApiValidationIssue = {
  field: string;
  code: string;
  message: string;
};

export type ApiErrorDetails = {
  issues?: ApiValidationIssue[];
  retryable?: boolean;
  retry_after_seconds?: number;
  [key: string]: unknown;
};

export type ApiSuccess<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type ListResult<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  status: string;
  roles?: string[];
  permissions?: string[];
};

export type AuthResult = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  access_expires_at?: string;
  refresh_expires_at?: string;
  user: AuthUser;
};

export type AuthSession = {
  user: AuthUser;
  demo?: boolean;
};

export type User = {
  id: string;
  email: string;
  name: string;
  status: string;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
};

export type Role = {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  is_system: boolean;
  is_assignable: boolean;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Permission = {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  created_at: string;
  updated_at: string;
};

export type AppSetting = {
  id: string;
  key: string;
  value: unknown;
  description?: string;
  is_public: boolean;
  value_type: "string" | "number" | "boolean" | "object" | "array";
  is_secret: boolean;
  version: number;
  created_at: string;
  updated_at: string;
};

export type AuditLog = {
  id: string;
  actor_user_id?: string;
  actor_name?: string;
  actor_email?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  object_label?: string;
  request_id?: string;
  metadata?: unknown;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
};

export type Session = {
  id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  last_used_at?: string;
  expires_at: string;
};

export type SystemOverviewSummary = {
  active_users: number;
  assignable_roles: number;
  audit_events_24h: number;
  readiness: string;
  recent_audit_events: AuditLog[];
};

export type ProvisionedUser = {
  user: User;
  temporary_password: string;
};
