import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { parseServerEnv } from "@/config/env";
import {
  ACCESS_COOKIE,
  MUTATION_HEADER,
  MUTATION_HEADER_VALUE,
  REFRESH_COOKIE,
} from "@/lib/auth-constants";
import { createRefreshCoordinator } from "@/lib/server/refresh-coordinator";
import {
  bufferRequestBody,
  RequestBodyTooLargeError,
} from "@/lib/server/request-buffer";
import type {
  ApiError,
  ApiSuccess,
  AuthResult,
  AuthSession,
  AuthUser,
} from "@/types/api";

const serverEnv = parseServerEnv(process.env);
const ACCESS_MAX_AGE_SECONDS = 60 * 60;
const REFRESH_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

type ApiErrorResponse = {
  error: ApiError;
  meta?: Record<string, unknown>;
};

type RefreshOutcome =
  | { status: "success"; result: AuthResult }
  | { status: "invalid" }
  | { status: "unavailable" };

const demoUser: AuthUser = {
  id: "demo-super-admin",
  email: "demo@example.com",
  name: "Demo Administrator",
  status: "active",
  roles: ["super_admin"],
  permissions: ["*"],
};

function cookieSecure() {
  if (serverEnv.AUTH_COOKIE_SECURE != null) {
    return serverEnv.AUTH_COOKIE_SECURE === "true";
  }
  return serverEnv.NODE_ENV === "production";
}

export function authCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    maxAge,
    path: "/",
    sameSite: serverEnv.AUTH_COOKIE_SAME_SITE,
    secure: cookieSecure(),
  } as const;
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", authCookieOptions(0));
  response.cookies.set(REFRESH_COOKIE, "", authCookieOptions(0));
}

export function setAuthCookies(response: NextResponse, result: AuthResult) {
  response.cookies.set(
    ACCESS_COOKIE,
    result.access_token,
    authCookieOptions(ACCESS_MAX_AGE_SECONDS),
  );
  response.cookies.set(
    REFRESH_COOKIE,
    result.refresh_token,
    authCookieOptions(REFRESH_MAX_AGE_SECONDS),
  );
}

export function apiURL(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${serverEnv.API_INTERNAL_BASE_URL}${normalized}`;
}

export async function readAuthCookies() {
  const store = await cookies();
  return {
    accessToken: store.get(ACCESS_COOKIE)?.value,
    refreshToken: store.get(REFRESH_COOKIE)?.value,
  };
}

export function isDemoMode() {
  return serverEnv.DEMO_MODE === "true";
}

export function demoSessionResponse() {
  return NextResponse.json({
    data: { user: demoUser, demo: true },
  } satisfies ApiSuccess<AuthSession>);
}

export async function forwardJSON<T>(
  path: string,
  init: RequestInit = {},
  request?: NextRequest,
): Promise<{
  payload: ApiSuccess<T> | ApiErrorResponse | null;
  status: number;
}> {
  try {
    const response = await fetch(apiURL(path), {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
        ...(request ? browserContextHeaders(request) : {}),
      },
      signal: AbortSignal.timeout(serverEnv.API_INTERNAL_TIMEOUT_MS),
    });
    return {
      payload: await response.json().catch(() => null),
      status: response.status,
    };
  } catch {
    return { payload: null, status: 503 };
  }
}

export function jsonError(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message } } satisfies ApiErrorResponse,
    { status },
  );
}

async function refreshSessionOnce(
  refreshToken: string,
  context?: unknown,
): Promise<RefreshOutcome> {
  const { payload, status } = await forwardJSON<AuthResult>(
    "/auth/refresh",
    {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    },
    context as NextRequest | undefined,
  );
  if (status >= 200 && status < 300 && payload && "data" in payload) {
    return { status: "success", result: payload.data };
  }
  if (status === 401 || status === 403) {
    return { status: "invalid" };
  }
  return { status: "unavailable" };
}

const coordinateRefresh = createRefreshCoordinator(refreshSessionOnce);

export async function refreshSession(
  refreshToken?: string,
  request?: NextRequest,
) {
  if (!refreshToken) {
    return { status: "invalid" } satisfies RefreshOutcome;
  }
  return coordinateRefresh(refreshToken, request);
}

export async function authenticatedFetch(path: string, request: NextRequest) {
  if (isDemoMode()) {
    return jsonError(
      501,
      "demo_write_disabled",
      "This API call is unavailable in demo mode.",
    );
  }

  const { accessToken, refreshToken } = await readAuthCookies();
  if (!accessToken && !refreshToken) {
    return jsonError(401, "unauthorized", "Authentication is required.");
  }

  let body: ArrayBuffer | undefined;
  try {
    body = await bufferRequestBody(request, serverEnv.BFF_MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return jsonError(413, "request_too_large", error.message);
    }
    return jsonError(400, "bad_request", "Request body is invalid.");
  }

  let first: Response;
  try {
    first = accessToken
      ? await proxyToAPI(path, request, accessToken, body)
      : new Response(null, { status: 401 });
  } catch (error) {
    return upstreamError(error);
  }
  if (first.status !== 401) {
    return first;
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

  try {
    const retry = await proxyToAPI(
      path,
      request,
      refreshed.result.access_token,
      body,
    );
    const response = new NextResponse(retry.body, {
      headers: retry.headers,
      status: retry.status,
      statusText: retry.statusText,
    });
    setAuthCookies(response, refreshed.result);
    return response;
  } catch (error) {
    return upstreamError(error);
  }
}

async function proxyToAPI(
  path: string,
  request: NextRequest,
  accessToken: string,
  body?: ArrayBuffer,
) {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  headers.set("Accept", request.headers.get("accept") ?? "application/json");
  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set(
    "X-Request-ID",
    request.headers.get("x-request-id") ?? crypto.randomUUID(),
  );
  for (const [name, value] of Object.entries(browserContextHeaders(request))) {
    headers.set(name, value);
  }

  return fetch(apiURL(path), {
    body,
    headers,
    method: request.method,
    signal: AbortSignal.timeout(serverEnv.API_INTERNAL_TIMEOUT_MS),
  });
}

function browserContextHeaders(request: NextRequest) {
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIP = request.headers.get("x-real-ip")?.trim();
  return {
    "User-Agent":
      request.headers.get("user-agent")?.slice(0, 512) || "Unknown browser",
    ...(realIP || forwarded
      ? { "X-Forwarded-For": realIP || forwarded || "" }
      : {}),
  };
}

export function assertTrustedOrigin(request: NextRequest) {
  if (request.method === "GET" || request.method === "HEAD") {
    return null;
  }
  if (request.headers.get(MUTATION_HEADER) !== MUTATION_HEADER_VALUE) {
    return jsonError(403, "csrf_rejected", "Request verification failed.");
  }
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return jsonError(403, "forbidden_origin", "Request origin is not allowed.");
  }

  const origin = request.headers.get("origin");
  const allowedOrigins = new Set([request.nextUrl.origin]);
  if (serverEnv.APP_BASE_URL) {
    allowedOrigins.add(serverEnv.APP_BASE_URL);
  }
  if (origin && !allowedOrigins.has(origin)) {
    return jsonError(403, "forbidden_origin", "Request origin is not allowed.");
  }
  return null;
}

export function sessionResponse(result: AuthResult) {
  const response = NextResponse.json({
    data: { user: result.user },
  } satisfies ApiSuccess<AuthSession>);
  setAuthCookies(response, result);
  return response;
}

function upstreamError(error: unknown) {
  const timedOut = error instanceof Error && error.name === "TimeoutError";
  return jsonError(
    timedOut ? 504 : 502,
    timedOut ? "upstream_timeout" : "upstream_unavailable",
    timedOut
      ? "The API request timed out."
      : "The API is temporarily unavailable.",
  );
}
