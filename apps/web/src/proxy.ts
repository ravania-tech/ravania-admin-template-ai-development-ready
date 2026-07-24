import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth-constants";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const demoMode =
    process.env.DEMO_MODE === "true" && process.env.NODE_ENV !== "production";
  const hasPersistedSession =
    request.cookies.has(ACCESS_COOKIE) || request.cookies.has(REFRESH_COOKIE);
  const hasSession = demoMode || hasPersistedSession;

  if (pathname === "/login") {
    return hasPersistedSession
      ? NextResponse.redirect(new URL("/dashboard", request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const loginURL = new URL("/login", request.url);
    loginURL.searchParams.set("next", pathname);
    return NextResponse.redirect(loginURL);
  }

  if (
    pathname.startsWith("/design-system") &&
    process.env.NODE_ENV === "production" &&
    process.env.DESIGN_SYSTEM_ENABLED !== "true"
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
