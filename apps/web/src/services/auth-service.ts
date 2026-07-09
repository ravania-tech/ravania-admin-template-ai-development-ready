import { apiClient } from "@/services/api-client";
import type { AuthResult } from "@/types/api";

export function login(email: string, password: string) {
  return apiClient<AuthResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
