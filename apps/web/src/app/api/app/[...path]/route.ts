import { type NextRequest } from "next/server";

import { assertTrustedOrigin, authenticatedFetch } from "@/lib/server-auth";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxy(request: NextRequest, context: RouteContext) {
  const originError = assertTrustedOrigin(request);
  if (originError) {
    return originError;
  }
  const { path } = await context.params;
  return authenticatedFetch(
    `/${path.join("/")}${request.nextUrl.search}`,
    request,
  );
}

export function GET(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}

export function POST(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}

export function PUT(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}

export function DELETE(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
