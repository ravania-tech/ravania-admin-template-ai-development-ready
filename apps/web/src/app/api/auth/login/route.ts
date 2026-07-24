import { NextResponse, type NextRequest } from "next/server";

import {
  assertTrustedOrigin,
  demoSessionResponse,
  forwardJSON,
  isDemoMode,
  jsonError,
  sessionResponse,
} from "@/lib/server-auth";
import type { AuthResult } from "@/types/api";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const originError = assertTrustedOrigin(request);
  if (originError) {
    return originError;
  }
  if (isDemoMode()) {
    return demoSessionResponse();
  }

  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body.email !== "string" ||
    typeof body.password !== "string"
  ) {
    return jsonError(400, "bad_request", "Email and password are required.");
  }

  const { payload, status } = await forwardJSON<AuthResult>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email: body.email, password: body.password }),
    },
    request,
  );
  if (status < 200 || status >= 300 || !payload || !("data" in payload)) {
    return NextResponse.json(
      payload ?? {
        error: {
          code: "auth_service_unavailable",
          message: "Authentication service is unavailable.",
        },
      },
      { status },
    );
  }
  return sessionResponse(payload.data);
}
