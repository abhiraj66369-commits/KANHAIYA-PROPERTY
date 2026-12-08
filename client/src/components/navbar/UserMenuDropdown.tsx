import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Settings, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuthStore, useCurrentUser, useHasRole } from "../../store/authStore";
import { authApi } from "../../services/api/authApi";

export function UserMenuDropdown() {
  const [open, setOpen] = useState(false);
  const user = useCurrentUser();
  const isAdmin = useHasRole("ADMIN", "SUPER_ADMIN");
  const clearSession = useAuthStore((s) => s.clearSession);
  const navigate = useNavigate();

  if (!user) {
    return (
      <Link
        to="/login"
        className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
      >
        Login / Register
      </Link>
    );
  }

  async function handleLogout() {
    await authApi.logout();
    clearSession();
    setOpen(false);
    navigate("/");
  }

  const initial = user.fullName?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2 hover:bg-surface-50"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
          {initial}
        </span>
        <span className="hidden text-sm font-medium text-ink-900 sm:block">{user.fullName}</span>
        <ChevronDown className="h-4 w-4 text-ink-600" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 w-64 rounded-xl border border-border-200 bg-surface-0 py-2 shadow-card-hover">
          <div className="border-b border-border-200 px-4 py-3">
            <p className="font-semibold text-ink-900">{user.fullName}</p>
            <p className="truncate text-sm text-ink-600">{user.email}</p>
            <span className="badge-review mt-1 inline-flex capitalize">{user.role?.toLowerCase() ?? "user"}</span>
          </div>
          <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-surface-50" onClick={() => setOpen(false)}>
            <UserIcon className="h-4 w-4" aria-hidden="true" /> My Profile
          </Link>
          <Link to="/dashboard/applications" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-surface-50" onClick={() => setOpen(false)}>
            <Settings className="h-4 w-4" aria-hidden="true" /> My Applications
          </Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-surface-50" onClick={() => setOpen(false)}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Admin Panel
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-danger-600 hover:bg-danger-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
