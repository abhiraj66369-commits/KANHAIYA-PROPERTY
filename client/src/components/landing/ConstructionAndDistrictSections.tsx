import { useMemo, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Hammer,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";
import {
  landingApi,
  type DistrictCoverage,
  type ServiceOffering,
} from "../../services/api/landingApi";
import { AvailabilityBadge } from "./LandingSolutionsAndDiscovery";

const CONSTRUCTION_TIMELINE = [
  { step: 1, title: "Land Assessment", desc: "Soil context, plot dimensions & boundary review" },
  { step: 2, title: "Design & Planning", desc: "2D floor plans, structural layout & elevation" },
  { step: 3, title: "Cost Estimation", desc: "BOQ material-labour worksheet & budget framing" },
  { step: 4, title: "Foundation", desc: "Excavation, PCC, footing & plinth beam work" },
  { step: 5, title: "Construction", desc: "RCC columns, slabs, masonry & MEP conduits" },
  { step: 6, title: "Finishing", desc: "Plastering, waterproofing, tiles & painting" },
];

export function ConstructionSection({
  services,
}: {
  services: ServiceOffering[];
}) {
  const prefersReduced = useReducedMotion();
  const cards = services.filter((s) => s.category === "construction").slice(0, 6);

  const [district, setDistrict] = useState("Lakhisarai");
  const [plotArea, setPlotArea] = useState("1361");
  const [builtUpArea, setBuiltUpArea] = useState("1100");
  const [floors, setFloors] = useState("2");
  const [usage, setUsage] = useState("Residential");
  const [quality, setQuality] = useState("Standard Balanced Specification");
  const [budget, setBudget] = useState("₹15 Lakh – ₹25 Lakh");
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "err">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const resp = await landingApi.submitEnquiry({
        enquiryType: "CONSTRUCTION",
        fullName,
        mobile,
        district,
        propertyCategory: usage,
        plotAreaSqFt: Number(plotArea) || undefined,
        builtUpAreaSqFt: Number(builtUpArea) || undefined,
        floors: Number(floors) || 1,
        qualityPreference: quality,
        budgetRange: budget,
        serviceCategory: "House & Building Construction",
        preferredContact: "Call",
        requirementText: `${usage} construction enquiry in ${district}: Plot ${plotArea} sq.ft., Built-up ${builtUpArea} sq.ft., ${floors} floor(s), Quality: ${quality}, Budget: ${budget}`,
        consentAccepted: consent,
      });
      setStatus("ok");
      setFeedback(
        resp.message ||
          "Construction estimate enquiry recorded. Exact estimates require site evaluation.",
      );
      setFullName("");
      setMobile("");
    } catch (err) {
      setStatus("err");
      setFeedback(
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not submit enquiry."
          : "Could not submit enquiry.",
      );
    }
  }

  return (
    <section
      id="construction-section"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20 space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
            FROM LAND TO LANDMARK
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Your Land. Your Vision. Your Dream Home.
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
            Explore assistance throughout your construction journey, from initial
            planning to the finishing stage.
          </p>
        </div>
        <span className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[11px] font-medium text-amber-900">
          Architectural images are illustrative; exact budgets require site & engineer
          assessment.
        </span>
      </div>

      {/* 6 Visual Construction Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c, idx) => (
          <motion.div
            key={c.id}
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.24, delay: (idx % 3) * 0.05 }}
            className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs hover:shadow-md transition-all flex flex-col"
          >
            <div className="relative aspect-video bg-slate-100 overflow-hidden">
              <img
                src={c.imageUrl}
                alt={c.title}
                loading="lazy"
                className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute top-3 right-3">
                <AvailabilityBadge status={c.availability} />
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Hammer className="h-4 w-4 text-[#2563EB] shrink-0" />
                  <span>{c.title}</span>
                </h3>
                <p className="text-xs leading-relaxed text-[#64748B]">{c.shortDesc}</p>
              </div>
              <a
                href={c.ctaRoute}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:text-[#1E40AF]"
              >
                <span>{c.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        ))}
      </div>

      {/* 6-Stage Construction Journey Timeline */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] mb-5">
          <Compass className="h-4 w-4" />
          <span>Construction Journey Stages</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CONSTRUCTION_TIMELINE.map((st) => (
            <div
              key={st.step}
              className="relative rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-[11px] font-bold text-white">
                {st.step}
              </span>
              <div className="text-xs sm:text-sm font-bold text-[#0F172A]">
                {st.title}
              </div>
              <p className="text-[11px] leading-snug text-[#64748B]">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Construction Estimate Enquiry Form */}
      <div
        id="construction-form"
        className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
              <Sparkles className="h-3.5 w-3.5" />
              Plan Your Dream Home
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Request Construction Planning & Cost Estimate Assistance
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Share your plot measurements, floor count, and construction quality
              preference. Exact BOQ quotes are confirmed only after technical site
              assessment and structural review.
            </p>
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0]">
              <img
                src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797014737/kanhaiya-blog/05-house-design-approval.webp"
                alt="Architectural floor plan blueprints and residential layout concept"
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  District *
                </label>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Plot Area (Sq. Ft.) *
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={plotArea}
                  onChange={(e) => setPlotArea(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Built-Up Area (Sq. Ft.) *
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={builtUpArea}
                  onChange={(e) => setBuiltUpArea(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Number of Floors *
                </label>
                <select
                  value={floors}
                  onChange={(e) => setFloors(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                >
                  <option value="1">Ground Only (G)</option>
                  <option value="2">G + 1 (2 Floors)</option>
                  <option value="3">G + 2 (3 Floors)</option>
                  <option value="4">G + 3 / Multi-Storey</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Building Category
                </label>
                <select
                  value={usage}
                  onChange={(e) => setUsage(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                >
                  <option value="Residential">Residential House</option>
                  <option value="Commercial">Commercial / Mixed-Use</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Quality Preference
                </label>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                >
                  <option value="Economy Practical Finish">Economy Practical Finish</option>
                  <option value="Standard Balanced Specification">
                    Standard Balanced Specification
                  </option>
                  <option value="Premium Architectural Finish">
                    Premium Architectural Finish
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Expected Budget
                </label>
                <input
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. ₹20 Lakh – ₹30 Lakh"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  pattern="[6-9][0-9]{9}"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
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
                I consent to being contacted for preliminary construction discussion.
              </span>
            </label>

            {status === "ok" && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
            {status === "err" && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {feedback}
              </div>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {status === "submitting" ? "Submitting..." : "Plan Your Dream Home"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

const DISTRICT_MAP_COORDS: Record<string, [number, number]> = {
  "West Champaran": [95, 58],
  "East Champaran": [150, 82],
  Gopalganj: [110, 130],
  Siwan: [108, 172],
  Saran: [162, 188],
  Sheohar: [204, 92],
  Sitamarhi: [242, 80],
  Muzaffarpur: [215, 136],
  Vaishali: [222, 188],
  Madhubani: [315, 84],
  Darbhanga: [310, 128],
  Samastipur: [288, 174],
  Begusarai: [324, 212],
  Khagaria: [378, 206],
  Supaul: [396, 86],
  Saharsa: [398, 148],
  Madhepura: [438, 132],
  Araria: [478, 86],
  Kishanganj: [558, 92],
  Purnia: [516, 148],
  Katihar: [528, 202],
  Kaimur: [64, 326],
  Rohtas: [108, 324],
  Buxar: [110, 250],
  Bhojpur: [162, 246],
  Patna: [226, 238],
  Arwal: [176, 294],
  Jehanabad: [216, 298],
  Aurangabad: [158, 344],
  Gaya: [224, 354],
  Nalanda: [272, 272],
  Nawada: [292, 336],
  Sheikhpura: [318, 280],
  Lakhisarai: [358, 266],
  Jamui: [368, 332],
  Munger: [414, 252],
  Banka: [446, 322],
  Bhagalpur: [466, 248],
};

export function BiharDistrictCoverageSection({
  districts,
  onEnquireDistrict,
}: {
  districts: DistrictCoverage[];
  onEnquireDistrict: (districtName: string) => void;
}) {
  const [selectedDistrictName, setSelectedDistrictName] = useState("Lakhisarai");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter(
      (d) =>
        d.districtName.toLowerCase().includes(q) ||
        d.districtHi.includes(searchQuery.trim()) ||
        d.division.toLowerCase().includes(q),
    );
  }, [districts, searchQuery]);

  const activeDistrict = useMemo(
    () =>
      districts.find((d) => d.districtName === selectedDistrictName) ??
      districts[0] ??
      null,
    [districts, selectedDistrictName],
  );

  return (
    <section
      id="bihar-coverage"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20"
    >
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
              <MapPin className="h-3.5 w-3.5" />
              38 Districts of Bihar
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Property Assistance Across Bihar
            </h2>
            <p className="text-sm text-[#64748B] max-w-2xl">
              Explore property-related services and submit requirements based on your
              district and locality.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 w-full lg:w-72">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 38 districts..."
              aria-label="Search Bihar districts"
              className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* Left 7 Cols: Interactive Bihar Map SVG */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-semibold text-[#64748B]">
              <span>Interactive Map of Bihar (Click any district point)</span>
              <span className="inline-flex items-center gap-1.5 text-amber-800">
                <Star className="h-3 w-3 fill-amber-500 text-amber-600" />
                Lakhisarai = Head Office
              </span>
            </div>

            <svg
              viewBox="0 0 640 410"
              role="img"
              aria-label="Interactive district map of Bihar covering 38 districts"
              className="w-full h-auto max-h-[380px]"
            >
              <path
                d="M65,45 L165,38 L245,56 L365,58 L495,55 L585,68 L595,125 L568,185 L555,235 L495,280 L470,348 L412,368 L345,358 L272,382 L185,378 L112,356 L42,350 L48,295 L82,250 L98,215 L84,155 L70,105 Z"
                fill="#EFF6FF"
                stroke="#93C5FD"
                strokeWidth="2.5"
              />
              <path
                d="M98,220 C175,212 248,218 320,224 C395,232 468,236 555,228"
                fill="none"
                stroke="#BFDBFE"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {districts.map((dist) => {
                const coords = DISTRICT_MAP_COORDS[dist.districtName];
                if (!coords) return null;
                const [cx, cy] = coords;
                const isSelected = activeDistrict?.districtName === dist.districtName;
                const isMatchesSearch =
                  searchQuery.trim().length > 0 &&
                  dist.districtName
                    .toLowerCase()
                    .includes(searchQuery.trim().toLowerCase());
                return (
                  <g
                    key={dist.id}
                    onClick={() => setSelectedDistrictName(dist.districtName)}
                    className="cursor-pointer group"
                  >
                    <title>
                      {dist.districtName} ({dist.districtHi}) — {dist.division} Division
                    </title>
                    {(isSelected || isMatchesSearch) && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 15 : 11}
                        fill={dist.isHeadOffice ? "#F59E0B" : "#2563EB"}
                        fillOpacity="0.2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 7.5 : dist.isHeadOffice ? 6.5 : 4.5}
                      fill={
                        isSelected
                          ? "#1E40AF"
                          : dist.isHeadOffice
                            ? "#D97706"
                            : "#3B82F6"
                      }
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    {(isSelected || dist.isHeadOffice || dist.districtName === "Patna") && (
                      <text
                        x={cx}
                        y={cy - 10}
                        textAnchor="middle"
                        className="fill-[#0F172A] text-[10px] font-bold pointer-events-none select-none"
                      >
                        {dist.districtName}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right 5 Cols: Selector + Selected District Coverage Panel */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Select Any District (All 38)
              </label>
              <select
                value={activeDistrict?.districtName ?? "Lakhisarai"}
                onChange={(e) => setSelectedDistrictName(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              >
                {filteredDistricts.map((d) => (
                  <option key={d.id} value={d.districtName}>
                    {d.districtName} ({d.districtHi}) — {d.division} Division
                  </option>
                ))}
              </select>
            </div>

            {activeDistrict && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-extrabold text-[#0F172A]">
                        {activeDistrict.districtName}
                      </h3>
                      <span className="text-sm font-hindi text-[#64748B]">
                        ({activeDistrict.districtHi})
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {activeDistrict.division} Division
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <AvailabilityBadge status={activeDistrict.availability} />
                    {activeDistrict.isHeadOffice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        <Building2 className="h-3 w-3" />
                        Head Office
                      </span>
                    )}
                  </div>
                </div>

                {activeDistrict.notes && (
                  <p className="text-xs leading-relaxed text-[#334155] bg-white rounded-xl border border-[#E2E8F0] p-3">
                    {activeDistrict.notes}
                  </p>
                )}

                <div>
                  <div className="text-xs font-bold text-[#0F172A] mb-2">
                    Available Services & Guidance
                  </div>
                  <ul className="space-y-1.5">
                    {activeDistrict.availableServices.map((srv) => (
                      <li
                        key={srv}
                        className="flex items-center gap-2 text-xs text-[#334155]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                        <span>{srv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onEnquireDistrict(activeDistrict.districtName)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                  >
                    <span>Enquire for {activeDistrict.districtName}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    to={`/blog?district=${encodeURIComponent(activeDistrict.districtName)}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs font-bold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Guides</span>
                  </Link>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
              {filteredDistricts.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDistrictName(d.districtName)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    activeDistrict?.districtName === d.districtName
                      ? "bg-[#2563EB] text-white font-semibold"
                      : "bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#2563EB] hover:text-[#0F172A]"
                  }`}
                >
                  {d.districtName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
