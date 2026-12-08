import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errorHandler.js";

/**
 * Usage: router.get("/admin/users", requireAuth, requirePermission("user:manage"), handler)
 * Checks against req.user.permissions, populated at login from Role.permissions.
 */
export function requirePermission(...requiredCodes: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError("Authentication required", 401);

    const hasAll = requiredCodes.every((code) => req.user!.permissions.includes(code));
    if (!hasAll) {
      throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
  };
}

/** Usage: requireRole("ADMIN", "SUPER_ADMIN") — for coarse role gates like the whole /admin router. */
export function requireRole(...roleNames: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError("Authentication required", 401);
    if (!roleNames.includes(req.user.roleName)) {
      throw new AppError("You do not have access to this resource", 403);
    }
    next();
  };
}
