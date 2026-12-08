import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore, useHasRole } from "../store/authStore";
import { LoadingScreen } from "../components/common/LoadingScreen";

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];

export function AdminRoute({ children }: { children: ReactNode }) {
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const isAdmin = useHasRole(...ADMIN_ROLES);

  if (isHydrating) return <LoadingScreen />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}
