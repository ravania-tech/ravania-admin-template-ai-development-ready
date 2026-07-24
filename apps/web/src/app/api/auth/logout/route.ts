import { NextResponse, type NextRequest } from "next/server";

import {
  assertTrustedOrigin,
  clearAuthCookies,
  forwardJSON,
  isDemoMode,
  readAuthCookies,
} from "@/lib/server-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const originError = assertTrustedOrigin(request);
  if (originError) {
    return originError;
  }

  if (!isDemoMode()) {
    const { refreshToken } = await readAuthCookies();
    if (refreshToken) {
      await forwardJSON(
        "/auth/logout",
        {
          method: "POST",
          body: JSON.stringify({ refresh_token: refreshToken }),
        },
        request,
      ).catch(() => null);
    }
  }

  const response = new NextResponse(null, { status: 204 });
  clearAuthCookies(response);
  return response;
}
