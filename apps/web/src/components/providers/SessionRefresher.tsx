"use client";

import { useEffect } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";
import { MUTATION_HEADER, MUTATION_HEADER_VALUE } from "@/lib/auth-constants";

export const SESSION_REFRESH_INTERVAL_MS = 45 * 60 * 1000;

export function shouldRefreshSession(lastRefreshAt: number, now = Date.now()) {
  return now - lastRefreshAt >= SESSION_REFRESH_INTERVAL_MS;
}

export function SessionRefresher() {
  const { user, demo } = useAuthSession();

  useEffect(() => {
    if (!user || demo) return;

    let lastRefreshAt = Date.now();
    const refresh = async () => {
      try {
        const response = await fetch("/api/auth/refresh", {
          headers: { [MUTATION_HEADER]: MUTATION_HEADER_VALUE },
          method: "POST",
        });
        if (response.ok) lastRefreshAt = Date.now();
      } catch {
        // Transient failures are handled by the existing lazy BFF refresh path.
      }
    };
    const timer = window.setInterval(
      () => void refresh(),
      SESSION_REFRESH_INTERVAL_MS,
    );
    const onVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        shouldRefreshSession(lastRefreshAt)
      ) {
        void refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [demo, user]);

  return null;
}
