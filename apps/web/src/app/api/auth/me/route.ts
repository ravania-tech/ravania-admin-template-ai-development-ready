import { NextResponse, type NextRequest } from "next/server";

import {
  clearAuthCookies,
  demoSessionResponse,
  forwardJSON,
  isDemoMode,
  jsonError,
  readAuthCookies,
  refreshSession,
  setAuthCookies,
} from "@/lib/server-auth";
import type { ApiSuccess, AuthSession, AuthUser } from "@/types/api";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (isDemoMode()) {
    return demoSessionResponse();
  }
  const { accessToken, refreshToken } = await readAuthCookies();
  if (!accessToken && !refreshToken) {
    return jsonError(401, "unauthorized", "Authentication is required.");
  }

  if (accessToken) {
    const { payload, status } = await forwardJSON<AuthUser>(
      "/auth/me",
      { headers: { Authorization: `Bearer ${accessToken}` } },
      request,
    );
    if (status >= 200 && status < 300 && payload && "data" in payload) {
      return NextResponse.json({
        data: { user: payload.data },
      } satisfies ApiSuccess<AuthSession>);
    }
  }

  const refreshed = await refreshSession(refreshToken, request);
  if (refreshed.status === "invalid") {
    const response = jsonError(
      401,
      "unauthorized",
      "Authentication is required.",
    );
    clearAuthCookies(response);
    return response;
  }
  if (refreshed.status === "unavailable") {
    return jsonError(
      503,
      "auth_service_unavailable",
      "Authentication service is temporarily unavailable.",
    );
  }
  const response = NextResponse.json({
    data: { user: refreshed.result.user },
  } satisfies ApiSuccess<AuthSession>);
  setAuthCookies(response, refreshed.result);
  return response;
}
