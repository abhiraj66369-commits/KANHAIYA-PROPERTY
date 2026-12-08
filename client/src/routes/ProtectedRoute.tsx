import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore, useIsAuthenticated } from "../store/authStore";
import { LoadingScreen } from "../components/common/LoadingScreen";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();

  if (isHydrating) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;

  return <>{children}</>;
}
