"use client";

import { create } from "zustand";
import { ApiError, setSessionExpiredHandler } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { mapUser } from "@/lib/api/mappers";
import { clearQueryCache } from "@/lib/api/query";
import { clearTokens, hasSession, setTokens } from "@/lib/api/tokens";
import type { User } from "@/types";

type Status = "idle" | "loading" | "authenticated" | "anonymous";

interface AuthState {
  status: Status;
  user: User | null;
  /** Restores the session from stored tokens via GET /auth/me (refreshing if needed). */
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  /** Clears local auth state without calling the API (e.g. after password change). */
  clear: () => void;
  setUser: (user: User) => void;
}

let initPromise: Promise<void> | null = null;

export const useAuth = create<AuthState>()((set, get) => ({
  status: "idle",
  user: null,

  init: () => {
    if (get().status === "authenticated" || get().status === "anonymous") return Promise.resolve();
    if (!initPromise) {
      initPromise = (async () => {
        if (!hasSession()) {
          set({ status: "anonymous", user: null });
          return;
        }
        set({ status: "loading" });
        try {
          const me = await authApi.me();
          set({ status: "authenticated", user: mapUser(me) });
        } catch (e) {
          if (e instanceof ApiError && (e.status === 401 || e.status === 403)) clearTokens();
          set({ status: "anonymous", user: null });
        }
      })().finally(() => {
        initPromise = null;
      });
    }
    return initPromise;
  },

  login: async (email, password) => {
    const res = await authApi.login(email, password);
    setTokens(res.accessToken, res.refreshToken);
    clearQueryCache();
    const user = mapUser(res.user);
    set({ status: "authenticated", user });
    return user;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Session may already be invalid; local logout still proceeds.
    }
    get().clear();
  },

  clear: () => {
    clearTokens();
    clearQueryCache();
    set({ status: "anonymous", user: null });
  },

  setUser: (user) => set({ user }),
}));

setSessionExpiredHandler(() => {
  clearQueryCache();
  useAuth.setState({ status: "anonymous", user: null });
});

/** Email awaiting OTP verification / password reset; kept in sessionStorage between auth screens. */
const PENDING_KEY = "internsetu.pendingOtp";
export interface PendingOtp {
  purpose: "register" | "reset";
  email: string;
}
export function getPendingOtp(): PendingOtp | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.sessionStorage.getItem(PENDING_KEY) ?? "null") as PendingOtp | null;
  } catch {
    return null;
  }
}
export function setPendingOtp(p: PendingOtp | null) {
  if (typeof window === "undefined") return;
  if (p) window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(p));
  else window.sessionStorage.removeItem(PENDING_KEY);
}
