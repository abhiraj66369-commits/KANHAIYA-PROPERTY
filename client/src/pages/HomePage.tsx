import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Calculator,
  Map,
  Globe,
  Info,
  Search,
  Layers,
  Clock,
  Users,
  Megaphone,
  ArrowRight,
  Building2,
} from "lucide-react";
import { useIsAuthenticated } from "../store/authStore";
import { BRANDING } from "../constants/branding";

const HERO_IMAGE = "https://res.cloudinary.com/xk4jdoao/image/upload/v1784773574/ChatGPT_Image_Jul_23_2026_07_55_59_AM_qgpfx9.png";

const FEATURE_CARDS = [
  {
    to: "/property-registration",
    icon: FileText,
    title: "Property Registration",
    desc: "Register your property online easily",
    color: "bg-blue-50 text-blue-600",
    bar: "from-blue-500 to-blue-400",
  },
  {
    to: "/rate-calculator",
    icon: Calculator,
    title: "Rate Calculator",
    desc: "Calculate property rate, stamp duty & charges",
    color: "bg-green-50 text-green-600",
    bar: "from-emerald-500 to-emerald-400",
  },
  {
    to: "/land-records",
    icon: Map,
    title: "Land Records",
    desc: "View land records, ROR, Khata, Khasra & more",
    color: "bg-purple-50 text-purple-600",
    bar: "from-purple-500 to-purple-400",
  },
  {
    to: "/e-services",
    icon: Globe,
    title: "E-Services",
    desc: "Access various online government services",
    color: "bg-orange-50 text-orange-600",
    bar: "from-orange-500 to-orange-400",
  },
  {
    to: "/property-info",
    icon: Info,
    title: "Property Info",
    desc: "Guidelines, process & useful information",
    color: "bg-cyan-50 text-cyan-600",
    bar: "from-cyan-500 to-cyan-400",
  },
];

const STATS = [
  { icon: Layers, value: "25+", label: "Digital Services" },
  { icon: Clock, value: "3 Days", label: "Avg Processing" },
  { icon: Users, value: "98%", label: "Satisfaction" },
];

export function HomePage() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <div id="main-content">
      {/* HERO SECTION */}
      <section className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-ink-900 sm:min-h-[660px]">
        {/* background image - kept crystal clear, no blur/opacity/brightness reduction */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
          aria-hidden="true"
        />

        {/* soft readability gradient ONLY behind the left text column; fades to fully transparent */}
        <div
          className="absolute inset-y-0 left-0 w-full sm:w-[62%] lg:w-[52%]"
          style={{
            background:
              "",
          }}
          aria-hidden="true"
        />

        <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-xl py-16 sm:py-0"
          >
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <img
                src={BRANDING.logoUrl}
                alt="KANHAIYA Logo"
                className="h-12 w-12 rounded-2xl border border-slate-200 bg-white object-contain p-0.5 shadow-sm"
              />
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-primary-600" aria-hidden="true" />
                Official Property Portal • {BRANDING.taglineHindi}
              </span>
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.15] text-ink-900 sm:text-5xl">
              Welcome to <span className="text-primary-600">KANHAIYA</span>
              <br />
              Property Registration Portal
            </h1>
            <p className="mt-4 max-w-lg text-lg text-ink-600">
              Your one-stop solution for Property Registration, Rate Calculator, Land Records &amp; more.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                to={isAuthenticated ? "/property-registration" : "/register"}
                className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-600/25 transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                {isAuthenticated ? "Register Property" : "Register Property"}
              </Link>
              <Link
                to="/land-records"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Land Records
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-7">
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50">
                    <Icon className="h-4.5 w-4.5 text-primary-600" aria-hidden="true" />
                  </span>
                  <span className="text-sm leading-tight">
                    <span className="block text-base font-bold text-ink-900">{value}</span>
                    <span className="text-ink-500">{label}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURE_CARDS.map(({ to, icon: Icon, title, desc, color, bar }, i) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="h-full"
            >
              <Link
                to={to}
                className="card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
              >
                <Building2
                  className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 text-slate-900/[0.04] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${bar} opacity-0 transition-opacity group-hover:opacity-100`}
                  aria-hidden="true"
                />
                <span
                  className={`relative mb-4 flex h-12 w-12 items-center justify-center rounded-full ${color} transition-transform group-hover:scale-110`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="relative font-semibold text-slate-900">{title}</h3>
                <p className="relative mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                <span className="relative mt-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-primary-600 transition-all group-hover:translate-x-0.5 group-hover:border-primary-200 group-hover:bg-primary-50">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* NOTICE BAR */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-primary-100 bg-primary-50 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100">
              <Megaphone className="h-4 w-4 text-primary-600" aria-hidden="true" />
            </span>
            <p className="text-sm text-ink-700">
              <span className="font-semibold text-primary-700">Important Notice:</span> Ensure all
              documents are uploaded in correct format. For any assistance, contact our support team.
            </p>
          </div>
          <Link
            to="/contact"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-600 hover:underline"
          >
            View All Notices <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
