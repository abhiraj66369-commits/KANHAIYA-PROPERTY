import { useEffect } from "react";
import { apiClient } from "../services/api/apiClient";
import { authApi } from "../services/api/authApi";
import { useAuthStore } from "../store/authStore";

export function useAuthBootstrap() {
  const setSession = useAuthStore((s) => s.setSession);
  const setHydrating = useAuthStore((s) => s.setHydrating);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const refreshRes = await apiClient.post<{ data: { accessToken: string } }>("/auth/refresh");
        const accessToken = refreshRes.data.data.accessToken;
        useAuthStore.getState().setAccessToken(accessToken);
        const user = await authApi.me();
        if (!cancelled) setSession(user, accessToken);
      } catch {
        // No valid session cookie — user is a guest. This is expected, not an error.
      } finally {
        if (!cancelled) setHydrating(false);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [setSession, setHydrating]);
}
