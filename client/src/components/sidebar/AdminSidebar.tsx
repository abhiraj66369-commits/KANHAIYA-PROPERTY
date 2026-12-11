import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Building2,
  ClipboardList,
  FileCheck,
  LayoutGrid,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Newspaper,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuthStore, useCurrentUser } from "../../store/authStore";
import { authApi } from "../../services/api/authApi";
import { BRANDING } from "../../constants/branding";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/admin/users", label: "User Management", icon: Users },
  { to: "/admin/properties", label: "Property Management", icon: Building2 },
  { to: "/admin/documents", label: "Document Verification", icon: FileCheck },
  { to: "/admin/blog", label: "Blog Management", icon: Newspaper },
  { to: "/admin/enquiries", label: "Enquiries & CMS", icon: ClipboardList },
  { to: "/admin/land-records", label: "Land Records", icon: Map },
  { to: "/admin/ai-chat-logs", label: "AI Chat Logs", icon: MessageSquare },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: Activity },
];

export function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useCurrentUser();
  const clearSession = useAuthStore((s) => s.clearSession);
  const navigate = useNavigate();

  async function handleLogout() {
    await authApi.logout();
    clearSession();
    navigate("/");
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-border-200 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <img
            src={BRANDING.logoUrl}
            alt="KANHAIYA Logo"
            className="h-10 w-10 rounded-xl border border-slate-200 bg-white object-contain p-0.5 shadow-sm"
          />
          <div className="leading-tight">
            <p className="text-base font-bold text-slate-900">{BRANDING.portalName}</p>
            <p className="text-[10px] font-semibold tracking-wide text-primary-600">ADMIN PANEL</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="text-ink-600 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center gap-3 border-b border-border-200 px-6 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
          {user?.fullName?.charAt(0)?.toUpperCase() ?? "?"}
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-900">{user?.fullName}</p>
          <p className="text-xs font-medium text-primary-600">
            {user?.role === "SUPER_ADMIN" ? "Super Administrator" : "Administrator"}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-4" aria-label="Admin navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive ? "bg-primary-50 text-primary-700" : "text-ink-600 hover:bg-surface-50"
              }`
            }
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-border-200 px-4 py-4">
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-600 hover:bg-surface-50"
        >
          <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
          Back to Portal
        </NavLink>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger-600 hover:bg-danger-50"
        >
          <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open admin menu"
        className="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-lg border border-border-200 bg-surface-0 shadow-card lg:hidden"
      >
        <Menu className="h-5 w-5 text-ink-700" aria-hidden="true" />
      </button>

      {/* Mobile off-canvas overlay + drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="relative flex h-full w-[280px] flex-col bg-surface-0">{sidebarContent}</aside>
        </div>
      )}

      {/* Desktop fixed sidebar */}
      <aside className="hidden h-screen w-[280px] shrink-0 flex-col border-r border-border-200 bg-surface-0 lg:flex">
        {sidebarContent}
      </aside>
    </>
  );
}
