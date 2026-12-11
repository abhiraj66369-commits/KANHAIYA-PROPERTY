import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone, ShieldCheck, UserCheck } from "lucide-react";
import { BRANDING } from "../../constants/branding";

const PROPERTY_SERVICES_COL = [
  { to: "/#buy-sell-rent", label: "Buy Property", isHash: true },
  { to: "/#buy-sell-rent", label: "Sell Property", isHash: true },
  { to: "/#buy-sell-rent", label: "Rental Assistance", isHash: true },
  { to: "/#buy-sell-rent", label: "Commercial Property", isHash: true },
  { to: "/#consultation-section", label: "Property Consultation", isHash: true },
];

const LAND_REGISTRATION_COL = [
  { to: "/property-registration", label: "Registration" },
  { to: "/land-records", label: "Land Records" },
  { to: "/e-services/mutation", label: "Dakhil-Kharij" },
  { to: "/blog/khata-khasra-jamabandi-explained", label: "Jamabandi" },
  { to: "/#survey-amin", label: "Land Survey" },
  { to: "/#registry-munshi", label: "Documentation" },
];

const CONSTRUCTION_COL = [
  { to: "/#construction-section", label: "House Planning" },
  { to: "/#construction-section", label: "Architectural Design" },
  { to: "/#construction-section", label: "Building Construction" },
  { to: "/#smart-tools", label: "Cost Estimation" },
  { to: "/#construction-section", label: "Renovation" },
];

const RESOURCES_COL = [
  { to: "/blog", label: "Knowledge Centre" },
  { to: "/help/faq", label: "FAQs" },
  { to: "/rate-calculator", label: "Rate Calculator" },
  { to: "/e-services", label: "Government Resources" },
  { to: "/#notices-resources", label: "Important Notices" },
  { to: "/contact", label: "Contact Support" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-[#0F172A] text-slate-300 border-t border-slate-800">
      {/* Top Accessibility & Independent Status Strip */}
      <div className="border-b border-white/10 px-4 py-3 text-xs sm:text-sm text-slate-400">
        <div className="mx-auto max-w-[1380px] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <strong className="text-white">KANHAIYA PROPERTY</strong> · Independent
            Private Property Assistance Platform for Bihar ·{" "}
            <span className="text-[#C9A66B]">From Land to Landmark.</span>
          </span>
          <div className="flex flex-wrap gap-5 text-xs">
            <Link to="/accessibility" className="hover:text-white transition-colors">
              Accessibility
            </Link>
            <Link to="/screen-reader" className="hover:text-white transition-colors">
              Screen Reader
            </Link>
            <a href="#main-content" className="hover:text-white transition-colors">
              Skip to Content
            </a>
          </div>
        </div>
      </div>

      {/* 6 Organized Enterprise Columns */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-12 grid gap-8 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {/* Column 1 — Company */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src={BRANDING.logoUrl}
              alt="KANHAIYA Property Logo"
              className="h-11 w-11 rounded-xl border border-white/15 bg-white object-contain p-0.5 shrink-0"
            />
            <div className="leading-tight">
              <p className="font-extrabold text-white text-sm">
                {BRANDING.portalName}
              </p>
              <p className="text-[10px] tracking-wide text-slate-400">
                PROPERTY SERVICES
              </p>
              <p className="text-[10px] text-[#C9A66B] font-hindi">
                {BRANDING.taglineHindi}
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            One Platform. Complete Property Solutions across documentation, land
            records guidance, surveying coordination, and home building in Bihar.
          </p>
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-300">
            <UserCheck className="h-3.5 w-3.5 text-[#C9A66B] shrink-0" aria-hidden="true" />
            <span>
              {BRANDING.founderRole}:{" "}
              <strong className="text-white">{BRANDING.founderName}</strong>
            </span>
          </div>
        </div>

        {/* Column 2 — Property Services */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Property Services
          </h3>
          <ul className="space-y-2 text-xs">
            {PROPERTY_SERVICES_COL.map((l) => (
              <li key={l.label}>
                <a
                  href={l.to.replace("/#", "#")}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  › {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3 — Land & Registration */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Land & Registration
          </h3>
          <ul className="space-y-2 text-xs">
            {LAND_REGISTRATION_COL.map((l) => (
              <li key={l.label}>
                {l.to.startsWith("/#") ? (
                  <a
                    href={l.to.replace("/#", "#")}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    › {l.label}
                  </a>
                ) : (
                  <Link
                    to={l.to}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    › {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4 — Construction */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Construction
          </h3>
          <ul className="space-y-2 text-xs">
            {CONSTRUCTION_COL.map((l) => (
              <li key={l.label}>
                <a
                  href={l.to.replace("/#", "#")}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  › {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 5 — Resources */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Resources
          </h3>
          <ul className="space-y-2 text-xs">
            {RESOURCES_COL.map((l) => (
              <li key={l.label}>
                {l.to.startsWith("/#") ? (
                  <a
                    href={l.to.replace("/#", "#")}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    › {l.label}
                  </a>
                ) : (
                  <Link
                    to={l.to}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    › {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Column 6 — Contact */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Contact Us
          </h3>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A66B]" aria-hidden="true" />
              <a href={`tel:+91${BRANDING.phone}`} className="hover:text-white">
                {BRANDING.phoneDisplay}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A66B]" aria-hidden="true" />
              <a href={`mailto:${BRANDING.email}`} className="break-all hover:text-white">
                {BRANDING.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A66B]" aria-hidden="true" />
              <span>
                {BRANDING.headOffice}
                <br />
                <span className="text-slate-400">{BRANDING.upcomingOffice}</span>
              </span>
            </li>
            <li className="flex items-start gap-2 text-slate-400">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A66B]" aria-hidden="true" />
              <span>{BRANDING.supportHours}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Independent Platform Disclaimer + Bottom Legal Links */}
      <div className="border-t border-white/10 bg-[#0B1120] px-4 py-4 text-xs text-slate-400">
        <div className="mx-auto max-w-[1380px] space-y-2.5">
          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#C9A66B] shrink-0 mt-0.5" />
            <span>
              <strong>Independent Platform Disclaimer:</strong> KANHAIYA PROPERTY is
              an independent private property assistance and information platform and is
              not affiliated with, endorsed by, or authorized by any Government of Bihar
              or central government authority. Official land records, registrations,
              and certificates are governed exclusively by competent authorities on
              official `.gov.in` portals.
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <span>© {year} KANHAIYA PROPERTY. All rights reserved.</span>
            <div className="flex flex-wrap gap-4">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link to="/disclaimer" className="hover:text-white transition-colors">
                Disclaimer
              </Link>
              <Link to="/accessibility" className="hover:text-white transition-colors">
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
