import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Home,
  Landmark,
  Layers,
  Map as MapIcon,
  Ruler,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";
import {
  landingApi,
  type ServiceAvailability,
  type ServiceOffering,
} from "../../services/api/landingApi";
import { BIHAR_DISTRICTS } from "../../constants/biharDistricts";

export function AvailabilityBadge({ status }: { status: ServiceAvailability }) {
  const styles: Record<ServiceAvailability, { bg: string; label: string }> = {
    AVAILABLE: {
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      label: "Available",
    },
    ENQUIRY_BASED: {
      bg: "bg-blue-50 text-[#1E40AF] border-blue-200",
      label: "Enquiry Based",
    },
    PARTNER_ASSISTED: {
      bg: "bg-amber-50 text-amber-800 border-amber-200",
      label: "Partner Assisted",
    },
    COMING_SOON: {
      bg: "bg-slate-100 text-slate-600 border-slate-200",
      label: "Coming Soon",
    },
  };
  const item = styles[status] ?? styles.ENQUIRY_BASED;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${item.bg}`}
    >
      {item.label}
    </span>
  );
}

const SLUG_ICON: Record<string, typeof Building2> = {
  "land-buying-selling": MapIcon,
  "registration-documentation": FileText,
  "land-records-revenue": Layers,
  "survey-amin-services": Ruler,
  "house-building-construction": Compass,
  "real-estate-rentals": Building2,
  "legal-property-consultation": Scale,
  "property-finance-investment": Landmark,
};

const TRUST_PILLARS = [
  {
    icon: Layers,
    title: "Comprehensive Services",
    desc: "From land verification to construction planning in one ecosystem.",
  },
  {
    icon: MapIcon,
    title: "Bihar-Focused Expertise",
    desc: "Aligned with Bihar Bhumi, e-Nibandhan, MVR & local terminology.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent & Reliable",
    desc: "Clear guidance on private assistance vs. statutory government fees.",
  },
  {
    icon: Clock,
    title: "Convenient & Digital",
    desc: "Access tools, calculators, guides and enquiry tracking online.",
  },
  {
    icon: Sparkles,
    title: "Dedicated Support",
    desc: "Structured human coordination at every stage of your property need.",
  },
];

interface SolutionsProps {
  services: ServiceOffering[];
  onTriggerEnquiry: (serviceLabel: string) => void;
}

export function CompleteSolutionsSection({
  services,
  onTriggerEnquiry,
}: SolutionsProps) {
  const prefersReduced = useReducedMotion();
  const solutionCards = services
    .filter((s) => s.category === "solutions" || s.isFeaturedOnHome)
    .slice(0, 8);

  return (
    <section
      id="property-solutions"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-20"
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* Left 9 cols: Heading + 8 Cards Grid (4 cols desktop) */}
        <div className="xl:col-span-9 space-y-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
              OUR PROPERTY SERVICES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Complete Property Solutions, Under One Roof
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
              From buying your first plot to constructing your dream home, explore
              property assistance designed around your requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {solutionCards.map((card, idx) => {
              const Icon = SLUG_ICON[card.slug] ?? Home;
              const isHashRoute = card.ctaRoute.startsWith("#");
              return (
                <motion.div
                  key={card.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.25, delay: (idx % 4) * 0.05 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs hover:shadow-md hover:border-blue-200 transition-all"
                >
                  <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <AvailabilityBadge status={card.availability} />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] shrink-0">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-sm font-bold text-[#0F172A] leading-snug">
                        {card.title}
                      </h3>
                    </div>

                    <p className="text-xs leading-relaxed text-[#64748B] line-clamp-2 mb-2.5">
                      {card.shortDesc}
                    </p>

                    {card.features?.length > 0 && (
                      <ul className="space-y-1 text-[11px] text-[#334155] mb-3 flex-1">
                        {card.features.slice(0, 4).map((f) => (
                          <li key={f} className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-[#2563EB] shrink-0" />
                            <span className="truncate">{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pt-2.5 border-t border-slate-100 mt-auto">
                      {isHashRoute ? (
                        <a
                          href={card.ctaRoute}
                          onClick={() => onTriggerEnquiry(card.title)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:text-[#1E40AF] transition-colors"
                        >
                          <span>{card.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      ) : (
                        <Link
                          to={card.ctaRoute}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:text-[#1E40AF] transition-colors"
                        >
                          <span>{card.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right 3 cols: Ref-image "Why Choose Kanhaiya?" Trust & Brand Card */}
        <aside className="xl:col-span-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            Why Choose Kanhaiya?
          </h3>
          <div className="space-y-3">
            {TRUST_PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] shrink-0 mt-0.5">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">{title}</div>
                  <div className="text-[11px] leading-snug text-[#64748B]">{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-50">
            <img
              src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797014714/kanhaiya-blog/hero-banner.webp"
              alt="Residential construction and home development ecosystem in Bihar"
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
            <div className="bg-[#0F172A] px-3 py-2 text-center text-xs font-bold tracking-wide text-[#C9A66B]">
              From Land to Landmark.
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

const PROPERTY_TABS = [
  { id: "Buy Property", label: "Buy Property" },
  { id: "Sell Property", label: "Sell Property" },
  { id: "Rent Property", label: "Rent Property" },
  { id: "Commercial Property", label: "Commercial Property" },
];

const PROPERTY_TYPES = [
  "Residential plot",
  "Agricultural land",
  "Commercial land",
  "Flat",
  "Independent house",
  "Shop",
  "Office",
  "Warehouse",
];

const BUDGET_RANGES = [
  "Under ₹10 Lakh",
  "₹10 Lakh – ₹25 Lakh",
  "₹25 Lakh – ₹50 Lakh",
  "₹50 Lakh – ₹1 Crore",
  "₹1 Crore+",
  "Flexible / Need Valuation",
];

export function PropertyDiscoverySection() {
  const [activeTab, setActiveTab] = useState("Buy Property");
  const [district, setDistrict] = useState("Lakhisarai");
  const [locality, setLocality] = useState("");
  const [propertyType, setPropertyType] = useState("Residential plot");
  const [budgetRange, setBudgetRange] = useState("₹10 Lakh – ₹25 Lakh");
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "err">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const resp = await landingApi.submitEnquiry({
        enquiryType: "BUY_SELL_RENT",
        fullName,
        mobile,
        district,
        locality: locality || undefined,
        propertyCategory: activeTab,
        propertyType,
        budgetRange,
        serviceCategory: activeTab,
        preferredContact: "Call",
        requirementText:
          notes.trim() ||
          `${activeTab} requirement for ${propertyType} in ${locality || district} (${budgetRange})`,
        consentAccepted: consent,
      });
      setStatus("ok");
      setFeedback(
        resp.message ||
          "Requirement submitted. Our team can contact you regarding available assistance.",
      );
      setFullName("");
      setMobile("");
      setLocality("");
      setNotes("");
    } catch (err) {
      setStatus("err");
      setFeedback(
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not submit requirement."
          : "Could not submit requirement.",
      );
    }
  }

  return (
    <section
      id="buy-sell-rent"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 scroll-mt-20"
    >
      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left 5 Cols Visual + Honest Enquiry Framing */}
          <div className="lg:col-span-5 bg-[#EFF6FF] p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB] border border-blue-100">
                <Search className="h-3.5 w-3.5" />
                Requirement-First Discovery
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                Find the Right Property. Make the Right Decision.
              </h2>
              <p className="text-sm font-medium text-[#1E40AF]">
                Tell us what you are looking for. Our team can contact you regarding
                available assistance.
              </p>
              <p className="text-xs leading-relaxed text-[#64748B]">
                Instead of unverified fake property ads, we capture your exact
                district, locality, property category, and budget so authorized coordinators
                can discuss genuine options and documentation readiness.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
              <img
                src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797014740/kanhaiya-blog/06-residential-property.webp"
                alt="Modern residential homes and plots across Bihar"
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>

          {/* Right 7 Cols Interactive Requirement Tabs & Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist">
              {PROPERTY_TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(t.id)}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    District *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {BIHAR_DISTRICTS.map((d) => (
                      <option key={d.nameEn} value={d.nameEn}>
                        {d.nameEn} ({d.nameHi})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Location / Locality / Anchal
                  </label>
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Naya Bazar, Lakhisarai / Kankarbagh"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Property Type *
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Budget Range *
                  </label>
                  <select
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {BUDGET_RANGES.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g. 98XXXXXXXX"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Brief Requirement Notes (Plot size, road width, or timeline)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={`Details for ${activeTab.toLowerCase()} in ${district}...`}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-0.5 accent-[#2563EB]"
                />
                <span>
                  I authorize KANHAIYA PROPERTY to contact me regarding this property
                  requirement. (No Aadhaar or sensitive documents required here.)
                </span>
              </label>

              {status === "ok" && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}
              {status === "err" && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                  {feedback}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>
                  {status === "submitting"
                    ? "Submitting Requirement..."
                    : `Submit ${activeTab} Requirement`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

