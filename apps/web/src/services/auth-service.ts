import { MUTATION_HEADER, MUTATION_HEADER_VALUE } from "@/lib/auth-constants";
import type { AuthSession } from "@/types/api";

export function login(email: string, password: string) {
  return fetchAuth("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function currentSession() {
  return fetchAuth("/api/auth/me");
}

export async function logout() {
  const response = await fetch("/api/auth/logout", {
    headers: { [MUTATION_HEADER]: MUTATION_HEADER_VALUE },
    method: "POST",
  });
  if (!response.ok && response.status !== 204) {
    throw new Error(`Sign out failed with ${response.status}`);
  }
}

async function fetchAuth(path: string, init: RequestInit = {}) {
  const method = init.method?.toUpperCase() ?? "GET";
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(method === "GET" || method === "HEAD"
        ? {}
        : { [MUTATION_HEADER]: MUTATION_HEADER_VALUE }),
      ...(init.headers ?? {}),
    },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message ?? `Request failed with ${response.status}`,
    );
  }
  return (payload as { data: AuthSession }).data;
}
