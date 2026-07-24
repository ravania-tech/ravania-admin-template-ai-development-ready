export class RequestBodyTooLargeError extends Error {
  constructor() {
    super("Request body is too large.");
    this.name = "RequestBodyTooLargeError";
  }
}

export async function bufferRequestBody(request: Request, maxBytes: number) {
  if (request.method === "GET" || request.method === "HEAD") {
    return undefined;
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new RequestBodyTooLargeError();
  }

  const body = await request.arrayBuffer();
  if (body.byteLength > maxBytes) {
    throw new RequestBodyTooLargeError();
  }
  return body;
}
