"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  authoringDraftKey,
  readAuthoringDraft,
  removeAuthoringDraft,
  writeAuthoringDraft,
  type AuthoringDraftEnvelope,
} from "@/lib/authoring-draft";

export function useAuthoringDraft<T>({
  userID,
  resource,
  mode,
  entityID,
  baseVersion,
  value,
  dirty,
  ready,
  onRestore,
}: {
  userID?: string;
  resource: string;
  mode: string;
  entityID?: string;
  baseVersion: number | null;
  value: T;
  dirty: boolean;
  ready: boolean;
  onRestore: (value: T) => void;
}) {
  const key = useMemo(
    () => (userID ? authoringDraftKey(userID, resource, mode, entityID) : ""),
    [entityID, mode, resource, userID],
  );
  const [candidate, setCandidate] = useState<AuthoringDraftEnvelope<T> | null>(
    null,
  );
  const [stale, setStale] = useState(false);
  const [checkedKey, setCheckedKey] = useState("");

  useEffect(() => {
    if (!ready || !key || checkedKey === key) return;
    const timer = window.setTimeout(() => {
      const result = readAuthoringDraft<T>(
        window.localStorage,
        key,
        baseVersion,
      );
      setCandidate(
        result.status === "available" || result.status === "stale"
          ? result.draft
          : null,
      );
      setStale(result.status === "stale");
      setCheckedKey(key);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [baseVersion, checkedKey, key, ready]);

  useEffect(() => {
    if (!ready || !key || !dirty || checkedKey !== key || candidate) return;
    const timer = window.setTimeout(() => {
      writeAuthoringDraft(window.localStorage, key, value, baseVersion);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [baseVersion, candidate, checkedKey, dirty, key, ready, value]);

  const discard = useCallback(() => {
    if (key) removeAuthoringDraft(window.localStorage, key);
    setCandidate(null);
    setStale(false);
  }, [key]);

  const restore = useCallback(() => {
    if (!candidate || stale) return;
    onRestore(candidate.value);
    setCandidate(null);
  }, [candidate, onRestore, stale]);

  return { candidate, stale, restore, discard, clear: discard };
}
