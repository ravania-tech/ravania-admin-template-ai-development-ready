"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { currentSession } from "@/services/auth-service";
import { ensureDemoFixtures } from "@/lib/demo-store";
import type { AuthSession, AuthUser } from "@/types/api";

type AuthSessionContextValue = {
  user: AuthUser | null;
  demo: boolean;
  loading: boolean;
  saveSession: (session: AuthSession) => void;
  clearSession: () => void;
  refreshSession: () => Promise<void>;
  can: (permission?: string) => boolean;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<AuthSession | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const nextSession = await currentSession();
      setSession(nextSession);
      if (nextSession.demo) {
        ensureDemoFixtures();
      }
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    currentSession()
      .then((nextSession) => {
        if (!active) {
          return;
        }
        setSession(nextSession);
        if (nextSession.demo) {
          ensureDemoFixtures();
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const saveSession = useCallback((nextSession: AuthSession) => {
    setSession(nextSession);
    setLoading(false);
  }, []);

  const clearSession = useCallback(() => {
    setSession(null);
    setLoading(false);
  }, []);

  const value = useMemo<AuthSessionContextValue>(() => {
    const permissions = new Set(session?.user.permissions ?? []);
    const roles = new Set(session?.user.roles ?? []);
    return {
      user: session?.user ?? null,
      demo: session?.demo ?? false,
      loading,
      saveSession,
      clearSession,
      refreshSession,
      can: (permission) =>
        !permission ||
        permissions.has("*") ||
        roles.has("super_admin") ||
        permissions.has(permission),
    };
  }, [clearSession, loading, refreshSession, saveSession, session]);

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  const value = useContext(AuthSessionContext);
  if (!value) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider.");
  }
  return value;
}
