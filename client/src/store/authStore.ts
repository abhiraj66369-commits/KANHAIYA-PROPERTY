import { create } from "zustand";
import type { AuthUser } from "../services/api/authApi";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isHydrating: boolean; // true while the app checks for an existing session on load
  setSession: (user: AuthUser, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  clearSession: () => void;
  setHydrating: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isHydrating: true,
  setSession: (user, accessToken) => set({ user, accessToken }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearSession: () => set({ user: null, accessToken: null }),
  setHydrating: (value) => set({ isHydrating: value }),
}));

/** Convenience selectors — components subscribe only to what they need. */
export const useCurrentUser = () => useAuthStore((s) => s.user);
export const useIsAuthenticated = () => useAuthStore((s) => Boolean(s.user));
export const useHasPermission = (code: string) =>
  useAuthStore((s) => s.user?.permissions.includes(code) ?? false);
export const useHasRole = (...roles: string[]) =>
  useAuthStore((s) => (s.user ? roles.includes(s.user.role) : false));
