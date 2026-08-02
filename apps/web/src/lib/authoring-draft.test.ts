import { describe, expect, it } from "vitest";

import {
  AUTHORING_DRAFT_TTL_MS,
  authoringDraftKey,
  clearAuthoringDraftsForUser,
  readAuthoringDraft,
  writeAuthoringDraft,
} from "@/lib/authoring-draft";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key(index: number) {
      return [...values.keys()][index] ?? null;
    },
    getItem(key: string) {
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    },
  };
}

describe("authoring drafts", () => {
  it("scopes drafts by user, resource, mode, and entity", () => {
    expect(
      authoringDraftKey("user-1", "records", "edit", "record-1"),
    ).toContain(":user-1:records:edit:record-1");
  });

  it("detects stale and expired drafts", () => {
    const storage = memoryStorage();
    writeAuthoringDraft(storage, "draft", { name: "A" }, 3, 100);
    expect(readAuthoringDraft(storage, "draft", 4, 101).status).toBe("stale");
    expect(
      readAuthoringDraft(storage, "draft", 3, 100 + AUTHORING_DRAFT_TTL_MS)
        .status,
    ).toBe("expired");
    expect(storage.getItem("draft")).toBeNull();
  });

  it("clears only the signed-out user's drafts", () => {
    const storage = memoryStorage();
    storage.setItem(authoringDraftKey("user-1", "records", "create"), "{}");
    const retained = authoringDraftKey("user-2", "records", "create");
    storage.setItem(retained, "{}");
    clearAuthoringDraftsForUser(storage, "user-1");
    expect(storage.length).toBe(1);
    expect(storage.getItem(retained)).toBe("{}");
  });
});
