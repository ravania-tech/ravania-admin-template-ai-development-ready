import { describe, expect, it } from "vitest";

import {
  bufferRequestBody,
  RequestBodyTooLargeError,
} from "@/lib/server/request-buffer";

describe("bufferRequestBody", () => {
  it("preserves a mutation body for retry", async () => {
    const request = new Request("http://localhost/resource", {
      method: "POST",
      body: JSON.stringify({ value: 1 }),
    });
    const body = await bufferRequestBody(request, 1024);
    expect(new TextDecoder().decode(body)).toBe('{"value":1}');
  });

  it("rejects an oversized body", async () => {
    const request = new Request("http://localhost/resource", {
      method: "POST",
      body: "oversized",
    });
    await expect(bufferRequestBody(request, 4)).rejects.toBeInstanceOf(
      RequestBodyTooLargeError,
    );
  });
});
