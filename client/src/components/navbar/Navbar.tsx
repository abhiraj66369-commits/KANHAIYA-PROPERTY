import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ChevronDown,
  LayoutGrid,
  Menu,
  X,
  Calculator,
  FileCheck,
  CalendarClock,
  Activity,
  Award,
  FileEdit,
  BookOpen,
  HelpCircle,
  Video,
  Headphones,
} from "lucide-react";
import { useCurrentUser, useHasRole } from "../../store/authStore";
import { UserMenuDropdown } from "./UserMenuDropdown";
import { NotificationBell } from "./NotificationBell";
import { BRANDING } from "../../constants/branding";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/dashboard", label: "Dashboard", end: false },
  { to: "/property-registration", label: "Registration", end: false },
  { to: "/rate-calculator", label: "Rate Calculator", end: false },
  { to: "/land-records", label: "Land Records", end: false },
  { to: "/blog", label: "Blog", end: false },
];

const E_SERVICES = [
  { to: "/e-services", label: "All Bihar E-Services", icon: LayoutGrid },
  { to: "/e-services/stamp-duty", label: "Stamp Duty Calculator", icon: Calculator },
  { to: "/e-services/document-verification", label: "Document Verification", icon: FileCheck },
  { to: "/e-services/appointments", label: "Appointment Booking", icon: CalendarClock },
  { to: "/e-services/track-application", label: "Track Application", icon: Activity },
  { to: "/e-services/certificates", label: "Download Certificates", icon: Award },
  { to: "/e-services/mutation", label: "Mutation (Dakhil-Kharij)", icon: FileEdit },
];

const HELP_LINKS = [
  { to: "/help/user-guide", label: "User Guide", icon: BookOpen },
  { to: "/help/faq", label: "FAQs", icon: HelpCircle },
  { to: "/help/videos", label: "Video Tutorials", icon: Video },
  { to: "/help/desk", label: "Helpdesk & Support", icon: Headphones },
];

function NavDropdown({
  label,
  items,
}: {
  label: string;
  items: { to: string; label: string; icon: React.ElementType }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
          open ? "bg-slate-100 text-primary-600" : "text-slate-600 hover:bg-slate-50 hover:text-primary-600"
        }`}
        aria-expanded={open}
      >
        {label}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 w-64 pt-1.5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl shadow-slate-900/10">
            {items.map(({ to, label: itemLabel, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
                onClick={() => setOpen(false)}
              >
                <Icon className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                <span>{itemLabel}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const user = useCurrentUser();
  const isAdmin = useHasRole("ADMIN", "SUPER_ADMIN");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-4 lg:px-6" aria-label="Main navigation">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <img
            src={BRANDING.logoUrl}
            alt="KANHAIYA Property Registration Logo"
            className="h-10 w-10 rounded-xl border border-slate-200 bg-white object-contain p-0.5 shadow-sm"
          />
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">
              {BRANDING.portalName}
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-primary-600">
              Property Registration
            </span>
          </span>
        </Link>

        {/* Center Single-Line Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                  isActive
                    ? "bg-primary-50 font-semibold text-primary-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-primary-600"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <NavDropdown label="E-Services" items={E_SERVICES} />
          <NavDropdown label="Help" items={HELP_LINKS} />
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                isActive
                  ? "bg-primary-50 font-semibold text-primary-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-primary-600"
              }`
            }
          >
            Contact Us
          </NavLink>
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-slate-900 to-blue-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 lg:flex"
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Panel
            </Link>
          )}
          {user && <NotificationBell />}
          <UserMenuDropdown />
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-64px)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            <p className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">E-Services</p>
            {E_SERVICES.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <p className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Help</p>
            {HELP_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Contact Us
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
