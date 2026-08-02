import { describe, expect, it } from "vitest";

import { isSameDocumentHashNavigation } from "@/hooks/useUnsavedChangesGuard";

describe("unsaved changes navigation", () => {
  it("allows section navigation without treating it as a page exit", () => {
    expect(
      isSameDocumentHashNavigation(
        "https://example.test/records/1#basics",
        "https://example.test/records/1#access",
      ),
    ).toBe(true);
    expect(
      isSameDocumentHashNavigation(
        "https://example.test/records/1",
        "https://example.test/records/2",
      ),
    ).toBe(false);
  });
});
