import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ClipboardList, LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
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
        className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700 sm:text-sm"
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
        className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1 pl-1.5 pr-2.5 transition hover:border-slate-300 hover:bg-slate-100"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
          {initial}
        </span>
        <span className="hidden max-w-[130px] truncate whitespace-nowrap text-xs font-semibold text-slate-800 sm:block">
          {user.fullName}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 w-64 pt-1.5">
          <div className="rounded-2xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-900/10">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="truncate font-semibold text-slate-900">{user.fullName}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <span className="mt-1.5 inline-flex rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-primary-700">
                {user.role?.toLowerCase().replace("_", " ") ?? "user"}
              </span>
            </div>
            <Link
              to="/profile"
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => setOpen(false)}
            >
              <UserIcon className="h-4 w-4 text-slate-500" aria-hidden="true" /> My Profile
            </Link>
            <Link
              to="/e-services/track-application"
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => setOpen(false)}
            >
              <ClipboardList className="h-4 w-4 text-slate-500" aria-hidden="true" /> My Applications
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                <ShieldCheck className="h-4 w-4 text-primary-600" aria-hidden="true" /> Admin Panel
              </Link>
            )}
            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
