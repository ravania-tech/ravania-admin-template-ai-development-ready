import { type NextRequest } from "next/server";

import {
  assertTrustedOrigin,
  clearAuthCookies,
  demoSessionResponse,
  isDemoMode,
  jsonError,
  readAuthCookies,
  refreshSession,
  sessionResponse,
} from "@/lib/server-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const originError = assertTrustedOrigin(request);
  if (originError) {
    return originError;
  }
  if (isDemoMode()) {
    return demoSessionResponse();
  }

  const { refreshToken } = await readAuthCookies();
  const outcome = await refreshSession(refreshToken, request);
  if (outcome.status === "invalid") {
    const response = jsonError(
      401,
      "invalid_refresh_token",
      "Refresh token is invalid.",
    );
    clearAuthCookies(response);
    return response;
  }
  if (outcome.status === "unavailable") {
    return jsonError(
      503,
      "auth_service_unavailable",
      "Authentication service is temporarily unavailable.",
    );
  }
  return sessionResponse(outcome.result);
}
