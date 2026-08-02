export const AUTHORING_DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type AuthoringDraftEnvelope<T> = {
  savedAt: number;
  expiresAt: number;
  baseVersion: number | null;
  value: T;
};

export type AuthoringDraftReadResult<T> =
  | { status: "missing" }
  | { status: "expired" }
  | { status: "stale"; draft: AuthoringDraftEnvelope<T> }
  | { status: "available"; draft: AuthoringDraftEnvelope<T> };

function draftPrefix() {
  return `${process.env.NEXT_PUBLIC_STORAGE_NAMESPACE ?? "admin-workspace"}:authoring:v1`;
}

export function authoringDraftKey(
  userID: string,
  resource: string,
  mode: string,
  entityID = "new",
) {
  return [draftPrefix(), userID, resource, mode, entityID].join(":");
}

export function writeAuthoringDraft<T>(
  storage: Pick<Storage, "setItem">,
  key: string,
  value: T,
  baseVersion: number | null,
  now = Date.now(),
) {
  const envelope: AuthoringDraftEnvelope<T> = {
    savedAt: now,
    expiresAt: now + AUTHORING_DRAFT_TTL_MS,
    baseVersion,
    value,
  };
  storage.setItem(key, JSON.stringify(envelope));
  return envelope;
}

export function readAuthoringDraft<T>(
  storage: Pick<Storage, "getItem" | "removeItem">,
  key: string,
  baseVersion: number | null,
  now = Date.now(),
): AuthoringDraftReadResult<T> {
  const raw = storage.getItem(key);
  if (!raw) return { status: "missing" };
  try {
    const draft = JSON.parse(raw) as AuthoringDraftEnvelope<T>;
    if (
      typeof draft.savedAt !== "number" ||
      typeof draft.expiresAt !== "number" ||
      !("value" in draft)
    ) {
      storage.removeItem(key);
      return { status: "missing" };
    }
    if (draft.expiresAt <= now) {
      storage.removeItem(key);
      return { status: "expired" };
    }
    if (draft.baseVersion !== baseVersion) return { status: "stale", draft };
    return { status: "available", draft };
  } catch {
    storage.removeItem(key);
    return { status: "missing" };
  }
}

export function removeAuthoringDraft(
  storage: Pick<Storage, "removeItem">,
  key: string,
) {
  storage.removeItem(key);
}

export function clearAuthoringDraftsForUser(
  storage: Pick<Storage, "length" | "key" | "removeItem">,
  userID: string,
) {
  const prefix = `${draftPrefix()}:${userID}:`;
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key?.startsWith(prefix)) keys.push(key);
  }
  keys.forEach((key) => storage.removeItem(key));
}
