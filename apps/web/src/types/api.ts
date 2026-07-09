export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export type ApiSuccess<T> = {
  data: T;
  meta?: Record<string, unknown>;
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
  user: AuthUser;
};
