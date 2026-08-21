import type { ApiErrorDetails, ApiSuccess } from "@/types/api";
import { MUTATION_HEADER, MUTATION_HEADER_VALUE } from "@/lib/auth-constants";

const API_BASE_URL = "/api/app";

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
    readonly details?: ApiErrorDetails,
    readonly requestId?: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiClient<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method?.toUpperCase() ?? "GET";
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (method !== "GET" && method !== "HEAD") {
    headers.set(MUTATION_HEADER, MUTATION_HEADER_VALUE);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiClientError(
      payload?.error?.message ?? `Request failed with ${response.status}`,
      payload?.error?.code ?? "request_failed",
      response.status,
      payload?.error?.details as ApiErrorDetails | undefined,
      payload?.meta?.request_id,
    );
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (payload as ApiSuccess<T>).data;
}
