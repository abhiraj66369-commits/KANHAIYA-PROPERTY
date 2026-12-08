import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, LayoutGrid, Menu, X } from "lucide-react";
import { useCurrentUser, useHasRole } from "../../store/authStore";
import { UserMenuDropdown } from "./UserMenuDropdown";
import { NotificationBell } from "./NotificationBell";

const NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/property-registration", label: "Property Registration" },
  { to: "/rate-calculator", label: "Rate Calculator" },
  { to: "/blog", label: "Blog" },
];

export const LAND_RECORDS_EXTERNAL_URL = "/land-records";

const E_SERVICES = [
  { to: "/e-services/stamp-duty", label: "Stamp Duty Calculator" },
  { to: "/e-services/document-verification", label: "Document Verification" },
  { to: "/e-services/appointments", label: "Appointment Booking" },
  { to: "/e-services/track-application", label: "Track Application" },
  { to: "/e-services/certificates", label: "Download Certificates" },
];

const HELP_LINKS = [
  { to: "/help/user-guide", label: "User Guide" },
  { to: "/help/faq", label: "FAQ" },
  { to: "/help/videos", label: "Video Tutorials" },
  { to: "/help/desk", label: "Helpdesk" },
];

function NavDropdown({ label, items }: { label: string; items: { to: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        className="flex items-center gap-1 text-sm font-medium text-ink-600 hover:text-primary-600"
        aria-expanded={open}
      >
        {label}
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 w-56 rounded-xl border border-border-200 bg-surface-0 py-2 shadow-card-hover">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block px-4 py-2 text-sm text-ink-700 hover:bg-surface-50"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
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
    <header className="sticky top-0 z-30 border-b border-border-200 bg-surface-0/95 backdrop-blur">
      <nav className="container flex h-16 items-center justify-between" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
            k
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-primary-700">KANHAIYA</span>
            <span className="block text-[10px] font-medium tracking-wide text-ink-600">
              PROPERTY REGISTRATION
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium ${isActive ? "text-primary-600" : "text-ink-600 hover:text-primary-600"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <a
            href={LAND_RECORDS_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-ink-600 hover:text-primary-600"
          >
            Land Records
          </a>
          <NavDropdown label="E-Services" items={E_SERVICES} />
          <NavDropdown label="Help" items={HELP_LINKS} />
          <Link to="/contact" className="text-sm font-medium text-ink-600 hover:text-primary-600">
            Contact Us
          </Link>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-lg border border-border-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:bg-surface-50 lg:flex"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Admin Panel
            </Link>
          )}
          {user && <NotificationBell />}
          <UserMenuDropdown />
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="text-ink-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border-200 bg-surface-0 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface-50"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={LAND_RECORDS_EXTERNAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface-50"
            >
              Land Records
            </a>
            <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-wide text-ink-600">E-Services</p>
            {E_SERVICES.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-ink-700 hover:bg-surface-50">
                {item.label}
              </Link>
            ))}
            <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-wide text-ink-600">Help</p>
            {HELP_LINKS.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-ink-700 hover:bg-surface-50">
                {item.label}
              </Link>
            ))}
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="mt-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface-50">
              Contact Us
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface-50">
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
