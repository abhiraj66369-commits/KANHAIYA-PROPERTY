import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

const QUICK_LINKS = [
  { to: "/property-registration", label: "Property Registration" },
  { to: "/rate-calculator", label: "Rate Calculator" },
  { to: "/land-records", label: "Land Records" },
  { to: "/e-services", label: "E-Services" },
  { to: "/e-services/track-application", label: "Track Application" },
  { to: "/e-services/certificates", label: "Download Certificates" },
];

const E_SERVICES = [
  { to: "/e-services/stamp-duty", label: "Check Stamp Duty" },
  { to: "/e-services/document-verification", label: "Verify Document" },
  { to: "/e-services/appointments", label: "Appointment Booking" },
  { to: "/mutation-request", label: "Mutation Request" },
  { to: "/e-services/certificates", label: "Encumbrance Certificate" },
  { to: "/property-tax", label: "Property Tax Payment" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-ink-900 text-slate-300">
      <div className="border-b border-white/10 px-4 py-3 text-sm text-slate-400">
        <div className="container flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>🇮🇳 Official Property Registration Portal • Government of Bihar</span>
          <div className="flex gap-6">
            <Link to="/accessibility" className="hover:text-white">Accessibility</Link>
            <Link to="/screen-reader" className="hover:text-white">Screen Reader</Link>
            <a href="#main-content" className="hover:text-white">Skip to Content</a>
          </div>
        </div>
      </div>

      <div className="container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">K</span>
            <div className="leading-tight">
              <p className="font-bold text-white">KANHAIYA</p>
              <p className="text-[10px] tracking-wide text-slate-400">PROPERTY REGISTRATION</p>
            </div>
          </div>
          <p className="text-sm text-slate-400">
            Your one-stop digital platform for seamless property registration, land records, and
            government services.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            {QUICK_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-white">› {l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">E-Services</h3>
          <ul className="space-y-2 text-sm">
            {E_SERVICES.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-white">› {l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Contact Us</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>1800-XXX-XXXX<br /><span className="text-slate-400">Toll Free (9 AM – 6 PM)</span></span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>help@kanhaiya.gov.in<br /><span className="text-slate-400">24/7 Support</span></span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Registration Bhavan<br /><span className="text-slate-400">Patna, Bihar</span></span>
            </li>
          </ul>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-primary-500" aria-hidden="true" />
            <span>SSL Encrypted • CERT-In Certified</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-xs text-slate-500">
        <div className="container flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} KANHAIYA Property Registration Portal. Government of Bihar. All rights reserved.</span>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
            <Link to="/disclaimer" className="hover:text-white">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
