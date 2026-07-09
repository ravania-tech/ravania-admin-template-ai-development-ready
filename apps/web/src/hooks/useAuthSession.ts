"use client";

import { useCallback, useState } from "react";

import type { AuthResult, AuthUser } from "@/types/api";

const ACCESS_TOKEN_KEY = "admin_system.access_token";
const REFRESH_TOKEN_KEY = "admin_system.refresh_token";
const USER_KEY = "admin_system.user";

export function useAuthSession() {
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }
    const stored = window.localStorage.getItem(USER_KEY);
    if (!stored) {
      return null;
    }
    try {
      return JSON.parse(stored) as AuthUser;
    } catch {
      window.localStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const saveSession = useCallback((result: AuthResult) => {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, result.access_token);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, result.refresh_token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
  }, []);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return { user, saveSession, clearSession };
}
